---
title: Flappy Bird C++
description: A playable Flappy Bird arcade game built from scratch in C++ inside a plain Windows terminal without a game engine.
date: 2024-03-30
category: Systems
tags: C++, Systems Foundations, Game Loop, Console UI, Algorithms
image: /projects/flappy-bird-cpp/cover.avif
githubUrl: https://github.com/mkaspulanwar/Flappy-Bird-Basic-Version-Built-with-Cpp
team: M. Kaspul Anwar | https://github.com/anwarpage
techStack: C++, Windows Console API (windows.h), Non Blocking I/O (conio.h), C Standard Library
---

Flappy Bird C++ is a solo foundational arcade game that runs inside the Windows Command Prompt using only text characters, with no graphics libraries or game engines. The scrolling pipes, ASCII bird, and live score sidebar all run from one `323` line C++ file.

I built this project to practice real time software fundamentals beneath modern frameworks: reading live input without freezing execution, updating a fixed terminal grid smoothly, and checking collisions every tenth of a second.

## Demo Video

https://youtube.com/shorts/Ze6hFGmVAGE?si=gyQyxqI06lNxj6cq

## The Engineering Challenge

Standard console programs wait for turn based text input rather than running live games. Building a responsive arcade loop required solving three mechanics by hand:

- **Live input without pausing**: Standard console reads wait for Enter, which would freeze gravity and stop incoming obstacles.
- **Smooth updates without flicker**: Clearing the entire screen every frame causes heavy visual flashing.
- **Grid movement & collisions**: Pipe gaps, scrolling speed, and hit checks had to be tracked manually on a fixed `118 × 29` character grid.

## How It Works

The game runs a continuous loop paced at `100 ms` per frame inside a bordered text arena:

1. **Launch from the ASCII menu**: Players pick `Quick Play`, `Instructions`, or `Quit`, then press any key to enter the arena with a live score sidebar.
2. **Tap Spacebar against gravity**: Each tick checks for keypresses without pausing, lifting the bird `3` rows on Spacebar or pulling it down `1` row under gravity.
3. **Clear recycled pipes**: Two obstacle columns scroll with randomized `7` row openings, erasing and redrawing only moving characters until a collision ends the run.

![Runtime Game Loop & Console Buffer Pipeline](/projects/flappy-bird-cpp/pipeline-workflow.svg)

## Foundations Practiced & Engineering Value

As a solo systems foundation project rather than a commercial product, its value lies in building core runtime mechanics without abstractions:

| Area | Verified Implementation | Engineering Skill Demonstrated |
| --- | --- | --- |
| **Non blocking input loop** | `kbhit()` and `getch()` polling inside `while(1)` paced by `Sleep(100)` (`~10 FPS`) | Keeps simulation state advancing continuously while reading async keypresses |
| **Targeted screen redraws** | Win32 `SetConsoleCursorPosition` (`gotoxy`) erases only the `3 × 9` bird and active pipe columns | Avoids full console clears per tick to keep ASCII motion readable |
| **Constant memory obstacles** | Two slot pipe recycling (`pipepos`, `gappos`, `pipestat`) across a `98` column playfield | Runs indefinitely with fixed arrays instead of dynamic allocations |
| **Deterministic hit checks** | Interval check (`collapse()`) against the `7` row gap `[gappos, gappos + 7]` and floor boundary | Maps visual overlap directly to simple integer coordinate bounds |

## Technical Highlights & Trade Offs

Full source code is linked above (`project game flappy bird.cpp`, `323` lines).

### System & Architecture Specs

| Component | Verified Detail |
| --- | --- |
| **Win32 console runtime** | Single file using `<windows.h>` for cursor placement and frame timing, `<conio.h>` for non blocking keys (`Spacebar` = `32`, `Esc` = `27`), and `<stdlib.h>` for gap placement (`3 + rand() % 14`) and colors |
| **Pipe handoff & scoring** | When pipe slot `0` hits column `67`, slot `1` spawns at column `4`; once slot `0` clears column `95`, score increments and slot `1` shifts into slot `0` |

### Key Engineering Trade Offs

- **Fixed timing & unseeded RNG**: Pacing uses `Sleep(100)` rather than delta time, and `rand()` lacks `srand()`, so pipe gap patterns repeat across fresh launches.
- **Simplified hit box**: `collapse()` checks only the bird's top coordinate (`birdpos`) rather than all `3` rows of its sprite, adding slight forgiveness on the lower edge.
- **Windows only portability**: Reliance on `<windows.h>`, `<conio.h>`, and `system("cls")` ties the binary to Windows terminals.
