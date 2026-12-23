---
title: Learn Blood by building
---

Build small programs while learning how Blood handles data, ownership, failures, and services. Each chapter shows its source, tests, compile commands, and output. Browser examples run WebAssembly compiled from that source.

The tutorial is for someone who has written a few programs in another language. Short Rust comparisons point out useful similarities and differences. You do not need to know Rust.

The examples target Blood 0.0.19. Read [Sources and coverage](sources.md) for the captured guide topics and version details.

## Get the examples

Clone the repository and enter its folder:

```sh
git clone https://github.com/rahuldave/bloodtutorial.git
cd bloodtutorial
```

If GitHub asks you to sign in, use your account with access to the repository. With GitHub CLI, `gh repo clone rahuldave/bloodtutorial` is another way to clone it.

Each numbered folder contains one example. The terminal app has its own folder at `10-ui/terminal-app/`. Open a chapter's `index.md` to read its text and `main.blood` to read its source.

## Install the tools

A native program is an executable for your computer's operating system and processor. These examples need Blood 0.0.19 and Clang 16 or newer to build native programs.

| Host | Requirements |
|---|---|
| macOS | macOS 15 or newer, Apple Silicon, and Xcode Command Line Tools |
| Linux x86-64 | glibc 2.27 or newer, Clang 16 or newer, and an x86-64-v3 CPU |
| Linux arm64 | glibc 2.27 or newer, Clang 16 or newer, and an Armv8.2 CPU with dot-product instructions for the default target |

On macOS, install the Xcode Command Line Tools if they are missing:

```sh
xcode-select --install
```

Blood programs built on Linux arm64 default to Armv8.2 with dot-product instructions. Set `BLOOD_CPU=generic` to build without that requirement. The prebuilt Linux x86-64 compiler itself requires an x86-64-v3 CPU. Windows support is experimental in this Blood release. The commands here use a POSIX shell, a program that runs commands using rules shared by macOS and Linux. Use a supported Linux environment such as WSL2 for that workflow.

Download and inspect Blood's official installer before running it:

```sh
curl -fsSL https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh -o install-blood.sh
less install-blood.sh
sh install-blood.sh --version 0.0.19
export PATH="$HOME/.blood/bin:$PATH"
blood --version
```

Add the PATH line to your shell's startup file so that new terminals can find `blood`. Use `~/.zshrc` for Zsh, `~/.bashrc` for Bash on Linux, or `~/.bash_profile` for Bash on macOS.

Check your native Clang version:

```sh
clang --version
```

Clang must be 16 or newer.

The site tools need Node.js, `make`, and `uv`. Node runs the build helper and checks compiled Wasm. The `uvx` command runs the pinned Smalldocs version without adding it to your global Python environment.

