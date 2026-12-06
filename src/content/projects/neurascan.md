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

NeuraScan is a browser based brain MRI screening prototype that checks a scan across four categories (**Glioma**, **Meningioma**, **Pituitary**, and **No Tumor**) and highlights suspected tumor regions directly on the image. Instead of returning a bare text label, it displays the original scan beside the outlined result with a confidence score and processing time as a visual aid to support human review rather than replace a specialist.

Built in a cross university collaboration with Andri Rahmadani and Henny Kartika, I handled over half of the MRI mask annotation across the four tumor classes (with Andri and Henny completing the rest) and collaborated on `YOLO11n-seg` model selection and training experiments. To bring the model out of notebooks into a testable workflow, I also built the browser screening interface and integrated it with the FastAPI inference service.

## Demo Video

https://youtu.be/7-NVucEu0XY

## The Problem

Reviewing brain MRI slices manually demands sustained specialist attention, and clinics outside major referral hospitals often face radiologist shortages and slow screening turnaround. Simple image classifiers that output only a tumor name still leave reviewers searching for the lesion boundary, while plain rectangular boxes include surrounding healthy tissue. Meanwhile, trained vision models rarely move beyond research scripts unless wrapped in a fast, low friction web workflow that reviewers or trainees can test immediately.

## Value Proposition & How It Works

NeuraScan turns raw brain MRI slices into color coded visual comparisons in four steps:

1. **Upload or pick an MRI scan**: Drop a local MRI image, paste an image link, or click one of four built in sample scans right inside the browser.
2. **Run local vision analysis**: A compact `6.0 MB` segmentation model scans the image (`640x640`) on standard CPU hardware in a fraction of a second (`~140 ms`) to check for Glioma, Meningioma, Pituitary, or No Tumor.
3. **Outline the suspected lesion**: For detected tumors, the backend draws both a bounding box and a color coded pixel mask (`Glioma` in green, `Meningioma` in red, `Pituitary` in blue), while healthy `No Tumor` scans remain clean with no colored overlay.
4. **Compare side by side**: The split screen shows the original scan beside the highlighted result together with confidence percentage, processing time, a specialist consultation reminder, and browser saved session state until reset.

![NeuraScan MRI Screening Flow](/projects/neurascan/inference-pipeline.svg)

## Performance & Business Value

Evaluated on `506` labeled validation instances (selected `best.pt` checkpoint at Epoch 100) and benchmarked locally on standard CPU hardware, the verified metrics translate into clear prototype value and boundaries:

| Area | Verified Metric | What It Means for Users & Organizations |
| --- | --- | --- |
| **Lesion outline accuracy** | `95.82%` mask overlap score (`mAP@50`) and `71.39%` strict boundary score (`mAP@50 to 95`) | Reliably pinpoints suspected tumors across all four classes, while stricter pixel edge scoring confirms specialist review stays essential |
| **Detection balance** | `94.61%` Mask Precision and `93.76%` Mask Recall (`506` validation instances) | Keeps visual highlights focused while catching over nine in ten labeled regions in the validation split |
| **Per class consistency** | Mask `AP@50`: `98.8%` Pituitary, `97.4%` No Tumor, `94.6%` Meningioma, `92.4%` Glioma | Strongest on distinct pituitary and healthy scans, with diffuse glioma borders proving hardest to trace cleanly |
| **Speed, cost & privacy** | `6.0 MB` model (`2.84M` params); `~140 ms` median end to end on laptop CPU (`182 ms` p95), no GPU needed | Delivers instant local visual feedback on modest clinic hardware with zero per scan cloud API fees and patient images staying on premise |

### Commercial & Product Potential

NeuraScan is currently a local academic prototype rather than a clinically certified medical device, and hospital deployment would require multi center clinical validation and regulatory approval. Within that honest boundary, its compact `6.0 MB` CPU architecture fits two practical value paths:

- **Pre screening triage assistant (post clinical validation)**: Regional clinics and teleradiology groups could run a lightweight on premise model as a first pass visual filter to flag urgent suspected scans earlier in the queue while avoiding recurring per scan cloud GPU costs.
- **Medical education and research tool (near term path)**: Without waiting for clinical device clearance, the split screen web workflow can serve universities, radiology trainees, and research labs as an interactive sandbox for inspecting tumor locations and comparing annotated MRI examples under institutional licensing.

## Technical Highlights & Trade Offs

Full frontend code, FastAPI inference service, trained weights, and Ultralytics validation artifacts are available in the repository above. Key engineering details include:

