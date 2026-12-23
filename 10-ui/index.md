---
title: "10. Separate interface state from drawing"
order: 10
---

Build a counter whose state changes through messages. Test the state changes without opening a native window, then use the compiled update code in the browser.

## Get the example

After [cloning the repository](../index.md#get-the-examples), open `10-ui/`. Each chapter is a separate program. Read [the full source](main.blood), [its tests](main_tests.blood), and [its manifest](package.blood).

## Read the program

<!-- BEGIN SOURCE: main.blood -->
```blood
namespace interface

@derive(Copy)
pub enum Msg { Increment, Reset }

@derive(Copy)
pub struct State { pub count: u32 = 0 }

pub fn update(mut state: State, move msg: Msg) {
    match move msg {
        .Increment => state.count += 1,
        .Reset => state.count = 0,
    }
}

pub fn after_clicks(clicks: u32) -> u32 {
    let state = State {}
    for _i in 0..clicks { update(mut state, .Increment) }
    state.count
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${after_clicks(0)}\n")?
}
```
<!-- END SOURCE: main.blood -->

## Keep state changes separate from drawing

State is the data an interface remembers. A message names a requested change. Here, `Increment` adds one and `Reset` returns the count to zero.

The `update` function changes the state. A drawing function would read the state and describe what to display. Keeping those jobs separate makes the update test independent of a window.

The browser panel uses ordinary HTML controls. Its counter calculation runs in compiled Blood. It is a small example of shared application logic, rather than a demonstration of the native `ui` renderer.

The [terminal counter app](terminal-app/index.md) is a complete native example with its own source, tests, compile commands, and input loop.

## Choose the display host

Blood's `ui.app` package opens desktop windows. The `ui.web` package supplies a browser host. A host connects application code to the window, input, and drawing system.

The guide also describes `tui`, which draws an interface in terminal cells. Its `Runtime` handles layout and input over the lower-level `terminal` package.

A desktop window, a terminal interface, and an HTML page have different hosts. Reuse state changes where they fit, and choose the host separately.

## Structure a native UI app

A native `ui` app supplies a drawing function and a message handler to `ui.app.run`. The view groups controls through calls such as `v.col` and `v.row`.

Controls have keys so that an input field or scroll view can keep its identity across frames. Keep drawing repeatable. Put changes to application state in the handler.

Native UI dependencies need explicit grants for native calls and callbacks. The guide's manifest lines name those grants. On macOS, the native UI package requires Xcode Command Line Tools 16.3 or newer.

A terminal interface also needs a terminal that supports its input and display operations. A browser page does not supply that environment.

## Compare with Rust

A Rust app with a graphical interface can use messages and an update function to separate the same responsibilities. Blood's `mut` argument marks the state change at the call site.

## Change the example

Add a `Decrement` message. Keep the count at zero when it is already empty. Write tests for both the zero case and an ordinary decrement.

## Run the compiled browser example

Select **Increment** to send another message through the compiled Blood calculation. **Reset** returns the input to zero.

<div class="blood-demo" data-wasm="demo.wasm">
<form>
<label for="lesson-input">Increment messages<input id="lesson-input" name="input" type="number" min="0" max="1000" step="1" value="0" required></label>
<button type="submit" class="btn btn-primary">Run Blood</button>
<button type="button" class="btn btn-secondary" data-increment>Increment</button>
<button type="button" class="btn btn-secondary" data-reset>Reset</button>
</form>
<p>Counter value: <output aria-live="polite">Loading compiled Blood...</output></p>
<p data-status>Loading demo.wasm.</p>
</div>
<script type="module" src="../assets/playground.js"></script>

[Download the compiled Wasm](demo.wasm). The controls pass the input to Blood. JavaScript only loads the module and displays its result.

Rebuild this module from the repository root:

```sh
node tools/build.mjs --only 10-ui
```

The command uses Blood's `build interface --target wasm32-unknown-unknown --emit cdylib` operation. See [the setup page](../index.md#rebuild-the-browser-examples) for compiler and linker requirements.

## Compile and run on your computer

Use Blood 0.0.19 and Clang 16 or newer. The supported host systems and installation steps are on [the setup page](../index.md#install-the-tools).

From the repository root, run:

```sh
cd 10-ui
blood test
blood check
blood lint
blood build interface.main -o .blood/demo
./.blood/demo
```

The built executable prints:

<!-- BEGIN SOURCE: native-output.txt -->
```text
0
```
<!-- END SOURCE: native-output.txt -->

Use `blood run` in this folder to build and run in one command. After editing, run the tests before rebuilding.

## Read the tests

<!-- BEGIN SOURCE: main_tests.blood -->
```blood
namespace interface

test "messages change state without a window" {
    let state = State {}
    update(mut state, .Increment)
    update(mut state, .Increment)
    assert state.count == 2
    update(mut state, .Reset)
    assert state.count == 0
}
```
<!-- END SOURCE: main_tests.blood -->

## Read the guide source

This chapter uses `blood guide ui`. [Read the captured guide](../sources/guides/ui.txt) for the remaining operations and current limits.

[Previous: Test boundaries and generated inputs](../09-testing/index.md)

[Next: Measure before tuning](../11-performance/index.md)
