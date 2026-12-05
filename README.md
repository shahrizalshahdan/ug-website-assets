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

`img/gallery/*.webp` — **real photographs** supplied by Umaira Group for the `/gallery` page (batch 01: 10 photos, batch 02: +10 = 20; 5 categories incl. Technical Training) (WebP, no EXIF/GPS metadata). Originals keep their descriptive filenames; `-480w` / `-960w` files are resized copies for responsive `srcset`. Captions and alt text live in `gallery/gallery.json` in the website build.

The website build (`gallery.mjs` in ug-website) downloads these files at a pinned commit and checks each SHA-1:

| File | SHA-1 |
|---|---|
| img/gallery/alfons-haar-fuel-system-pressure-instrumentation-480w.webp | 7f92a40328abce3d11609fac095cfa1e0bec1cb4 |
| img/gallery/alfons-haar-fuel-system-pressure-instrumentation-960w.webp | cc29463e5fafd72aebfeeb950a4235249dc43886 |
| img/gallery/alfons-haar-fuel-system-pressure-instrumentation.webp | eb0d7ad98843c5bcbc048aacf2bbab1c11d90147 |
| img/gallery/automotive-ecu-repair-practical-training-480w.webp | 66cbdf0ab9bce0023d9bf30f37cf5e25c79d9be2 |
| img/gallery/automotive-ecu-repair-practical-training-960w.webp | 99d78aadd4b654d8dca85f63fa6ba8ce04d6716b |
| img/gallery/automotive-ecu-repair-practical-training.webp | 73e3a38b3c7c02f96d884a1ccd21b9a7283d7621 |
| img/gallery/converteam-advanced-micro-controller-automation-panel-480w.webp | ade5d4e785ac52f58ca8cf7e42ad4933d8ca7fcc |
| img/gallery/converteam-advanced-micro-controller-automation-panel-960w.webp | b1cdd14a39ae83ede8ed17ed54b50a825b84463c |
| img/gallery/converteam-advanced-micro-controller-automation-panel.webp | 425218327bfb326370e1935c7a6ae3a607bb9e7c |
| img/gallery/diesel-engine-fuel-injection-governor-480w.webp | 34956ecfbba15ac1eb3a928bdae84a4b650a9df1 |
| img/gallery/diesel-engine-fuel-injection-governor-960w.webp | 2ac526635060b348a401506197120eafee28162b |
| img/gallery/diesel-engine-fuel-injection-governor.webp | e1fc74e169f248af099b1ef5269e569e27f3a2ba |
| img/gallery/ecu-electronic-module-workshop-diagnostics-480w.webp | 13f587083c6ec92b938e55363d939472ac0f4389 |
| img/gallery/ecu-electronic-module-workshop-diagnostics-960w.webp | f9f796a3e5fa1443264ff57de17d416b3621ae00 |
| img/gallery/ecu-electronic-module-workshop-diagnostics.webp | 9dd85535113f0af4a88f9eab4ce9f861037a4ee4 |
| img/gallery/electronic-control-pcb-component-inspection-480w.webp | 127b908f177fd806d360bf7f76a4621f960f8f82 |
| img/gallery/electronic-control-pcb-component-inspection-960w.webp | 503d3c99715f1e186195113b0d0d27f935bf6514 |
| img/gallery/electronic-control-pcb-component-inspection.webp | cf29ab8b4293ac992bb234ce7fae9733514590cc |
| img/gallery/electronic-display-hmi-bench-inspection-480w.webp | 477ed3a35c0b0859b0be47b718d4bbaf54128372 |
| img/gallery/electronic-display-hmi-bench-inspection-960w.webp | f2e67bdca61faf2044b7f80eeddd5dd7349f80e6 |
| img/gallery/electronic-display-hmi-bench-inspection.webp | 549ada7e8a4fabeb29cefbc80de1da7a45fe3944 |
| img/gallery/electronic-pcb-functional-bench-testing-480w.webp | 3dd545ce52fcc1d81bdfb789ea36a510ddbce42b |
| img/gallery/electronic-pcb-functional-bench-testing-960w.webp | 060e43243542efae21ff5edc713bd53152a4b8c7 |
| img/gallery/electronic-pcb-functional-bench-testing.webp | 3311bddbcac7fc243823b6bb0ab05a44f70ebf79 |
| img/gallery/engine-ecu-connector-inspection-480w.webp | ec22f98a255f700cd1d3fcc29bde295944cc8dff |
| img/gallery/engine-ecu-connector-inspection-960w.webp | a99bf07d251e5c93c0e0a7670578cfec457c63b5 |
| img/gallery/engine-ecu-connector-inspection.webp | 4586d5a3a571da33ce046eb7640b363c4dba5907 |
| img/gallery/engine-speed-relay-control-module-480w.webp | fd95ac405f46c7bd0b42a29996ef101afb6be6cb |
| img/gallery/engine-speed-relay-control-module-960w.webp | 67f584f4f663eafd5cda66845e5a810111f5d0c4 |
| img/gallery/engine-speed-relay-control-module.webp | 8e7bb0d250fa78b7cd87ccce81b4ea9225713bdf |
| img/gallery/man-alphatronic-2000-marine-propulsion-control-480w.webp | 25ae01e7ae2133b8617ecb7bea93c7f8b102839c |
| img/gallery/man-alphatronic-2000-marine-propulsion-control-960w.webp | 2cd19006e8bf2584054167d7e0a18bba80a99d08 |
| img/gallery/man-alphatronic-2000-marine-propulsion-control.webp | ad0d9f373c44658724e86af4d03c7159c526457c |
| img/gallery/mitsubishi-melsec-fx3ga-60mt-plc-480w.webp | 486577814717d2c4f7f6253227974fe314466773 |
| img/gallery/mitsubishi-melsec-fx3ga-60mt-plc-960w.webp | 1c2e9d2fe3e308ce2233423f99425dfc198de255 |
| img/gallery/mitsubishi-melsec-fx3ga-60mt-plc.webp | f557462f95c696d9f2e15aab8820edeabe94f97a |
| img/gallery/neptronic-tt380-actuator-electronic-board-480w.webp | fe364bc03a0ff7d9e4bf439fdf4d3b623a8cbb34 |
| img/gallery/neptronic-tt380-actuator-electronic-board-960w.webp | 0b77f3ef75f29c7413e01a9d4487c61e457030ae |
| img/gallery/neptronic-tt380-actuator-electronic-board.webp | fae1c2c9c1a9b712050f1eb882cc48fc036ea8fa |
| img/gallery/neptronic-tt380-actuator-pcb-capacitor-bank-480w.webp | 767b5f856d4b2bde3b66b3ea495526a6bb3a2e06 |
| img/gallery/neptronic-tt380-actuator-pcb-capacitor-bank-960w.webp | f9b2f565213c2a2fd6b22424adb54d1d6b3299f4 |
| img/gallery/neptronic-tt380-actuator-pcb-capacitor-bank.webp | ac05daf3e9a1e2a41b1183882b815d1b433ee050 |
| img/gallery/omicron-electrical-analyzer-testing-480w.webp | 20344310630e96410ab3effb7b6998d7f6ae00c3 |
| img/gallery/omicron-electrical-analyzer-testing-960w.webp | 87b75e9b55522ae7031b93cec4986441e70ce4c3 |
| img/gallery/omicron-electrical-analyzer-testing.webp | 1793104615b89f952e85b01564fbd5bad4f1b4b5 |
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
