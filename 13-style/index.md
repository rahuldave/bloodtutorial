---
title: "13. Represent valid states"
order: 13
---

Represent a door as open, closed, or locked. One enum keeps the possible states in one place.

## Get the example

After [cloning the repository](../index.md#get-the-examples), open `13-style/`. Each chapter is a separate program. Read [the full source](main.blood), [its tests](main_tests.blood), and [its manifest](package.blood).

## Read the program

<!-- BEGIN SOURCE: main.blood -->
```blood
namespace idioms

@derive(Copy)
pub enum Door { Open, Closed, Locked }

pub fn next(door: Door) -> Door {
    match door {
        .Open => .Closed,
        .Closed => .Locked,
        .Locked => .Open,
    }
}

pub fn door_code(transitions: u32) -> u32 {
    let door: Door = .Open
    for _i in 0..transitions { door = next(door) }
    match door { .Open => 0, .Closed => 1, .Locked => 2 }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${door_code(2)}\n")?
}
```
<!-- END SOURCE: main.blood -->

## Put the rule in the type

Separate `open` and `locked` flags could both be true. A `Door` enum holds one state at a time, so that contradictory pair cannot be stored.

The `next` function states the transitions. The demo starts open, then moves through closed and locked before returning to open.

The numeric code is for the browser display only. The program uses named alternatives inside the calculation.

## Write for the reader of the next change

Use `pub` for exported definitions and fields. Use `priv` for helpers that belong inside the package. Explicit visibility communicates intent even where this release accepts a bare definition.

Omit a type annotation when the value and context already make the type clear. Keep an annotation when an integer or empty collection would otherwise be ambiguous.

Keep one statement per line when several changes need explanation. Prefer a one-case `if ... is` when a complete `match` would add no information.

## Keep ownership visible in short forms

A comprehension can collect selected values into a new vector. If each collected value needs an independent owner, keep its `.clone()` visible.

Use `get_view` for a borrowed lookup. Use `get_cloned` when the caller needs its own value. A shorter expression should preserve the same ownership promise.

## Organize larger code

Keep related source files in their package namespace. A new manifest marks a meaningful dependency, permission, or native-code boundary.

A configuration method named `with_*` returns a configured value. A builder function should receive its builder first, options next, and callback last.

Read the style guide before creating a small language of helper calls. Existing group functions use scoped blocks so that opening and closing a group stay together.

## Compare with Rust

Rust enums can represent the same door states. Both languages can use that data model to replace contradictory flags with one explicit alternative.

## Change the example

Add a separate message type with `Open`, `Close`, and `Lock`. Write an update function that refuses to lock an open door. Test the refused transition.

## Run the compiled browser example

The panel reports 0 for open, 1 for closed, and 2 for locked. Each transition advances the enum.

<div class="blood-demo" data-wasm="demo.wasm">
<form>
<label for="lesson-input">Transitions from open<input id="lesson-input" name="input" type="number" min="0" max="1000" step="1" value="2" required></label>
<button type="submit" class="btn btn-primary">Run Blood</button>
</form>
<p>Door state: 0 open, 1 closed, 2 locked: <output aria-live="polite">Loading compiled Blood...</output></p>
<p data-status>Loading demo.wasm.</p>
</div>
<script type="module" src="../assets/playground.js"></script>

[Download the compiled Wasm](demo.wasm). The controls pass the input to Blood. JavaScript only loads the module and displays its result.

Rebuild this module from the repository root:

```sh
node tools/build.mjs --only 13-style
```

The command uses Blood's `build idioms --target wasm32-unknown-unknown --emit cdylib` operation. See [the setup page](../index.md#rebuild-the-browser-examples) for compiler and linker requirements.

## Compile and run on your computer

Use Blood 0.0.19 and Clang 16 or newer. The supported host systems and installation steps are on [the setup page](../index.md#install-the-tools).

From the repository root, run:

```sh
cd 13-style
blood test
blood check
blood lint
blood build idioms.main -o .blood/demo
./.blood/demo
```

The built executable prints:

<!-- BEGIN SOURCE: native-output.txt -->
```text
2
```
<!-- END SOURCE: native-output.txt -->

Use `blood run` in this folder to build and run in one command. After editing, run the tests before rebuilding.

## Read the tests

<!-- BEGIN SOURCE: main_tests.blood -->
```blood
namespace idioms

test "the door has one state at a time" {
    assert door_code(0) == 0
    assert door_code(1) == 1
    assert door_code(2) == 2
    assert door_code(3) == 0
}
```
<!-- END SOURCE: main_tests.blood -->

## Read the guide source

This chapter uses `blood guide style`. [Read the captured guide](../sources/guides/style.txt) for the remaining operations and current limits.

[Previous: Call Blood from C and JavaScript](../12-ffi-wasm/index.md)

[Next: Read the promises in names](../14-naming/index.md)
