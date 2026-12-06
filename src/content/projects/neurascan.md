---
title: NeuraScan
description: A brain MRI web prototype that identifies tumor types and outlines suspected regions for faster visual review.
date: 2025-02-01
category: Machine Learning
tags: Medical Imaging, Computer Vision, Instance Segmentation, Deep Learning, FastAPI
team: M. Kaspul Anwar | https://github.com/anwarpage, Andri Rahmadani | https://github.com/AndriRahmadani12, Henny Kartika | https://github.com/hennykartika
image: /projects/neurascan/cover.avif
githubUrl: https://github.com/AndriRahmadani12/brain-tumor-web-app
techStack: Python, PyTorch, Ultralytics YOLO11n-seg, OpenCV, NumPy, FastAPI, HTML, CSS, JavaScript
---

NeuraScan is a browser based brain MRI screening prototype that classifies scans across four categories (**Glioma**, **Meningioma**, **Pituitary**, and **No Tumor**) and outlines suspected lesions directly on the image. Displaying the original scan beside the highlighted result turns raw model output into a visual aid for human review rather than replacing a specialist.

In a cross university team with Andri Rahmadani and Henny Kartika, I annotated over half of the MRI pixel masks and collaborated on `YOLO11n-seg` model selection and training experiments. I also built the browser screening interface and FastAPI integration to move the model out of notebooks into a testable workflow.

## Demo Video

https://youtu.be/7-NVucEu0XY

## The Problem

Manual brain MRI review demands sustained specialist focus, yet regional clinics often face radiologist shortages and slow screening queues. Standard AI prototypes also fall short in three ways:

- **Labels alone miss location**: Image classifiers that output only a tumor name still leave reviewers hunting for lesion boundaries.
- **Plain boxes include healthy tissue**: Rectangular boxes cannot trace irregular tumor edges cleanly across varied brain anatomy.
- **Models stay trapped in notebooks**: Without a fast, zero setup web workflow, clinicians and trainees cannot easily inspect predictions on real slices.

## Value Proposition & How It Works

NeuraScan turns raw brain MRI slices into side by side visual comparisons in four steps:

1. **Upload or pick an MRI scan**: Drop a local MRI image, paste an image link, or load one of four built in sample scans in the browser.
2. **Run local vision analysis**: A compact `6.0 MB` segmentation model scans the image on standard CPU hardware in `~140 ms` across all four categories.
3. **Outline the suspected lesion**: Detected tumors receive a box and color coded mask (`Glioma` green, `Meningioma` red, `Pituitary` blue), while `No Tumor` scans stay clean.
4. **Compare side by side**: The split view displays original versus outlined scans with confidence score, timing, a specialist disclaimer, and browser saved session state.

![NeuraScan MRI Screening Flow](/projects/neurascan/inference-pipeline.svg)

## Performance & Business Value

Evaluated on `506` labeled validation instances (`best.pt` at Epoch 100) and benchmarked locally on CPU:

| Area | Verified Metric | What It Means for Users & Organizations |
| --- | --- | --- |
| **Lesion outline accuracy** | `95.82%` mask `mAP@50` and `71.39%` strict `mAP@50 to 95` | Reliably pinpoints suspected tumors across all four classes while confirming specialist edge review stays essential |
| **Detection balance** | `94.61%` Mask Precision and `93.76%` Mask Recall (`506` instances) | Keeps visual highlights focused while catching over nine in ten labeled regions in validation |
| **Per class consistency** | Mask `AP@50`: `98.8%` Pituitary, `97.4%` No Tumor, `94.6%` Meningioma, `92.4%` Glioma | Strongest on distinct pituitary and healthy scans, with diffuse glioma borders proving hardest |
| **Speed, cost & privacy** | `6.0 MB` model (`2.84M` params); `~140 ms` median CPU end to end (`182 ms` p95), no GPU needed | Instant local feedback on modest clinic hardware with zero cloud API fees and scans staying on premise |

