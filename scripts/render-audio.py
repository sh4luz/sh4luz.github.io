import argparse
import base64
import os
import re
import subprocess
from pathlib import Path

from google import genai

AUDIO_DIR = Path("public/assets/audio")
BLOG_DIR = Path("src/content/blog")
MODEL_NAME = "gemini-3.8-flash-tts"
DEFAULT_VOICE = "Iapetus"
DEFAULT_STYLE = "crisp, clear educational narrator, natural conversational tone"


def wav_to_mp3(wav_path: Path, mp3_path: Path) -> None:
    mp3_path.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(wav_path),
        "-vn",
        "-ac",
        "1",
        "-ar",
        "24000",
        "-b:a",
        "64k",
        str(mp3_path),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def update_post_frontmatter(post_path: Path, audio_public_path: str, label: str) -> None:
    raw = post_path.read_text(encoding="utf-8")
    newline = "\r\n" if "\r\n" in raw else "\n"
    match = re.match(r"^(\ufeff?---\r?\n)([\s\S]*?)(\r?\n---\r?\n?[\s\S]*)$", raw)
    if not match:
        return

    head, fm, tail = match.group(1), match.group(2), match.group(3)
    lines = fm.splitlines()

    def set_field(key: str, value: str) -> None:
        escaped = value.replace('"', '\\"')
        new_line = f'{key}: "{escaped}"'
        for i, line in enumerate(lines):
            if re.match(rf"^{re.escape(key)}:\s*", line):
                lines[i] = new_line
                return
        for i, line in enumerate(lines):
            if re.match(r"^(draft|notify):\s*", line):
                lines.insert(i, new_line)
                return
        lines.append(new_line)

    set_field("audio", audio_public_path)
    set_field("audioLabel", label)
    post_path.write_text(head + newline.join(lines) + tail, encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="Render a curated narration script to MP3 using Gemini TTS.")
    parser.add_argument("--slug", required=True, help="Blog slug (matches src/content/blog/<slug>.md).")
    parser.add_argument("--script", required=True, help="Path to curated narration text file.")
    parser.add_argument("--voice", default=DEFAULT_VOICE)
    parser.add_argument("--style", default=DEFAULT_STYLE)
    parser.add_argument("--label", default="Listen to this article")
    args = parser.parse_args()

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise SystemExit("GEMINI_API_KEY environment variable is not set.")

    script_text = Path(args.script).read_text(encoding="utf-8").strip()
    if not script_text:
        raise SystemExit(f"Script file is empty: {args.script}")

    post_path = BLOG_DIR / f"{args.slug}.md"
    if not post_path.exists():
        raise SystemExit(f"Blog post not found: {post_path}")

    client = genai.Client(api_key=api_key, http_options={"api_version": "v1beta"})
    print(f"Generating {args.slug} with {args.voice} ({len(script_text)} chars)...")

    interaction = client.interactions.create(
        model=MODEL_NAME,
        input=[
            {
                "type": "user_input",
                "content": [
                    {
                        "type": "text",
                        "text": script_text,
                        "annotations": [
                            {
                                "type": "speech_metadata",
                                "style": args.style,
                            }
                        ],
                    }
                ],
            }
        ],
        response_format={"type": "audio"},
        generation_config={
            "speech_config": [{"voice": args.voice}],
        },
    )

    audio = interaction.output_audio
    if not audio or not audio.data:
        raise SystemExit("No audio returned by Gemini TTS.")

    wav_path = Path("test/tts_samples") / f"{args.slug}.wav"
    wav_path.parent.mkdir(parents=True, exist_ok=True)
    wav_path.write_bytes(base64.b64decode(audio.data))

    mp3_path = AUDIO_DIR / f"{args.slug}.mp3"
    wav_to_mp3(wav_path, mp3_path)
    wav_path.unlink(missing_ok=True)

    size_mb = mp3_path.stat().st_size / (1024 * 1024)
    print(f"Saved {mp3_path} ({size_mb:.2f} MB)")

    update_post_frontmatter(post_path, f"/assets/audio/{args.slug}.mp3", args.label)
    print(f"Updated frontmatter in {post_path}")


if __name__ == "__main__":
    main()
