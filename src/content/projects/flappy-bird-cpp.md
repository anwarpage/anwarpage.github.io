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

Flappy Bird C++ is a playable arcade game that runs directly inside the Windows Command Prompt using only text characters, built as a solo foundational programming project with no external graphics libraries or game engines. Everything from the scrolling pipes and ASCII bird to the live score sidebar runs from a single 323 line C++ source file.

I built this early project to understand how real time interactive software works beneath modern frameworks: reading keyboard input without freezing the screen, moving objects smoothly across a fixed grid, and checking collisions reliably every tenth of a second.

## Demo Video

https://youtube.com/shorts/Ze6hFGmVAGE?si=gyQyxqI06lNxj6cq

## The Engineering Challenge

A standard C++ console program is built for turn based text prompts, not live action games. Making a responsive arcade loop inside a raw terminal required solving three core mechanics by hand:

- **Live input without pausing**: Standard console input waits until the player hits Enter, which would freeze gravity and stop incoming obstacles.
- **Smooth updates without flicker**: Clearing the whole screen every frame causes distracting flashing across the terminal.
- **Grid based movement and collisions**: Pipe openings, scrolling speed, and hit detection all had to be tracked manually on a fixed `118 × 29` character grid.

## How It Works

The game runs a continuous loop paced at 100 milliseconds per frame inside a bordered text arena:

1. **Launch from the ASCII menu**: Players choose `Quick Play`, `Instructions`, or `Quit`, then press any key to enter the arena with a live score and control sidebar.
2. **Tap Spacebar against gravity**: Each tick checks for a keypress without pausing execution, lifting the bird three rows on Spacebar or pulling it down one row under gravity.
3. **Clear recycled pipes**: Two obstacle columns scroll toward the bird with randomized seven row openings, erasing and redrawing only the moving characters until a collision opens the game over screen.

![Runtime Game Loop & Console Buffer Pipeline](/projects/flappy-bird-cpp/pipeline-workflow.svg)

## Foundations Practiced & Engineering Value

As a solo systems foundation project rather than a commercial product, its value lies in practicing core runtime concepts without framework abstractions:

| Area | Verified Implementation | Engineering Skill Demonstrated |
| --- | --- | --- |
| **Non blocking input loop** | `kbhit()` and `getch()` polling inside a `while(1)` loop paced by `Sleep(100)` (~10 FPS) | Keeps simulation state advancing continuously while handling asynchronous keypresses |
| **Targeted screen redraws** | Win32 `SetConsoleCursorPosition` (`gotoxy`) erases only the `3 × 9` bird and active pipe columns | Avoids full console clears on every tick to keep motion readable |
| **Constant memory obstacles** | Two slot pipe recycling (`pipepos`, `gappos`, `pipestat`) across a 98 column playfield | Runs indefinitely with fixed arrays instead of allocating new objects per obstacle |
| **Deterministic hit checks** | Interval check (`collapse()`) against the 7 row gap `[gappos, gappos + 7]` and floor boundary | Converts visual overlap into simple integer coordinate bounds |

## Technical Highlights & Trade Offs

Full source code is linked above (`project game flappy bird.cpp`, 323 lines). Key implementation details and honest limitations include:

- **Single file Win32 architecture**: Uses `<windows.h>` for cursor placement and frame timing, `<conio.h>` for non blocking key reads (`Spacebar` = ASCII 32, `Esc` = ASCII 27), and `<stdlib.h>` for pipe gap placement (`3 + rand() % 14`) and screen color themes.
- **Pipe handoff and scoring**: When pipe slot `0` reaches column `67`, slot `1` spawns at column `4`; once slot `0` clears column `95`, the score increments and slot `1` shifts into slot `0`.
- **Known trade offs**: Frame pacing relies on a fixed `Sleep(100)` rather than delta time, and `rand()` is not seeded with `srand()`, so pipe gap sequences repeat across fresh runs. Collision detection checks the bird's top coordinate (`birdpos`) instead of its full 3 row height, leaving slight leniency on the lower edge, and `<windows.h>` plus `system("cls")` ties the binary to Windows consoles.
