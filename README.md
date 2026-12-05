# ug-website-assets

Public web images for **umairagroup.com** (Vercel project `ug-website`).

`img/ai-*.webp` — AI-generated **service illustrations** (960×540, 16:9, WebP, metadata removed).
They are illustrations only, not photographs of actual UG projects.

The website build (`fetch-assets.mjs` in ug-website) downloads these files at build time and checks each SHA-1:

| File | SHA-1 |
|---|---|
| img/ai-automotive-services.webp | 771453061dbef17a84bd15703b7140851eb1e94e |
| img/ai-condition-monitoring.webp | 7a8f228c47ce39383114c0c30f7a21958cd5707d |
| img/ai-electronic-repair.webp | 6c2f38e78a0a7db054be3a8c3b95946f1b8d8b8d |
| img/ai-marine-engineering.webp | a9d00550610cb72d5cec968f94b53680dadc80b6 |
| img/ai-motor-rewinding.webp | c2588c85c6e10fe08634834006c3cf9b738ebbd2 |
| img/ai-technical-training.webp | 3f9a717b223772ba8838bf9a15068ef0fcb808c2 |

## Project photo gallery

`img/gallery/*.webp` — **real photographs** supplied by Umaira Group for the `/gallery` page (WebP, no EXIF/GPS metadata). Originals keep their descriptive filenames; `-480w` / `-960w` files are resized copies for responsive `srcset`. Captions and alt text live in `gallery/gallery.json` in the website build.

The website build (`gallery.mjs` in ug-website) downloads these files at a pinned commit and checks each SHA-1:

| File | SHA-1 |
|---|---|
| img/gallery/engine-ecu-connector-inspection-480w.webp | ec22f98a255f700cd1d3fcc29bde295944cc8dff |
| img/gallery/engine-ecu-connector-inspection-960w.webp | a99bf07d251e5c93c0e0a7670578cfec457c63b5 |
| img/gallery/engine-ecu-connector-inspection.webp | 4586d5a3a571da33ce046eb7640b363c4dba5907 |
| img/gallery/engine-speed-relay-control-module-480w.webp | fd95ac405f46c7bd0b42a29996ef101afb6be6cb |
| img/gallery/engine-speed-relay-control-module-960w.webp | 67f584f4f663eafd5cda66845e5a810111f5d0c4 |
| img/gallery/engine-speed-relay-control-module.webp | 8e7bb0d250fa78b7cd87ccce81b4ea9225713bdf |
| img/gallery/mitsubishi-melsec-fx3ga-60mt-plc-480w.webp | 486577814717d2c4f7f6253227974fe314466773 |
| img/gallery/mitsubishi-melsec-fx3ga-60mt-plc-960w.webp | 1c2e9d2fe3e308ce2233423f99425dfc198de255 |
| img/gallery/mitsubishi-melsec-fx3ga-60mt-plc.webp | f557462f95c696d9f2e15aab8820edeabe94f97a |
| img/gallery/neptronic-tt380-actuator-electronic-board-480w.webp | fe364bc03a0ff7d9e4bf439fdf4d3b623a8cbb34 |
| img/gallery/neptronic-tt380-actuator-electronic-board-960w.webp | 0b77f3ef75f29c7413e01a9d4487c61e457030ae |
| img/gallery/neptronic-tt380-actuator-electronic-board.webp | fae1c2c9c1a9b712050f1eb882cc48fc036ea8fa |
| img/gallery/neptronic-tt380-actuator-pcb-capacitor-bank-480w.webp | 767b5f856d4b2bde3b66b3ea495526a6bb3a2e06 |
| img/gallery/neptronic-tt380-actuator-pcb-capacitor-bank-960w.webp | f9b2f565213c2a2fd6b22424adb54d1d6b3299f4 |
| img/gallery/neptronic-tt380-actuator-pcb-capacitor-bank.webp | ac05daf3e9a1e2a41b1183882b815d1b433ee050 |
| img/gallery/port-crane-industrial-control-cabinet-480w.webp | fabac21e185044af3fc2668ff43d1683ab598f7c |
| img/gallery/port-crane-industrial-control-cabinet.webp | c4c68decc3aacf34b88c9f9edd894d471f6123d9 |
| img/gallery/siemens-industrial-drive-control-panel-480w.webp | 8a54a543d21a17c2dc881e7fff7ff26f5b2f3bde |
| img/gallery/siemens-industrial-drive-control-panel.webp | 20accca34c1c5ec8ae837e8d064c6b6626c0fb59 |
| img/gallery/siemens-plc-industrial-automation-panel-480w.webp | b53fec5d700de71962547fb996b10fff3c33f378 |
| img/gallery/siemens-plc-industrial-automation-panel.webp | a6d6387e66e7a85f63ad3dde00fb8ac2a1184ee7 |
| img/gallery/steyr-marine-diesel-engine-480w.webp | f1b998fc9b29c9e988eaaa242c98b1ee60a9275a |
| img/gallery/steyr-marine-diesel-engine-960w.webp | a8271c11de23353b4d9f9dd209e524e3b57dbad1 |
| img/gallery/steyr-marine-diesel-engine.webp | 821ddb905efbebc0b8511562dd63106ad716f985 |
| img/gallery/steyr-marine-engine-valvetrain-timing-belt-480w.webp | 7aa9fd7ccc35890cb36f5e83e6f961a2da9db021 |
| img/gallery/steyr-marine-engine-valvetrain-timing-belt-960w.webp | 9ca96cdf1e40bb72dbdc08898e5ed154980849fe |
| img/gallery/steyr-marine-engine-valvetrain-timing-belt.webp | 0e13b3e03cfb354cd3c6ec77247f904f3f0c353f |

## Gallery build step

`build/gallery.mjs` and `build/gallery.json` are the source of the website's `/gallery` page (post-build step). The website's `gallery-loader.mjs` downloads them from a pinned commit, checks their SHA-1 and runs `gallery.mjs`. To change captions or add photos: edit here, commit, then update the commit and SHA-1 values in the website's `gallery-loader.mjs` (and the image list in `build/gallery.mjs`).
