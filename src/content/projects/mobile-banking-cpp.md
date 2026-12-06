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

Mobile Banking CLI is a text based banking simulator built as a solo introductory C++ project to model everyday retail banking steps inside a terminal. Users sign in with a card number and access code, check their balance, make deposits or withdrawals, inspect account info, and view a chronological log of session transactions without relying on an external database.

Before writing code, I mapped the complete control flow visually in Flowgorithm (`Mobile_Banking_Flowchart.fprg`) and translated it into a 193 line C++ program to practice organizing user state, enforcing rules like preventing overdrafts, and structuring nested session loops cleanly.

## Demo Video

https://youtu.be/-okEDTQCMsQ?si=LRvHrMOpqRUrJWM9

## The Programming Exercise

Even a simple banking menu combines several core programming fundamentals that must stay consistent throughout a session:

- **Matching user credentials**: Finding the right customer record from multiple stored accounts without hardcoding a separate branch for each user.
- **Protecting account balances**: Preventing withdrawals that exceed the current balance while keeping stored balances synchronized after every action.
- **Tracking transaction history**: Recording each completed deposit or withdrawal in order so the user can review a statement at any time during the session.

## How It Works

The program organizes customer accounts in a 2D array and session statements in a structured array inside nested `do while` loops:

1. **Authenticate via sequential search**: The user enters a card number and access code, and a linear scan checks all four pre registered account rows to bind the active session index.
2. **Transact with balance validation**: Inside the account menu, users check balances, deposit cash, or withdraw funds with a guard check blocking withdrawals larger than the current balance.
3. **Inspect live session history**: Every successful deposit or withdrawal appends a typed `Transaksi` entry (type, date, amount) that can be listed on demand from the `Mutasi Rekening` menu.

![Mobile Banking Authentication & Transaction Flow](/projects/mobile-banking-cpp/workflow.svg)

## Foundations Practiced & Engineering Value

As an introductory algorithm and data structure project rather than a production banking system, its purpose is practicing clean state management from flowchart to code:

| Area | Verified Implementation | Engineering Skill Demonstrated |
| --- | --- | --- |
| **Algorithmic lookup** | Linear search across a `4 × 4` account table (`akses[4][4]`) storing access code, card number, name, and balance | Applies sequential search (`O(n)`) to authenticate and index multi user records |
| **Safe state transitions** | Converts string balances with `std::stoi()`, blocks `tarikan > saldo_sekarang`, and writes updates via `std::to_string()` | Enforces business invariants before mutating shared account state |
| **Structured audit log** | Append only `struct Transaksi mutasi[100]` storing transaction type, date, and amount | Models heterogeneous transaction records with typed structs for ordered reporting |
| **Flowchart driven design** | Authored first in Flowgorithm (`Mobile_Banking_Flowchart.fprg`) before translating to 193 lines of C++ | Practices separating control flow design from language syntax |

## Technical Highlights & Trade Offs

Full source code and the Flowgorithm diagram are linked above (`mobile-banking.cpp`, 193 lines). Key implementation notes and honest limitations include:

- **Minimal standard library footprint**: Uses only `<iostream>` and `<string>` for input, parsing, and formatted terminal output, plus `system("cls")` to reset screens between menus.
- **Nested session flow**: Separates the outer login loop from the inner transaction loop so a user can run multiple operations before deciding whether to sign in again or exit.
- **Known trade offs**: All balances and mutations live strictly in memory (resetting on exit, capped at 100 entries, with a hardcoded date string `08-06-2024`). Numeric inputs assume valid integers via `std::stoi()` without exception or negative amount checks, `ditemukan` is not reset across repeated login attempts, simulated loading uses a CPU spin loop instead of a timer sleep, and secondary menu items (account registration, PIN change, virtual account) remain UI placeholders.
