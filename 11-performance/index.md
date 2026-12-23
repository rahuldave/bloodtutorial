---
title: "11. Measure before tuning"
order: 11
---

Add a list of integers without allocating a buffer. Check the answer, then use Blood's tools to measure the program before changing it.

## Get the example

After [cloning the repository](../index.md#get-the-examples), open `11-performance/`. Each chapter is a separate program. Read [the full source](main.blood), [its tests](main_tests.blood), and [its manifest](package.blood).

## Read the program

<!-- BEGIN SOURCE: main.blood -->
```blood
namespace speed

pub fn sum_to(count: u32) -> u32 {
    let total: u32 = 0
    for i in 0..count { total += i + 1 }
    total
}

@budget(max_heap_allocs: 0)
priv fn checked_sum(count: u32) -> u32 {
    sum_to(count)
}

pub fn bench_sum(mut b: std.perf.Bencher) -> u64 {
    let total: u64 = 0
    while b.step() {
        total = total.wrapping_add(sum_to(100).to_u64())
    }
    total
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${sum_to(100)}\n")?
}
```
<!-- END SOURCE: main.blood -->

## Ask a measurable question

The example adds the integers from one through the input. The loop keeps only a running total.

The test calls a private wrapper with a heap-allocation budget of zero. A heap allocation reserves storage that can outlive a function call. This loop needs none.

A budget states a limit and traps if the operation exceeds it. Put the budget on a test wrapper if it would alter a frequently run function's code and affect the measurement.

## Choose a measurement

Use `blood profile` to inspect a built program. Its options can show source lines, allocations, live heap storage, and remaining checks.

Use `blood bench` for a repeated function measurement. A public `bench_*` function takes a `Bencher`, repeats while `step()` returns true, and returns a value.

The example benchmark uses explicit wrapping addition for its accumulator. Wrapping lets the long measurement repeat without turning an irrelevant accumulator overflow into a trap.

From this folder, run:

```sh
blood bench -k sum --samples 5
blood profile speed.main --alloc
blood profile speed.main --static
```

Some profiler features depend on tools supplied by the operating system. Start with the allocation or static reports if a sampling tool is unavailable.

## Compare one change at a time

Keep the machine, input, build settings, and overflow behavior the same. Alternate old and new runs so that a change in system load affects both.

Do not infer a native speedup from the browser panel. Browser startup, JavaScript, and WebAssembly compilation add work that is separate from the function.

The guide describes larger changes, including buffer reuse, parallel chunks, and SIMD. SIMD performs the same operation across several values in one instruction. Use it after a measurement identifies work that benefits from it.

## Compare with Rust

Blood keeps integer overflow checks in release builds. Rust's release configuration may differ, so match those settings before comparing measurements.

## Change the example

Replace the loop with a formula that produces the same answer. Keep the tests, and compare measurements before deciding whether the change helps.

## Run the compiled browser example

The panel shows the sum. It does not measure native performance.

<div class="blood-demo" data-wasm="demo.wasm">
<form>
<label for="lesson-input">Integers to sum<input id="lesson-input" name="input" type="number" min="0" max="10000" step="1" value="100" required></label>
<button type="submit" class="btn btn-primary">Run Blood</button>
</form>
<p>Sum: <output aria-live="polite">Loading compiled Blood...</output></p>
<p data-status>Loading demo.wasm.</p>
</div>
<script type="module" src="../assets/playground.js"></script>

[Download the compiled Wasm](demo.wasm). The controls pass the input to Blood. JavaScript only loads the module and displays its result.

Rebuild this module from the repository root:

```sh
node tools/build.mjs --only 11-performance
```

The command uses Blood's `build speed --target wasm32-unknown-unknown --emit cdylib` operation. See [the setup page](../index.md#rebuild-the-browser-examples) for compiler and linker requirements.

## Compile and run on your computer

Use Blood 0.0.19 and Clang 16 or newer. The supported host systems and installation steps are on [the setup page](../index.md#install-the-tools).

From the repository root, run:

```sh
cd 11-performance
blood test
blood check
blood lint
blood build speed.main -o .blood/demo
./.blood/demo
```

The built executable prints:

<!-- BEGIN SOURCE: native-output.txt -->
```text
5050
```
<!-- END SOURCE: native-output.txt -->

Use `blood run` in this folder to build and run in one command. After editing, run the tests before rebuilding.

## Read the tests

<!-- BEGIN SOURCE: main_tests.blood -->
```blood
namespace speed

test "summing uses no heap allocations" {
    assert checked_sum(100) == 5050
}
```
<!-- END SOURCE: main_tests.blood -->

## Read the guide source

This chapter uses `blood guide perf`. [Read the captured guide](../sources/guides/perf.txt) for the remaining operations and current limits.

[Previous: Separate interface state from drawing](../10-ui/index.md)

[Next: Call Blood from C and JavaScript](../12-ffi-wasm/index.md)
