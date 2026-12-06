---
title: SIKOPLING
description: A public portal where applicants check environmental permit status online and officers manage queues in one place.
date: 2026-04-01
category: Web
tags: Civic Tech, Public Service, Data Governance, Full Stack
image: /projects/sikopling/cover.avif
liveUrl: https://sikopling.vercel.app/
githubUrl: https://github.com/anwarpage/sikopling
team: Adhi Maulana, SP, MT., M. Kaspul Anwar | https://github.com/anwarpage, Akhmad Hafidz Ardianto | https://github.com/Hzkun001
institution: South Kalimantan Provincial Environmental Agency
techStack: PostgreSQL & Supabase (Auth, RLS), TypeScript, SvelteKit 2, Svelte 5, Tailwind CSS 4, Vitest & Playwright, GSAP & Lenis, Vercel
---

SIKOPLING (*Saluran Interaktif Persetujuan Lingkungan*) is a trialed web portal prototype built for the South Kalimantan Provincial Environmental Agency. Applicants track environmental permit progress online, while officers update queues and publish official decrees in one protected workspace; the system currently awaits the agency's full rollout decision.

I built the portal end to end with a fellow engineer, sharing ownership across the database schema, sanitized public feeds, officer admin console, CSV imports, and security hardening under guidance from an agency advisor.

## The Operational Problem

Environmental permits (`AMDAL`, `UKL UPL`, `DELH`, and technical approvals) pass through multiple desks before approval. Without a shared portal, daily operations hit three bottlenecks:

- **Repetitive status inquiries**: Applicants had to call or visit the agency office just to learn which desk held their file.
- **Fragmented spreadsheet workflows**: Officers tracked separate stage labels for AMDAL versus non AMDAL permits manually across spreadsheets.
- **Privacy and audit risks**: Staff lacked a safe way to publish progress without leaking internal notes or losing track of record edits.

## Value Proposition & How It Works

SIKOPLING connects agency staff and applicants through one shared database with strict privacy rules:

1. **Officers update records or upload CSVs**: Staff manage permit queues in the admin console, where row by row CSV checks catch missing numbers, invalid dates, or mismatched stages.
2. **Database policies guard privacy & audit trails**: PostgreSQL access rules verify every write and log changes automatically, while public queries expose only safe summary columns.
3. **Applicants check progress 24/7**: Citizens and companies search, filter, sort, or export live queues and decree boards across three service tracks without calling the office.

![SIKOPLING Admin to Public Data Flow](/projects/sikopling/data-flow.svg)

## Operational Capabilities & Public Service Impact

As a trialed prototype awaiting deployment approval, verified system capabilities map directly to public service gains:

| Area | Verified Prototype Capability | What It Means for Agency Operations |
| --- | --- | --- |
| **Self service transparency** | Public search, `Ctrl/Cmd + K` lookup, CSV export, and live counters across `3` queues and `3` decree boards | Cuts repetitive status calls and counter visits with 24/7 visibility |
| **Faster officer updates** | Validated CSV import (auto `,` or `;` detection, line level errors), bulk deletes, and CSV export | Replaces slow manual entry and blocks broken dates or statuses from public tables |
| **Privacy by design** | Server queries whitelist only `8` public columns (`7` for integration), keeping internal notes off browsers | Enables open tracking without exposing sensitive administrative remarks |
| **Governance & auditability** | Two tier `admin` and `super_admin` PostgreSQL RLS plus triggers logging all `7` tables | Gives leadership a tamper resistant edit trail that client browsers cannot forge |

### Operational Value at Rollout

If adopted daily, the portal targets two measurable operational KPIs:

- **Lower front desk inquiry volume**: Moving routine status checks online frees officers to focus on document review and technical hearings.
- **Less weekly reporting overhead**: Unifying permit and decree records into one audited schema cuts manual spreadsheet reconciliation while giving leaders live backlog visibility.

## Technical Highlights & Trade Offs

Full source code and the live prototype are linked above.

### System & Architecture Specs

| Component | Verified Detail |
| --- | --- |
| **Schema & normalization** | Six Supabase PostgreSQL tables (`monitoring_*`, `pengumuman_*` for `perling`, `pertek`, `integrasi`); `public-queue.ts` normalizes legacy labels into `12` stage AMDAL vs non AMDAL tracks with parallel `head: true` counters |
| **Admin console & CSV import** | Officer CRUD, bulk actions, server filtering/sorting, and `/admin/api/[layanan]/import` supporting quoted cells, `,`/`;` auto detection, ISO date validation, and per row error reports |
| **Auth & RLS security** | `hooks.server.ts` verifies sessions via `auth.getUser()` with single refresh fallback; `current_app_role()` checks `app_metadata` + active `admin_profiles`, while `write_admin_audit_log()` triggers log diffs with client inserts revoked |
| **Automated tests** | Vitest unit tests (`universal-search.test.ts`) and Playwright E2E suites (`home.e2e.ts`, `admin-table.e2e.ts`) covering responsive nav, reduced motion, and seeded Supabase admin tables |

### Key Engineering Trade Offs

- **Row query cap**: Public queue and decree queries currently cap results at `.limit(300)` sorted by latest update; multi year archive growth will require server side pagination.
- **Row by row CSV inserts**: The importer inserts rows sequentially rather than batch upserting, prioritizing clear per row error reporting over peak throughput on very large files.
