---
title: "4. Borrow, change, and move values"
order: 4
---

Keep a score snapshot, then change the original list. The example makes each borrow, change, copy, and transfer visible.

## Get the example

After [cloning the repository](../index.md#get-the-examples), open `04-ownership/`. Each chapter is a separate program. Read [the full source](main.blood), [its tests](main_tests.blood), and [its manifest](package.blood).

## Read the program

<!-- BEGIN SOURCE: main.blood -->
```blood
namespace loans

priv fn total(scores: Vec<u32>) -> u32 {
    let sum: u32 = 0
    for score in scores {
        sum += score
    }
    sum
}

priv fn append(mut scores: Vec<u32>, score: u32) {
    scores.push(score)
}

priv fn consume(move scores: Vec<u32>) -> u32 {
    total(scores)
}

pub fn combined_score(start: u32) -> u32 {
    let scores: Vec<u32> = [start, 10]
    let snapshot = scores.clone()
    append(mut scores, 5)
    total(snapshot) + consume(move scores)
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${combined_score(7)}\n")?
}
```
<!-- END SOURCE: main.blood -->

## Find the owner

An owner is the value responsible for releasing its storage. The vector `scores` owns its elements. When the owner leaves its scope, Blood releases that storage.

The call `scores.clone()` creates an independent owned vector. The later append changes `scores`, while `snapshot` keeps its earlier contents.

A plain function parameter borrows its argument for reading. The function `total` can inspect the vector but cannot change it or take its storage.

## Mark changes and transfers

A `mut` parameter borrows exclusively so that a function can change the value. The call `append(mut scores, 5)` repeats that permission at the call.

A `move` parameter takes ownership. After `consume(move scores)`, the caller must not use `scores` again. A new assignment can give the binding another value.

Dot calls handle the receiver's mutable borrow automatically. For example, `scores.push(5)` can change the receiver.

## Keep views within their owner's life

A view is a read-only borrow. A view into a vector cannot remain in use while code changes the same storage. The borrow ends after the view's last use.

Prefer a borrow when the caller only needs to read. Move a value when one caller should take it. Clone when two owners need independent contents.

Blood's `linear` types must be consumed exactly once. File handles and task handles use that rule so that code must close, join, or transfer them.

## Compare with Rust

Blood and Rust both check ownership before a program runs. Rust commonly writes `&T`, `&mut T`, and lifetime parameters. Blood expresses ordinary parameter borrows through plain parameters and `mut`, and infers where views came from.

## Change the example

Remove the clone and try to keep a view of the original data across the append. Read the compiler's refusal, then restore the working version. Do not solve an ownership error by adding a copy without deciding who needs to own the data.

## Run the compiled browser example

The answer is twice the starting score plus twenty-five. The extra five appears only in the changed vector.

<div class="blood-demo" data-wasm="demo.wasm">
<form>
<label for="lesson-input">Starting score<input id="lesson-input" name="input" type="number" min="0" max="1000" step="1" value="7" required></label>
<button type="submit" class="btn btn-primary">Run Blood</button>
</form>
<p>Total across both vectors: <output aria-live="polite">Loading compiled Blood...</output></p>
<p data-status>Loading demo.wasm.</p>
</div>
<script type="module" src="../assets/playground.js"></script>

[Download the compiled Wasm](demo.wasm). The controls pass the input to Blood. JavaScript only loads the module and displays its result.

Rebuild this module from the repository root:

```sh
node tools/build.mjs --only 04-ownership
```

The command uses Blood's `build loans --target wasm32-unknown-unknown --emit cdylib` operation. See [the setup page](../index.md#rebuild-the-browser-examples) for compiler and linker requirements.

## Compile and run on your computer

Use Blood 0.0.19 and Clang 16 or newer. The supported host systems and installation steps are on [the setup page](../index.md#install-the-tools).

From the repository root, run:

```sh
cd 04-ownership
blood test
blood check
blood lint
blood build loans.main -o .blood/demo
./.blood/demo
```

The built executable prints:

<!-- BEGIN SOURCE: native-output.txt -->
```text
39
```
<!-- END SOURCE: native-output.txt -->

Use `blood run` in this folder to build and run in one command. After editing, run the tests before rebuilding.

## Read the tests

<!-- BEGIN SOURCE: main_tests.blood -->
```blood
namespace loans

test "a clone owns an independent vector" {
    assert combined_score(0) == 25
    assert combined_score(7) == 39
}
```
<!-- END SOURCE: main_tests.blood -->

## Read the guide source

This chapter uses `blood guide ownership`. [Read the captured guide](../sources/guides/ownership.txt) for the remaining operations and current limits.

[Previous: Describe data and control flow](../03-language/index.md)

[Next: Declare services and failures](../05-effects/index.md)
