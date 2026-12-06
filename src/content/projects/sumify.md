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

Sumify AI is a collaborative prototype built by a three person team for managers, small teams, and students who run meetings in Indonesian or English. Rather than handing back a wall of raw transcript text, it turns a voice recording into a structured document that lists key decisions, next steps, and who owns each task.

My primary focus was the AI summarization layer, designing the structured LLM prompts, output validation, and automated PDF report pipeline that turn raw transcripts into reliable documents, alongside building the Android client so users can record audio and receive reports in one flow.

## Demo Video

https://youtube.com/shorts/O9PHaKJbLDA

## The Business Problem

Teams often spend 30 to 45 minutes after a meeting replaying audio and writing minutes by hand. Important decisions get lost in chat threads, and follow ups stall because task owners and deadlines are never written down clearly. Meanwhile, commercial AI meeting tools charge monthly per seat or rely on per minute cloud transcription APIs that quickly inflate operating costs for growing teams.

## Value Proposition & How It Works

Sumify AI turns spoken discussions into a client ready report in three simple steps:

1. **Record or upload on Android**: Capture a meeting directly from your phone or pick an existing audio file, then choose a Simple, Business, or Study summary layout.
2. **Local transcription and structured AI summary**: The backend transcribes speech locally without external audio API fees, skips silent pauses, and formats the discussion into key points, decisions, and an assigned task table in the same language as the meeting.
3. **Download and reuse anytime**: The result is rendered into a branded A4 PDF with an AI accuracy disclaimer, stored for offline history on mobile, and can be re exported later without running the AI again.

![Sumify AI Recording, Processing & PDF Pipeline](/projects/sumify/system-pipeline.svg)

## Performance & Business Value

Below is how the verified prototype metrics translate into practical business value:

| Area | Verified System Metric | What It Means for the Business |
| --- | --- | --- |
| **Turnaround speed** | ~30 seconds per summary tested end to end | Turns 30 to 45 minutes of manual recapping into a finished report ready before the next call |
| **Transcription cost** | Local CPU Whisper `base` (~150 MB, `int8`, configurable to `tiny`) | Zero per minute speech API bills and no external `ffmpeg` dependency, protecting operating margins |
| **LLM cost flexibility** | OpenAI compatible client swappable via 3 `.env` lines (Gemini free tier or DeepSeek) | Avoids vendor lock in and keeps per meeting text summarization costs minimal |
| **Report reliability** | Strict JSON prompt rules, missing field defaults, and cached PDF regeneration | Reduces messy or invented fields and lets teams re export PDFs without paying for another AI call |

### Commercial & Revenue Potential

If packaged for organizations, the architecture supports clear unit economics:

- **Reclaims team capacity**: Saving 30 minutes of note taking per meeting across a 10 person team recovers hours each week for billable client work and delivery.
- **High margin SaaS fit**: Eliminating per minute cloud transcription removes the largest variable cost in AI note takers, enabling a freemium or per seat team plan (free simple notes, paid branded business PDFs and shared workspaces).

## Technical Highlights & Trade Offs

Full source code is linked above for both repositories. Key engineering decisions include:

- **LLM summarization and prompt engineering (my ML scope)**: Built three template schemas (`simple`, `business`, `study`) with Indonesian and English language matching, markdown fence stripping in `parse_json_response`, and a normalization layer that fills missing fields so imperfect model output never breaks report rendering.
- **PDF report engine (my backend scope)**: Built `PDFTemplateHandler` and `PDFGeneratorService` with HTML escaping, flexible key mapping for PIC and action assignment tables, and Playwright A4 rendering run off the async loop via `asyncio.to_thread`.
- **Android client (my mobile scope)**: Single activity Kotlin and Jetpack Compose app (MVVM, Retrofit, DataStore, `DownloadManager`), offline history, built in demo mode, unit tests covering repository and onboarding flows, and build time HTTPS enforcement for release builds.
- **Async orchestration (team scope)**: Layered FastAPI backend backed by MinIO, PostgreSQL (SQLAlchemy async + Alembic), local `faster-whisper` (`beam_size=1`, `vad_filter=True`), and dedicated Celery queues (`transcription`, `summarization`, `pdf_generation`) with automatic `asyncio` fallback.
- **Known trade offs**: Running Whisper `base` on CPU prioritizes zero API cost over peak accuracy in noisy rooms and would need GPU workers for heavy concurrent traffic; formal WER and ROUGE quality benchmarks are also not yet measured.
