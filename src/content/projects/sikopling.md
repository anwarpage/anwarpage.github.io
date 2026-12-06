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

SIKOPLING (Saluran Interaktif Persetujuan Lingkungan) is a web portal prototype built and trialed for the South Kalimantan Provincial Environmental Agency. It gives citizens and businesses a clear online view of where their environmental permit applications stand, while giving agency officers one protected workspace to update queues and publish official approval announcements. The prototype completed initial testing and currently awaits the agency's decision on full rollout.

I built the portal end to end together with a fellow engineer, sharing ownership across the database schema, sanitized public tracking feeds, officer admin console, CSV import pipelines, and security hardening, while an agency advisor guided the regulatory workflows.

## The Operational Problem

Environmental permits such as AMDAL, UKL UPL, DELH, and technical approvals pass through multiple review desks before final approval is issued. Without a public tracker, applicants regularly had to call or visit the agency office just to ask where their file was. On the internal side, officers worked with spreadsheets, juggled separate stage labels for AMDAL versus non AMDAL permits, and needed a safe way to share progress publicly without exposing internal notes or losing track of who edited a record.

## Value Proposition & How It Works

SIKOPLING connects agency staff and applicants through one shared database with strict privacy boundaries:

1. **Officers update records or upload spreadsheets**: Staff sign in to the admin console to add, edit, bulk delete, or import permit queues via CSV, with row by row checks catching missing registration numbers, invalid dates, or mismatched permit stages.
2. **Database rules enforce privacy and accountability**: Every write is verified by database level access policies and recorded automatically in an audit trail, while public reads strip out internal fields and expose only safe summary columns.
3. **Applicants check progress anytime**: Citizens and companies search, filter, sort, or export live queues and decree announcements across three service tracks without calling the office, with legacy internal labels automatically mapped to the right stage.

![SIKOPLING Admin to Public Data Flow](/projects/sikopling/data-flow.svg)

## Operational Capabilities & Public Service Impact

Because SIKOPLING is a trialed prototype rather than a live deployed mandate, the table below separates verified system capabilities from their operational value:

| Area | Verified Prototype Capability | What It Means for Agency Operations |
| --- | --- | --- |
| **Self service transparency** | Public search, filters, `Ctrl/Cmd + K` global search, CSV export, and live completion counters across 3 permit queues and 3 decree boards | Reduces repetitive status calls and counter visits by showing document stage and current desk position 24/7 |
| **Faster officer updates** | Validated CSV import (auto detects `,` or `;` delimiters with line by line error reports), bulk deletes, and CSV export | Replaces slow manual one by one entry and prevents broken dates or invalid statuses from reaching public tables |
| **Privacy by design** | Server side queries whitelist only 8 public columns for `perling` and `pertek` (7 for integration), keeping internal fields off the browser | Enables open public monitoring without exposing internal remarks or sensitive administrative data |
| **Governance and auditability** | Two tier `admin` and `super_admin` roles via PostgreSQL RLS plus database triggers logging every change across all 7 tables | Gives leadership a tamper resistant record of who changed what and when, which client browsers cannot forge |

### Operational Value at Rollout

If adopted into daily agency operations, the system targets two measurable operational KPIs:

- **Lower front desk inquiry volume**: Moving routine status checks to self service lookup reduces daily status calls and counter visits, letting officers focus on document review and technical hearings.
- **Less weekly reporting overhead**: Normalizing AMDAL, UKL UPL, technical approval, and decree data into one audited schema cuts manual spreadsheet reconciliation hours while giving department heads reliable backlog visibility.

## Technical Highlights & Trade Offs

Full source code and the live prototype are linked above. Key engineering decisions include:

- **Data schema and status normalization**: Designed six Supabase PostgreSQL tables (`monitoring_*` and `pengumuman_*` for `perling`, `pertek`, and `integrasi`) and server side mappers in `public-queue.ts` that normalize legacy officer labels into separate AMDAL (12 stage FKA and Andal RKL RPL) and non AMDAL tracks while feeding homepage counters via parallel `head: true` exact counts.
- **Admin console and tolerant CSV ingestion**: Built officer CRUD pages, multi page bulk actions, server side filtering and sorting, and `/admin/api/[layanan]/import`, which parses quoted cells, detects `,` or `;` delimiters, validates ISO dates and allowed statuses, and reports failing rows individually instead of rejecting an entire upload.
- **Database enforced security and SSR auth**: `hooks.server.ts` verifies users with `auth.getUser()` and a single token refresh fallback rather than trusting cookie payloads; PostgreSQL `current_app_role()` checks server controlled `app_metadata` plus an active `admin_profiles` row, and `write_admin_audit_log()` triggers capture before/after diffs while client inserts to `admin_audit_logs` are revoked.
- **Automated testing**: Includes Vitest unit tests (`universal-search.test.ts`) and Playwright E2E tests (`home.e2e.ts`, `admin-table.e2e.ts`) covering responsive navigation, reduced motion behavior, and seeded Supabase admin table workflows.
- **Known trade offs**: Public queue and announcement queries currently cap output at `.limit(300)` rows sorted by latest update, which fits active queues during trials but will need server side pagination once multi year archives grow; CSV imports also insert row by row rather than batch upserting, favoring clear per row error feedback over peak throughput on very large files.