On Linux, follow the official [Node.js installation instructions](https://nodejs.org/en/download) and [uv installation instructions](https://docs.astral.sh/uv/getting-started/installation/) if those tools are missing. On macOS with Homebrew, `brew install node uv` supplies Node and uv. The Xcode tools supply `make`.

## Run your first example

From the repository root, run:

```sh
cd 01-first-program
blood test
blood check
blood lint
blood run
```

The program prints `12`. To keep a named executable, run:

```sh
blood build intro.main -o .blood/demo
./.blood/demo
```

The tests create the local `.blood/` cache. The compiler can rebuild it, so it stays out of Git.

Return to the repository root with `cd ..` before using the commands below.

## Rebuild the browser examples

WebAssembly, or Wasm, is compiled code that a browser can execute. These examples export small calculations rather than a terminal or a complete operating system.

For these Wasm builds, use LLVM Clang 20 or newer with the `wasm32` target and the `wasm-ld` linker. A linker joins compiled pieces into the final module. Apple's system Clang may lack that target.

Blood documents Clang 16 or newer for native builds. In the Ubuntu check, Clang 18 built the first native example but rejected Blood 0.0.19's compiler output for Wasm. LLVM Clang 20 accepts that compiler output.

On macOS, an LLVM installation supplies a suitable compiler:

```sh
brew install llvm lld
export BLOOD_CC="$(brew --prefix llvm)/bin/clang"
export BLOOD_WASM_LD="$(brew --prefix lld)/bin/wasm-ld"
```

On Debian or Ubuntu, use [LLVM's installer](https://apt.llvm.org/) to install version 20. Download and inspect the script before running it:

```sh
curl -fsSL https://apt.llvm.org/llvm.sh -o install-llvm.sh
less install-llvm.sh
sudo bash install-llvm.sh 20
sudo apt-get install make
export BLOOD_CC=/usr/bin/clang-20
export BLOOD_WASM_LD=/usr/bin/wasm-ld-20
```

Check the Clang compiler selected for browser builds:

```sh
"${BLOOD_CC:-clang}" --version
"${BLOOD_CC:-clang}" --print-targets
```

These commands use `BLOOD_CC` when set, or `clang` otherwise. For these Wasm builds, the version must be 20 or newer. The target list must include `wasm32`.

When those variables are unset, the build helper searches the PATH and common Homebrew locations. It can also use `wasm-ld` from an installed Rust toolchain. Rust is not required when a suitable standalone linker is available.

From the repository root, build and test every browser module:

```sh
make wasm
```

To rebuild one example, run:

```sh
node tools/build.mjs --only 01-first-program
```

Edit the actual `.blood` files in the example's folder. The source blocks in Markdown are regenerated from those files.

If you deliberately change a browser example's answers, update its `cases` entry in `lessons.json`. Each case pairs an input with its expected result. Both `make test` and `make render` check those pairs.

In a numbered example folder at the repository root, restore any code that you intentionally broke before the full build. Keep the deliberate errors in the separate `exercises/` folders.

The underlying compiler command for that example is:

```sh
cd 01-first-program
blood build intro --target wasm32-unknown-unknown --emit cdylib -o demo.wasm
```

In the Wasm command, `intro` is the namespace to build. In the native command, `intro.main` names the `main` function inside that namespace.

The file `browser.blood` defines the exported function. The file `main.blood` contains the calculation and native entry point. Each chapter links its compiled `demo.wasm` for download.

The browser loader calls the exported Blood function and displays the answer. It does not repeat the calculation in JavaScript. The [C and Wasm chapter](12-ffi-wasm/index.md) explains that call boundary.

## Render with Smalldocs

From the repository root, run:

```sh
make render
make preview
```

Stop a preview started with `make preview` by pressing Ctrl-C when you finish reading.

The render command uses Smalldocs 0.5.13. Its pre-render step compiles the Wasm modules, updates the code blocks from the source files, and checks the compiled results. Smalldocs then copies those modules into `_site/`.

Preview serves the rendered site at the address it prints. Open that HTTP address in a browser. Opening a Markdown file or a `file://` HTML page does not supply the same browser-loading environment.

GitHub's Markdown viewer shows the text and source links. Use the rendered Smalldocs site for the live Wasm panels.

## Check all examples

From the repository root, run:

```sh
make test
```

The command runs native tests, checks, lints, builds, and executable runs for every example. It also compiles and checks the browser modules.

The main test pass uses Blood's native test engine. The checks disable Blood's cache of test results, so each test runs again. They compare executable output with the output shown in each chapter. The [exercise solutions](exercises/index.md) cover every suggested change, including the deliberate compiler error, failing test, and runtime trap.

For the full check, including every rendered Wasm panel, install the browser test tools and run:

```sh
npm ci
npx playwright install chromium
make verify
```

The browser check opens every Wasm panel and tests its form controls. Its temporary server and browser close when the check finishes.

Native output is captured in each example's `native-output.txt` and shown in its chapter. The terminal app receives scripted input so that its actual output can be checked.

The file `wasm-build.json` records the compiler, compiled module sizes, and SHA-256 hashes of the modules and their source files. The Wasm check refuses stale source hashes.

## Run the terminal app

The [terminal counter chapter](10-ui/terminal-app/index.md) shows the full source and an example session. Run it in an ordinary terminal on a supported native host:

```sh
cd 10-ui/terminal-app
blood run
```

Type `+`, `reset`, or `quit`, followed by Enter. The app reads terminal input and writes terminal output. It has no embedded Wasm panel.

## Choose a chapter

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

Read the [terminal counter app](10-ui/terminal-app/index.md) after the interface chapter. Use [Sources and coverage](sources.md) to find the original guide text for any topic.