- **Model selection and training setup**: We selected Ultralytics `yolo11n-seg.pt` (`203` layers, `2,843,388` parameters, `9.8 GFLOPs`, `5.997 MB` deployed `backend/model/best.pt`, SHA identical to `runs/segment/train2/weights/best.pt`) to keep local CPU inference fast and lightweight. Trained for `100` epochs (`3.94` hours) at `imgsz=640`, `batch=8`, AMP enabled, with `close_mosaic=10`, HSV jitter, horizontal flip, and random erasing on `Labeled-MRI-Brain-Tumor-Dataset-Segmentasi-4`. Modeling `No Tumor` as an explicit annotated class (`96` validation instances) lets the model confirm healthy brains directly rather than relying purely on empty detections.
- **Per class validation breakdown (`506` instances)**: Direct inspection of the embedded `best.pt` metrics, Precision Recall curves, and confusion matrix reveals where errors concentrate:

| Class | Val Instances | Correct Recall | Box AP@50 | Mask AP@50 | Key Validation Error Pattern |
| --- | ---: | ---: | ---: | ---: | --- |
| **Glioma** | `162` | `92.6%` (`150/162`) | `91.0%` | `92.4%` | `12` missed as background; `19` background false positives |
| **Meningioma** | `129` | `90.7%` (`117/129`) | `94.4%` | `94.6%` | `9` missed as background; `1` predicted `No Tumor`, `2` `Pituitary` |
| **No Tumor** | `96` | `97.9%` (`94/96`) | `97.4%` | `97.4%` | `2` missed as background; `0` falsely flagged as tumor |
| **Pituitary** | `119` | `97.5%` (`116/119`) | `98.8%` | `98.8%` | `2` missed as background; `1` predicted `Glioma` |

- **Inference API, frontend integration, and local CPU benchmark**: `backend/app.py` decodes uploaded bytes in memory (`np.frombuffer` and `cv2.imdecode`), runs `model.predict(conf=0.5, iou=0.5, imgsz=640)`, resizes predicted binary masks (`mask > 0.5`) back to original dimensions, skips mask drawing for `No Tumor`, writes outputs under `static/`, and returns JSON (`terdeteksi`, `confidence`, `url_image_output`, `processing_time`). Across `20` warm `POST /predict/` requests (`TestClient` on an 8 thread Intel CPU, no GPU) over the four built in MRI samples, end to end latency measured **`139.5 ms` median** (`182.2 ms` p95), with pure model execution taking `136.5 ms` median (`4.4 ms` preprocess, `127.3 ms` forward pass, `3.8 ms` postprocess) and OpenCV overlay plus JPEG serialization adding only `~3 ms` (`845 ms` model cold load, `3.81 s` on the very first uncached CPU pass). The vanilla HTML, CSS, and JavaScript frontend (`frontend/asset/js/main.js`) supports drag and drop uploads, remote URL fetching via `Blob`, four sample MRIs, animated confidence bars, and `localStorage` persistence with reset controls.
- **Known clinical and engineering trade offs**:
  - **Clinical scope, annotation variance, and false negatives**: Validation covers `506` 2D slices from one labeled dataset (no formal comparison benchmark against larger segmentation backbones recorded in the repo) rather than multi center 3D DICOM or NIfTI volumes. Because polygon masks were annotated manually across three students without radiologist review or formal agreement scoring, subtle boundary variance can especially affect diffuse Glioma borders; in validation, `21` tumor instances were missed as background (`12` Glioma, `9` Meningioma) plus `1` Meningioma predicted as `No Tumor`, so the tool must remain strictly human in the loop.
  - **Mask rendering and multi lesion metadata**: OpenCV currently fills masks with solid opaque BGR colors (`annotated_img[mask_resized > 0.5] = color`) rather than alpha blended translucent overlays, obscuring underlying MRI tissue texture, and the JSON response returns only `result.boxes[0]` even when multiple regions are drawn on the scan.
  - **Prototype hardening gaps**: Verified live against a blank non MRI image (`640x640`), when no box clears `conf=0.5` `backend/app.py` returns `url_image_output: null`, which currently triggers the frontend missing image fallback instead of a dedicated no detection card. Saved `static/output_*.jpg` files also accumulate without cleanup, `backend/requirements.txt` reflects a broader dev freeze rather than pinned runtime deps, CORS is open (`*`) with no auth or file validation, no automated test suite exists yet, and the client targets `http://127.0.0.1:8000/predict/` for local execution.
