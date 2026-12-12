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

`img/gallery/*.webp` — **real photographs** supplied by Umaira Group for the `/gallery` page (batch 01: 10 photos, batch 02: +10, batch 03: +47 = 67; grouped by service, 13 categories). Batch 03 files are named `ug-*.webp` as supplied in UG-Website-Gallery.zip, with the supplied EN/BM titles, alt text and captions (WebP, no EXIF/GPS metadata). Originals keep their descriptive filenames; `-480w` / `-960w` files are resized copies for responsive `srcset`. Captions and alt text live in `gallery/gallery.json` in the website build.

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
| img/gallery/ug-boiler-burner-lance-inspection-480w.webp | 8a331f5d77ac4b2716bb90583de6e9d663f340df |
| img/gallery/ug-boiler-burner-lance-inspection-960w.webp | b191d8fee667b6ec0abe1fdd11e7684d736431bc |
| img/gallery/ug-boiler-burner-lance-inspection.webp | 38f00ea87b13fc5c9d84ff5da3bcb797ef1a5fae |
| img/gallery/ug-bridge-control-console-technical-inspection-480w.webp | e3476cfb30525e3b8f957726332225eb7dab2aee |
| img/gallery/ug-bridge-control-console-technical-inspection-960w.webp | 06846feefadc5492977d3f473380bfa2b9d38c39 |
| img/gallery/ug-bridge-control-console-technical-inspection.webp | beeaadbc340b48e0ec7798e253e371d121cba91d |
| img/gallery/ug-control-cabinet-diagnostic-equipment-480w.webp | bded390fcc74c03cbac68fb6f164d5b6725373af |
| img/gallery/ug-control-cabinet-diagnostic-equipment-960w.webp | a59ae8e82be2e2a2c8f5394bcd3edc186c561a6a |
| img/gallery/ug-control-cabinet-diagnostic-equipment.webp | 167e7511541f0e00cb8b320fd414f432a68cb23d |
| img/gallery/ug-daihatsu-mdp-rev-engine-speed-switches-480w.webp | 580e6631cf0d542a3976e4ad718628bfe99cb499 |
| img/gallery/ug-daihatsu-mdp-rev-engine-speed-switches-960w.webp | 62f222c5749166af168887efe68fad73a11f02e5 |
| img/gallery/ug-daihatsu-mdp-rev-engine-speed-switches.webp | 4a50f803d5614a2d52dfb9dafa53945670ace9d7 |
| img/gallery/ug-deutz-and-wachendorff-monitoring-panel-480w.webp | 620227af805ff06281c6930cd19045750a89620f |
| img/gallery/ug-deutz-and-wachendorff-monitoring-panel-960w.webp | 11b38768f254998f568e6b8923d8474f451c4a4a |
| img/gallery/ug-deutz-and-wachendorff-monitoring-panel.webp | 6758abd5a94d2c8cfdae3e526e42e80903196f21 |
| img/gallery/ug-deutz-diesel-engine-inspection-480w.webp | 79a55e7421b3e10a9f1e5f470eb25947cf5a9bf9 |
| img/gallery/ug-deutz-diesel-engine-inspection-960w.webp | d9bfdc750606341ea1e4b7a2b7d969490b14f3ad |
| img/gallery/ug-deutz-diesel-engine-inspection.webp | 81f370e313e273047307d0d2b850da253389a495 |
| img/gallery/ug-digital-alarm-and-monitoring-panel-480w.webp | 52cb2f62f018679e67f6be5bc78012e26ff39668 |
| img/gallery/ug-digital-alarm-and-monitoring-panel-960w.webp | 70d7fc31c7e06f5de76ba82ae6af03380a5086ab |
| img/gallery/ug-digital-alarm-and-monitoring-panel.webp | ba8a3bcc9cd881aefc4e074aade43c67d46afe07 |
| img/gallery/ug-digital-control-and-monitoring-module-480w.webp | 8aaa92f3c9e1bf9b3462abcf480fc0e6394d7320 |
| img/gallery/ug-digital-control-and-monitoring-module-960w.webp | 311360a64fcec0cb6c927dfba3b9f2610f39548d |
| img/gallery/ug-digital-control-and-monitoring-module.webp | 58263a5e002f3298f92da8012fce362a886b7d15 |
| img/gallery/ug-digital-machinery-monitoring-controller-480w.webp | 8445da794efa8bcb839961f69953c8b866c8a8c6 |
| img/gallery/ug-digital-machinery-monitoring-controller-960w.webp | 971b40b71721e6e3fdbda969575105312a60fed0 |
| img/gallery/ug-digital-machinery-monitoring-controller.webp | 2ef9b5ab0a7e932903a096a8d597edb5628a8fa8 |
| img/gallery/ug-dstj3000-24-vdc-4-20-ma-transmitter-480w.webp | 7fc8f86fc0a393a3c00373d36e9ffd64a49802e6 |
| img/gallery/ug-dstj3000-24-vdc-4-20-ma-transmitter-960w.webp | de73c2515d9c4c4763ee2f5e30fc80f785fc2863 |
| img/gallery/ug-dstj3000-24-vdc-4-20-ma-transmitter.webp | 09a1e403e5cbf377448602d792b8ec6ef71f5225 |
| img/gallery/ug-electric-motor-stator-coil-work-480w.webp | 3f9a357c8a8bea5871ddf54d41b248527a2eba81 |
| img/gallery/ug-electric-motor-stator-coil-work-960w.webp | f7e14d196105d4e744fec9bde7f8727463b65abc |
| img/gallery/ug-electric-motor-stator-coil-work.webp | 62c24a924378784868f32640af331208c20631ef |
| img/gallery/ug-electric-motor-stator-winding-inspection-480w.webp | 13e9d7ba22dcd6d9ab22338bb256ed1fd40884ef |
| img/gallery/ug-electric-motor-stator-winding-inspection-960w.webp | 124c32722da987b15830877d6bf398dc65db8522 |
| img/gallery/ug-electric-motor-stator-winding-inspection.webp | 375477dab6cf5d8fe61bd3e77d40fdbbfdf85ade |
| img/gallery/ug-electrical-control-cabinet-technical-inspection-480w.webp | 58dd43ecaee61872c4bc90db393083ca1a384552 |
| img/gallery/ug-electrical-control-cabinet-technical-inspection-960w.webp | 12533bbb20101273e4e8a5514b92defb35e3f0dd |
| img/gallery/ug-electrical-control-cabinet-technical-inspection.webp | 161ca9314ab16d3896d57b0e304e4ea3f6638c4d |
| img/gallery/ug-electrical-switchboard-inspection-480w.webp | d36eefd50a4cc2ae83084c12929017e3adcf906a |
| img/gallery/ug-electrical-switchboard-inspection-960w.webp | f85a27a05e2562bc87c1ba46f50d715285f18076 |
| img/gallery/ug-electrical-switchboard-inspection.webp | 0f604acd7ee36e7358f98bf7f147da30f925aea3 |
| img/gallery/ug-electronic-circuit-board-inspection-in-control-cabinet-480w.webp | 63bec6a7721f7695fde79de6f8c6d48c0ea86d31 |
| img/gallery/ug-electronic-circuit-board-inspection-in-control-cabinet-960w.webp | 728064284ac5ec0458674b9b189b210c1619008e |
| img/gallery/ug-electronic-circuit-board-inspection-in-control-cabinet.webp | e25671b94a8b59f5cbf36fb315dfd7f59bce7e70 |
| img/gallery/ug-electronic-control-module-circuit-board-480w.webp | 36732985dbd0cdd88b13a65577d0411b3412e52e |
| img/gallery/ug-electronic-control-module-circuit-board-960w.webp | f99e3ba652e4066f1755847a85048dfb5ce11444 |
| img/gallery/ug-electronic-control-module-circuit-board.webp | 9ee8234023b6a96ad9d707e22ed7fd172ec843d3 |
| img/gallery/ug-engine-electrical-diagnostic-setup-480w.webp | d3a2e55b184a08119bc7868cd64268c2c38fb7f0 |
| img/gallery/ug-engine-electrical-diagnostic-setup-960w.webp | d963da3e7262648bd132a415bf4fff50a8b674bd |
| img/gallery/ug-engine-electrical-diagnostic-setup.webp | db1c80d1bf743d2895aa4bb8f8564633b2e93ed0 |
| img/gallery/ug-engine-room-electrical-troubleshooting-480w.webp | ad9762c2287e2cb88a4cf9dceeaa4edb1989d384 |
| img/gallery/ug-engine-room-electrical-troubleshooting-960w.webp | f8ccee198978e77ea8996c9ceefa3209f63a2ad6 |
| img/gallery/ug-engine-room-electrical-troubleshooting.webp | 6e071f4d6080b74fd00527852bc3f2f1bd694b6b |
| img/gallery/ug-engineering-team-inspecting-control-cabinet-480w.webp | 8f8c8faf87d2b3925bdd678d7deecfa93be48694 |
| img/gallery/ug-engineering-team-inspecting-control-cabinet-960w.webp | db0de3c3abd8be925022ae16955fb0be4b69f19b |
| img/gallery/ug-engineering-team-inspecting-control-cabinet.webp | 7ee828e2df4585164a349ea97f84c49631966952 |
| img/gallery/ug-field-engineering-team-at-machinery-site-480w.webp | a1a0a02b0fd50e80aa87ca372d891e8b008d92d6 |
| img/gallery/ug-field-engineering-team-at-machinery-site-960w.webp | 694c7bbab87b8b0e0307051aa7f9760185cb2274 |
| img/gallery/ug-field-engineering-team-at-machinery-site.webp | 054fddf3bd72bd4f6ebf0031d510c13fd125d1c7 |
| img/gallery/ug-helmholz-can-300-pro-communication-module-480w.webp | a9092a2f0369bbbed6d999392cfcc54bfc4350ad |
| img/gallery/ug-helmholz-can-300-pro-communication-module-960w.webp | 2be182e2ffb6339fb3d4f82138ebb519320b3b2f |
| img/gallery/ug-helmholz-can-300-pro-communication-module.webp | bb821425c9a441e4fb87917a23c96be0d9bc2db4 |
| img/gallery/ug-hrp-au-12m-alarm-annunciator-480w.webp | 50b10cccaaa83cd03b64a1bba53e89ce8774aeb3 |
| img/gallery/ug-hrp-au-12m-alarm-annunciator-960w.webp | f13b8dfae99bfd6901d37fc7d52d56ffb5b74adf |
| img/gallery/ug-hrp-au-12m-alarm-annunciator.webp | 28bebce385080e0aafff6c22e3f6ba7e83b0e515 |
| img/gallery/ug-industrial-field-instrument-inspection-480w.webp | 128da094268b6decaa25a564cc5558dbc08d9254 |
| img/gallery/ug-industrial-field-instrument-inspection-960w.webp | 2d29c5d169f685ae99edffe7880379cf73b03ca6 |
| img/gallery/ug-industrial-field-instrument-inspection.webp | 91335b64f47765bf3fe89006853748ecc2d62641 |
| img/gallery/ug-industrial-rotating-machinery-installation-480w.webp | 48498ea524005497f3100d25bb12f27a3b798e4a |
| img/gallery/ug-industrial-rotating-machinery-installation-960w.webp | 8ca19c71dd5c93a3ba6e762407e2169152b30a39 |
| img/gallery/ug-industrial-rotating-machinery-installation.webp | 0ae68746ae01ec12f406f1aeff12d1e7af7b05d1 |
| img/gallery/ug-laptop-based-measurement-data-analysis-480w.webp | b435e0efc8f939e3e16cbd1621443e663fe5c925 |
| img/gallery/ug-laptop-based-measurement-data-analysis-960w.webp | ee819fffc83d68e4bd58e91e2cd3a3738c3aae74 |
| img/gallery/ug-laptop-based-measurement-data-analysis.webp | ecaf90178b99c73295a2a51cd40f194ef598374f |
| img/gallery/ug-large-rotating-machine-technical-inspection-480w.webp | 87c8d094db734ccd2acc4ddd26a61d8ac7008686 |
| img/gallery/ug-large-rotating-machine-technical-inspection-960w.webp | c3ece22a6b254b84249615abe57ba739b228b74b |
| img/gallery/ug-large-rotating-machine-technical-inspection.webp | 79a1bd3e7b5f43944f89b76058adbe66b57d812b |
| img/gallery/ug-machinery-measurement-waveform-analysis-480w.webp | 46542dfa4218b78a9843dec7e5b56654f7c33af9 |
| img/gallery/ug-machinery-measurement-waveform-analysis-960w.webp | 5bf01f7c15ad8eebcba979f51cba09a363abc8e7 |
| img/gallery/ug-machinery-measurement-waveform-analysis.webp | 670dc6f780b0925b5cbbf3ae3439b6400569bf2b |
| img/gallery/ug-marine-boiler-burner-management-panel-480w.webp | 19ec73ec3540cd901ac3bfbc074e8bc0c7db8e9d |
| img/gallery/ug-marine-boiler-burner-management-panel-960w.webp | 7de183d36232b674740da9c317d3d61b17f372f4 |
| img/gallery/ug-marine-boiler-burner-management-panel.webp | 639286865d588ffa64d01d775a72f5cf3e9f9490 |
| img/gallery/ug-marine-diesel-engine-inspection-480w.webp | ba65442056632f7d6f32f71a7f2a2bf4fa781fb5 |
| img/gallery/ug-marine-diesel-engine-inspection-960w.webp | c0ca6650e4a4611ed569a6d51dc4ec51765e31b8 |
| img/gallery/ug-marine-diesel-engine-inspection.webp | b948a4979a51c970ab65dc7ad6e549393e5bca1d |
| img/gallery/ug-marine-engine-room-machinery-480w.webp | a72d6fcf04e73255ea607e95d01863178e60ecc3 |
| img/gallery/ug-marine-engine-room-machinery-960w.webp | da641015bf585915563ab718c2969a5e2df279a6 |
| img/gallery/ug-marine-engine-room-machinery.webp | e72aadb276c69f9a326d5fa41e2ba4a84b09ad76 |
| img/gallery/ug-marine-engine-technical-assessment-480w.webp | af09e1db2e59dec75876fb90f593b5ce9e432321 |
| img/gallery/ug-marine-engine-technical-assessment-960w.webp | 65fb1c389dbf3973fbbe0e920c521a110b381cdd |
| img/gallery/ug-marine-engine-technical-assessment.webp | 4c7307562eb3882a60a062f0d7c2f7a1ba2608d0 |
| img/gallery/ug-marine-fire-alarm-panel-loop-fault-display-480w.webp | f5fc064c2a294084997f5571c5c41d22df6eca8b |
| img/gallery/ug-marine-fire-alarm-panel-loop-fault-display-960w.webp | 7512050d080b0b60394da983c6510cbce9c8d3af |
| img/gallery/ug-marine-fire-alarm-panel-loop-fault-display.webp | 11e635d5d675ce40d86530b6932e91fc1c21c1ef |
| img/gallery/ug-mitsubishi-marine-boiler-control-panel-480w.webp | 6e4c6f29363befc33c2d52b2074687817bfd5ef7 |
| img/gallery/ug-mitsubishi-marine-boiler-control-panel-960w.webp | 845fdac8296a1052eba3fe2210f68fab9f4c5e8e |
| img/gallery/ug-mitsubishi-marine-boiler-control-panel.webp | 591dc545d2211684aebfddd985578bb8d734aaa6 |
| img/gallery/ug-modular-electronic-control-equipment-480w.webp | af728097e3ad01b457e1a08f7e79216569a3e801 |
| img/gallery/ug-modular-electronic-control-equipment-960w.webp | db0a2f2e41a03a10095e270b57a8da912e70ba95 |
| img/gallery/ug-modular-electronic-control-equipment.webp | b34cd85f106be55fabc45551b021135da84c7505 |
| img/gallery/ug-omron-cs-series-plc-and-communication-modules-480w.webp | cd81063a38f9aab9ca341d6573bcd7ad38faa224 |
| img/gallery/ug-omron-cs-series-plc-and-communication-modules-960w.webp | 327a2ff11e9725e6a1a7ab658717269cd98b03a5 |
| img/gallery/ug-omron-cs-series-plc-and-communication-modules.webp | 55b8280ba00f0561143265f7d67802c683949b38 |
| img/gallery/ug-omron-pro27-plc-programming-console-480w.webp | fcaf668eb4e9ab774bc250fcba091440c47abab9 |
| img/gallery/ug-omron-pro27-plc-programming-console-960w.webp | 8bf1492df66b2af3c9242e90c0c5b33c7283026e |
| img/gallery/ug-omron-pro27-plc-programming-console.webp | ee4b8fd5580c4d3c46fe4041f1f325a9efae511a |
| img/gallery/ug-onboard-boiler-control-cabinet-inspection-480w.webp | 3e7954ff8e3a13600b89e83aafbd0ef03bea9dbf |
| img/gallery/ug-onboard-boiler-control-cabinet-inspection-960w.webp | 70b764c1486b96845b642a880b02185c32c228b0 |
| img/gallery/ug-onboard-boiler-control-cabinet-inspection.webp | 82152f62c466164a8ed7ff550e71fdcb0f5b38af |
| img/gallery/ug-onboard-engine-diagnostic-equipment-480w.webp | 63b82631988366869fed654fd89299dd71a69d91 |
| img/gallery/ug-onboard-engine-diagnostic-equipment-960w.webp | 84768f7e2aa0e6cd149bc76df846a1ecb5d83ec0 |
| img/gallery/ug-onboard-engine-diagnostic-equipment.webp | fc81f61d82288c5ff45c44b1284dd1292b41d54a |
| img/gallery/ug-onboard-instrumentation-inspection-480w.webp | fde2f8a98c8a188ad3814b4820aa215048fe9093 |
| img/gallery/ug-onboard-instrumentation-inspection-960w.webp | 0113f3df8b23d4c352be5c2cac5563893204468f |
| img/gallery/ug-onboard-instrumentation-inspection.webp | 232ea039df7b5812792320fa0002d2b71ac2fa41 |
| img/gallery/ug-onboard-machinery-inspection-by-technician-480w.webp | ddc06d2ecb098095296d4a86181643afd303d89d |
| img/gallery/ug-onboard-machinery-inspection-by-technician-960w.webp | 69030fedec2f5ceeb0a167d8bd06a937b6b26d1d |
| img/gallery/ug-onboard-machinery-inspection-by-technician.webp | d4d5b6e4f3386bf460b7a6949cc244a2c498f0a1 |
| img/gallery/ug-onboard-machinery-technical-inspection-480w.webp | b71877259c9c349bfcd6f05a2c80827f87ae26d9 |
| img/gallery/ug-onboard-machinery-technical-inspection-960w.webp | 1f3a846d1083ce09b7c8a9147a009f4e062c794b |
| img/gallery/ug-onboard-machinery-technical-inspection.webp | a2bd98bf021c4e499ae2e05cc190840f78939c8d |
| img/gallery/ug-oscilloscope-signal-waveform-measurement-480w.webp | 8cba92e14e90b81540b826c8e70f15df8bd395fe |
| img/gallery/ug-oscilloscope-signal-waveform-measurement-960w.webp | e98ca28752ae3af20a44d215d4436cbc28dba043 |
| img/gallery/ug-oscilloscope-signal-waveform-measurement.webp | 0585c00620e08df79e82ecbe0b3a632b421a6cb1 |
| img/gallery/ug-siemens-compressor-control-panel-480w.webp | 98e5b6a0aaa3748fb9e7ef4fd3f0750ce4b24334 |
| img/gallery/ug-siemens-compressor-control-panel-960w.webp | 5520706666824cbc7569672bace33df8ecd949bc |
| img/gallery/ug-siemens-compressor-control-panel.webp | 2894f292f3b8b7d7ba18d1bdf4dd3a13937792db |
| img/gallery/ug-siemens-simatic-touch-hmi-480w.webp | 2b18ebcdfd3c4142999694a8b7433221b3b69dfc |
| img/gallery/ug-siemens-simatic-touch-hmi-960w.webp | 3114d2781f79867157749d2e05831398826e6f7e |
| img/gallery/ug-siemens-simatic-touch-hmi.webp | 51cf31a242998076b149916c4b876fafb4994a53 |
| img/gallery/ug-thermal-imaging-of-machinery-480w.webp | 10c01cb451bb7665cc7cee5d1eba4d6e8ec993dc |
| img/gallery/ug-thermal-imaging-of-machinery-960w.webp | b9beec8f0a64ffad468386de024a1dff75408683 |
| img/gallery/ug-thermal-imaging-of-machinery.webp | afa2ee9a07870ddd3e81b4511cc4d0c067542aff |
| img/gallery/ug-vessel-bridge-control-consoles-480w.webp | fe3891ed49b61d2e3039381bd81f59fb4e70cb55 |
| img/gallery/ug-vessel-bridge-control-consoles-960w.webp | 2de6488ea600deb21e6b84d4dc73f8df3a238cf1 |
| img/gallery/ug-vessel-bridge-control-consoles.webp | 2b12f4f6e026b6a47d6878ac2363e09f7a4aef5a |
| img/gallery/ug-woodward-engine-governor-control-unit-480w.webp | 6788f2382d070621143499479244c621d2ee85ab |
| img/gallery/ug-woodward-engine-governor-control-unit-960w.webp | 2386338c026fb8197bf2ffd4689c28145e4fb931 |
| img/gallery/ug-woodward-engine-governor-control-unit.webp | f19fcd13ea7953d3549937da8e0e009449380ef2 |

