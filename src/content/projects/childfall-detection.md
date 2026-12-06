---
title: Telegram Child Fall Detection System with ESP32
shortTitle: Child Fall Detection
description: A child safety monitor that spots falls from low cost camera video and sends six frame alerts to caregivers.
date: 2025-03-01
category: Machine Learning
tags: Computer Vision, Pose Estimation, Fall Detection, IoT, ESP32-CAM
image: /projects/childfall-detection/cover.avif
# githubUrl: https://github.com/AndriRahmadani12/child-fall-detection-system-iot-deeplearning
team: M. Kaspul Anwar | https://github.com/anwarpage, Andri Rahmadani | https://github.com/AndriRahmadani12, Henny Kartika | https://github.com/hennykartika, Muhammad Lutfan | https://github.com/MLutfan
techStack: Python, MediaPipe Pose, OpenCV, NumPy, ESP32-CAM (C/C++), AsyncIO & aiohttp, Telegram Bot API
---

Telegram Child Fall Detection System is a real time computer vision and IoT safety prototype that monitors a room from a low cost camera and alerts caregivers on Telegram when a child falls.

In this team project, I owned the **real time computer vision pipeline and camera integration**, upgrading a basic single frame detector to multi frame pose tracking, six frame alert grids, and live room streaming.

## Demo Video

https://youtu.be/9MAKYy4xKGU

## The Problem

Affordable home and daycare safety monitoring faces three practical barriers:

- **Constant false alarms**: Young children crouch, sit, and play on the floor, triggering naive single frame posture checks repeatedly.
- **Ambiguous single snapshots**: One blurry still image rarely tells a caregiver whether a child actually fell or simply lay down.
- **High commercial hardware cost**: Dedicated smart nursery monitors remain costly for small daycares and everyday households.

## Value Proposition & How It Works

The prototype turns an affordable camera into an automated safety watch in three steps:

1. **Stream live room video**: A compact WiFi camera broadcasts continuous room footage to a local monitoring station.
2. **Verify posture and motion**: Pose tracking checks body orientation, downward movement, and floor position across three consecutive frames before confirming a fall.
3. **Send six frame visual proof**: Caregivers receive an immediate Telegram alert showing six chronological frames of the incident.

![Child Fall Detection Workflow](/projects/childfall-detection/pipeline-workflow.svg)

## Verified Capabilities & Commercial Potential

This prototype pairs pretrained pose estimation with motion rules verified via live video demos, with no labeled benchmark dataset or commercial users yet:

| Area | Verified System Capability | Safety & Business Value |
| --- | --- | --- |
| **Multi frame filter** | `4` posture and motion rules (`>= 3/4`) across `3` frames + `10` frame cooldown | Reduces single frame false alarms during normal play |
| **Visual context** | `15` frame ring buffer stitched into a `2x3` (`6` frame) Telegram alert | Lets caregivers judge urgency in seconds |
| **Low cost capture** | Commodity `ESP32-CAM` streaming `QVGA` video over local WiFi | Cuts hardware cost versus proprietary smart cameras |

### Commercial & AI Expansion Potential

- **Smart nursery & daycare fit**: Hardened into a local edge hub, the design fits affordable home kits or subscription monitoring for kindergartens and daycare centers.
- **Trained ML roadmap**: Replacing rule thresholds with a lightweight temporal classifier trained on labeled fall datasets would unlock measurable precision, recall, and false alarm rates.

## Technical Highlights & Trade Offs

### System & Architecture Specs

| Component | Verified Detail |
| --- | --- |
| **Camera stream** | AI Thinker `ESP32-CAM` (`OV2640`, `QVGA`, JPEG quality `10`, dual PSRAM buffers, `CAMERA_GRAB_LATEST`, `20 MHz` clock) serving HTTP MJPEG on `:81/stream` |
| **Pose kinematics** | Python, OpenCV, and pretrained `MediaPipe Pose` (`9` keypoints, `0.6` confidence); checks `H/W < 0.40`, hip `dy > 0.04`, `ay > 0.01`, and `hip_y > 60%` frame height |
| **Alerts & scope** | `15` frame ring buffer stitching `2x3` grids + async `aiohttp` Telegram module built on branch `feat/integrasicam` of a private team repository |

### Key Engineering Trade Offs

- **Rule based vs trained metrics**: Pretrained pose tracking plus heuristic thresholds were tested on live demos without a labeled fall test set, leaving precision, recall, and false positive rate unmeasured.
- **Coordinate scale & async wiring**: Velocity and acceleration checks compare pixel deltas against normalized style thresholds (`0.04`, `0.01`), making posture ratio and floor height dominate; `asyncio.run()` and `aiohttp` photo uploads need event loop hardening before production.
- **Unmerged branch & config hygiene**: Live camera and kinematic upgrades live on `feat/integrasicam` separate from the FastAPI upload wrapper on `main`, and credentials require strict environment variable loading before deployment.
