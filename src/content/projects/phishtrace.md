---
title: PhishTrace
description: A local URL safety checker that flags phishing links before you click and explains why in plain language.
date: 2026-11-22
category: Machine Learning
tags: Cybersecurity, URL Classification, LightGBM, TF-IDF, FastAPI, React
team: M. Kaspul Anwar | https://github.com/anwarpage
image: /projects/phishtrace/cover.avif
githubUrl: https://github.com/anwarpage/phishtrace
techStack: Python, scikit-learn, LightGBM, TF-IDF, FastAPI, Pydantic, Pytest, React, TypeScript, Tailwind CSS
---

PhishTrace is a local security web app that checks whether a link is safe or phishing from the URL text alone, without visiting the page or relying on static blocklists. Everyday users, support desks, and small teams can screen suspicious links privately and see the exact clues behind each warning.

I built the entire project solo, covering dataset auditing and leakage fixes, hybrid machine learning modeling and explainability, the local FastAPI service, and the React web interface for single and batch checks.

## Demo Video

https://youtu.be/qMr-1wc2lsI?si=QcdAhTIX1VHexmh_

## The Business Problem

A single clicked phishing link can expose credentials, customer records, or financial accounts. Existing screening habits leave three clear gaps:

- **Blocklists lag behind new scams**: Freshly registered phishing domains slip past static lists during the first hours of an attack.
- **Cloud threat APIs add cost and privacy risk**: Sending every internal URL to paid third party scanners creates recurring fees and exposes private links.
- **Opaque risk scores confuse users**: Tools that return only a percentage leave non technical teams guessing why a link was flagged or how to treat borderline alerts.

## Value Proposition & How It Works

PhishTrace screens suspicious links safely offline in three simple steps:

1. **Paste a link or upload a list**: Check one URL immediately or scan up to `500` links via pasted batch or CSV upload without opening any target site.
2. **Inspect the link structure locally**: The model strips `http(s)://` and `www.` for fair comparison, then evaluates `4,000` character patterns alongside `30` lexical clues such as entropy, raw IPs, lookalike characters, and risky file extensions.
3. **Act on a clear explanation**: The UI returns a safe, borderline (`50%` to `67%`), or phishing verdict with `2` to `4` plain reasons, highlights risky link segments, and keeps detailed feature scores collapsible for analysts.

![PhishTrace URL Inspection Flow](/projects/phishtrace/pipeline-workflow.svg)

## Performance & Business Value

Evaluated on `173,744` held out test URLs (`868,716` unique links) and benchmarked locally on CPU:

| Area | Verified Metric | What It Means for Users & Business |
| --- | --- | --- |
| **Overall separation** | `0.9621` ROC AUC and `89.20%` Macro F1 | Strongly separates phishing patterns from normal links without static blocklists |
| **Alert trustworthiness** | `91.20%` phishing precision and `95.66%` safe recall (`4.34%` false alarms) | Keeps alert fatigue low so teams rarely waste time reviewing clean links |
| **Threat coverage** | `80.80%` phishing recall (`50,210` of `62,143` caught) | Catches four in five malicious links from text alone while signaling where layered checks still matter |
| **Speed, cost & privacy** | `1.79 MB` CPU model; `~81 ms` single check (with explanation), `~161 ms` per `500` URL batch | Instant local triage with zero per lookup API fees and private URLs staying on device |

### Commercial & Revenue Potential

Compact CPU execution supports two practical product paths:

- **Low cost first line filter**: Support desks and SaaS platforms can screen bulk user links locally for free and escalate only borderline cases (`50%` to `67%`) to paid threat APIs.
- **Freemium security utility**: A browser extension or desktop app could offer free single link checks for individuals and paid bulk CSV audits or shared watchlists for small teams.

## Technical Highlights & Trade Offs

Full source code, training scripts, evaluation metadata, and API tests are linked above.

### System & Benchmark Specs

| Component | Verified Detail |
| --- | --- |
| **Dataset merge & leakage fix** | Merged **PhiUSIIL 2024** (`235,795` rows: `100%` safe had `https://www.` & `0%` paths) with **Malicious URLs** (`651,191` rows: `91.7%` benign omitted scheme & `87.8%` had paths); harmonized labels, ran `strip_scheme()`, dropped `18,270` duplicates (`868,716` unique, `80/20` stratified split) |
| **Shared feature contract** | Both `ml/train.py` and `backend/app/main.py` import `ml/features.py` (`safe_urlparse`, `30` lexical features + `4,000` `char_wb` 3 to 5 n gram TF IDF) for zero training serving skew |
| **Model & explainability** | **LightGBM** (`220` trees, `63` leaves, `1.79 MB`); single checks compute exact TreeSHAP (`pred_contrib=True`) on the `30` lexical features plus deterministic forensic spans (`analyze_url_forensics`, `build_plain_reasons`) |
| **API, tests & CPU speed** | FastAPI with Pydantic v2 (`/api/predict`, `-batch`, `-csv`, `/api/model-info`, `/api/health`) and `4/4` passing `pytest` tests; `~81 ms` median (`90 ms` p95) single check, `~161 ms` median for `500` URLs (`0.32 ms/URL`) |

### Model Comparison (`173,744` Test URLs)

| Model | ROC AUC | Macro F1 | Phishing Precision | Phishing Recall | Accuracy (Ref) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Logistic Regression (Lexical) | `0.7764` | `68.79%` | `74.87%` | `43.80%` | `74.64%` |
| Decision Tree (Lexical) | `0.8967` | `84.08%` | `84.23%` | `74.15%` | `85.79%` |
| Random Forest (Lexical) | `0.9296` | `84.72%` | `88.51%` | `71.90%` | `86.61%` |
| **LightGBM Hybrid (TF IDF + Lexical)** | **`0.9621`** | **`89.20%`** | **`91.20%`** | **`80.80%`** | `90.34%` |

### Key Engineering Trade Offs

- **Text only blind spots**: Excluding live HTTP content, DNS, and WHOIS domain age leaves `19.2%` of cleanly phrased phishing links undetected and causes rare TLD safe sites to trigger `4.34%` false alarms.
- **Fixed decision threshold**: The classifier uses a static `0.5` cutoff; security teams prioritizing higher recall over lower alert volume can tune this threshold without retraining.
- **URL level splitting**: Deduplication runs per normalized URL rather than grouping train and test splits by root domain, which can leave shared domain patterns across splits.
- **Production hardening**: Real deployment would pair this model as a stage one filter with live reputation checks, replace `pickle` with a version safe format, and schedule retraining against drift.
