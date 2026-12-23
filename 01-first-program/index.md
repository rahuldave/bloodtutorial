---
title: "1. Build your first program"
order: 1
---

Build a small program that reserves two seats per guest. You will run the same calculation as a native program and as compiled WebAssembly in this page.

## Get the example

After [cloning the repository](../index.md#get-the-examples), open `01-first-program/`. Each chapter is a separate program. Read [the full source](main.blood), [its tests](main_tests.blood), and [its manifest](package.blood).

## Read the program

<!-- BEGIN SOURCE: main.blood -->
```blood
namespace intro

pub fn seats(guests: u32) -> u32 {
    guests * 2
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${seats(6)}\n")?
}
```
<!-- END SOURCE: main.blood -->

## Read a Blood function

A function names a calculation. In `seats`, the name before the colon is the input, and the name after it is the input type. The type `u32` holds unsigned integers from 0 through 4,294,967,295. The arrow introduces the return type.

The last expression returns the result. Blood usually omits semicolons. The `pub` keyword makes a function available outside its package.

A package is a folder with a `package.blood` file. A namespace names the group that a definition belongs to. The name `intro.seats` identifies this function through its namespace.

The `main` function starts the native program. A service supplies operations, such as writing output. The `needs` clause names the output service that `main` uses. Its `fails` clause names the write error it can return. The question mark passes that error to the caller.

## Follow the working loop

Use `blood test` after changing the calculation. A test checks a stated result, such as six guests needing twelve seats. Tests also check the types and code they reach.

At the end of a change, run `blood check` and `blood lint`. The first checks code that a test may not call, including `main`. The second reports style and code problems. Build the program after those checks.

Blood keeps a local store of earlier compiler results in `.blood/`. Commands normally read your saved source changes automatically. Treat that folder as a rebuildable cache.

## Compare with Rust

Blood's `pub fn` and return arrow will look familiar to a Rust reader. Blood writes paths with dots, so `intro.seats` replaces the role of a path such as `intro::seats`. A plain `let` binding can change in Blood.

## Change the example

Change the number of seats per guest from two to three. Update the test before rebuilding. For six guests, the new answer should be eighteen.

## Run the compiled browser example

Change the guest count, then select **Run Blood**. The number comes from the compiled `seats` function.

<div class="blood-demo" data-wasm="demo.wasm">
<form>
<label for="lesson-input">Guests<input id="lesson-input" name="input" type="number" min="0" max="1000" step="1" value="6" required></label>
<button type="submit" class="btn btn-primary">Run Blood</button>
</form>
<p>Seats: <output aria-live="polite">Loading compiled Blood...</output></p>
<p data-status>Loading demo.wasm.</p>
</div>
<script type="module" src="../assets/playground.js"></script>

[Download the compiled Wasm](demo.wasm). The controls pass the input to Blood. JavaScript only loads the module and displays its result.

Rebuild this module from the repository root:

```sh
node tools/build.mjs --only 01-first-program
```

The command uses Blood's `build intro --target wasm32-unknown-unknown --emit cdylib` operation. See [the setup page](../index.md#rebuild-the-browser-examples) for compiler and linker requirements.

## Compile and run on your computer

Use Blood 0.0.19 and Clang 16 or newer. The supported host systems and installation steps are on [the setup page](../index.md#install-the-tools).

From the repository root, run:

```sh
cd 01-first-program
blood test
blood check
blood lint
blood build intro.main -o .blood/demo
./.blood/demo
```

The built executable prints:

<!-- BEGIN SOURCE: native-output.txt -->
```text
12
```
<!-- END SOURCE: native-output.txt -->

Use `blood run` in this folder to build and run in one command. After editing, run the tests before rebuilding.

## Read the tests

<!-- BEGIN SOURCE: main_tests.blood -->
```blood
namespace intro

test "each guest gets two seats" {
    assert seats(0) == 0
    assert seats(6) == 12
}
```
<!-- END SOURCE: main_tests.blood -->

## Read the guide source

This chapter uses `blood guide overview`. [Read the captured guide](../sources/guides/overview.txt) for the remaining operations and current limits.

[Setup](../index.md)

[Next: Use the standard library](../02-standard-library/index.md)
