---
title: Sumify AI
description: An AI meeting assistant that turns voice recordings into clear summaries, action items, and ready PDF reports.
date: 2026-09-13
category: Machine Learning, Mobile
tags: AI, NLP, Speech Recognition, Summarization, Android
team: M. Kaspul Anwar | https://github.com/anwarpage, Andri Rahmadani | https://github.com/AndriRahmadani12, Henny Kartika | https://github.com/hennykartika
image: /projects/sumify/cover.avif
githubUrl: GitHub (Backend) | https://github.com/hennykartika/sumify-ai, GitHub (Android App) | https://github.com/anwarpage/sumify-ai-fe
techStack: Python, DeepSeek LLM, faster-whisper, FastAPI, PostgreSQL, SQLAlchemy & Alembic, Celery & Redis, MinIO, Playwright, Kotlin, Jetpack Compose, Retrofit & OkHttp, DataStore
---

Sumify AI is a three person prototype built for managers, small teams, and students running meetings in Indonesian or English. Instead of returning raw transcripts, it turns voice recordings into structured documents listing key decisions, action items, and owners.

I led the AI summarization layer (structured LLM prompts, output validation, and automated PDF report generation) and built the Kotlin Android client so users can record audio and export reports in one flow.

## Demo Video

https://youtube.com/shorts/O9PHaKJbLDA

## The Business Problem

Manual meeting follow up drains team focus and commercial tools quickly add overhead:

- **Slow manual recaps**: Teams spend `30` to `45` minutes replaying recordings and typing minutes by hand.
- **Lost accountability**: Decisions disappear into chat threads because task owners and deadlines are never recorded clearly.
- **High recurring API costs**: Commercial note takers charge per seat or rely on per minute cloud transcription APIs that squeeze margins.

## Value Proposition & How It Works

Sumify AI turns spoken discussions into a client ready report in three steps:

1. **Record or upload on Android**: Capture a meeting on mobile or upload audio, then pick a Simple, Business, or Study layout.
2. **Transcribe locally & summarize**: The backend transcribes speech locally with zero audio API fees, trims silent pauses, and formats decisions and task tables in the meeting's language.
3. **Export & reuse anytime**: The result renders into a branded A4 PDF with an AI disclaimer, saves offline on mobile, and re exports without re running the LLM.

![Sumify AI Recording, Processing & PDF Pipeline](/projects/sumify/system-pipeline.svg)

## Performance & Business Value

Verified prototype benchmarks (measured locally on CPU alongside documented sync run timings) translate directly into practical business value:

| Area | Verified System Metric | What It Means for the Business |
| --- | --- | --- |
| **Turnaround speed** | `~14.2x` faster than real time local transcription (`~4.2 s` per `1` min audio), `1.6` to `2.8 s` PDF render, `~30 s` typical sync flow with LLM | Cuts `30` to `45` minutes of manual recapping down to a finished report ready before the next call |
| **Transcription cost** | Local CPU Whisper `base` (`~150 MB`, `int8`, configurable to `tiny`) | Zero per minute speech API bills and no external `ffmpeg` dependency |
| **LLM flexibility** | OpenAI compatible client swappable via `3` `.env` lines (Gemini or DeepSeek) | Avoids vendor lock in and keeps per meeting text costs minimal |
| **Report reliability** | `6/6` malformed LLM output edge cases handled, HTML XSS escaping verified, cached PDF reuse | Prevents broken layouts from messy model responses and avoids duplicate AI billing |

### Commercial & Revenue Potential

The low cost architecture fits two realistic business drivers:

- **Reclaims team capacity**: Saving `30` minutes per meeting across a `10` person team recovers hours weekly for billable delivery.
- **High margin SaaS fit**: Eliminating per minute speech API bills enables a freemium or per seat model (free simple notes, paid branded business PDFs and shared workspaces).

## Technical Highlights & Trade Offs

Full source code for both repositories is linked above.

### System & Benchmark Specs

| Component | Verified Detail |
| --- | --- |
| **LLM summarization (my ML scope)** | Three JSON schemas (`simple`, `business`, `study`) with Indonesian/English matching, `parse_json_response` markdown fence stripping, and missing field normalization (`6/6` edge cases passed: clean, fenced, wrapped text, partial keys, invalid text, and array fallback) |
| **PDF engine (my backend scope)** | `PDFTemplateHandler` and `PDFGeneratorService` with verified HTML XSS escaping, flexible PIC/action table mapping, and Playwright A4 rendering via `asyncio.to_thread` |
| **Android client (my mobile scope)** | Single activity Kotlin & Jetpack Compose app (MVVM, Retrofit, DataStore, `DownloadManager`), offline history, demo mode, unit tests, and release HTTPS enforcement |
| **Async backend (team scope)** | Layered FastAPI, MinIO, PostgreSQL (async SQLAlchemy + Alembic), local `faster-whisper` (`beam_size=1`, `vad_filter=True`), and `3` Celery queues with `asyncio` fallback |
| **Local CPU benchmarks** | `faster-whisper` `base` (`int8`, 8 thread CPU, no GPU) on an `84.6 s` speech clip: **`5.97 s` median** (`0.071` RTF, `1.02 s` cold load); Playwright A4 PDF (`5` warm runs): **`1.59 s` `simple`** (`93.1 KB`) and **`2.77 s` `business`** (`95.3 KB`, HTML `<1.1 ms`); LLM API latency remains external |

### Key Engineering Trade Offs

- **CPU transcription accuracy vs cost**: Running Whisper `base` on CPU eliminates cloud API bills, but trades peak accuracy in noisy rooms and requires GPU workers for heavy concurrency.
- **Per request Chromium launch**: `PDFGeneratorService` launches a fresh headless Chromium per export (`1.6` to `2.8 s`); pooling a persistent browser instance would cut PDF latency sharply under load.
- **Unbenchmarked NLP quality**: Formal WER transcription and ROUGE summarization benchmarks are not yet recorded in the repository.
