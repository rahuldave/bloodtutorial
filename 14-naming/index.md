---
title: "14. Read the promises in names"
order: 14
---

Remove an item from a list in two ways. The difference between the names describes whether the remaining order stays the same.

## Get the example

After [cloning the repository](../index.md#get-the-examples), open `14-naming/`. Each chapter is a separate program. Read [the full source](main.blood), [its tests](main_tests.blood), and [its manifest](package.blood).

## Read the program

<!-- BEGIN SOURCE: main.blood -->
```blood
namespace vocabulary

pub fn ordered_second(index: u32) -> u32 {
    let values: Vec<u32> = [10, 20, 30, 40]
    let _ = values.remove(index.to_u64()) ?? 0
    values[1]
}

pub fn unordered_second(index: u32) -> u32 {
    let values: Vec<u32> = [10, 20, 30, 40]
    let _ = values.swap_remove(index.to_u64()) ?? 0
    values[1]
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${ordered_second(1)}\n")?
}
```
<!-- END SOURCE: main.blood -->

## Read the promise in the verb

The list starts as 10, 20, 30, 40. Removing index one with `remove` leaves 10, 30, 40.

The call `swap_remove` fills the gap with the last value instead. It leaves 10, 40, 30. The longer name tells the reader that preserving order is not part of this operation.

The example returns the second remaining value so that the browser can show the difference.

## Use conversion names consistently

An `as_*` method commonly lends another view of existing data. A `to_*` method borrows the input and returns an owned value. An `into_*` method consumes the input. A `from_*` method constructs or validates a value.

Read the return type as well as the name. The guide records current exceptions, including owned strings returned by some `as_*` operations.

Use `try_*` for a nonblocking attempt in a new API. A failed validation belongs in a `fails` clause or a result type, rather than another naming convention.

## Name what a caller needs to know

Use `is_empty` or `contains` for a true-or-false question. Use `len` for an element count. Keep package context in the path, so that a function can be `csv.parse_row` without repeating the package name.

Use `Options` for choices on one call and `Config` for settings that last across calls. Keep host requirements in `needs` instead of hiding them inside a vaguely named context value.

Functions and fields use snake_case. Types and alternatives use UpperCamel names. Test files end in `_tests.blood`.

## Compare with Rust

Rust's conversion names also distinguish borrowing and consuming operations in many libraries. Read Blood's exact promise before carrying an assumption across languages, especially for owned `str` values.

## Change the example

Return the complete remaining vector from each function in a native-only experiment. Print both vectors and compare the ordering for every valid removal index.

## Run the compiled browser example

Remove index one. The two compiled exports show thirty after `remove` and forty after `swap_remove`.

<div class="blood-demo" data-wasm="demo.wasm">
<form>
<label for="lesson-input">Index to remove<input id="lesson-input" name="input" type="number" min="0" max="3" step="1" value="1" required></label>
<button type="submit" class="btn btn-primary">Run Blood</button>
</form>
<p>Second value after remove: <output aria-live="polite">Loading compiled Blood...</output></p>
<p data-status>Loading demo.wasm.</p>
</div>
<script type="module" src="../assets/playground.js"></script>

[Download the compiled Wasm](demo.wasm). The controls pass the input to Blood. JavaScript only loads the module and displays its result.

Rebuild this module from the repository root:

```sh
node tools/build.mjs --only 14-naming
```

The command uses Blood's `build vocabulary --target wasm32-unknown-unknown --emit cdylib` operation. See [the setup page](../index.md#rebuild-the-browser-examples) for compiler and linker requirements.

## Compile and run on your computer

Use Blood 0.0.19 and Clang 16 or newer. The supported host systems and installation steps are on [the setup page](../index.md#install-the-tools).

From the repository root, run:

```sh
cd 14-naming
blood test
blood check
blood lint
blood build vocabulary.main -o .blood/demo
./.blood/demo
```

The built executable prints:

<!-- BEGIN SOURCE: native-output.txt -->
```text
30
```
<!-- END SOURCE: native-output.txt -->

Use `blood run` in this folder to build and run in one command. After editing, run the tests before rebuilding.

## Read the tests

<!-- BEGIN SOURCE: main_tests.blood -->
```blood
namespace vocabulary

test "the longer name gives up order" {
    assert ordered_second(1) == 30
    assert unordered_second(1) == 40
}
```
<!-- END SOURCE: main_tests.blood -->

## Read the guide source

This chapter uses `blood guide naming`. [Read the captured guide](../sources/guides/naming.txt) for the remaining operations and current limits.

[Previous: Represent valid states](../13-style/index.md)

[Next: Handle misses before they become traps](../15-traps/index.md)