### Commercial & Product Potential

NeuraScan is an academic prototype rather than a certified medical device; hospital deployment requires multi center clinical validation and regulatory approval. Within that honest boundary, two value paths stand out:

- **Pre screening triage assistant (post validation)**: Regional clinics and teleradiology teams could run the `6.0 MB` CPU model on premise to prioritize urgent suspected scans without cloud GPU bills.
- **Medical training sandbox (near term)**: Universities and radiology trainees can use the split screen interface immediately to explore annotated tumor cases under institutional licensing.

## Technical Highlights & Trade Offs

Full frontend code, FastAPI service, weights, and Ultralytics validation plots are available in the repository above.

### System & Benchmark Specs

| Component | Verified Detail |
| --- | --- |
| **Model & training** | Ultralytics `yolo11n-seg.pt` (`203` layers, `2,843,388` params, `9.8 GFLOPs`, `5.997 MB` `backend/model/best.pt`, SHA identical to `runs/segment/train2/weights/best.pt`); `100` epochs (`3.94` hrs), `imgsz=640`, `batch=8`, AMP, `close_mosaic=10` |
| **Dataset design** | `Labeled-MRI-Brain-Tumor-Dataset-Segmentasi-4` (`506` val instances); `No Tumor` modeled as an explicit annotated class (`96` val instances) rather than relying solely on empty detections |
| **Inference API & UI** | `backend/app.py` decodes uploads in memory (`cv2.imdecode`), runs `model.predict(conf=0.5, iou=0.5, imgsz=640)`, skips masks on `No Tumor`, saves to `static/`, and serves JSON to a vanilla JS UI with drag drop, URL fetch, `4` samples, and `localStorage` |
| **Local CPU benchmark** | `20` warm `POST /predict/` runs (`TestClient`, 8 thread Intel CPU, no GPU): **`139.5 ms` median** (`182.2 ms` p95); model `136.5 ms` (`4.4 ms` pre, `127.3 ms` forward, `3.8 ms` post), OpenCV/JPEG `~3 ms`; `845 ms` cold load, `3.81 s` first uncached pass |

### Per Class Validation Breakdown (`506` Instances)

| Class | Val Instances | Correct Recall | Box AP@50 | Mask AP@50 | Key Validation Error Pattern |
| --- | ---: | ---: | ---: | ---: | --- |
| **Glioma** | `162` | `92.6%` (`150/162`) | `91.0%` | `92.4%` | `12` missed as background; `19` background false positives |
| **Meningioma** | `129` | `90.7%` (`117/129`) | `94.4%` | `94.6%` | `9` missed as background; `1` predicted `No Tumor`, `2` `Pituitary` |
| **No Tumor** | `96` | `97.9%` (`94/96`) | `97.4%` | `97.4%` | `2` missed as background; `0` falsely flagged as tumor |
| **Pituitary** | `119` | `97.5%` (`116/119`) | `98.8%` | `98.8%` | `2` missed as background; `1` predicted `Glioma` |

### Key Engineering Trade Offs

- **Clinical scope & false negatives**: Validation covers `506` 2D slices from one student annotated dataset (no radiologist review, inter annotator score, or 3D DICOM/NIfTI volumes); `21` tumor instances were missed as background plus `1` Meningioma labeled `No Tumor`.
- **Opaque masks & single lesion JSON**: OpenCV fills solid BGR colors instead of alpha blended overlays (hiding tissue texture), and JSON metadata reports only `result.boxes[0]` even when multiple lesions are drawn.
- **Zero detection edge case**: Verified live on a blank `640x640` image, empty predictions return `url_image_output: null`, which currently triggers the frontend broken image fallback rather than an empty state card.
- **Prototype security & ops gaps**: Output JPEGs accumulate in `static/` without cleanup, CORS is open (`*`) with no auth or file checks, `requirements.txt` is an unpinned dev freeze, no automated tests exist, and the client targets `127.0.0.1:8000`.
