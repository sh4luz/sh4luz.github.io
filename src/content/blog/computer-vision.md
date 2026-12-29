---
title: "👀 Computer Vision ගැන සරලව"
description: "Computer Vision මඟින් ඡායාරූප සහ වීඩියෝ විශ්ලේෂණය කිරීමට පරිගණක පුහුණු කරන ආකාරය පිළිබඳ සරල හැඳින්වීමකි."
date: "2026-06-02T02:43:42.183Z"
coverImage: ""
keywords: "shaluka blog, blog, Vision, Computer Vision, Computer Vision blog, Computer Vision blog sinhala"
aiDesc: "An easy-to-understand introduction to Computer Vision. It explains how computers are trained to process, analyze, and understand images and videos using artificial intelligence and machine learning algorithms."
audio: "/assets/audio/computer-vision.mp3"
audioLabel: "Listen to this article"
audioAi: true
toc:
  - id: "how-computers-see"
    label: "කම්පියුටර් එකක් ෆොටෝ එකක් දකින හැටි"
  - id: "cv-simulator"
    label: "Interactive Simulator"
  - id: "cv-tasks"
    label: "Classification, Detection & Segmentation"
  - id: "how-models-learn"
    label: "CNN, ImageNet සහ එදිනෙදා භාවිතය"
draft: false
notify: true
---

AI ගැන කතා කරද්දි මට ගොඩක්ම interest හිතුණු ක්ෂේත්‍රයක් තමයි Computer Vision. අපි උදේ නැගිටලා වටපිට බලද්දි ඇස් දෙකට පේන දේවල් අඳුරගන්න මොළයට යන්නේ මිලි තත්පර ගාණක්. කිසිම මහන්සියක් නැතුව පාරේ යන වාහනයක්, ගහක ඉන්න කුරුල්ලෙක්, යාලුවෙක්ගේ මූණක් අපි දැක්ක ගමන් අඳුරගන්නවා. ඒක අපිට කොච්චර සරලද කිව්වොත් ඒක පිටිපස්සේ මොළය කොච්චර ලොකු වැඩක් කරනවද කියලවත් අපිට දැනෙන්නේ නෑ. හැබැයි 0 සහ 1 විතරක් තේරෙන කම්පියුටර් එකකට මේ ලෝකේ පේන්නේ කොහොමද? ෆෝන් එකේ Face ID එකෙන් කළුවරේ වුණත් ඔයාව හරියටම අඳුරගන්නේ කොහොමද, Tesla වගේ වාහන රියදුරෙක් නැතුව පාරේ යද්දි ඉස්සරහින් පනින බල්ලෙක්ව බේරගන්නේ කොහොමද?

