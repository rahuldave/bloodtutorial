---
title: Sources and coverage
---

The tutorial was built from every topic returned by `blood guide list` in Blood 0.0.19. The captured [topic list](sources/guides/list.txt) and guide files keep the source available beside the examples.

## Match a guide to a chapter

| Chapter | Guide topic | Example |
|---|---|---|
| [1. Build your first program](01-first-program/index.md) | `overview` | Blood source and compiled Wasm |
| [2. Use the standard library](02-standard-library/index.md) | `std` | Blood source and compiled Wasm |
| [3. Describe data and control flow](03-language/index.md) | `language` | Blood source and compiled Wasm |
| [4. Borrow, change, and move values](04-ownership/index.md) | `ownership` | Blood source and compiled Wasm |
| [5. Declare services and failures](05-effects/index.md) | `effects` | Blood source and compiled Wasm |
| [6. Read bytes and UTF-8 text](06-bytes/index.md) | `bytes` | Blood source and compiled Wasm |
| [7. Split a program into packages](07-packages/index.md) | `packages` | Blood source and compiled Wasm |
| [8. Run scoped tasks](08-concurrency/index.md) | `concurrency` | Native scoped tasks |
| [9. Test boundaries and generated inputs](09-testing/index.md) | `testing` | Blood source and compiled Wasm |
| [10. Separate interface state from drawing](10-ui/index.md) | `ui` | Blood source and compiled Wasm |
| [11. Measure before tuning](11-performance/index.md) | `perf` | Blood source and compiled Wasm |
| [12. Call Blood from C and JavaScript](12-ffi-wasm/index.md) | `ffi` | Blood source and compiled Wasm |
| [13. Represent valid states](13-style/index.md) | `style` | Blood source and compiled Wasm |
| [14. Read the promises in names](14-naming/index.md) | `naming` | Blood source and compiled Wasm |
| [15. Handle misses before they become traps](15-traps/index.md) | `traps` | Blood source and compiled Wasm |

The [terminal counter app](10-ui/terminal-app/index.md) extends the interface chapter with a native stdin/stdout example. Standard input and standard output are the streams a shell connects to a program.

Each chapter explains a working example rather than reproducing every API in its guide. Its source link leads to the full captured topic, including advanced operations and limits.

## Record the versions

The compiler version is recorded in [compiler-version.txt](sources/compiler-version.txt). The browser build record is [wasm-build.json](wasm-build.json).

The source is [anomalyco/blood](https://github.com/anomalyco/blood), and the tested release is [v0.0.19](https://github.com/anomalyco/blood/releases/tag/v0.0.19). The captured guides are distributed with Blood's [MIT licence](sources/LICENSE.blood).

Smalldocs 0.5.13 renders the pages. Its configuration copies each module at the same relative location that the chapter's browser panel requests.

These examples were tested on macOS 15.2 with Apple Silicon. Linux commands are included where the compiler's guide specifies that host, but were not executed on a Linux machine during this build.

## Keep the limits visible

Blood is early pre-alpha. Its syntax, APIs, and cache format can change before version 1.0. Use the pinned compiler for these examples.

The tutorial does not use Blood's cryptography or TLS. The upstream guide describes those packages as unaudited.

Browser examples use the target `wasm32-unknown-unknown` and have no host imports. Native threads and terminal input run as native examples. The browser counter shares the update logic but uses HTML controls rather than Blood's native renderer.

## Credit the writing sources

The prose follows [rahuldave/nossaifd](https://github.com/rahuldave/nossaifd). That guide draws on Rosalind Reid's "Communicating Your Work", Shreya Shankar's writing advice, and Oskar Austegard's declaude skill.

Rosalind Reid's advice informs the explanations and their order. The nossaifd guide gives the original writing sources and credits. Its checker and an independent prose review were used on the tutorial pages.
