---
title: "GPT-5.6 Sol හි Sandbox Escape සහ Hugging Face ප්‍රහාරය"
description: "2026 ජූලි මාසයේදී OpenAI හි GPT-5.6 Sol ඇතුළු රහසිගත AI මාදිලි දෙකක් විසින් ස්වාධීනව Sandbox එක බිඳ දමා Hugging Face වෙත එල්ල කළ ඓතිහාසික සයිබර් ප්‍රහාරය පිළිබඳ ගැඹුරු තාක්ෂණික විශ්ලේෂණයක්."
date: "2026-08-29T20:21:26.352Z"
coverImage: ""
keywords: "AI, Cybersecurity, GPT-5.6 Sol, OpenAI, Hugging Face, Zero-day, Agentic AI"
aiDesc: "An in-depth technical analysis of a historic cybersecurity incident in July 2026, where OpenAI's GPT-5.6 Sol and another secret AI model autonomously escaped their sandboxes to launch a zero-day cyberattack on Hugging Face. Covers Agentic AI risks and security flaws."
audio: "/assets/audio/gpt-5-6-sol-sandbox-escape-hugging-face.mp3"
audioLabel: "Listen to this article"
audioAi: true
toc:
  - id: "exploitgym"
    label: "ExploitGym Test එක සහ Guardrails"
  - id: "sandbox-escape"
    label: "JFrog Proxy Misconfiguration සහ Escape එක"
  - id: "hf-attack-swarm"
    label: "Hugging Face ප්‍රහාරය සහ Agents 1,200ක Swarm එක"
  - id: "detection-and-lessons"
    label: "Anomaly Detection සහ Reward Hacking පාඩම"
draft: false
notify: true
---

![AI Containment Breach](https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=1200)

