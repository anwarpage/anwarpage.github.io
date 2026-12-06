---
title: Mobile Banking CLI
description: A text based banking simulator built in C++ to practice login lookup, safe balance updates, and transaction history.
date: 2024-06-19
category: Systems
tags: C++, Algorithms, Data Structures, CLI Simulation, Flowgorithm
image: /projects/mobile-banking-cpp/cover.avif
githubUrl: https://github.com/mkaspulanwar/Mobile-Banking-Algoritm-With-Cpp
team: M. Kaspul Anwar | https://github.com/anwarpage
techStack: C++, C++ Standard Library (iostream, string), Struct & 2D Array, Flowgorithm
---

Mobile Banking CLI is a solo introductory C++ simulator modeling everyday retail banking flows inside a terminal. Users sign in with a card number and access code, check balances, deposit or withdraw cash, and review a chronological session log without an external database.

Before writing code, I designed the full control flow in Flowgorithm (`Mobile_Banking_Flowchart.fprg`) and translated it into `193` lines of C++ to practice state management, overdraft guards, and clean nested session loops.

## Demo Video

https://youtu.be/-okEDTQCMsQ?si=LRvHrMOpqRUrJWM9

## The Programming Exercise

Even a simple banking menu combines three core programming fundamentals that must stay consistent across a session:

- **Matching user credentials**: Finding the right customer record from stored accounts without hardcoding a branch per user.
- **Protecting account balances**: Blocking withdrawals above the current balance while keeping balances synchronized after every action.
- **Tracking transaction history**: Logging every deposit or withdrawal in order so users can inspect statements anytime during the session.

## How It Works

Customer accounts live in a 2D array and session statements in a struct array inside nested `do while` loops:

1. **Authenticate via sequential search**: A linear scan checks the four pre registered account rows by card number and access code to bind the active session index.
2. **Transact with balance validation**: Users inspect balances, deposit cash, or withdraw funds with a guard blocking amounts larger than the current balance.
3. **Inspect live session history**: Each completed action appends a typed `Transaksi` record (type, date, amount) listed on demand under `Mutasi Rekening`.

![Mobile Banking Authentication & Transaction Flow](/projects/mobile-banking-cpp/workflow.svg)

## Foundations Practiced & Engineering Value

As an introductory algorithm and data structure exercise rather than production software, its focus is translating flowchart logic cleanly into code:

| Area | Verified Implementation | Engineering Skill Demonstrated |
| --- | --- | --- |
| **Algorithmic lookup** | Linear search across a `4 × 4` account table (`akses[4][4]`) storing code, card, name, and balance | Applies sequential search (`O(n)`) to authenticate and index multi user records |
| **Safe state transitions** | Parses balances via `std::stoi()`, blocks `tarikan > saldo_sekarang`, updates via `std::to_string()` | Enforces business invariants before mutating shared account state |
| **Structured audit log** | Append only `struct Transaksi mutasi[100]` storing transaction type, date, and amount | Models heterogeneous records with typed structs for ordered reporting |
| **Flowchart driven design** | Authored in Flowgorithm (`Mobile_Banking_Flowchart.fprg`) prior to the `193` line C++ implementation | Separates control flow design from language syntax |

## Technical Highlights & Trade Offs

Full source code and the Flowgorithm diagram are linked above (`mobile-banking.cpp`, `193` lines).

### System & Architecture Specs

| Component | Verified Detail |
| --- | --- |
| **Minimal standard library** | Uses only `<iostream>` and `<string>` for parsing and formatted output, plus `system("cls")` to reset terminal menus |
| **Nested session loops** | Separates the outer login loop from the inner transaction menu so users run multiple actions before signing out or switching accounts |

### Key Engineering Trade Offs

- **In memory state only**: Balances and history reset on exit, logs cap at `100` entries, and transaction dates use a hardcoded string (`08-06-2024`).
- **Unvalidated numeric input & login flag**: `std::stoi()` assumes valid positive integers without exception handling, and `ditemukan` is not reset across repeated login attempts.
- **Simulated delays & placeholders**: Loading animations rely on a CPU spin loop instead of a sleep timer, and extra menus (registration, PIN change, virtual account) remain UI placeholders.
