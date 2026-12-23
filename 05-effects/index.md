---
title: "5. Declare services and failures"
order: 5
---

Ask a service for a seating limit, reject requests above it, and handle the rejection. The example keeps the limit separate from the calculation.

## Get the example

After [cloning the repository](../index.md#get-the-examples), open `05-effects/`. Each chapter is a separate program. Read [the full source](main.blood), [its tests](main_tests.blood), and [its manifest](package.blood).

## Read the program

<!-- BEGIN SOURCE: main.blood -->
```blood
namespace failures

@derive(Copy)
pub struct TooMany { pub requested: u32 }

pub service Capacity {
    fn maximum() -> u32
}

pub layer Standard: Capacity {
    fn maximum() -> u32 { 12 }
}

pub fn checked_seats(guests: u32) -> u32 needs { Capacity } fails { TooMany } {
    if guests > Capacity.maximum() {
        fail TooMany { requested: guests }
    }
    guests * 2
}

pub fn safe_seats(guests: u32) -> u32 {
    provide { Standard } {
        checked_seats(guests) ?? 24
    }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${safe_seats(15)}\n")?
}
```
<!-- END SOURCE: main.blood -->

## Name the operation a function needs

A service is a named group of operations. The `Capacity` service declares one operation, `maximum`. A layer defines how those operations work.

The `Standard` layer returns twelve. The `provide` block supplies that layer for the code inside it. A test can supply a different layer without changing the calculation.

The clause `needs { Capacity }` makes the requirement visible in the function signature. The same rule applies to services for files, clocks, and network access.

## Name the failure a caller must handle

The `TooMany` struct carries the rejected request. The function declares that failure with `fails { TooMany }`.

The operator `?` passes a failure to the caller. The operator `??` supplies a fallback. In `safe_seats`, the fallback reserves the largest supported number of seats.

The test also shows `try` and `catch`. Its catch names the specific failure it handles. Handle expected failures explicitly so that an unrelated error does not disappear.

## Close resources on the way out

Use `defer` for cleanup on a normal structured exit, including an early return or a propagated failure. Use `errdefer` for cleanup that should happen only on failure.

Cleanup runs in reverse order. A runtime trap skips these cleanup actions, so do not use traps for expected input errors.

A helper must declare the services it uses. Supplying every host service deep inside a helper hides its real requirements.

## Compare with Rust

Rust often represents recoverable errors with `Result<T, E>` and passes them with `?`. Blood also has `Result`, but ordinary functions can list their failures directly in `fails`.

A Blood service can play a role similar to an interface passed as a Rust trait argument. Blood connects the implementation through `provide`.

## Change the example

Add a `SmallRoom` layer that returns four. Write a test using that layer and a request for five guests. Handle `TooMany` and check the requested count.

## Run the compiled browser example

Inputs up to twelve reserve two seats per guest. Larger requests exercise the handled failure and return twenty-four.

<div class="blood-demo" data-wasm="demo.wasm">
<form>
<label for="lesson-input">Requested guests<input id="lesson-input" name="input" type="number" min="0" max="100" step="1" value="15" required></label>
<button type="submit" class="btn btn-primary">Run Blood</button>
</form>
<p>Seats, capped at 24: <output aria-live="polite">Loading compiled Blood...</output></p>
<p data-status>Loading demo.wasm.</p>
</div>
<script type="module" src="../assets/playground.js"></script>

[Download the compiled Wasm](demo.wasm). The controls pass the input to Blood. JavaScript only loads the module and displays its result.

Rebuild this module from the repository root:

```sh
node tools/build.mjs --only 05-effects
```

The command uses Blood's `build failures --target wasm32-unknown-unknown --emit cdylib` operation. See [the setup page](../index.md#rebuild-the-browser-examples) for compiler and linker requirements.

## Compile and run on your computer

Use Blood 0.0.19 and Clang 16 or newer. The supported host systems and installation steps are on [the setup page](../index.md#install-the-tools).

From the repository root, run:

```sh
cd 05-effects
blood test
blood check
blood lint
blood build failures.main -o .blood/demo
./.blood/demo
```

The built executable prints:

<!-- BEGIN SOURCE: native-output.txt -->
```text
24
```
<!-- END SOURCE: native-output.txt -->

Use `blood run` in this folder to build and run in one command. After editing, run the tests before rebuilding.

## Read the tests

<!-- BEGIN SOURCE: main_tests.blood -->
```blood
namespace failures

test "the root supplies a capacity layer" {
    provide { Standard } {
        assert checked_seats(6)? == 12
    }
}

test "a typed catch handles the oversized request" {
    provide { Standard } {
        let seats = try { checked_seats(15)? } catch { TooMany { .. } => 24 }
        assert seats == 24
    }
}
```
<!-- END SOURCE: main_tests.blood -->

## Read the guide source

This chapter uses `blood guide effects`. [Read the captured guide](../sources/guides/effects.txt) for the remaining operations and current limits.

[Previous: Borrow, change, and move values](../04-ownership/index.md)

[Next: Read bytes and UTF-8 text](../06-bytes/index.md)
