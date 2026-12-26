---
title: TaniKita
description: A multi-branch grocery platform with map-based checkout and weather-aware delivery time estimates for Banjarbakula.
date: 2024-11-19
category: Web, Machine Learning
tags: E-Grocery, Multi-Branch OMS, Delivery ETA, FastAPI, Laravel, PostgreSQL
team: M. Kaspul Anwar | https://github.com/anwarpage
image: /projects/tanikita/cover.avif
githubUrl: https://github.com/anwarpage/TaniKita-App
techStack: PHP, Laravel 13, PostgreSQL, Alpine.js, Tailwind CSS, MapLibre GL, Midtrans, Python, FastAPI, scikit-learn, Docker
---

TaniKita is an open-source reference platform for hyperlocal fresh-grocery commerce, modeled on Banjarbakula, South Kalimantan. It combines neighborhood multi-branch retail across `15` seeded stores, prepaid weekly produce boxes (**TaniBox**), wholesale HORECA ordering (**TaniB2B**), a role-scoped Admin OMS, and a stateless FastAPI delivery-ETA microservice.

The project started on November 19, 2024, as a 3rd-semester Software Engineering group final exam project ([original presentation Reel](https://www.instagram.com/reel/DCX9Dh_uEmv/)). I later continued and rebuilt it solo into the current end-to-end platform, spanning the Laravel 13 commerce and OMS backend, MapLibre GL pinpoint routing, Midtrans payment flow, Docker Compose stack, and applied ML service.

## Demo Video

https://youtu.be/bDr_q1S9Wrs

## The Business Problem

Fresh-grocery delivery in tropical Indonesian cities tends to fail on three operational realities rather than UI polish:

- **Branch-level stock mismatch**: Neighborhood stores hold different inventory, local pricing, and flash-sale availability, so a single global catalog causes stockouts and canceled orders.
- **Unreliable delivery promises**: Heavy rain and rush-hour congestion break naive distance-only ETAs, eroding customer trust at checkout.
- **Margin erosion from shipping promos**: Uncapped free-delivery subsidies and unrestricted delivery distances quickly turn long-distance orders unprofitable.

## Value Proposition & How It Works

TaniKita separates commerce rules from ML inference so daily operations stay predictable even if the ML service goes offline:

1. **Shop locally with road-level pinpointing**: Customers browse branch-scoped stock across `15` stores, drop a draggable MapLibre GL pin with OSRM/Google routing, and compare TaniExpress against simulated third-party courier benchmarks.
2. **Estimate delivery windows under live conditions**: Laravel queries FastAPI (with live Open-Meteo weather) for `P10` to `P90` delivery windows and a congestion multiplier; if ML is offline or exceeds `1.5 s`, checkout degrades silently to local deterministic rules.
3. **Protect pricing, stock & fulfillment in one core**: Laravel acts as the Single Source of Truth (SSOT) for tariffs, `Rp 15.000` free-shipping subsidy caps, cold-chain radius limits, atomic voucher quotas, Midtrans webhooks, and `4`-role RBAC operations.

![TaniKita Commerce, OMS & ML Delivery Flow](/projects/tanikita/system-flow.svg)

## Performance & Business Value

TaniKita is an open-source reference platform rather than a live commercial deployment, so no live revenue or conversion lift is claimed. Instead, verified offline benchmarks and enforced policy guardrails map directly to the operating metrics an e-grocery business has to protect:

| Area | Verified Metric / Capability | What It Means for Users & Business |
| --- | --- | --- |
| **Delivery ETA reliability** | Monotonic HGB on `39,963` public rows: `5.887 min` MAE (`+10.07%` vs 4-feature linear, `+25.13%` vs distance-only), `80.0%` `P10–P90` coverage | Gives realistic delivery windows under rain and traffic while guaranteeing heavier rain or longer trips never predict shorter ETAs |
| **Unit economics guardrails** | `Rp 15.000` free-delivery subsidy cap, `20 km` instant / `30 km` scheduled cold-chain limits, `Rp 500.000` COD cap, atomic voucher release | Stops long-distance promos from draining order margins and limits cash-on-delivery risk without manual intervention |
| **Checkout resilience** | `1.5 s` ML timeout with local fallback, `~2 ms` heuristic product ranker, deadlock-safe `lockForUpdate()` stock ledger | Checkout still completes even during ML restarts, and concurrent buyers cannot oversell branch inventory |
| **Multi-channel operations** | `15` isolated branches, `4` RBAC staff roles, prepaid weekly boxes (**TaniBox**), and HORECA wholesale (**TaniB2B**, NET 7/14/30 credit) | Supports daily retail, recurring prepaid boxes, and bulk B2B supply inside one shared inventory and OMS core |

### Commercial & Operational Scope

Within its honest boundary as a reference architecture, TaniKita is structured around two practical paths:

- **Multi-branch grocery foundation**: Regional grocers or dark-store operators can adapt the branch-scoped catalog, subsidy caps, and RBAC OMS directly without bolting multi-store logic onto a single-store template later.
- **Leak-free path to local ML**: The training feedback loop ingests only verified completed `instant` deliveries (`dispatched_at` to `delivered_at`), allowing real local order history to replace the cold-start benchmark gradually once deployed.

## Technical Highlights & Trade Offs

Full source code, offline experiment logs (`EXPERIMENTS.md`), executed notebook, and `MODEL_CARD.md` are available in the repository above.

### System & ML Specs

| Component | Verified Detail |
| --- | --- |
| **Delivery ETA model** | `HistGradientBoostingRegressor` (`monotonic_cst=[1,1,1,1]`) trained on `39,963` SHA-256 verified public urban delivery rows (`80/20` holdout); same-holdout Champion-Challenger gate and atomic `.joblib` swap (`os.replace`) |
| **Product ranker** | Explicit heuristic hybrid ranker combining sublinear TF-IDF cosine similarity, shrinkage-smoothed co-occurrence (`k = 3.0`), manual cross-category grocery pairings, and `new_arrival` cold-start boost (`~2 ms` inference) |
| **Commerce, OMS & security** | Laravel 13 + PostgreSQL 16, MapLibre GL + OSRM/Google routing, SHA-512 Midtrans webhook verification, `4` RBAC roles (`Super Admin`, `Store Manager`, `Warehouse Staff`, `B2B Manager`) with strict branch isolation, and CSV formula-injection protection |
| **Infra & verification** | 4-service Docker Compose stack (`db`, `ml-service`, `app`, `worker`) with GitHub Actions CI running `13` domain PHPUnit suites, Laravel Pint, Vite build, Python unit tests, and offline monotonicity audits |

### Key Engineering Trade Offs & Honest Limits

- **Paying `+0.47 min` MAE for strict monotonicity**: Unconstrained HGB reached `5.414 min` MAE on holdout but failed monotonicity checks by occasionally predicting shorter ETAs for longer distances or heavier rain; enforcing monotonicity protects checkout trust.
- **Cold-start benchmark vs. Banjarmasin reality**: The `39,963` training rows come from public urban food-delivery datasets (primarily India), with train/serve proxy skew on traffic and store load plus wider residuals beyond `15 km` (`70.5%` coverage vs `90.0%` under `3 km`). Real local accuracy can only be proven once live Banjarmasin deliveries accumulate.
- **Heuristic ranker over matrix factorization**: On a `40`-SKU catalog with `37` seeded baskets, collaborative filtering or neural recommenders only overfit fixtures; keeping it explicitly heuristic stays transparent, fast, and honest about offline scope.
- **Pricing SSOT in Laravel & right-sized infra**: Keeping tariffs, surge shields, and Indonesian UI copy exclusively in Laravel, and running PostgreSQL queues + single-worker FastAPI instead of Kafka or Airflow, keeps operations simple today while keeping `ml-service/train.py` decoupled for batch scaling later.