![](https://www.shutterstock.com/image-photo/eye-smart-contact-lens-website-600nw-2515818959.jpg)
<sub><a href="https://www.shutterstock.com/image-photo/eye-smart-contact-lens-website-600nw-2515818959.jpg">Source Image</a></sub>

<span id="how-computers-see" class="block scroll-mt-24"></span>

තාක්ෂණිකව ගත්තොත් Computer Vision කියන්නේ [ඩිජිටල් ෆොටෝ, වීඩියෝ සහ live camera feeds වලින් අර්ථවත් තොරතුරු තේරුම් ගන්න කම්පියුටර් වලට උගන්වන AI ක්ෂේත්‍රය](https://www.ibm.com/topics/computer-vision). අපිට ඇස් දෙකයි මොළයයි තියෙනවා වගේ, කම්පියුටර් එකකට පෙනීම දෙන්න පාවිච්චි කරන්නේ ඩිජිටල් කැමරා සහ Machine Learning / Deep Learning algorithms. හැබැයි ඇහැකට වඩා කම්පියුටර් එකක් ෆොටෝ එකක් දිහා බලන විදිය හරිම වෙනස්. අපි ලස්සන මලක ෆොටෝ එකක් දැක්කම අපිට පේන්නේ පාටයි හැඩයයි, ඒත් කම්පියුටර් එකකට ඒ ෆොටෝ එක පේන්නේ ඉලක්කම් ගොඩක් විදියට විතරයි.

ඔයා ෆොටෝ එකක් උපරිමයට zoom කරලා බැලුවොත් ඒක හැදිලා තියෙන්නේ පොඩි හතරැස් කොටු දහස් ගාණකින් කියලා පේනවා — අන්න ඒවට තමයි Pixels කියන්නේ. කම්පියුටර් එක කරන්නේ මේ හැම pixel එකකම තියෙන පාට RGB (Red, Green, Blue) අගයන් තුනකට කඩලා, 0 ඉඳන් 255 දක්වා ඉලක්කම් පිරුණු ලොකු වගුවක් (Matrix එකක්) විදියට කියවන එක. මෙතන 0 කියන්නේ සම්පූර්ණ කළු, 255 කියන්නේ සම්පූර්ණ සුදු. හිතලා බලන්න, 1080p HD ෆොටෝ එකක විතරක් pixels මිලියන 2කට වැඩියි — ඒ කියන්නේ RGB channels තුනත් එක්ක ඉලක්කම් මිලියන 6කට වඩා තියෙන වගුවක් දිහා බලලා "මේ ඉන්නේ පූසෙක්" කියලා කියන්න තමයි කම්පියුටර් එකට සිද්ධ වෙන්නේ.

![](/assets/blog-images/1779905079830-gemini-generated-image-cvh0wcvh0wcvh0wc.png)

<span id="cv-simulator" class="block scroll-mt-24"></span>

නිකන්ම කියවනවට වඩා කම්පියුටර් එකක් ෆොටෝ එකක් process කරන විදිය ඇස් දෙකෙන්ම බලාගන්න පහළින් Interactive Widget එකක් දාලා තියෙනවා. Filters මාරු කරලා කම්පියුටර් එකකට දාර (edges) පේන විදිය සහ pixels වලට කැඩෙන විදිය ඔයාටම try කරලා බලන්න.
```widget
<div id="cv-widget-container" style="display: flex; justify-content: center; width: 100%; margin: 30px 0;">
  <div class="cv-widget-box" style="width: 100%; max-width: 850px; background-color: #ffffff; border-radius: 15px; box-shadow: 0 15px 35px rgba(0,0,0,0.08); padding: 15px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; border: 1px solid #e9ecef;">
    
    <div class="cv-header" style="text-align: center; margin-bottom: 25px;">
      <h2 style="margin: 0; color: #1a202c; font-size: 28px; font-weight: 800;">🔍 Computer Vision Simulator</h2>
      <p style="margin: 8px 0 0; color: #718096; font-size: 16px;">පරිගණකයක ඇසින් ලෝකය දකින්න! පහතින් ඇති Filters ඔබා බලන්න.</p>
    </div>

    <div style="display: flex; flex-wrap: wrap; gap: 25px; margin-bottom: 20px;">
      
      <!-- Canvas Area -->
      <div style="flex: 1.2; min-width: 0; width: 100%; display: flex; flex-direction: column; align-items: center; background: #f7fafc; padding: 15px; border-radius: 12px; border: 1px dashed #cbd5e0;">
        <canvas id="cv-canvas" width="450" height="300" style="background-color: #fff; border-radius: 8px; max-width: 100%; height: auto; box-shadow: 0 4px 6px rgba(0,0,0,0.05);"></canvas>
        <div id="mode-badge" style="margin-top: 15px; background: #4299e1; color: white; padding: 5px 15px; border-radius: 20px; font-size: 14px; font-weight: bold; letter-spacing: 0.5px;">සාමාන්‍ය රූපය (Original)</div>
      </div>

      <!-- Controls Area -->
      <div style="flex: 1; min-width: 0; width: 100%; display: flex; flex-direction: column; justify-content: center;">
        <h4 style="margin-top: 0; color: #2d3748; font-size: 18px; margin-bottom: 15px; border-bottom: 2px solid #edf2f7; padding-bottom: 10px;">පෙරහන් (Filters) තෝරන්න</h4>
        
        <div style="display: flex; flex-direction: column; gap: 10px;">
          <button onclick="applyFilter('original')" style="padding: 12px; background-color: #3182ce; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold; font-size: 15px; line-height: 1.4; height: auto; transition: all 0.2s; box-shadow: 0 2px 4px rgba(49, 130, 206, 0.4);">🖼️ Original (සාමාන්‍ය දර්ශනය)</button>
          
          <button onclick="applyFilter('grayscale')" style="padding: 12px; background-color: #718096; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold; font-size: 15px; line-height: 1.4; height: auto; transition: all 0.2s; box-shadow: 0 2px 4px rgba(113, 128, 150, 0.4);">⚫ Grayscale (වර්ණ ඉවත් කිරීම)</button>
          
          <button onclick="applyFilter('edges')" style="padding: 12px; background-color: #38a169; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold; font-size: 15px; line-height: 1.4; height: auto; transition: all 0.2s; box-shadow: 0 2px 4px rgba(56, 161, 105, 0.4);">📐 Edge Detection (දාර හඳුනාගැනීම)</button>
          
          <button onclick="applyFilter('pixelate')" style="padding: 12px; background-color: #e53e3e; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold; font-size: 15px; line-height: 1.4; height: auto; transition: all 0.2s; box-shadow: 0 2px 4px rgba(229, 62, 62, 0.4);">👾 Pixelate (පික්සල් ලෙස දැකීම)</button>
        </div>

        <div id="slider-container" style="display: none; margin-top: 25px; background: #edf2f7; padding: 15px; border-radius: 8px;">
          <label for="cv-slider" style="font-weight: bold; color: #2d3748; display: block; margin-bottom: 10px; font-size: 14px;">පික්සල් ප්‍රමාණය වෙනස් කරන්න:</label>
          <input type="range" id="cv-slider" min="3" max="25" value="12" style="width: 100%; accent-color: #e53e3e;">
        </div>
      </div>
    </div>

  </div>
</div>

<script>
  (function() {
    const canvas = document.getElementById('cv-canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const modeBadge = document.getElementById('mode-badge');
    const sliderContainer = document.getElementById('slider-container');
    const slider = document.getElementById('cv-slider');
    
    let currentMode = 'original';
    let baseImage = new Image();
    
    // Create an attractive geometric base image for better demonstration
    function drawBaseImage() {
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = 450;
      tempCanvas.height = 300;
      const tCtx = tempCanvas.getContext('2d');
      
      // Sky
      tCtx.fillStyle = '#4299e1';
      tCtx.fillRect(0, 0, 450, 200);
      
      // Ground
      tCtx.fillStyle = '#48bb78';
      tCtx.fillRect(0, 200, 450, 100);
      
      // Road
      tCtx.fillStyle = '#718096';
      tCtx.beginPath();
      tCtx.moveTo(225, 200);
      tCtx.lineTo(50, 300);
      tCtx.lineTo(400, 300);
      tCtx.fill();

      // Road markings
      tCtx.strokeStyle = '#ffffff';
      tCtx.lineWidth = 4;
      tCtx.setLineDash([20, 20]);
      tCtx.beginPath();
      tCtx.moveTo(225, 200);
      tCtx.lineTo(225, 300);
      tCtx.stroke();
      tCtx.setLineDash([]);
      
      // Sun
      tCtx.fillStyle = '#ecc94b';
      tCtx.beginPath();
      tCtx.arc(380, 60, 40, 0, Math.PI * 2);
      tCtx.fill();
      
      // Simple Car (Red Box)
      tCtx.fillStyle = '#e53e3e';
      tCtx.fillRect(180, 210, 90, 40);
      tCtx.fillStyle = '#2d3748'; // Wheels
      tCtx.beginPath(); tCtx.arc(195, 250, 15, 0, Math.PI*2); tCtx.fill();
      tCtx.beginPath(); tCtx.arc(255, 250, 15, 0, Math.PI*2); tCtx.fill();
      tCtx.fillStyle = '#ebf8ff'; // Windows
      tCtx.fillRect(190, 190, 70, 20);

      baseImage.src = tempCanvas.toDataURL();
    }

    baseImage.onload = function() {
      resetCanvas();
    };
    
    drawBaseImage();

    function resetCanvas() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
    }

    window.applyFilter = function(mode) {
      currentMode = mode;
      resetCanvas();
      
      if(mode === 'original') {
        modeBadge.innerText = "සාමාන්‍ය රූපය (Original)";
        modeBadge.style.backgroundColor = "#4299e1";
        sliderContainer.style.display = 'none';
      } 
      else if(mode === 'grayscale') {
        modeBadge.innerText = "Grayscale (වර්ණ ඉවත් කිරීම)";
        modeBadge.style.backgroundColor = "#718096";
        sliderContainer.style.display = 'none';
        applyGrayscale();
      }
      else if(mode === 'edges') {
        modeBadge.innerText = "Edge Detection (දාර හඳුනාගැනීම)";
        modeBadge.style.backgroundColor = "#38a169";
        sliderContainer.style.display = 'none';
        applyEdgeDetection();
      }
      else if(mode === 'pixelate') {
        modeBadge.innerText = "Pixelation (පික්සල් දර්ශනය)";
        modeBadge.style.backgroundColor = "#e53e3e";
        sliderContainer.style.display = 'block';
        applyPixelate(slider.value);
      }
    };

    slider.addEventListener('input', function() {
      if(currentMode === 'pixelate') {
        resetCanvas();
        applyPixelate(this.value);
      }
    });

    function applyGrayscale() {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
        data[i] = avg; data[i + 1] = avg; data[i + 2] = avg;
      }
      ctx.putImageData(imageData, 0, 0);
    }

    function applyEdgeDetection() {
      applyGrayscale();
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const width = canvas.width;
      const height = canvas.height;
      const output = ctx.createImageData(width, height);
      const outData = output.data;
      
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const idx = (y * width + x) * 4;
          const right = ((y) * width + (x + 1)) * 4;
          const bottom = ((y + 1) * width + (x)) * 4;
          
          const diff = Math.abs(data[idx] - data[right]) + Math.abs(data[idx] - data[bottom]);
          const edgeVal = diff > 25 ? 255 : 0; // Sensitive threshold
          
          outData[idx] = edgeVal;
          outData[idx + 1] = edgeVal;
          outData[idx + 2] = edgeVal;
          outData[idx + 3] = 255;
        }
      }
      // Fill borders with black
      for(let i=0; i<outData.length; i+=4) {
          if(outData[i+3] === 0) {
              outData[i] = 0; outData[i+1] = 0; outData[i+2] = 0; outData[i+3] = 255;
          }
      }
      ctx.putImageData(output, 0, 0);
    }

    function applyPixelate(size) {
      size = parseInt(size);
      const w = canvas.width;
      const h = canvas.height;
      
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = Math.ceil(w / size);
      tempCanvas.height = Math.ceil(h / size);
      const tCtx = tempCanvas.getContext('2d');
      tCtx.drawImage(canvas, 0, 0, tempCanvas.width, tempCanvas.height);
      
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(tempCanvas, 0, 0, tempCanvas.width, tempCanvas.height, 0, 0, w, h);
    }
  })();
</script>
```
උඩ widget එකේ Edge detection දැම්මම කම්පියුටර් එක ෆොටෝ එකේ තියෙන දාර (කාර් එකේ හැඩය, පාරේ ඉරි) වෙන් කරලා අඳුරගන්න හැටි පේනවා ඇති. මුල් කාලේ Computer Vision models වල ඉඳන් අද තියෙන deep networks වෙනකම්ම රූපයක් තේරුම් ගන්න පටන් ගන්නේ මේ වගේ සරල දාර, කෙළවරවල් (corners) සහ හැඩතල අල්ලගෙන, ඊට පස්සේ ඒවා එකතු කරලා ඇහැක්, රෝදයක්, කාර් එකක් කියලා ඉහළ මට්ටමේ හැඩ හඳුනාගන්න එකෙන්.

<span id="cv-tasks" class="block scroll-mt-24"></span>

ෆොටෝ එකක් දුන්න ගමන් මිනිස්සු වගේ හැමදේම එකපාර තේරුම් ගන්න කම්පියුටර් එකකට බෑ. ඒ නිසා අපිට ඕන වැඩේ අනුව Computer Vision කාර්යයන් මට්ටම් කීපයකට බෙදෙනවා. මූලිකම දේ තමයි Image Classification — ෆොටෝ එකක් දීලා මේ ඉන්නේ බල්ලෙක්ද පූසෙක්ද කියලා ලේබල් එකක් දෙන එක (Google Photos වල "Dog" කියලා search කළාම බල්ලන්ගේ ෆොටෝ ටික විතරක් එන්නේ මේකෙන්). ඒත් පාරේ යන කාර් එකකට "මේ ෆොටෝ එකේ මනුස්සයෙක් ඉන්නවා" කියලා දැනගත්තට මදි, ඒ මනුස්සයා ඉන්නේ වමේද දකුණේද, කොච්චර ළඟින්ද කියලත් හරියටම දැනගන්න ඕනේ. අන්න එතනට තමයි Object Detection එන්නේ — ෆොටෝ එකේ තියෙන හැම වස්තුවක්ම අඳුරගෙන ඒ වටේට Bounding Box එකක් (හතරැස් රාමුවක්) අඳිනවා. Real-time වීඩියෝ වල වුණත් තත්පරේට රාමු ගාණක් ඇතුළේ මේක කරන්න තමයි [YOLO (You Only Look Once)](https://docs.ultralytics.com/) වගේ වේගවත් models අද ලෝකේ පුරාම පාවිච්චි වෙන්නේ.

![](https://media.licdn.com/dms/image/v2/D4E12AQE8w9lsMI9c7A/article-cover_image-shrink_600_2000/article-cover_image-shrink_600_2000/0/1739377720974?e=2147483647&v=beta&t=Un4xIHMnLQn1voUcA1Al7vX16g3ZMiby2RZ_nZSkijM)
<sub><a href="https://media.licdn.com/dms/image/v2/D4E12AQE8w9lsMI9c7A/article-cover_image-shrink_600_2000/article-cover_image-shrink_600_2000/0/1739377720974?e=2147483647&v=beta&t=Un4xIHMnLQn1voUcA1Al7vX16g3ZMiby2RZ_nZSkijM">Source Image</a></sub>

ඊටත් එහාට ගියහම Image Segmentation තියෙනවා. නිකන් හතරැස් කොටුවක් අඳින්නේ නැතුව, වස්තුවේ හරිම හැඩය pixel මට්ටමින්ම කපලා වෙන් කරගන්න එක තමයි මෙතනදි වෙන්නේ (Photoshop වල Background Removal හරි, [Meta එකේ Segment Anything Model (SAM)](https://segment-anything.com/) වගේ tools වලින් එක click එකෙන් ඕනම දෙයක් කපලා ගන්න එක හරි වැඩ කරන්නේ මේකෙන්). ඊට අමතරව Facial Recognition වලදි මූණේ ඇස් අතර දුර, නහයේ හැඩය, හකු රේඛාව වගේ ජ්‍යාමිතික ලක්ෂණ මැනලා ඒ කෙනා කවුද කියලා හරියටම අඳුරගන්නවා.

<span id="how-models-learn" class="block scroll-mt-24"></span>

## කම්පියුටර් එකක් මේවා ඉගෙනගන්නේ කොහොමද?

මේක හරියට පොඩි ළමයෙක්ට බල්ලෙක්ව අඳුරගන්න උගන්වනවා වගේ. අපි ළමයට "බල්ලෙක්ට කන් දෙකයි වලිගෙයි තියෙනවා" කියලා නිර්වචන කියාදෙන්නේ නෑනේ — එහෙම කිව්වොත් පූසෙක් දැක්කත් බල්ලෙක් කියලා රැවටෙනවා. ඒ වෙනුවට අපි ළමයට බල්ලන්ගේ ෆොටෝ කීපයක් පෙන්නලා "මේ බල්ලෙක්" කියනවා. ඊට පස්සේ ළමයාගේ මොළේ ඒ හැඩය අල්ලගෙන කවදාවත් දැකලා නැති බල්ලෙක් දැක්කත් අඳුරගන්නවා. කම්පියුටර් එකටත් කරන්නේ ඒකමයි — Convolutional Neural Networks (CNN) වගේ Deep Learning architectures පාවිච්චි කරලා බල්ලන්ගේ ෆොටෝ දහස් ගාණක් train කරන්න දුන්නම, ඒ network එක තනියම බල්ලන්ට ආවේණික රටා අල්ලගන්නවා.

එකම වෙනස තමයි පොඩි ළමයෙක්ට ෆොටෝ 5ක් 10ක් ඇති වුණාට, AI model එකකට හරියට ඉගෙනගන්න විශාල dataset එකක් ඕන වෙන එක. ඇත්තටම Computer Vision ක්ෂේත්‍රය අද තියෙන තැනට ගේන්න ලොකුම අඩිතාලම දැම්මේ Stanford විශ්වවිද්‍යාලයේ මහාචාර්ය [Fei-Fei Li](https://profiles.stanford.edu/fei-fei-li) ඇතුළු පිරිස හදපු [ImageNet](https://image-net.org/) කියන ලේබල් කරපු ෆොටෝ මිලියන ගාණක දත්ත ගබඩාව. 2012 දී AlexNet කියන CNN model එක ඒ ImageNet තරගය ලොකු වෙනසකින් දිනුවට පස්සේ තමයි මුළු ලෝකෙම Computer Vision පැත්තට හැරුණේ. (මේ ගැන ගැඹුරට ඉගෙනගන්න ආස කෙනෙක්ට Stanford එකේ [CS231n course එක](https://cs231n.stanford.edu/) තාමත් හොඳම මූලාශ්‍රයක්).

![](/assets/blog-images/1779905378107-gemini-generated-image-wbeb3bwbeb3bwbeb.png)

දැන් අපි නොදැනුවත්වම වගේ හැමදාම මේක පාවිච්චි කරනවා. Snapchat, Instagram, TikTok වල ඔළුව හරවද්දි filter එකත් ඒ එක්කම හරවන්නේ මූණේ ලක්ෂණ real-time track කරන නිසා. Tesla වගේ self-driving වාහන පාර, අනිත් වාහන, පදිකයෝ සහ traffic lights අඳුරගන්නේ Object Detection වලින්. Amazon Go වගේ cashier කෙනෙක් නැති කඩවල රාක්කෙන් බඩු ගද්දි කැමරා වලින් ඒක අඳුරගෙන auto බිල හැදෙනවා. හැබැයි කොච්චර දියුණු වුණත් සමහර සරල තැන් වලදි කම්පියුටර් හොඳටම පැටලෙන වෙලාවලුත් තියෙනවා — මේකට ප්‍රසිද්ධම උදාහරණය තමයි [Chihuahua බල්ලොන්වයි Blueberry Muffins වලයි වෙනස හොයාගන්න බැරි වුණු සිද්ධිය](https://www.freecodecamp.org/news/chihuahua-or-muffin-my-search-for-the-best-computer-vision-api-cbda4d6b425d/). බල්ලගේ ඇස් දෙකයි නහයයි මෆින් එකේ බ්ලූබෙරි ඇට තුනට ගොඩක් සමාන නිසා පරණ models වලට මේ දෙක හොඳටම පැටලුණා.

![](/assets/blog-images/1779905482073-gemini-generated-image-1psyi31psyi31psy.png)

දැන් තියෙන හොඳ datasets සහ අලුත් Vision Transformers වගේ architectures එක්ක ඒ වගේ වැරදීම් ගොඩක් අඩු වෙලා තියෙනවා. පිළිකා සෛල කලින් හඳුනාගන්න, වගාවන් වල රෝග අල්ලගන්න වගේ ඇත්තම වැඩ වලට දැනටමත් Computer Vision පාවිච්චි වෙනවා. Apple Vision Pro වගේ AR devices එක්ක මේක තව දියුණු වෙද්දි අපි තිරය දිහා බලන විදියම වෙනස් වෙයි කියලා මට හිතෙනවා. කවදා හරි කම්පියුටර් වලට මිනිස් ඇහැටත් වඩා හරියට ලෝකේ දකින්න පුළුවන් වෙයිද? ඔයාගේ අදහස පහළින් comment කරන්න.

---
*(ලිපිය ප්‍රයෝජනවත් නම් යාලුවොත් එක්ක share කරන්න.)*