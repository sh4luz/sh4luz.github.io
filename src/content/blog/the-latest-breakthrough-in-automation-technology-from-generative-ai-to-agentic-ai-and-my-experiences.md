---
title: "The latest breakthrough in automation technology from Generative AI to Agentic AI and my experiences"
description: "කෘතිම බුද්ධියේ ඊළඟ විප්ලවය වන Agentic AI, Antigravity සහ MCP සර්වර්ස් ක්‍රියා කරන ආකාරයත්, කිසිදු පිරිවැයකින් තොරව Local Machine එකක මෙය අත්හදා බලන ආකාරයත් සරලව. ⚡"
date: "2026-06-03T10:50:39.659Z"
coverImage: ""
keywords: "Antigravity, Agentic AI, MCP,shaluka blogs, Generative AI"
aiDesc: "Exploring the next revolution in artificial intelligence: the shift from Generative AI to Agentic AI. This post details personal experiences with autonomous AI agents, Antigravity, Model Context Protocol (MCP) servers, and how to run them locally for free."
audio: "/assets/audio/the-latest-breakthrough-in-automation-technology-from-generative-ai-to-agentic-ai-and-my-experiences.mp3"
audioLabel: "Listen to this article"
audioAi: true
toc:
  - id: "gen-vs-agentic"
    label: "Generative AI vs. Agentic AI"
  - id: "my-experiences"
    label: "Gemini CLI සිට Antigravity දක්වා"
  - id: "llm-and-mcp"
    label: "LLM + MCP Servers"
  - id: "local-models"
    label: "Local Machine එකේ නොමිලේ run කරන විදිය"
draft: false
notify: true
---

මෑතක ඉඳන් මගේ වැඩිපුරම අවධානය ගියේ Agentic AI පැත්තට. අපි එදිනෙදා පාවිච්චි කරන ChatGPT, Claude, Gemini වගේ සාමාන්‍ය chat tools එක්ක වැඩ කරද්දි එක තැනකදි හොඳටම දැනෙන සීමාවක් තියෙනවා — ඒවා කරන්නේ අපි දෙන prompt එකකට text උත්තරයක් දෙන එක විතරයි. හිතන්න ඔයා ලොකු code project එකක වැඩ කරනවා කියලා. Terminal එකේ error එකක් ආවොත් අපි ඒක copy කරලා browser එකේ තියෙන chat box එකට paste කරන්න ඕනේ, එතනින් එන fix එක ආයෙ copy කරලා IDE එකට දාලා run කරන්න ඕනේ, ඒකෙන් තව error එකක් ආවොත් ආයෙත් ඒකම කරන්න ඕනේ. පොඩි script එකකට මේක අවුලක් නැති වුණාට, files දහස් ගාණක් තියෙන project එකක මේ copy-paste වැඩේ කරද්දි වෙලාවත් නාස්ති වෙනවා, වැඩේත් එපා වෙනවා.

<span id="gen-vs-agentic" class="block scroll-mt-24"></span>

