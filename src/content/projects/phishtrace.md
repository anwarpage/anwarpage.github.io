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

PhishTrace is a local security web app that checks whether a link is safe or phishing from the URL text alone, without opening the destination page or relying on static blocklists. It helps everyday users, support teams, and small businesses screen suspicious links privately on their own machine and understand the exact clues behind every warning.

I built the entire project solo, covering dataset auditing and leakage fixes, hybrid machine learning modeling and explainability, the local inference API, and the web interface for single and batch link checks.

## Demo Video

https://youtu.be/qMr-1wc2lsI?si=QcdAhTIX1VHexmh_

## The Business Problem

A single clicked phishing link can expose employee credentials, customer records, or financial accounts. Traditional blocklists lag behind newly registered scam domains, while opening suspicious links manually or sending every internal URL to paid cloud threat APIs introduces both security exposure and recurring cost. Worse, tools that output only a raw risk score leave non technical users guessing why a link was flagged or how to treat borderline warnings.

## Value Proposition & How It Works

PhishTrace screens suspicious links safely offline in three simple steps:

1. **Paste a link or upload a list**: Enter one URL for an instant check or scan up to 500 links at once via pasted batch or CSV upload, without ever visiting the target site.
2. **Inspect the link structure locally**: The model strips `http(s)://` and `www.` for clean comparison, then evaluates 4,000 character patterns alongside 30 structural clues such as domain length, character randomness, deep subdomains, raw IP addresses, look alike domain characters, suspicious domain endings, and executable file links.
3. **Act on a clear explanation**: The interface returns a safe, borderline (`50%` to `67%`), or phishing verdict with 2 to 4 plain reasons, highlights the risky segments directly inside the link, stores scan history locally in the browser, and keeps detailed feature attributions collapsible for analysts.

![PhishTrace URL Inspection Flow](/projects/phishtrace/pipeline-workflow.svg)

## Performance & Business Value

Evaluated on `173,744` held out test URLs (`868,716` unique links) and benchmarked locally on CPU, the verified metrics translate into practical operational value:

| Area | Verified Metric | What It Means for Users & Business |
| --- | --- | --- |
| **Overall separation** | `0.9621` ROC AUC and `89.20%` Macro F1 | Strongly separates phishing patterns from normal links without relying on static blocklists |
| **Alert trustworthiness** | `91.20%` phishing precision and `95.66%` safe URL recall (`4.34%` false alarms) | Keeps alert fatigue low so teams rarely waste time reviewing clean links |
| **Threat coverage** | `80.80%` phishing recall (`50,210` of `62,143` phishing links caught) | Catches four out of five malicious links from text alone while signaling where layered checks are still needed |
| **Speed, cost & privacy** | `1.79 MB` CPU model; `~81 ms` single check (with full explanation), `~161 ms` for `500` URLs in fast batch (`0.32 ms/URL`) | Instant local triage with zero per lookup API fees and sensitive internal URLs never leaving the machine |

### Commercial & Revenue Potential

Because the model is compact and runs locally on standard CPU hardware, it fits two realistic monetization paths if packaged into a product:

- **Cost cutting first line filter for businesses**: Small security teams, customer support desks, and SaaS platforms moderating user submitted links can screen bulk URLs locally for free and escalate only borderline links (`50%` to `67%`) to paid external sandbox or domain reputation APIs, cutting recurring third party API bills.
- **Freemium security tool**: A lightweight browser extension or desktop utility could offer free instant single link checks for individuals while charging small teams for bulk CSV audits, shared watchlists, and scheduled reporting.

## Technical Highlights & Trade Offs

Full source code, training scripts, evaluation metadata, and API tests are available in the repository above. Key engineering decisions include:

- **Why two datasets were merged and how leakage was fixed**: Auditing the raw sources revealed opposite structural biases. In **PhiUSIIL (2024)** (`235,795` rows), `100%` of safe links began with `https://www.` and `0%` had a URL path, while only `2.4%` of phishing links had `https://www.`. In **Malicious URLs** (`651,191` rows), `91.7%` of benign links omitted `http(s)://` and `87.8%` had paths, whereas `68.4%` of malicious links included a scheme. Training on either source alone caused models to memorize `http(s)://`, `www.`, or path presence instead of threat structure. Merging both datasets, harmonizing labels (collapsing benign vs phishing, malware, and defacement into binary safe vs phishing), stripping `http(s)://` and `www.` via `strip_scheme()`, and dropping `18,270` normalized duplicates before the `80/20` stratified split eliminated both prefix leakage and root domain vs deep path bias.
- **Shared feature contract and hybrid lift**: Both training (`ml/train.py`, `notebooks/phishtrace_pipeline.ipynb`) and FastAPI serving (`backend/app/main.py`) import `ml/features.py` directly (including `safe_urlparse` to handle malformed IPv6 brackets in real world URLs) for zero training serving skew. Combining `4,000` `char_wb` 3 to 5 character n gram TF IDF features with `30` lexical features in **LightGBM** (`220` trees, `63` leaves) beat all lexical only baselines on the same `173,744` test split:

| Model | ROC AUC | Macro F1 | Phishing Precision | Phishing Recall | Accuracy (Ref) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Logistic Regression (Lexical) | `0.7764` | `68.79%` | `74.87%` | `43.80%` | `74.64%` |
| Decision Tree (Lexical) | `0.8967` | `84.08%` | `84.23%` | `74.15%` | `85.79%` |
| Random Forest (Lexical) | `0.9296` | `84.72%` | `88.51%` | `71.90%` | `86.61%` |
| **LightGBM Hybrid (TF IDF + Lexical)** | **`0.9621`** | **`89.20%`** | **`91.20%`** | **`80.80%`** | `90.34%` |

- **Explainable local API and UI**: FastAPI serves `/api/predict`, `/api/predict-batch`, `/api/predict-csv`, `/api/model-info`, and `/api/health` with Pydantic v2 validation and `4/4` passing `pytest` tests (`backend/tests/test_api.py`). Single predictions compute exact LightGBM TreeSHAP (`pred_contrib=True`) sliced to the 30 lexical features (`~81 ms` median, `90 ms` p95 on local CPU) paired with deterministic forensic highlights (`analyze_url_forensics`, `build_plain_reasons`), while batch scoring skips per item TreeSHAP to process `500` URLs in `~161 ms` median.
- **Known trade offs**: URL text alone excludes live HTTP content, DNS, and WHOIS domain age, so `19.2%` of test phishing links with clean phrasing still slip through and rare TLD legitimate sites can trigger borderline flags (`4.34%` false positive rate). Classification currently uses a fixed `0.5` probability cutoff (which can be lowered if a team prefers higher recall over stricter precision) and deduplicates at the URL level rather than grouping splits by root domain. Production rollout would pair this model as a stage one filter with live reputation lookups, replace local `pickle` serialization with a version safe format, and schedule retraining against phishing drift.
