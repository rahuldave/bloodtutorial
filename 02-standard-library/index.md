---
title: "2. Use the standard library"
order: 2
---

Count distinct values with Blood's standard library. The program inserts remainders into a set, which keeps one copy of each value.

## Get the example

After [cloning the repository](../index.md#get-the-examples), open `02-standard-library/`. Each chapter is a separate program. Read [the full source](main.blood), [its tests](main_tests.blood), and [its manifest](package.blood).

## Read the program

<!-- BEGIN SOURCE: main.blood -->
```blood
namespace standard

pub fn unique_count(count: u32) -> u32 {
    let seen: Set<u32> = Set.new()
    for i in 0..count {
        let _ = seen.insert(i % 4)
    }
    seen.len().to_u32()
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${unique_count(10)}\n")?
}
```
<!-- END SOURCE: main.blood -->

## Choose an existing collection

The `Set<u32>` type stores distinct unsigned integers. For each number, the program inserts its remainder after division by four. After four inserts, every later value repeats an earlier remainder.

The call `seen.len()` counts the elements. Length is a method in Blood, so it needs parentheses.

The standard library also supplies `Vec<T>` for a growable list, `Map<K, V>` for keys and values, and `Option<T>` for a value that may be absent. A type parameter, such as `T`, stands for the element type.

These names are available without a package prefix. Other functions use full names, such as `std.num.parse_u64` and `std.json.encode`. Blood has no import statements.

## Read the text and JSON test

The second test trims surrounding spaces and parses an integer. It then passes the integer through JSON, a text format for exchanging values.

Parsing may fail. A question mark in a test lets the test runner report that failure. A function can handle the error or declare it in `fails`.

Use `blood guide std` for exact function signatures. Use `blood show --docs std.num.parse_u64` to read one definition. Inside a package, `blood map --sig 'std.text.*'` lists the text functions.

## Choose lookup behavior

An indexed lookup, such as `values[0]`, stops the program when the index is invalid. The call `values.get(i)` returns a failure you can handle. It also clones a found value.

Use `get_view` when a read-only borrow is enough. A borrow lets code read data without becoming its owner. The [ownership chapter](../04-ownership/index.md) explains that distinction.

## Compare with Rust

Blood's `Vec<T>` resembles Rust's growable vector. Blood uses `str` for owned text, where Rust commonly uses `String`. Blood writes optional values as `.Some(value)` and `.None`.

## Change the example

Change the divisor from four to three. Update the test to expect three distinct remainders after ten inserts.

## Run the compiled browser example

Try zero, three, and ten inserts. The result stops growing once the set contains all four remainders.

<div class="blood-demo" data-wasm="demo.wasm">
<form>
<label for="lesson-input">Values to insert<input id="lesson-input" name="input" type="number" min="0" max="1000" step="1" value="10" required></label>
<button type="submit" class="btn btn-primary">Run Blood</button>
</form>
<p>Distinct remainders: <output aria-live="polite">Loading compiled Blood...</output></p>
<p data-status>Loading demo.wasm.</p>
</div>
<script type="module" src="../assets/playground.js"></script>

[Download the compiled Wasm](demo.wasm). The controls pass the input to Blood. JavaScript only loads the module and displays its result.

Rebuild this module from the repository root:

```sh
node tools/build.mjs --only 02-standard-library
```

The command uses Blood's `build standard --target wasm32-unknown-unknown --emit cdylib` operation. See [the setup page](../index.md#rebuild-the-browser-examples) for compiler and linker requirements.

## Compile and run on your computer

Use Blood 0.0.19 and Clang 16 or newer. The supported host systems and installation steps are on [the setup page](../index.md#install-the-tools).

From the repository root, run:

```sh
cd 02-standard-library
blood test
blood check
blood lint
blood build standard.main -o .blood/demo
./.blood/demo
```

The built executable prints:

<!-- BEGIN SOURCE: native-output.txt -->
```text
4
```
<!-- END SOURCE: native-output.txt -->

Use `blood run` in this folder to build and run in one command. After editing, run the tests before rebuilding.

## Read the tests

<!-- BEGIN SOURCE: main_tests.blood -->
```blood
namespace standard

test "a set keeps one copy of each value" {
    assert unique_count(0) == 0
    assert unique_count(3) == 3
    assert unique_count(10) == 4
}

test "text and JSON use typed helpers" {
    assert std.num.parse_u64(" 42 ".trim())? == 42
    assert std.json.decode<u64>(std.json.encode(42u64))? == 42
}
```
<!-- END SOURCE: main_tests.blood -->

## Read the guide source

This chapter uses `blood guide std`. [Read the captured guide](../sources/guides/std.txt) for the remaining operations and current limits.

[Previous: Build your first program](../01-first-program/index.md)

[Next: Describe data and control flow](../03-language/index.md)