Agentic AI වෙනස් වෙන්නේ අන්න එතනින්. සාමාන්‍ය Generative AI වගේ අපි අහන හැම ප්‍රශ්නෙටම ප්‍රතිචාර දක්වන (reactive) විදිය වෙනුවට, අපි අවසාන ඉලක්කය (goal) දුන්නම ඒකට ඕන පියවර ටික තනියම plan කරලා, terminal, browser, file system, APIs පාවිච්චි කරලා, වැරදුණොත් තනියම ඒක දැකලා හදාගෙන ඉස්සරහට යන [Autonomous Agent කෙනෙක්](https://www.ibm.com/think/insights/ai-agents) විදියට තමයි මේක වැඩ කරන්නේ.

| ලක්ෂණය | Generative AI | Agentic AI |
| :--- | :--- | :--- |
| වැඩ කරන විදිය | Reactive (අහන ප්‍රශ්නෙට විතරක් උත්තර දෙනවා) | Proactive (goal එකට යන්න තනියම plan කරනවා) |
| අපේ මැදිහත්වීම | හැම පියවරටම අලුත් prompt එකක් දෙන්න ඕනේ | අවසාන ඉලක්කය දුන්නම ඇති |
| Tools පාවිච්චිය | බාහිර tools වලට access සීමිතයි | Terminal, Browser, File System, APIs තනියම handle කරනවා |
| වැරදි හදාගැනීම | වැරදුණොත් අපි පෙන්නලා දෙන්න ඕනේ | Self-Reflection (තනියම error එක දැකලා fix කරනවා) |

![123.png](/assets/blog-images/1780483044522-123.png)

<span id="my-experiences" class="block scroll-mt-24"></span>

අර copy-paste කරදරෙන් බේරෙන්න මම මුලින්ම try කළේ Gemini CLI සහ Claude Code CLI වගේ terminal එක ඇතුළෙම දුවන tools. සාමාන්‍ය වෙබ් අඩවියක් හදාගන්න, files edit කරගන්න ඒවා හොඳටම වැඩ කළා. හැබැයි ඇත්තම Agentic feel එක මට ආවේ Google එකේ Antigravity v1.19 සහ ඊට පස්සේ ආපු versions පාවිච්චි කරන්න ගත්තම. මම සාමාන්‍යයෙන් දවසක් අරන් කරන වැඩ ඊට වඩා 4–5 ගුණයක් ඉක්මනට ඉවර කරගන්න මේකෙන් පුළුවන් වුණා. වැඩක් බාර දුන්නම මැදදි 500 Server Error එකක් ආවත් agent නවතින්නේ නෑ — මුළු codebase එකම trace කරලා බලලා ඒ error එක තනියම fix කරනවා. මට වැඩියෙන්ම හිතට වැදුණු දේ තමයි web app එකක් හදද්දි agent තනියම code එක ලියලා, browser tool එකෙන් Chrome open කරලා ඒක live test කරන එක. UI එකේ අවුලක් තියෙනවා කිව්වොත් බ්‍රවුසර් එක ඇතුළේ virtual mouse, keyboard පාවිච්චි කරලා (Computer Use API වගේ) අදාළ තැන් click කරලා බලලා, layout එකේ තියෙන bug එක හොයාගෙන auto fix කරනවා. මෑතකදි ආපු Antigravity 2.0 විදි දෙකකට එනවා: එකක් coding නොදන්න කෙනෙක්ට වුණත් terminal එකක්වත් code එකක්වත් නොපෙනී තමන්ට ඕන දේ කිව්වම සම්පූර්ණ product එකම හදාගන්න පුළුවන් Fire-and-Forget mode එක, අනිත් එක developers ලට තමන් code කරන අතරෙම AI එකත් එක්ක එකට වැඩ කරන්න පුළුවන් Antigravity IDE (Human-in-the-Loop) එක.

<span id="llm-and-mcp" class="block scroll-mt-24"></span>

## මේක ඇතුළේ වැඩ කරන්නේ කොහොමද? (LLM + MCP)

Agentic AI එකක් තේරුම් ගන්න ලේසිම විදිය තමයි ඒක virtual ශරීරයක් වගේ හිතන එක. ඒ ශරීරයට හිතන්න "මොළයක්" ඕනේ — ඒ තැන ගන්නේ Claude, Gemini වගේ Large Language Models. හැබැයි මොළේට විතරක් එළියේ ලෝකේ එක්ක වැඩ කරන්න බෑ, අත් කකුල් විදියට බාහිර tools සම්බන්ධ කරන්න පොදු ක්‍රමයක් ඕනේ. කලින් තිබුණු ප්‍රශ්නේ තමයි හැම tool එකකටම, හැම API එකකටම වෙන වෙනම custom integrations ලියන්න වුණු එක. අන්න ඒක විසඳන්න තමයි Anthropic එකෙන් [MCP (Model Context Protocol)](https://modelcontextprotocol.io/introduction) කියන open standard එක හඳුන්වා දුන්නේ — ගොඩක් අය මේකට කියන්නේ "AI වල USB-C එක" කියලා. එකපාරක් MCP server එකක් හැදුවම ඒක support කරන ඕනම AI client එකකට අපේ පරිගණකයේ tools, databases, APIs ඔක්කොම ආරක්ෂිතව දෙපැත්තටම සන්නිවේදනය වෙන විදියට connect කරන්න පුළුවන්. ඊමේල් වලට auto reply දාන එක, social media posts schedule කරන එක, docs හදන එක වගේ වැඩ වචන කීපයකින් කිව්ව ගමන් කරන්න පුළුවන් වෙන්නේ මේ MCP නිසයි.

මේ වැඩේ තව ලේසි කරගන්න මම එදිනෙදා පාවිච්චි වෙන commands 90කට වඩා තියෙන Custom Python MCP Server එකක් හදලා GitHub එකේ open source දැම්මා: [sh4luz/Custom-MCP](https://github.com/sh4luz/Custom-MCP). LLM එකයි MCP servers යි අතර data යන විදිය බලාගන්න පහළ simulator එක try කරලා බලන්න:

```widget
<div id="mcp-simulator-container" style="display: flex; justify-content: center; width: 100%; margin: 30px 0;">
  <div class="mcp-widget-box" style="width: 100%; max-width: 850px; background-color: #0f172a; border-radius: 15px; box-shadow: 0 15px 35px rgba(0,0,0,0.3); padding: 25px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; border: 1px solid #334155;">
    
    <div class="mcp-header" style="text-align: center; margin-bottom: 25px; border-bottom: 1px solid #1e293b; padding-bottom: 15px;">
      <h2 style="margin: 0; color: #f8fafc; font-size: 26px; font-weight: 800;">⚡ Agentic AI & MCP Architecture Simulator</h2>
      <p style="margin: 8px 0 0; color: #94a3b8; font-size: 15px;">පහත බොත්තම් ක්ලික් කර, MCP සර්වර් හරහා AI Agentic බාහිර මෙවලම් හසුරුවන ආකාරය සජීවීව නරඹන්න.</p>
    </div>

    <div style="display: flex; flex-wrap: wrap; gap: 25px;">
      
      <!-- Animation Canvas -->
      <div style="flex: 1.3; min-width: 300px; display: flex; flex-direction: column; align-items: center; background: #020617; padding: 15px; border-radius: 12px; border: 1px dashed #475569;">
        <canvas id="mcp-canvas" width="460" height="300" style="background-color: #020617; border-radius: 8px; max-width: 100%; height: auto;"></canvas>
        <div id="status-badge" style="margin-top: 15px; background: #38bdf8; color: #0f172a; padding: 6px 18px; border-radius: 20px; font-size: 13px; font-weight: bold; letter-spacing: 0.5px; text-transform: uppercase;">පද්ධතිය සූදානම් (System Idle)</div>
      </div>

      <!-- Control Panel -->
      <div style="flex: 1; min-width: 250px; display: flex; flex-direction: column; justify-content: center;">
        <h4 style="margin-top: 0; color: #f1f5f9; font-size: 16px; margin-bottom: 15px; border-bottom: 2px solid #1e293b; padding-bottom: 10px;">විධාන ක්‍රියාත්මක කරන්න (Trigger Commands)</h4>
        
        <div style="display: flex; flex-direction: column; gap: 12px;">
          <button onclick="triggerMcpAction('email')" style="padding: 12px; background-color: #1e293b; color: #38bdf8; border: 1px solid #38bdf8; border-radius: 8px; cursor: pointer; font-weight: bold; font-size: 14px; text-align: left; transition: all 0.2s; display: flex; justify-content: space-between; align-items: center;">
            <span>📧 Auto Email Reply</span>
            <span style="font-size: 11px; background: rgba(56,189,248,0.1); padding: 2px 6px; border-radius: 4px;">Run MCP</span>
          </button>
          
          <button onclick="triggerMcpAction('code')" style="padding: 12px; background-color: #1e293b; color: #4ade80; border: 1px solid #4ade80; border-radius: 8px; cursor: pointer; font-weight: bold; font-size: 14px; text-align: left; transition: all 0.2s; display: flex; justify-content: space-between; align-items: center;">
            <span>💻 Self-Correct Code Error</span>
            <span style="font-size: 11px; background: rgba(74,222,128,0.1); padding: 2px 6px; border-radius: 4px;">Antigravity Mode</span>
          </button>
          
          <button onclick="triggerMcpAction('social')" style="padding: 12px; background-color: #1e293b; color: #f472b6; border: 1px solid #f472b6; border-radius: 8px; cursor: pointer; font-weight: bold; font-size: 14px; text-align: left; transition: all 0.2s; display: flex; justify-content: space-between; align-items: center;">
            <span>📱 Automated Social Post</span>
            <span style="font-size: 11px; background: rgba(244,114,182,0.1); padding: 2px 6px; border-radius: 4px;">90+ Commands</span>
          </button>
        </div>

        <div id="log-box" style="margin-top: 20px; background: #1e293b; padding: 12px; border-radius: 8px; height: 80px; overflow-y: auto; font-size: 12px; color: #cbd5e1; border-left: 3px solid #38bdf8;">
          <strong>System Log:</strong><br><span id="log-text">Awaiting user action... Select a trigger above.</span>
        </div>
      </div>
    </div>

  </div>
</div>

<script>
  (function() {
    const canvas = document.getElementById('mcp-canvas');
    const ctx = canvas.getContext('2d');
    const statusBadge = document.getElementById('status-badge');
    const logText = document.getElementById('log-text');
    
    // Nodes positions
    const nodes = {
      llm: { x: 230, y: 150, label: 'LLM Brain', color: '#a855f7' },
      mcp: { x: 230, y: 50, label: 'Custom MCP', color: '#38bdf8' },
      terminal: { x: 60, y: 150, label: 'Terminal', color: '#4ade80' },
      email: { x: 400, y: 150, label: 'Gmail API', color: '#f59e0b' },
      browser: { x: 230, y: 250, label: 'Chromium', color: '#f472b6' }
    };

    let animationId = null;
    let packet = { x: 0, y: 0, targetX: 0, targetY: 0, progress: 1, color: '#fff' };
    let activeConnections = [];

    function drawSystem() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw Connections
      ctx.lineWidth = 2;
      Object.keys(nodes).forEach(key => {
        if(key !== 'llm') {
          ctx.strokeStyle = activeConnections.includes(key) ? nodes[key].color : '#334155';
          ctx.beginPath();
          ctx.moveTo(nodes.llm.x, nodes.llm.y);
          ctx.lineTo(nodes[key].x, nodes[key].y);
          ctx.stroke();
        }
      });

      // Draw Packet Flow
      if(packet.progress < 1) {
        packet.progress += 0.03;
        packet.x = nodes.llm.x + (packet.targetX - nodes.llm.x) * packet.progress;
        packet.y = nodes.llm.y + (packet.targetY - nodes.llm.y) * packet.progress;
        
        ctx.fillStyle = packet.color;
        ctx.beginPath();
        ctx.arc(packet.x, packet.y, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Nodes
      Object.keys(nodes).forEach(key => {
        const n = nodes[key];
        ctx.fillStyle = n.color;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 16, 0, Math.PI * 2);
        ctx.fill();

        // Node text
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(n.label, n.x, n.y - 22);
      });
    }

    function animate() {
      drawSystem();
      animationId = requestAnimationFrame(animate);
    }
    
    animate();

    window.triggerMcpAction = function(type) {
      if(type === 'email') {
        statusBadge.innerText = "MCP: Email processing";
        statusBadge.style.backgroundColor = '#f59e0b';
        logText.innerHTML = "Executing command...<br>LLM analyzed request -> Routing via Custom MCP -> Triggering Gmail API to reply.";
        activeConnections = ['mcp', 'email'];
        sendPacket(nodes.email.x, nodes.email.y, '#f59e0b');
      } 
      else if(type === 'code') {
        statusBadge.innerText = "AGENT: Debugging Layout";
        statusBadge.style.backgroundColor = '#4ade80';
        logText.innerHTML = "Antigravity Active...<br>Opening virtual Chromium instance -> Running Code Base via Terminal -> Fixing 500 error.";
        activeConnections = ['terminal', 'browser'];
        sendPacket(nodes.terminal.x, nodes.terminal.y, '#4ade80');
        setTimeout(() => { sendPacket(nodes.browser.x, nodes.browser.y, '#f472b6'); }, 400);
      }
      else if(type === 'social') {
        statusBadge.innerText = "MCP: Scheduling Post";
        statusBadge.style.backgroundColor = '#f472b6';
        logText.innerHTML = "Custom python automation active...<br>Scanning scheduler config -> Executing autonomous webhook command successfully.";
        activeConnections = ['mcp', 'browser'];
        sendPacket(nodes.mcp.x, nodes.mcp.y, '#38bdf8');
      }
    };

    function sendPacket(tx, ty, color) {
      packet = { x: nodes.llm.x, y: nodes.llm.y, targetX: tx, targetY: ty, progress: 0, color: color };
    }
  })();
</script>
```
![34434.png](/assets/blog-images/1780483241595-34434.png)

<span id="local-models" class="block scroll-mt-24"></span>

## සල්ලි නොගෙවා Local Machine එකේ run කරන විදිය

ගොඩක් අය තාමත් හිතන්නේ මේ වගේ agentic workflows try කරන්න නම් ලොකු API bills ගෙවන්න ඕනේ කියලා. හැබැයි open-weights models දැන් ඇවිත් තියෙන මට්ටමත් එක්ක, සතයක්වත් වියදම් නොකර තමන්ගේම laptop හෝ desktop එකේ මේවා run කරන්න පුළුවන්. [LM Studio](https://lmstudio.ai/) වගේ desktop app එකකින් Llama 3.3, Gemma 4, Qwen 3, DeepSeek-R1 වගේ models කෙලින්ම download කරලා, local API server එකක් විදියට run කරලා MCP servers එක්ක connect කරන්න පුළුවන්. මේකේ ලොකුම වාසිය සල්ලි ඉතුරු වෙන එක විතරක් නෙවෙයි — අපේ code, documents, personal data කිසිම cloud server එකකට යන්නේ නැති නිසා privacy එක 100%ක්ම තමන්ගේ අතේ තියෙනවා. ඒ වගේම පරිගණක වලට විතරක් නෙවෙයි, ෆෝන් වලටත් Google එකේ LiteRT runtime එක උඩ දුවන AI Edge Gallery වගේ apps වලින් internet සම්බන්ධතාවයක්වත් නැතුව Thinking Mode, Agent Skills, audio transcription වගේ දේවල් device එක ඇතුළෙම run කරලා බලන්න පුළුවන්.

Local models ගැන කතා කරද්දි Google DeepMind එකෙන් නිකුත් කරපු [Gemma 4](https://ai.google.dev/gemma) පවුල ගැන කියන්නම ඕනේ. ෆෝන් වලට හරියන E2B, E4B වගේ පොඩි sizes වල ඉඳන් workstations වලට හරියන 26B MoE, 31B වගේ ලොකු versions වෙනකම්ම මේක එනවා (ලොකු versions වල 256K context window එකක් සහ configurable thinking mode පවා තියෙනවා). මට වැඩියෙන්ම වටින්නේ Gemma 4 වල native Vision support තියෙන එක — ඒ කියන්නේ cloud API එකක් නැතුව, තමන්ගේම machine එකේ දුවන local agent කෙනෙක්ට වුණත් computer screen එක දිහා බලලා තීරණ ගන්න පුළුවන්.

අපි හැම පොඩි පියවරටම prompt දිදී හිටපු කාලේ ටික ටික ඉවර වෙලා, අවසාන ඉලක්කය දුන්නම AI එක තනියම වැඩේ කරන තැනට දැන් ඇවිත් තියෙනවා. ඔයත් Antigravity හරි local agents හරි try කරලා තියෙනවා නම්, නැත්නම් මගේ GitHub MCP server එක පාවිච්චි කරලා බැලුවා නම් අදහස් පහළින් comment කරන්න.