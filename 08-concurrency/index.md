---
title: "8. Run scoped tasks"
order: 8
---

Run two independent calculations through a pool of native worker threads. The program waits for both results before it returns.

## Get the example

After [cloning the repository](../index.md#get-the-examples), open `08-concurrency/`. Each chapter is a separate program. Read [the full source](main.blood), [its tests](main_tests.blood), and [its manifest](package.blood).

## Read the program

<!-- BEGIN SOURCE: main.blood -->
```blood
namespace tasksdemo

pub fn sum_to(count: u32) -> u32 {
    let total: u32 = 0
    for i in 0..count {
        total += i + 1
    }
    total
}

priv fn two_batches(count: u32) -> u32 {
    sum_to(count) + sum_to(count)
}

pub fn parallel_batches(count: u32) -> u32 needs { std.tasks.Tasks } {
    let (first, second) = all { sum_to(count), sum_to(count) }
    first + second
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    provide { std.tasks.PoolTasks } {
        std.sys.Stdio.write_out("${parallel_batches(10)}\n")?
    }
}
```
<!-- END SOURCE: main.blood -->

## Give child work a lifetime

A task is work that can run alongside other work. Blood's scoped tasks finish within their enclosing scope. A scope waits for its children before it exits.

The `all` expression starts the two calculations and returns both values. If one fails, Blood cancels and joins the sibling work before passing on the failure.

The `PoolTasks` layer supplies native worker threads. A deterministic layer supplies controlled scheduling for tests, with virtual time available through `SimClock`.

## Choose the coordination rule

Use `all` when you need every result, or `race` when the first result should win. With `race_ok`, an early failure does not prevent a later success.

A `fork` returns a linear task handle. Join or cancel it to account for its lifetime. A timeout also cancels and joins the timed work.

Cancellation is cooperative. Some blocking operations need a timeout or a closed channel before they wake. Do not assume that setting a cancellation flag interrupts every native call.

## Share data with a clear rule

A channel transfers messages between tasks. A mutex protects a value so that one caller changes it at a time. An atomic value supports a small synchronized operation, such as adding to a counter.

Close a channel's inputs before joining readers that wait for more messages. For a bounded output channel, make room before joining a sender that may be blocked.

Prefer `par_map` for independent calculations on a collection. It preserves input order. A chunked operation can divide a large mutable slice into parts that do not overlap.

## Compare with Rust

Blood's scoped tasks resemble Rust's scoped threads in the way children finish before their scope ends. Blood makes the scheduling service explicit through `needs` and `provide`.

The browser example format used elsewhere in this tutorial does not supply this native thread pool. Run this chapter in a terminal on a supported host.

## Change the example

Add a third calculation to `all`. Update the test to compare the parallel answer with three sequential calls. Then make one calculation fail and inspect how the parent handles that failure.

## Run this example on your computer

This example uses native worker threads. It has no embedded Wasm panel. Run it on macOS Apple Silicon or a supported Linux machine using the commands below.

## Compile and run on your computer

Use Blood 0.0.19 and Clang 16 or newer. The supported host systems and installation steps are on [the setup page](../index.md#install-the-tools).

From the repository root, run:

```sh
cd 08-concurrency
blood test
blood check
blood lint
blood build tasksdemo.main -o .blood/demo
./.blood/demo
```

The built executable prints:

<!-- BEGIN SOURCE: native-output.txt -->
```text
110
```
<!-- END SOURCE: native-output.txt -->

Use `blood run` in this folder to build and run in one command. After editing, run the tests before rebuilding.

## Read the tests

<!-- BEGIN SOURCE: main_tests.blood -->
```blood
namespace tasksdemo

test "scoped tasks agree with the pure calculation" {
    provide { std.tasks.PoolTasks } {
        assert parallel_batches(10) == two_batches(10)
        assert parallel_batches(0) == 0
    }
}
```
<!-- END SOURCE: main_tests.blood -->

## Read the guide source

This chapter uses `blood guide concurrency`. [Read the captured guide](../sources/guides/concurrency.txt) for the remaining operations and current limits.

[Previous: Split a program into packages](../07-packages/index.md)

[Next: Test boundaries and generated inputs](../09-testing/index.md)
