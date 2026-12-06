---
title: SILIRA
shortTitle: Silira
description: A student aspiration portal where students track reports with a ticket code and council staff manage follow ups.
date: 2024-11-09
category: Web
tags: Civic Tech, Public Service, Student Government, Full Stack
team: M. Kaspul Anwar | https://github.com/anwarpage
institution: Student Representative Council (DPM), Faculty of Da'wah and Communication Sciences
image: /projects/silira/cover.avif
githubUrl: https://github.com/anwarpage/silira
techStack: PHP 8.3, Laravel 13, Blade, Tailwind CSS 4, MySQL 8, DomPDF, JavaScript, PHPUnit
---

SILIRA (*Sistem Integrasi Layanan Interaksi dan Respon Aspirasi*) is a web portal prototype built for the Student Representative Council (DPM), Faculty of Da'wah and Communication Sciences. Students submit campus aspirations or complaints without creating an account and track official updates with a ticket code.

I built the prototype solo from its native PHP version through its Laravel refactor, owning the database schema, privacy and PIN controls, analytics dashboard, report exports, and automated feature tests.

## Demo Video

https://youtu.be/8jpctfBY6JU?si=33JdqYruXAxuXwjz

## The Operational Problem

Plain online forms collect one way entries into spreadsheets. For a campus council handling real faculty issues, three bottlenecks appear fast:

- **No status visibility**: Students cannot see whether a report was read, escalated, or resolved.
- **Scattered follow ups**: Clarifications and extra proof get buried in personal chats instead of staying with the case.
- **All or nothing privacy**: Sensitive complaints need confidentiality, while routine campus suggestions benefit from public transparency.

## Value Proposition & How It Works

SILIRA turns one way feedback forms into an auditable, two way campus service:

1. **Submit without an account**: Students pick a category, privacy tier (Public, Anonymous, or Confidential), and optional proof (`5 MB` max), receiving a ticket code (`SLR-YYYY-XXXXXXXX`), `6` char PIN, and PDF receipt.
2. **Council reviews and responds**: Authenticated DPM officers update stages from waiting to resolved, post official replies, or save internal notes hidden from students.
3. **Track and export reports**: Students check live timelines or send PIN verified replies, while officers filter analytics and export CSV, Excel, or PDF summaries.

![SILIRA Student to Council Workflow](/projects/silira/ticket-workflow.svg)

## Operational Capabilities & Campus Service Impact

SILIRA is at the prototyping stage rather than broadly deployed. Verified capabilities map directly to campus service gains:

| Area | Verified Prototype Capability | What It Means for Council Operations |
| --- | --- | --- |
| **Zero login tracking** | Ticket lookup, printable A4 PDF receipt, `4` stage timeline, PIN verified replies, and hidden internal notes | Cuts repetitive status messages and keeps every clarification in one history |
| **Three tier privacy** | Public feed, Anonymous feed masking reporter names across replies, and Confidential tickets locked by private `6` char PINs | Protects whistleblowers on sensitive cases while keeping everyday suggestions open |
| **One click reporting** | Built in analytics (`Summary`, `Per Question`, `Individual`) with filtered CSV, multi sheet Excel, and A4 PDF exports | Replaces manual semester spreadsheet recaps with ready to share council reports |

### Operational Value at Rollout

If adopted daily by the council, the portal targets two practical operational outcomes:

- **Auditable council handovers**: Timestamped verification and resolution logs keep case context intact when officers rotate each academic year.
- **Lower reporting overhead**: Automatic turnaround averages and filtered exports let officers resolve issues instead of compiling tables.

## Technical Highlights & Trade Offs

Full source code is linked above; the November 2024 native PHP version stays archived under the `v1-php-native` Git tag.

### System & Architecture Specs

| Component | Verified Detail |
| --- | --- |
| **Stack & schema** | PHP `8.3`, Laravel `13`, Blade, Tailwind CSS `4`, MySQL `8.0`, DomPDF; `4` tables (`users`, `categories`, `reports`, `report_responses`) with composite status and privacy indexes |
| **Privacy & files** | Bcrypt `6` char PINs guard confidential views and replies; private local uploads (`JPG`/`PNG`/`WEBP`/`PDF`) stream via `AttachmentController` with `nosniff` headers and `DB::afterCommit` cleanup |
| **Analytics & exports** | `ReportAnalyticsService` aggregates KPIs in MySQL (`O(1)` PHP memory), streams CSV and `2` sheet SpreadsheetML Excel via `cursor()`, and escapes `=`, `+`, `-`, `@` formula cells |
| **Hardening & tests** | `EnsureSuperAdmin` RBAC, `5` rate limiters (`5/min` login, `5/10min` submit, `30/min` lookup), `SecurityHeaders`, and `26` PHPUnit tests (`6` workflow, `13` security, `7` analytics) with `ci.yml` |

### Key Engineering Trade Offs

- **MySQL specific analytics**: `ReportAnalyticsService` uses `TIMESTAMPDIFF`, `WEEKDAY`, and `DATE_FORMAT`, tying runtime and tests to MySQL 8.0 instead of SQLite.
- **Per Question cap & `.xls` format**: The lazy loaded question view caps grouping at `2,000` rows in PHP, and Excel exports stream XML SpreadsheetML `2003` to stay lightweight.
- **Manual notifications**: Updates rely on ticket lookup, one time PIN receipts, and `wa.me` links rather than email or WhatsApp APIs, so reporters must save their receipt.
