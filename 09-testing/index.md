---
title: "9. Test boundaries and generated inputs"
order: 9
---

Count pages of twenty-five rows. Tests cover the empty input, page boundaries, generated values, and a file read that stays in memory.

## Get the example

After [cloning the repository](../index.md#get-the-examples), open `09-testing/`. Each chapter is a separate program. Read [the full source](main.blood), [its tests](main_tests.blood), and [its manifest](package.blood).

## Read the program

<!-- BEGIN SOURCE: main.blood -->
```blood
namespace testingdemo

pub fn page_count(rows: u32) -> u32 {
    (rows + 24) / 25
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${page_count(26)}\n")?
}
```
<!-- END SOURCE: main.blood -->

## Test the edge where the rule changes

Integer division rounds down. A page count must round up when a partial page remains. Adding twenty-four before dividing by twenty-five does that for the bounded inputs used here.

Test zero, one, twenty-five, and twenty-six. These inputs cross the rule's boundaries. A test using only fifty rows would miss a rounding-down bug.

The browser panel runs the calculation. The native test file checks the rule around it.

## Check more than fixed examples

A seeded test receives a repeatable integer seed. The generated test derives a row count from that seed and checks two properties.

First, the chosen pages can hold all rows. Second, when there are rows, one fewer page cannot hold them. Together, the checks rule out both too few and too many pages.

The guide also describes `std.Tape`, which draws generated inputs and helps reproduce failures. The `verify` package adds shrinking and finite-state exploration.

Shrinking searches for a smaller failing input. A proof from finite-state exploration applies only to the states and assumptions that the model covers. Check the returned verdict before claiming that an exploration passed.

## Replace the environment

The last test supplies `std.sys.MemFs`. The test writes a small file and reads it back without touching the host's filesystem.

Other test layers can fix the clock, capture output, or supply environment variables. Fresh state in each `provide` block keeps tests independent.

Use a temporary directory when the test must exercise real files. Its linear handle must be closed or kept deliberately.

## Compare with Rust

Blood's named test blocks serve a role similar to Rust functions marked `#[test]`. Blood tests can propagate declared failures with `?` and supply service layers directly.

## Run generated cases

From this chapter folder, run:

```sh
blood test -k "generated row counts" --seeds 32
blood test --list
```

A command that matches no tests exits with status two. A printed replay token can repeat a generated failure.

## Change the example

Replace the formula with `rows / 25`. Run the tests, identify the first failing boundary, and restore the correct formula.

## Run the compiled browser example

Try twenty-five and twenty-six rows. The extra row needs an extra page.

<div class="blood-demo" data-wasm="demo.wasm">
<form>
<label for="lesson-input">Rows<input id="lesson-input" name="input" type="number" min="0" max="10000" step="1" value="26" required></label>
<button type="submit" class="btn btn-primary">Run Blood</button>
</form>
<p>Pages of 25 rows: <output aria-live="polite">Loading compiled Blood...</output></p>
<p data-status>Loading demo.wasm.</p>
</div>
<script type="module" src="../assets/playground.js"></script>

[Download the compiled Wasm](demo.wasm). The controls pass the input to Blood. JavaScript only loads the module and displays its result.

Rebuild this module from the repository root:

```sh
node tools/build.mjs --only 09-testing
```

The command uses Blood's `build testingdemo --target wasm32-unknown-unknown --emit cdylib` operation. See [the setup page](../index.md#rebuild-the-browser-examples) for compiler and linker requirements.

## Compile and run on your computer

Use Blood 0.0.19 and Clang 16 or newer. The supported host systems and installation steps are on [the setup page](../index.md#install-the-tools).

From the repository root, run:

```sh
cd 09-testing
blood test
blood check
blood lint
blood build testingdemo.main -o .blood/demo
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
namespace testingdemo

test "page boundaries round upward" {
    assert page_count(0) == 0
    assert page_count(1) == 1
    assert page_count(25) == 1
    assert page_count(26) == 2
}

test "generated row counts fit on their pages" (seed: u64) {
    let rows = (seed % 10000).to_u32()
    let pages = page_count(rows)
    assert pages * 25 >= rows
    if rows > 0 { assert (pages - 1) * 25 < rows }
}

test "a file service can run entirely in memory" {
    provide { std.sys.MemFs } {
        std.sys.write_text("rows.txt", "26")?
        let rows = std.num.parse_u64(std.sys.Fs.read_text("rows.txt")?)?
        assert page_count(rows.to_u32()) == 2
    }
}
```
<!-- END SOURCE: main_tests.blood -->

## Read the guide source

This chapter uses `blood guide testing`. [Read the captured guide](../sources/guides/testing.txt) for the remaining operations and current limits.

[Previous: Run scoped tasks](../08-concurrency/index.md)

[Next: Separate interface state from drawing](../10-ui/index.md)
