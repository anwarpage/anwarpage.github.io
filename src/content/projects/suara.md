---
title: SUARA
shortTitle: Suara
description: A mobile civic prototype where citizens read public policies, cast one vote per policy, and send agency reports.
date: 2025-12-12
category: Mobile
tags: Civic Tech, Public Policy, Public Service, Android
team: M. Kaspul Anwar | https://github.com/anwarpage
image: /projects/suara/cover.avif
githubUrl: https://github.com/anwarpage/SUARA-230104040212-TUGASAKHIR
techStack: Kotlin, Jetpack Compose, Material 3, MVVM & StateFlow, Kotlin Coroutines, Navigation Compose, Appwrite
---

SUARA (*Sistem untuk Aspirasi Rakyat*) is a native Android civic prototype built for a Mobile Programming final exam. Prioritizing core citizen features under an exam deadline, it lets users browse public policies, cast one vote per policy, and submit photo backed agency reports.

I built the citizen mobile client solo from screen design through cloud data integration. The project remains an unfinished prototype: only the citizen app is built, the community Stream tab is incomplete, and no admin or agency portal exists yet.

## The Operational Problem

Civic participation stalls when policy drafts stay scattered and citizen complaints lack clear structure:

- **Flooded anonymous polls**: Open polls lose credibility when participation is not tied to one account per citizen.
- **Scattered policy updates**: Draft policies sit across separate portals, leaving public sentiment hard to gauge.
- **Untracked social complaints**: Reports posted on social media rarely reach the responsible agency with clear proof.

## Value Proposition & How It Works

The completed citizen loop covers three core steps:

1. **Register once per national ID**: Citizens sign up with a 16 digit Indonesian national ID (`NIK`) so duplicate accounts under the same number are rejected.
2. **Read, vote, and discuss policies**: Users filter drafts by category or trending activity, check live agree percentages, cast or update one vote, and comment publicly.
3. **Send photo backed agency reports**: Citizens select a target agency, attach photo proof, and filter reports by waiting, in progress, or resolved status.

![SUARA Citizen Participation Flow](/projects/suara/participation-flow.svg)

## Operational Capabilities & Public Service Impact

Because SUARA is an unfinished citizen side prototype rather than a deployed government system, verified features map to potential civic gains once paired with an agency back office:

| Area | Verified Citizen App Capability | Potential Service Benefit |
| --- | --- | --- |
| **Accountable sign up** | 16 digit `NIK` bound to one account ID and private profile | Blocks casual duplicate accounts during citizen registration |
| **Policy sentiment** | Category and trending feed, single updatable vote, and comments | Makes public support readable in seconds |
| **Structured intake** | Agency routed report form, photo uploads, and status filters | Replaces scattered social posts with documented records |

### Planned Next Phase

- **Admin & agency dashboard**: Build a back office so government staff can publish policies, review citizen reports, and update ticket statuses.
- **Complete remaining mobile tabs**: Connect the community Stream feed, notifications, and profile editing to live data.

## Technical Highlights & Trade Offs

Full Android source code and 10 interface screenshots are linked in the repository above.

### System & Architecture Specs

| Component | Verified Detail |
| --- | --- |
| **Android stack** | Kotlin `2.0.21`, Jetpack Compose (BOM `2024.09.00`, Material `3`), Navigation Compose, Coil `2.6`, MVVM + `StateFlow`, `minSdk 24` / `targetSdk 36` |
| **Cloud backend** | Appwrite Android SDK `5.1.0` across `5` collections (`users`, `policies`, `votes`, `policy_comments`, `aspirations`) and `1` photo storage bucket |
| **Auth & ownership** | 16 digit `NIK` acts as `userId` and owner only `users` document ID; `MainViewModel` checks active sessions at launch while auth flows clear stale sessions |
| **Concurrency & voting** | `PolicyViewModel` fetches `votes` and `policy_comments` concurrently via Coroutines `async`/`awaitAll`; `submitVote` updates existing `(policy_id, user_id)` rows |

### Key Engineering Trade Offs

- **Client side identity & voting**: Registration checks 16 digit format locally without civil registry verification, and single vote enforcement relies on client lookup then update instead of a server unique index on `(policy_id, user_id)`.
- **On device tallying**: `fetchPolicies()` fans out parallel `votes` and `policy_comments` reads per policy and counts votes from Appwrite's default page limit rather than server side aggregates.
- **Exam deadline scope**: Login requires email (`NIK` login deferred), `StreamScreen`, `NotificationScreen`, and `EditProfileScreen` use sample data, Appwrite IDs live in source, and tests remain at default templates.
