---
title: "SimpleNN හරහා Traditional ML සහ Deep Learning අතර වෙනස"
description: "SimpleNN ව්‍යාපෘතිය හරහා Machine Learning සහ Deep Learning වල වෙනස ප්‍රායෝගිකව ඉගෙන ගනිමු."
date: "2026-05-26T01:08:49.650Z"
coverImage: ""
keywords: "aiml, Machine Learning, Deep Learning, SimpleNN, Neural Network"
aiDesc: "A practical comparison between Traditional Machine Learning and Deep Learning using the SimpleNN project. It explains neural networks, algorithms, and how AI models are trained from a practical coding perspective."
audio: "/assets/audio/simplenn-traditional-ml-deep-learning.mp3"
audioLabel: "Listen to this article"
audioAi: true
toc:
  - id: "traditional-ml"
    label: "සාම්ප්‍රදායික ML (TF-IDF + Naive Bayes)"
  - id: "deep-learning"
    label: "Deep Learning (Embeddings + Neural Network)"
  - id: "comparison"
    label: "Architecture සහ සංසන්දනය"
  - id: "dataset-and-run"
    label: "Dataset එක සහ Run කරන විදිය"
draft: false
notify: true
---

![Machine Learning & Deep Learning](https://s3.ap-southeast-1.amazonaws.com/files-scs-prod/public%2Fimages%2F1605842918803-AI+vs+ML+vs+DL.png)

AI පැත්තට අලුතින් එන ගොඩක් අයට මුලින්ම පැටලෙන තැනක් තමයි සාම්ප්‍රදායික Machine Learning (ML) සහ Deep Learning (DL) අතර ඇත්තටම තියෙන ප්‍රායෝගික වෙනස මොකක්ද කියන එක. Theory විදියට diagrams බලලා "Deep Learning කියන්නේ ML වලම කොටසක්" කියලා කටපාඩම් කළාට, ඇත්තටම එකම ප්‍රශ්නෙකට මේ දෙකෙන් code ලියලා බලනකම් ඒ වෙනස හරියට ඔළුවට යන්නේ නෑ. අනික ගොඩක් අය හිතාගෙන ඉන්නේ Deep Learning කියන්නේ හැමවෙලේම ML වලට වඩා හොඳ දෙයක් කියලා — හැබැයි පොඩි dataset එකකදි ඇත්තටම වෙන්නේ මොකක්ද කියලා code එක run කරලා බැලුවම තමයි තේරෙන්නේ. ඒ වෙනස කෙලින්ම අත්හදා බලන්න පුළුවන් වෙන්න තමයි මම [SimpleNN](https://github.com/sh4luz/SimpleNN) කියන පොඩි open-source GitHub repo එක හැදුවේ. මේකේ කරලා තියෙන්නේ එකම Sentiment Analysis ප්‍රශ්නේ — ඒ කියන්නේ customer review එකක් positive ද negative ද කියලා හොයන එක — එකම dataset එක පාවිච්චි කරලා ML වලින් සහ DL වලින් දෙවිදියකට විසඳලා පෙන්නන එක.

<span id="traditional-ml" class="block scroll-mt-24"></span>

Repo එකේ තියෙන `sentiment_classifier_nb.py` file එක බැලුවොත් ඒකේ පාවිච්චි කරලා තියෙන්නේ සාම්ප්‍රදායික ML ක්‍රමය. Computer එකකට වචන කෙලින්ම තේරෙන්නේ නැති නිසා, මුලින්ම Scikit-learn වල තියෙන [`TfidfVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.TfidfVectorizer.html) පාවිච්චි කරලා වාක්‍ය වල තියෙන වචන ඉලක්කම් වලට හරවනවා. [TF-IDF (Term Frequency-Inverse Document Frequency)](https://en.wikipedia.org/wiki/Tf%E2%80%93idf) වලින් කරන වැඩේ හරිම බුද්ධිමත් — "the", "is", "and" වගේ හැම review එකකම නිතර එන වචන වලට අඩු බරක් දීලා, "exceeded", "broke", "terrible" වගේ sentiment එකට ඇත්තටම වැදගත් වෙන වචන වලට වැඩි බරක් දෙනවා. ඊට පස්සේ ඒ ඉලක්කම් ටික යවන්නේ [`MultinomialNB` (Multinomial Naive Bayes)](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.MultinomialNB.html) කියන සම්භාවිතාව මත වැඩ කරන classifier එකට. මේ ක්‍රමයේ ලොකුම වාසිය තමයි පුදුම විදියට සැහැල්ලු සහ වේගවත් වීම — GPU එකක් ඕනෙම නෑ, තත්පරේකින් train වෙනවා, ඒ වගේම මොන වචන නිසාද මේක positive හරි negative හරි කිව්වේ කියලා අපිට පැහැදිලිව බලාගන්නත් පුළුවන්. හැබැයි මේකේ පොඩි සීමාවකුත් තියෙනවා; මේක වචන එන පිළිවෙළ ගැන හිතන්නේ නෑ (bag-of-words විදියට බලන්නේ), ඒ නිසා "not good" වගේ උපහාසාත්මක හෝ සංකීර්ණ වාක්‍ය වලදි සමහර වෙලාවට පැටලෙන්න පුළුවන්.

<span id="deep-learning" class="block scroll-mt-24"></span>

අනිත් පැත්තෙන් `sentiment_classifier_nn.ipynb` notebook එකේ තියෙන්නේ TensorFlow / Keras වලින් හදපු Neural Network එකක්. මෙතනදි වචන නිකන් ගණන් කරනවා වෙනුවට, Keras වල [`Embedding` layer](https://keras.io/api/layers/core_layers/embedding/) එකක් හරහා හැම වචනයකටම 16-dimensional vector space එකක ස්ථානයක් ලබා දෙනවා ([TensorFlow Word Embeddings guide](https://www.tensorflow.org/text/guide/word_embeddings) එකේ මේක ලස්සනට පැහැදිලි කරලා තියෙනවා). ඒකෙන් වෙන්නේ සමාන තේරුම් තියෙන වචන vector space එකේ එක ළඟට එන එක. ඊට පස්සේ [`GlobalAveragePooling1D`](https://keras.io/api/layers/pooling_layers/global_average_pooling1d/) layer එකෙන් මුළු වාක්‍යයේම vectors වල සාමාන්‍යය අරන්, Dense layers (ReLU සහ අන්තිමට 0–1 අතර අගයක් දෙන Sigmoid activation එක්ක) හරහා යවලා තමයි අවසාන තීරණේ ගන්නේ. ලොකු datasets වලදි මේ විදියට වචන වල සැබෑ අර්ථය (semantics) අල්ලගන්න පුළුවන් වුණත්, පොඩි datasets වලදි Neural Network එකක් ඉක්මනට overfit වෙන්න පුළුවන් — ඒ කියන්නේ තේරුම් ගන්නවා වෙනුවට training data ටික කටපාඩම් කරගන්න බලනවා. ඒ නිසා හැම ප්‍රශ්නෙටම Deep Learning දාන්න යන්නේ නැතුව, data ප්‍රමාණය සහ resources අනුව හරි tool එක තෝරගන්න එක තමයි developer කෙනෙක් විදියට වැදගත්.

![](https://raw.githubusercontent.com/sh4luz/SimpleNN/main/src/SimpleNN.png)

<span id="comparison" class="block scroll-mt-24"></span>

පහළ widget එකෙන් layers ගාණ වෙනස් කරලා Neural Network architecture එක හැදෙන විදිය බලන්න පුළුවන්:

```widget
nn-layer-visualizer
```

| ලක්ෂණය | Machine Learning (Naive Bayes) | Deep Learning (Neural Network) |
| :--- | :--- | :--- |
| Libraries | scikit-learn, numpy | tensorflow, keras, numpy |
| Text හරවන විදිය | TF-IDF Vectorization | Word Embeddings (16-D vector space) |
| වේගය / Resources | ගොඩක් වේගවත්, අඩු CPU/RAM | Train වෙන්න වැඩි වෙලාවක් සහ resources යනවා |
| Context තේරුම් ගැනීම | වචන එන වාර ගණන විතරයි බලන්නේ | වචන වල සැබෑ අර්ථය (semantics) අල්ලගන්නවා |
| Output එක | කෙලින්ම probability අගයක් | 0.0 ඉඳන් 1.0 දක්වා (Sigmoid) අගයක් |

<span id="dataset-and-run" class="block scroll-mt-24"></span>

## Dataset එක සහ ඔයාගේ Machine එකේ Run කරන විදිය

මේ models දෙකම train කරලා තියෙන්නේ සැබෑ පාරිභෝගික ප්‍රතිචාර වගේ හදපු reviews 100ක පොඩි dataset එකකින් — positive reviews 50යි (උදා: *"Exceeded my expectations in every way"*), negative reviews 50යි (උදා: *"Broke within the first five minutes of use"*). පහළ graph එකේ පේනවා Neural Network එක epochs ගාණක් යද්දි තමන්ගේ loss එක ටික ටික අඩු කරගෙන accuracy එක වැඩි කරගන්න හැටි. Train වෙලා ඉවර වුණාම model එක `sentiment_model.keras` විදියටත්, වචන අංක වලට හරවන tokenizer එක `tokenizer.json` විදියටත් save වෙනවා.

![Training Loss & Accuracy](https://miro.medium.com/0*sBZ4CiiBnSl87CwS.png)

නිකන් කියවනවට වඩා ඔයාගේ machine එකේම මේක run කරලා, ඔයාගෙම අලුත් වාක්‍ය දීලා models දෙකෙන් එන උත්තර සංසන්දනය කරලා බැලුවම තමයි මේකේ රසේ දැනෙන්නේ. මුලින්ම අවශ්‍ය packages ටික install කරගන්න:

```bash
pip install tensorflow scikit-learn numpy jupyter
```

ඊට පස්සේ Naive Bayes script එක කෙලින්ම terminal එකෙන් run කරන්න පුළුවන්:

```bash
python sentiment_classifier_nb.py
```

Neural Network එක බලන්න `jupyter notebook` run කරලා browser එකෙන් `sentiment_classifier_nn.ipynb` open කරගෙන cells ටික පිළිවෙළට run කරන්න. Code එක අරන් තමන්ගේ dataset එකකට වෙනස් කරලා බලන්න කැමති නම් repo එක මෙතන තියෙනවා: [https://github.com/sh4luz/SimpleNN](https://github.com/sh4luz/SimpleNN).

*(මේ වගේ පොඩි ML/DL projects ගැන ප්‍රශ්න හරි අදහස් හරි තියෙනවා නම් පහළින් comment කරන්න.)*