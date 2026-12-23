---
title: "15. Handle misses before they become traps"
order: 15
---

Read a value by index and handle an index that is missing. Learn which problems should become a typed failure and which stop the program.

## Get the example

After [cloning the repository](../index.md#get-the-examples), open `15-traps/`. Each chapter is a separate program. Read [the full source](main.blood), [its tests](main_tests.blood), and [its manifest](package.blood).

## Read the program

<!-- BEGIN SOURCE: main.blood -->
```blood
namespace recovery

pub fn safe_lookup(index: u32) -> u32 {
    let values: Vec<u32> = [10, 20, 30]
    values.get(index.to_u64()) ?? 999
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${safe_lookup(3)}\n")?
}
```
<!-- END SOURCE: main.blood -->

## Handle expected missing data

The vector contains three values. An index of three is outside it because indexing starts at zero.

The call `get` reports `NotFound` rather than trapping. The fallback operator turns that expected miss into 999.

The sentinel 999 is a teaching choice. In an application, return a meaningful optional value or failure when a missing value must stay distinct from ordinary data.

## Distinguish a failure from a trap

A failure is part of a function's declared behavior, so a caller can handle or pass it on. A trap stops execution when an operation violates a required rule.

Checked integer overflow, invalid indexing, division by zero, and broken function contracts can trap. Structured cleanup with `defer` does not run after a trap.

A native built program exits with status 101 on a trap. An uncaught failure exits with status one. The test runner may report a native trap as a failed test with a different overall exit status.

## Read the first useful diagnostic

A diagnostic is the compiler's report about a problem. Start with the first error that explains the code, because later reports may follow from it.

An untyped integer needs a type cue. A use after a move needs a new ownership decision. A missing service needs a declared requirement or a provider at a root.

For machine-readable output, run:

```sh
blood --json check
```

Run commands from a package or workspace folder. Outside one, commands such as `check` refuse the request.

## Avoid assumptions from other languages

Blood has no `Vec.iter()` or `Map.iter()`. Use the collection methods and loops that its guide names.

A slice assigned to an owned `str` may copy. Keep a `view str` annotation when the value should borrow text.

Read parameters cannot be moved out of. An indexed element also cannot be moved out directly. Choose a borrowing lookup, replacement, or an explicit clone.

## Compare with Rust

Rust's ordinary indexed vector access can also stop on a missing index. In Blood, `get` is a failing lookup that clones on success. The similar method name does not imply identical behavior.

## Change the example

Replace `get(index) ?? 999` with indexing in a temporary copy of the program. Run an out-of-range case, inspect the trap, and restore the handled lookup before continuing.

## Run the compiled browser example

Select index two, then index three. The first returns thirty. The second follows the fallback path.

<div class="blood-demo" data-wasm="demo.wasm">
<form>
<label for="lesson-input">Index into [10, 20, 30]<input id="lesson-input" name="input" type="number" min="0" max="10" step="1" value="3" required></label>
<button type="submit" class="btn btn-primary">Run Blood</button>
</form>
<p>Value, or 999 for a missing index: <output aria-live="polite">Loading compiled Blood...</output></p>
<p data-status>Loading demo.wasm.</p>
</div>
<script type="module" src="../assets/playground.js"></script>

[Download the compiled Wasm](demo.wasm). The controls pass the input to Blood. JavaScript only loads the module and displays its result.

Rebuild this module from the repository root:

```sh
node tools/build.mjs --only 15-traps
```

The command uses Blood's `build recovery --target wasm32-unknown-unknown --emit cdylib` operation. See [the setup page](../index.md#rebuild-the-browser-examples) for compiler and linker requirements.

## Compile and run on your computer

Use Blood 0.0.19 and Clang 16 or newer. The supported host systems and installation steps are on [the setup page](../index.md#install-the-tools).

From the repository root, run:

```sh
cd 15-traps
blood test
blood check
blood lint
blood build recovery.main -o .blood/demo
./.blood/demo
```

The built executable prints:

<!-- BEGIN SOURCE: native-output.txt -->
```text
999
```
<!-- END SOURCE: native-output.txt -->

Use `blood run` in this folder to build and run in one command. After editing, run the tests before rebuilding.

## Read the tests

<!-- BEGIN SOURCE: main_tests.blood -->
```blood
namespace recovery

test "an out-of-range lookup is a handled failure" {
    assert safe_lookup(0) == 10
    assert safe_lookup(2) == 30
    assert safe_lookup(3) == 999
}
```
<!-- END SOURCE: main_tests.blood -->

## Read the guide source

This chapter uses `blood guide traps`. [Read the captured guide](../sources/guides/traps.txt) for the remaining operations and current limits.

[Previous: Read the promises in names](../14-naming/index.md)

[Return to the chapter map](../index.md#choose-a-chapter)