## Gallery build step

`build/gallery.mjs` and `build/gallery.json` are the source of the website's `/gallery` page (post-build step). The website's `gallery-loader.mjs` downloads them from a pinned commit, checks their SHA-1 and runs `gallery.mjs`. Photos are grouped by service (`SERVICES` in `build/gallery.mjs`; every category must be mapped there or the build fails). The same step adds a "Photos from our work" block (up to 6 photos) to each service page and adds those images to the sitemap. To change captions or add photos: add images (+ `-480w`/`-960w` copies) in one commit, then point `COMMIT` and `FILES` in `build/gallery.mjs` at it in a second commit, then update the commit and SHA-1 values in the website's `gallery-loader.mjs` (and the image list in `build/gallery.mjs`).

## Build steps after the gallery (run by the website's `gallery-loader.mjs`, in this order)

1. `build/gallery.mjs` — /gallery page, service-page photo blocks, image sitemap
2. `build/pages.mjs` + `build/pages.json` — SEO landing pages (equipment repair, marine retrofit, boiler BMS)
3. `build/extras.mjs` — "How we work" + FAQ on core service pages, removes menu links to unfinished pages, LocalBusiness image, one phone number site-wide (`PHONE`: 019 503 0744 for calls and WhatsApp) and the share image `build/og-image.png` (served as `/og-image-v2.png`)
4. `build/seo.mjs` — title/description limits and fixes
5. `build/i18n.mjs` — Bahasa Malaysia pages at `/ms/...`: one language per URL, BM titles/descriptions, hreflang, sitemap alternates. A new indexable page needs a BM title/description in its `MS` map or the build fails.

## Technical Training 2027 page module

`training/` — source of the /training page (UG Technical Training 2027): page generator `build-training.mjs`, content `data.mjs`, `countries.json`, `training.css`, `training.js`. The website build (`training/fetch-training.mjs` in ug-website) downloads these files at a pinned commit, checks each SHA-1, and runs `build-training.mjs` after the main build. The registration API lives in ug-website as `api/training.mjs`; the Google Apps Script backend is kept in the private repo `ug-training-2027`.
