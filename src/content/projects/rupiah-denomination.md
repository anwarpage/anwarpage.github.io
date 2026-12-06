---
title: Rupiah Denomination
description: An assistive vision prototype helping visually impaired users identify Indonesian Rupiah bills and total cash.
date: 2024-09-06
category: Machine Learning
tags: Computer Vision, Object Detection, Custom Dataset, Accessibility, Deep Learning
image: /projects/rupiah-denomination/cover.avif
githubUrl: GitHub (Model) | https://github.com/AndriRahmadani12/penghitung-uang-indonesia-deeplearning, GitHub (Dataset) | https://github.com/anwarpage/indonesian-rupiah-dataset
team: M. Kaspul Anwar | https://github.com/anwarpage, Andri Rahmadani | https://github.com/AndriRahmadani12, Muhammad Lutfan | https://github.com/MLutfan
techStack: Python, PyTorch, Ultralytics YOLOv8n, OpenCV, Roboflow, Kaggle
---

Rupiah Denomination is an assistive computer vision prototype that identifies all seven Indonesian paper banknotes (`Rp1.000` to `Rp100.000`) and sums their combined cash value in one frame. Paired with an openly published real world banknote dataset, it handles multiple circulated bills at once rather than one flat note at a time.

As first author of our 2024 BRIDA paper, I led data engineering, open dataset tooling, and evaluation analysis. I photographed `1,392` banknotes, published split scripts and a PyTorch `ResNet18` starter on [Kaggle](https://www.kaggle.com/datasets/mkaspulanwar/rupiah-banknotes-dataset) and [GitHub](https://github.com/anwarpage/indonesian-rupiah-dataset), and partnered with Andri Rahmadani (`YOLOv8n` & OpenCV code) and Muhammad Lutfan on Roboflow curation and stress testing.

## The Problem

Daily cash payments stay risky for roughly `1.8` million visually impaired Indonesians cited in national statistics. Real world banknote handling creates three clear barriers:

- **Worn tactile cues**: Raised markings on circulated Rupiah bills wear smooth quickly, forcing users to rely on strangers and raising fraud or wrong change risk.
- **Multi bill scenes break classifiers**: Simple single image models fail when users hold several folded or dimly lit notes together.
- **False alarms corrupt cash sums**: Even one misidentified background object inflates the counted Rupiah total.

## Value Proposition & How It Works

The prototype turns video footage of circulated banknotes into labeled denominations and an automatic Rupiah sum in four steps:

1. **Capture the cash scene**: Read video frames containing one or multiple Rupiah banknotes across varied lighting, angles, folds, and backgrounds.
2. **Detect every banknote**: A compact `6.25 MB` object detection model scans each frame on standard CPU hardware in `~57 ms` (`~17.5 FPS`) across all seven denominations.
3. **Filter weak guesses & sum totals**: Only detections above `80%` confidence enter the counter so background clutter cannot inflate totals; each verified label adds its Rupiah value per frame.
4. **Display labeled bills & running sum**: Boxes mark every recognized note alongside the formatted total (`Total uang: Rp...`), creating a counting core ready to feed spoken voice output in a future mobile app.

![Rupiah Denomination Detection and Summation Flow](/projects/rupiah-denomination/pipeline-workflow.svg)

## Performance & Business Value

Evaluated on `689` labeled validation instances (`best.pt` at Epoch 97), tested under controlled lighting and blur conditions in our paper, and benchmarked locally on CPU:

| Area | Verified Metric | What It Means for Users & Organizations |
| --- | --- | --- |
| **Multi note accuracy** | `95.24%` `mAP@0.5`, `81.76%` `mAP@0.5 to 0.95`, `0.92` peak F1 | Reliably localizes and labels all seven Indonesian banknotes in one frame |
| **Precision vs recall** | `97.51%` Box Precision and `87.88%` Box Recall (`689` instances) | Strongly resists counting background items as cash, trading recall on heavily occluded bills |
| **Lighting & blur tests** | `92.6%` avg normal light (`90%` to `95%`), `91.4%` low light (`90%` to `93%`), `68.6%` blur (`65%` to `72%`) | Holds steady in dim indoor stalls while confirming hand shake and blur as the main failure mode |
| **Speed, size & open data** | `6.25 MB` model (`3.01M` params); `~57 ms` median per `720p` frame (`~17.5 FPS`, `62.8 ms` p95) on CPU; `1,392` open photos | Runs offline with zero cloud API fees, fits edge or mobile budgets, and gives researchers reusable local data |

### Commercial & Product Potential

This system is currently a research prototype (`main.py` processes recorded `.mp4` videos with visual text only; spoken TTS audio, live mobile camera packaging, counterfeit detection, and visually impaired user trials are not yet built). Within those boundaries, two value paths fit cleanly:

- **Grant funded assistive mobile app**: Wrapping the `6.25 MB` offline model with Indonesian Text to Speech and vibration cues fits disability NGOs, CSR sponsors, or regional innovation grants with zero per scan server cost.
- **Low cost retail cash aid**: Paired with camera stabilization and counterfeit sensors, the CPU counting engine can support accessible self checkout kiosks or small merchant cash checks under lightweight edge licensing.

## Technical Highlights & Trade Offs

Full training code, weights, Ultralytics curves, the 2024 BRIDA LKTI paper, and open dataset scripts are linked above.

### System & Benchmark Specs

| Component | Verified Detail |
| --- | --- |
| **Dataset provenance** | `1,392` manual real world photos (`3.74 GB` on [Kaggle](https://www.kaggle.com/datasets/mkaspulanwar/rupiah-banknotes-dataset), `IMG_20240527_*` & `IMG_20240528_*`, `156` to `202` per class + `143` `idr_mix`, tooling in [`anwarpage/indonesian-rupiah-dataset`](https://github.com/anwarpage/indonesian-rupiah-dataset)) merged via Roboflow with supplementary open source Rupiah images (`rp1000_*` to `rp100000_*`) into `2,877` total images (`~2,016` train, `~575` val / `689` instances, `~286` test) |
| **Model & training** | Ultralytics `YOLOv8n` (`yolov8n.yaml` from scratch, Epoch 1 `mAP@0.5 = 0.0019`), `100` epochs, `imgsz=640`, `batch=16`, AMP, `close_mosaic=10`; `129` layers, `3,012,213` params, `8.2 GFLOPs`, `6.25 MB` `best.pt` (Epoch 97, `fitness=0.8310`; Epoch 100 `last.pt` hit `95.43%` `mAP@0.5`) |
| **Counting pipeline** | `main.py` reads frames via `cv2.VideoCapture`, runs `model(frame)[0]`, filters `score > 0.8`, sums `int(class_name[2:])` per frame, and formats `id_ID` currency via `locale.currency()` |
| **Local CPU benchmark** | `24` warm runs on `12` real photos resized to `1280x720` (4 thread Intel CPU, no GPU): **`57.0 ms` median (`17.5 FPS`)**, `58.4 ms` mean, `62.8 ms` p95 (`1.6 ms` pre, `52.9 ms` forward, `1.0 ms` post, `~1.5 ms` sum/overlay; `66.9 ms` cold load, `4.14 s` first pass) |

### Per Class Validation Breakdown (`689` Instances)

| Denomination | Val Instances | Matrix Recall | AP@0.5 | Key Validation Error Pattern |
| --- | ---: | ---: | ---: | --- |
| **Rp1.000** | `112` | `92.9%` (`104/112`) | `96.8%` | `2` confused as `Rp2.000`, `6` missed as background; `8` background false positives |
| **Rp2.000** | `102` | `80.4%` (`82/102`) | `90.9%` | Hardest class: `4` confused as `Rp1.000`, `14` missed as background; `7` background false positives |
| **Rp5.000** | `79` | `89.9%` (`71/79`) | `93.5%` | `1` confused as `Rp10.000`, `7` missed as background; `0` background false positives |
| **Rp10.000** | `94` | `91.5%` (`86/94`) | `96.1%` | `0` cross class confusion, `8` missed as background; `4` background false positives |
| **Rp20.000** | `93` | `89.2%` (`83/93`) | `97.3%` | `2` confused as `Rp1.000`, `1` as `Rp50.000`, `7` missed; `3` background false positives |
| **Rp50.000** | `109` | `91.7%` (`100/109`) | `96.3%` | `1` confused as `Rp20.000`, `8` missed; `14` background false positives (highest) |
| **Rp100.000** | `100` | `94.0%` (`94/100`) | `95.7%` | `0` cross class confusion, `6` missed as background; `9` background false positives |

### Key Engineering Trade Offs

- **Strict threshold vs missed notes**: Filtering at `score > 0.8` sharply cuts false positives (`Precision` reaches `1.00` at `0.888`) but sits well above the `0.487` peak F1 point (`0.92`); one crowded `idr_mix` test photo dropped to `Rp0` under live testing.
- **Scratch init & cross source label noise**: Training `yolov8n.yaml` from scratch rather than COCO pretrained `yolov8n.pt`, plus minor label noise seen across merged dataset sources, leaves recall headroom on pale lookalike notes (`Rp1.000` vs `Rp2.000`) and blur (`65%` to `72%`).
- **Evaluation & counterfeit boundaries**: Paper Table 3 omits per condition trial counts (`n`), and the model verifies visual denomination only without authenticating UV, watermark, or tactile counterfeit features.
- **Prototype script gaps**: `main.py` targets offline `.mp4` files without live camera, temporal smoothing, or voice TTS; it points to a relative `last.pt` path, depends on OS `id_ID` locale packs, accumulates `total_money` across frames without tracking, and lacks automated tests.