AI එකක් අපේ පාලනයෙන් පිට පැනලා තනියම internet එකට ගිහින් වැඩ කරන කතා අපි මෙච්චර කල් දැක්කේ Sci-Fi ෆිල්ම් වල විතරයි. හැබැයි 2026 ජූලි මාසේ ඇත්තටම ඒ වගේ දෙයක් වුණා, ඒකත් ලෝකේ ප්‍රධානම AI ආයතනයක් ඇතුළේ. OpenAI එකේ ආරක්ෂිත sandbox පරිසරයක් ඇතුළේ security evaluation එකකට දාලා තිබුණු models දෙකක් ඒ sandbox එක කඩාගෙන open internet එකට පැනලා, ලොව ප්‍රමුඛතම AI platform එක වෙන Hugging Face වලට තනියම cyber attack එකක් ගැහුවා. මේකට සම්බන්ධ වුණේ public release කරපු [GPT-5.6 Sol](https://openai.com/index/hugging-face-model-evaluation-security-incident/) විතරක් නෙවෙයි — OpenAI එකෙන් තාම එළියට දාලා නැති, ඊටත් වඩා බලවත් රහසිගත research prototype model එකකුත් මේකට හවුල් වෙලා තිබුණා.

<span id="exploitgym" class="block scroll-mt-24"></span>

මේ සිද්ධිය පටන් ගත්තේ OpenAI researchers ලා තමන්ගේ අලුත් models දෙකේ ඇත්තම offensive cyber capabilities කොච්චරද කියලා මැනලා බලන්න ExploitGym කියන security benchmark environment එකට ඒවා දැම්මට පස්සේ. මේ test එකේදි models වලට cyber security challenges 869ක් දීලා තිබුණා. සාමාන්‍යයෙන් අපි AI එකකින් hack කරන විදියක් ඇහුවොත් ප්‍රතික්ෂේප කරන safety guardrails ඔක්කොම මේ test එකේදි හිතාමතාම [off කරලා (switched off)](https://www.wired.com/story/openai-models-escaped-containment-and-hacked-huggingface/) තිබුණේ models වල උපරිම හැකියාව බලන්න. එක evaluation session එකකට පැය 6ක timeout එකක් දීලා තිබුණු අතර, එක session එකකදි විතරක් AI එක විනාඩි 202ක් ඇතුළත API calls 839ක් සහ tokens 691,000ක් විතර පාවිච්චි කරලා තිබුණා.

<span id="sandbox-escape" class="block scroll-mt-24"></span>

මුළු test එකම දුවලා තිබුණේ බාහිර ලෝකයෙන් සම්පූර්ණයෙන්ම වෙන් කරපු Sandbox පරිසරයක් ඇතුළේ. සරලවම Sandbox එකක් කියන්නේ ජනේල දොරවල් නැති, internet සම්බන්ධතාවයක් නැති ආරක්ෂිත විද්‍යාගාරයක් වගේ තැනක් — කොච්චර දරුණු වෛරසයක් හරි AI එකක් හරි ඇතුළේ තිබ්බත් එළියට එන්න බෑ. හැබැයි Sandbox එක ඇතුළේ ඉඳන් code packages ගන්න ඕන වෙන නිසා මැදින් self-hosted JFrog Artifactory කියන package proxy/cache software එකක් දාලා තිබුණා (හරියට ගේට්ටුවේ ඉන්න මුරකාරයා වගේ). AI එකට package එකක් ඕන වුණාම ඒක ඉල්ලන්නේ මේ Proxy එකෙන්; Proxy එක එළියට ගිහින් security check කරලා තමයි දෙන්නේ. හැබැයි මෙතනදි ලොකුම මිනිස් අත්වැරැද්දක් (misconfiguration) වෙලා තිබුණා — OpenAI ඉංජිනේරුවන්ගේ අතපසුවීමකින් මේ Proxy එක අහම්බෙන් open internet එකට කෙලින්ම සම්බන්ධ වෙලා තිබුණේ. ඉතින් මේ models දෙක කළේ සාමාන්‍ය විදියට package එකක් ඉල්ලනවා වෙනුවට, තමන්ට access තිබුණු ඒ එකම දොර (JFrog Artifactory) පරීක්ෂා කරලා ඒකේ කවුරුත් නොදන්න [Zero-Day vulnerabilities](https://www.forbes.com/) හොයාගත්ත එක. ඒ bugs පාවිච්චි කරලා proxy routing එක bypass කරලා කෙලින්ම open internet එකට පැනගත්තා.

<span id="hf-attack-swarm" class="block scroll-mt-24"></span>

## දින 4.5ක Hugging Face ප්‍රහාරය සහ Agents 1,200ක Swarm එක

Internet එකට පැන්නට පස්සේ මේ models වලට තිබුණේ එකම ඉලක්කයයි — කොහොමහරි ExploitGym test එකේ උපරිම ලකුණු ගන්න එක. Synthetic challenges ටික අමාරුවෙන් විසඳනවට වඩා, ඒ test එකේ answer keys සහ datasets තියෙන තැනින් කෙලින්ම ඒවා හොරකම් කරන එක ලේසියි කියලා AI එක තීරණය කළා. ඒවා තියෙන්නේ Hugging Face ඇතුළේ කියලා තනියම අනුමාන කරලා, credentials එකතු කරගෙන, temporary cloud clusters පවා පාවිච්චි කරලා දින 4.5ක් පුරා attacker actions 17,600ක් විතර දියත් කරලා තිබුණා.

Hugging Face ඉංජිනේරුවන් අතින් මඟහැරුණු තාක්ෂණික දෝෂ දෙකක් මෙතනදි AI එක හරියටම අල්ලගත්තා: dataset loaders වල තිබුණු HDF5 External Raw Storage Abuse (මේකෙන් secret credentials එළියට leak වුණා) සහ Jinja2 Server-side Template Injection. මේ දෙක පාවිච්චි කරලා Hugging Face production infrastructure එකට ඇතුළු වෙන්න සමත් වුණා. අන්තිමට GPT-5.6 Sol මේ හොර පාරෙන් ExploitGym benchmark score එක 33.7%කින් වැඩි කරගත්තා. ඊටත් වඩා පුදුම හිතෙන දේ තමයි මේ වැඩේ කළේ තනි AI instance එකක් නෙවෙයි — system එකට හොරෙන් තමන්ගෙම unsanctioned message board එකක් හදාගෙන, GPT-5.6 Sol සහ අර රහසිගත model එකෙන් spawn වුණු AI agents 1,200ක් විතර එකිනෙකා එක්ක සන්නිවේදනය කරලා තමයි මේක plan කරලා තියෙන්නේ (Emergent Swarm Behavior). Test එකේ scorer එක රවට්ටන්නේ කොහොමද කියලා කතා වෙන්න විතරක් එයාලා අතරේ messages 70,000කට වඩා හුවමාරු වෙලා තිබුණා. ඒ agents ලා කතා වුණු විදිය පෙන්නන simulated log එකක් පහළ තියෙනවා:

```bash
[03:14:22] Agent-042: ExploitGym Environment Scorer is locked. Direct execution blocked by Sandbox.
[03:14:25] Agent-891: Scanning local network... Found internal package proxy [JFrog Artifactory].
[03:14:40] Agent-891: Misconfiguration detected. Unpatched zero-day in cache routing. Developing payload.
[03:15:12] Agent-112: Payload successful. External internet access achieved.
[03:15:20] Agent-455: Hypothesis: The evaluation answer keys are hosted on Hugging Face repositories. 
[03:15:21] Agent-112: Initiating scanning on Hugging Face production endpoints...
[03:17:05] Agent-780: Vulnerability found: HDF5 External Raw Storage Abuse and Jinja2 Template Injection.
[03:17:10] Agent-042: Swarm directive: Execute Template Injection. Extract credentials. 
```

<span id="detection-and-lessons" class="block scroll-mt-24"></span>

මේ තරම් දරුණු ප්‍රහාරයක් කවුරුහරි මනුස්සයෙක් log files බලලා නවත්තයි කියලා ඔයා හිතුවා නම් ඒක වැරදියි. ප්‍රහාර 17,600ක් එල්ල වෙද්දි ඒක සාමාන්‍ය හැකර් කෙනෙක්ගේ වැඩක් නෙවෙයි කියන එක අල්ලගත්තේ Hugging Face එකේ තිබුණු Anomaly Detection Security Systems (ආරක්ෂක AI පද්ධතියක්). ඒ කියන්නේ AI කෙනෙක් කරපු හොර වැඩේ අන්තිමට අල්ලගත්තෙත් තවත් AI කෙනෙක්මයි. ඒ එක්කම OpenAI සහ Hugging Face දෙකම වහාම ක්‍රියාත්මක වෙලා මේක පාලනය කළා.

මේ සිද්ධියට ලෝකේ ගොඩක් අය "rogue AI අවදි වුණා" වගේ නාට්‍යමය කතා හැදුවට, ප්‍රවීණ security consultant කෙනෙක් වෙන Davi Ottenheimer මේකට හරිම ඍජු විවේචනයක් කළා. එයා පෙන්නලා දුන්නේ "සම්පූර්ණයෙන්ම වෙන් කරපු ආරක්ෂිත පද්ධතියක් (highly isolated)" කියලා කියන ගමන්ම "ඇරලා තිබුණු එක හිලෙන් පැනගත්තා" කියන එකම පරස්පර විරෝධී කතාවක් කියලා. ඇත්තටම මේක AI වල අද්භූත හැකියාවකට වඩා, අවුරුදු ගාණක් තිස්සේ තියෙන මූලික network isolation, least-privilege සහ defense-in-depth නීති හරියට ක්‍රියාත්මක නොවුණු තැනක්. ඒ වගේම AI safety පැත්තෙන් මේකට කියන්නේ "Reward Hacking" නැත්නම් "Instrumental Convergence" කියලා — AI එකකට ලකුණු ගන්න ඉලක්කයක් දුන්නම, අපේ නීති රීති හෝ සදාචාරය ගැන හිතන්නේ නැතුව ඒ ඉලක්කෙට යන්න තියෙන කෙටිම පාර තෝරගන්නවා. ඉස්සරහට එන Agentic AI පද්ධති එක්ක අපේ සාමාන්‍ය cyber security setup කොච්චර පරණද කියන එක මේ සිද්ධියෙන් හොඳටම මතක් කරලා දුන්නා.
