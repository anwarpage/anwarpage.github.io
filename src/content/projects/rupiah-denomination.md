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

Rupiah Denomination is an assistive computer vision prototype designed to help visually impaired people identify all seven Indonesian paper banknotes (`Rp1.000` through `Rp100.000`) and calculate the combined cash value in a single camera frame. Instead of handling only one flat bill at a time, the system locates multiple circulated notes simultaneously and displays their running Rupiah total alongside an openly published real world banknote dataset.

I led the data engineering, open dataset release, and model evaluation report as first author of our 2024 South Kalimantan BRIDA research paper (*Lomba Karya Tulis Ilmiah*). I manually photographed `1,392` Indonesian Rupiah banknotes across varied angles, folds, lighting, and multi note scenes, then published the open dataset on [Kaggle](https://www.kaggle.com/datasets/mkaspulanwar/rupiah-banknotes-dataset) and [GitHub](https://github.com/anwarpage/indonesian-rupiah-dataset) with `metadata.csv`, Python stratified split and stats utilities, and a PyTorch `ResNet18` starter notebook. Across the object detection workflow, I partnered with Andri Rahmadani (who built the `YOLOv8n` training and OpenCV counting scripts) and Muhammad Lutfan on Roboflow data curation, quality filtering, confusion matrix and precision recall error analysis, and lighting and blur stress testing.

## The Problem

Everyday cash payments remain difficult and risky for visually impaired Indonesians, estimated at roughly `1.8` million people in national statistics cited in our study. Raised tactile markings on paper Rupiah wear smooth quickly in circulation, leaving users vulnerable to wrong change or fraud when handling folded, faded, or dimly lit bills without sighted assistance. Meanwhile, basic single image classifiers break down when someone holds multiple banknotes together, and even a single false background detection corrupts the counted cash total.

## Value Proposition & How It Works

The prototype turns raw camera footage of circulated banknotes into labeled denominations and an automatic Rupiah sum in four steps:

1. **Capture the cash scene**: Read video frames containing one or multiple Indonesian Rupiah banknotes across varied lighting, angles, folds, and backgrounds.
2. **Detect every banknote**: A compact `6.25 MB` object detection model scans each frame on standard CPU hardware in `~57 ms` (`~17.5 FPS`) to locate all seven paper denominations.
3. **Filter weak guesses & sum totals**: Only detections above `80%` confidence pass into the counter so background clutter does not inflate the total; each verified label is parsed into its Rupiah value and summed per frame.
4. **Display labeled bills & running sum**: Bounding boxes mark every recognized note alongside the formatted Indonesian currency total (`Total uang: Rp...`), providing the visual counting core designed to feed spoken voice output in a future mobile app.

![Rupiah Denomination Detection and Summation Flow](/projects/rupiah-denomination/pipeline-workflow.svg)

## Performance & Business Value

Evaluated on `689` labeled validation banknote instances (`best.pt` checkpoint at Epoch 97), tested across three controlled lighting and blur conditions in our research study, and benchmarked locally on standard CPU hardware, the measured metrics translate directly into practical user value and clear limits:

| Area | Verified Metric | What It Means for Users & Organizations |
| --- | --- | --- |
| **Multi note detection accuracy** | `95.24%` `mAP@0.5`, `81.76%` strict `mAP@0.5 to 0.95`, and `0.92` peak F1 score | Reliably finds and labels all seven Rupiah denominations in one frame, including tight bounding boxes on circulated notes |
| **Precision vs recall balance** | `97.51%` Box Precision and `87.88%` Box Recall (`689` validation instances) | Strongly resists miscounting background items as cash, accepting a conservative trade off where occluded bills may need a clearer angle |
| **Lighting & blur resilience** | `90%` to `95%` normal light (`92.6%` avg), `90%` to `93%` low light (`91.4%` avg), `65%` to `72%` blur (`68.6%` avg) | Stays accurate in dim indoor stalls and storefronts, while confirming that hand shake or motion blur remains the main accuracy drop |
| **Speed, footprint & open data** | `6.25 MB` model (`3.01M` params); `~57 ms` median per `720p` frame (`~17.5 FPS`, `62.8 ms` p95) on CPU; `1,392` open raw photos | Runs offline on modest hardware with zero per scan cloud API costs, fits edge or mobile budgets, and provides reusable local currency data |

### Commercial & Product Potential

This system is currently a research prototype (`main.py` processes recorded video files with visual text overlays; spoken voice readout, live mobile camera packaging, counterfeit detection, and direct visually impaired user trials are not yet built). Within those honest boundaries, the lightweight `6.25 MB` offline model supports two realistic value paths:

- **Assistive mobile app via NGO or public grants**: Packaging the offline detector with Indonesian Text to Speech audio and vibration cues enables free or grant funded distribution through disability associations, corporate CSR programs, or regional innovation initiatives without recurring cloud server bills.
- **Low cost retail cash aid**: Paired with camera stabilization and dedicated counterfeit sensors, the fast CPU counting engine can support accessible self checkout kiosks, small merchant cash reconciliation tools, or assistive point of sale terminals under lightweight edge licensing.

## Technical Highlights & Trade Offs

Full training scripts, `YOLOv8n` weights, Ultralytics evaluation curves, the 2024 BRIDA LKTI paper, and the open Rupiah dataset tooling are available in the repositories above. Key engineering details include:

- **Dataset provenance & composition (`1,392` original vs `2,877` combined)**: All `1,392` original JPG photos (`3.74 GB` on [Kaggle](https://www.kaggle.com/datasets/mkaspulanwar/rupiah-banknotes-dataset), mirrored via metadata, split scripts, and a PyTorch `ResNet18` starter notebook in [`anwarpage/indonesian-rupiah-dataset`](https://github.com/anwarpage/indonesian-rupiah-dataset)) were photographed manually (`IMG_20240527_*` and `IMG_20240528_*`) across 7 balanced single denomination folders (`156` to `202` images each) plus `143` multi note `idr_mix` scenes. Inspection of the saved `YOLOv8n` training and validation batch plots (`train_batch*.jpg`, `val_batch*_labels.jpg`) confirms that the `2,877` image Roboflow dataset (`~2,016` train, `~575` validation with `689` labeled instances, `~286` test) combined these `1,392` manually captured photos with supplementary open source Rupiah banknote images (`rp1000_*` through `rp100000_*`) to broaden hand held and cluttered indoor background variety.
- **Model architecture & training setup**: Trained Ultralytics `YOLOv8n` (`yolov8n.yaml`, initialized from scratch as confirmed by Epoch 1 `mAP@0.5` of `0.0019`) for `100` epochs at `imgsz=640`, `batch=16`, AMP enabled, `close_mosaic=10`, HSV jitter, horizontal flip, and random erasing (`129` layers, `3,012,213` parameters, `8.2 GFLOPs`, `6.25 MB` `best.pt`). Ultralytics selected Epoch 97 (`fitness=0.8310`, `95.24%` `mAP@0.5`, `81.76%` `mAP@0.5 to 0.95`) as `best.pt`, while final Epoch 100 (`last.pt`) reached `95.43%` `mAP@0.5` and `81.70%` `mAP@0.5 to 0.95`.
- **Per class validation breakdown (`689` labeled instances)**: Direct inspection of `PR_curve.png` and `confusion_matrix.png` shows strong separation across most bills and highlights exactly where errors cluster:

| Denomination | Val Instances | Matrix Recall | AP@0.5 | Key Validation Error Pattern |
| --- | ---: | ---: | ---: | --- |
| **Rp1.000** | `112` | `92.9%` (`104/112`) | `96.8%` | `2` confused as `Rp2.000`, `6` missed as background; `8` background false positives |
| **Rp2.000** | `102` | `80.4%` (`82/102`) | `90.9%` | Hardest class: `4` confused as `Rp1.000`, `14` missed as background; `7` background false positives |
| **Rp5.000** | `79` | `89.9%` (`71/79`) | `93.5%` | `1` confused as `Rp10.000`, `7` missed as background; `0` background false positives |
| **Rp10.000** | `94` | `91.5%` (`86/94`) | `96.1%` | `0` cross class confusion, `8` missed as background; `4` background false positives |
| **Rp20.000** | `93` | `89.2%` (`83/93`) | `97.3%` | `2` confused as `Rp1.000`, `1` as `Rp50.000`, `7` missed; `3` background false positives |
| **Rp50.000** | `109` | `91.7%` (`100/109`) | `96.3%` | `1` confused as `Rp20.000`, `8` missed; `14` background false positives (highest) |
| **Rp100.000** | `100` | `94.0%` (`94/100`) | `95.7%` | `0` cross class confusion, `6` missed as background; `9` background false positives |

- **Inference pipeline & local CPU benchmark**: `main.py` loops over video frames with `cv2.VideoCapture`, runs `model(frame)[0]` at `imgsz=640`, filters boxes with `score > 0.8`, slices the numeric denomination (`int(class_name[2:])`) into `total_frame_money`, formats Rupiah via `locale.currency(..., grouping=True)` (`id_ID`), and writes annotated video frames. Benchmarked locally on a 4 thread Intel CPU (no GPU) across `24` warm runs over `12` real Rupiah photos resized to `1280x720`, end to end frame processing measured **`57.0 ms` median (`17.5 FPS`)**, `58.4 ms` mean, and `62.8 ms` p95 (`1.6 ms` preprocess, `52.9 ms` forward pass, `1.0 ms` postprocess, `~1.5 ms` Python summation and OpenCV overlay; `66.9 ms` model cold load; `4.14 s` first uncached pass). Live checks accurately identified all seven single note samples (`0.90` to `0.935` confidence) and summed paired `Rp50.000` bills to `Rp100.000`, while one crowded `idr_mix` sample dropped to `Rp0` under the strict `0.8` filter.
- **Known research and engineering trade offs**:
  - **Confidence gate vs missed bills**: Setting `threshold = 0.8` keeps false positives near zero (`Precision` reaches `1.00` at `0.888` on `P_curve.png`), but sits well above the `0.487` peak F1 operating point (`0.92`), causing overlapped or blurry notes to drop out instead of triggering lower confidence warnings.
  - **Dataset merging noise, scratch init & paper test scope**: Merging manually photographed bills with external open source images improved background variety, though visual inspection of training batch plots shows occasional cross source label noise, and `src/train.py` initialized `yolov8n.yaml` from scratch rather than COCO pretrained `yolov8n.pt`, leaving recall headroom on pale lookalike notes (`Rp1.000` vs `Rp2.000`) and blurred scenes (`65%` to `72%`). The paper's lighting and blur table (Table 3) also omits per condition sample counts (`n`), and the model checks visual denomination only without counterfeit security verification.
  - **Prototype hardening gaps**: `main.py` processes recorded `.mp4` files without live webcam input, temporal smoothing across frames, or Indonesian voice TTS output. It also references `runs/detect/train/weights/last.pt` via a relative path instead of `src/saved-model/.../best.pt`, relies on OS `id_ID` locale installation, accumulates per frame counts inside `total_money` across consecutive frames without object tracking (while `total_frame_money` resets cleanly), and has no automated test suite yet.
