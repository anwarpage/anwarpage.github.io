---
title: "HafalQ: Tasmi' Qur'an Memorization App"
shortTitle: HafalQ
description: A Qur'an memorization app using the Tasmi' method with looped recitation audio, offline verses, and prayer times.
date: 2025-06-22
category: Mobile
tags: Quran, Education, Memorization, Flutter
image: /projects/hafalq/cover.avif
githubUrl: https://github.com/anwarpage/HafalQ
team: Wifda Muna Fatihia, M.Tr.Kom., M. Kaspul Anwar | https://github.com/anwarpage, Muhammad Fahrul Bahri | https://github.com/Theseadev, Akhmad Hafidz Ardianto | https://github.com/Hzkun001, Muhammad Lutfan | https://github.com/MLutfan
institution: Faculty of Da'wah and Communication Sciences, Antasari State Islamic University Banjarmasin
techStack: Flutter, Dart, Provider, audioplayers, SharedPreferences, Geolocator & Geocoding, Qur'an API (quran.gading.dev, alquran.cloud), Aladhan API
---

HafalQ is a mobile Qur'an memorization app built around the **Tasmi'** method of listening to recitations and repeating them until memorized. It unites looped recitation audio, offline ready surahs, and daily prayer times in one app.

As **Product Leader** in a five person team for the Faculty of Da'wah and Communication Sciences at UIN Antasari Banjarmasin, I coordinated scope and delivery. The funded v1 MVP shipped with its report before follow on development paused when faculty sponsorship stalled.

## The Problem

Most Qur'an apps focus on casual reading rather than daily memorization drills:

- **Manual replay friction**: Standard players stop after one pass, forcing repeated taps during Tasmi' listening.
- **Unstable mobile networks**: Learners lose verse access whenever external Qur'an servers stall on weak campus or rural signals.
- **Split daily routines**: Switching between separate apps for prayer times, Hijri dates, and study breaks focus.

## Value Proposition & How It Works

HafalQ organizes daily memorization into three simple steps:

1. **Check daily essentials**: Open local prayer times, city greeting, and the Hijri calendar on one home screen.
2. **Read reliably offline**: Browse or search all 114 surahs with Arabic text, Indonesian translation, and transliteration cached locally.
3. **Drill with Tasmi' audio**: Set playback speed from 0.5x to 2.0x and loop a surah or individual verses 1x, 5x, 10x, or 15x hands free.

![HafalQ Tasmi' Memorization Flow](/projects/hafalq/data-flow.svg)

## Delivered Capabilities & Product Potential

Because development paused after the funded v1 MVP report with no public release or revenue yet, verified capabilities stay separate from commercial potential:

| Area | Verified v1 MVP Capability | User & Product Value |
| --- | --- | --- |
| **Tasmi' drills** | Surah and per ayah repeat (`1x` to `15x`) with speed control (`0.5x` to `2.0x`) | Cuts manual replay taps during memorization |
| **Offline resilience** | Dual API fallback, auto retries, `30` day surah cache, and `12` hour prayer cache | Keeps opened surahs readable on weak signal |
| **Daily hub** | Reader, saved bookmarks, GPS prayer times, and dark mode | Consolidates daily Islamic study into one app |

### Commercial & AI Potential

- **EdTech monetization**: Once remaining menus and tracking ship, the model fits freemium plans or licensing for Islamic schools and campus tahfidz programs.
- **Future AI upgrade**: Adding Arabic speech recognition later could verify recitations automatically and flag missed words.

## Technical Highlights & Trade Offs

Full Flutter source, Figma links, and commit history are linked in the repository above.

### System & Architecture Specs

| Component | Verified Detail |
| --- | --- |
| **Stack** | Flutter (`Dart ^3.8.1`), `provider ^6.0.0`, `audioplayers 6.5.0`, `shared_preferences ^2.5.3`, `geolocator ^10.1.0`, `geocoding ^2.1.0`, `hijri ^3.0.0` |
| **Data & cache** | `QuranApiService` calls `quran.gading.dev` (`10s` timeout, `3` retries with `1s`/`2s`/`4s` backoff, `30` day cache), normalized `alquran.cloud` fallback, `npoint.io` transliteration merge, and `12` hour Aladhan GPS cache |
| **CI & team** | GitHub Actions passes `flutter analyze` (zero compile errors) and `5/5` unit tests (`JSON` fallback, prayer cache, `SharedPreferences` bookmarks); `66` commits across `4` contributors (`33` by M. Kaspul Anwar) |

### Key Engineering Trade Offs

- **Remaining UI stubs**: Three Home tiles (`Qari`, `Hafalan`, `Kiblat`) remain placeholders, and `SettingsPage` volume and font sliders stay local to that screen.
- **Online audio & latin**: Verses cache locally for `30` days, while murottal audio streams online and transliteration fetches separately from `npoint.io`.
- **Testing & v1 scope**: Unit tests verify parsing and local persistence while widget and audio playback tests remain unwritten, and v1 has no AI speech model.
