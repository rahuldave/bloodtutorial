---
title: "12. Call Blood from C and JavaScript"
order: 12
---

Call one Blood function from JavaScript and from a small C program. Both callers use the same exported calculation.

## Get the example

After [cloning the repository](../index.md#get-the-examples), open `12-ffi-wasm/`. Each chapter is a separate program. Read [the full source](main.blood), [its tests](main_tests.blood), and [its manifest](package.blood).

## Read the program

<!-- BEGIN SOURCE: main.blood -->
```blood
namespace foreign

pub fn transform(value: u32) -> u32 {
    value * 3 + 1
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${transform(7)}\n")?
}
```
<!-- END SOURCE: main.blood -->

## Define the language boundary

FFI means foreign function interface, a boundary where one language calls another. An application binary interface, or ABI, states how the compiled call passes values.

The browser bridge names its exported function `lesson`. The `@export` annotation gives callers that stable name. The package manifest explicitly allows that export.

The bridge is:

<!-- BEGIN SOURCE: browser.blood -->
```blood
namespace foreign

@export("lesson")
pub fn browser(input: u32) -> u32 {
    transform(input)
}
```
<!-- END SOURCE: browser.blood -->

An exported function must fit the call boundary. It cannot be generic or leave failures for the caller to interpret as ordinary C errors.

## Compile a browser module

WebAssembly is a compiled format that a browser can execute. The target used here is `wasm32-unknown-unknown`. It gives the module no automatic filesystem, terminal, or network service.

A host import is an operation the surrounding application supplies. This tutorial's compiled modules require no host imports.

The `cdylib` output exposes the exported functions and memory. JavaScript instantiates the module, calls an exported constructor if present, then calls `lesson`.

The browser passes this example's `u32` as a JavaScript number. JavaScript sees an integer return as signed, so the harness uses `>>> 0` to read it as unsigned. A `u64` call uses JavaScript `BigInt`.

## Compile and run the C caller

The C caller declares the same integer function:

<!-- BEGIN SOURCE: host.c -->
```c
#include <stdint.h>
#include <stdio.h>

extern uint32_t lesson(uint32_t input);

int main(void) {
    uint32_t result = lesson(7);
    printf("%u\n", result);
    return result == 22 ? 0 : 1;
}
```
<!-- END SOURCE: host.c -->

On macOS, run these commands from this chapter folder:

```sh
blood build foreign --emit cdylib -o .blood/liblesson.dylib
clang host.c .blood/liblesson.dylib -Wl,-rpath,@loader_path -o .blood/c-host
./.blood/c-host
```

On Linux, use the shared-library suffix and a runtime search path:

```sh
blood build foreign --emit cdylib -o .blood/liblesson.so
clang host.c -L.blood -llesson -Wl,-rpath,'$ORIGIN' -o .blood/c-host
./.blood/c-host
```

Both callers should print `22`. A shared library holds compiled functions for another program to load.

## Pass buffers with their lengths

A Blood exported slice passes a pointer and a length. The caller must supply valid storage for that length. Read the guide's slice rules before adding buffers to this boundary.

A JavaScript view into Wasm memory can become stale after memory grows. Rebuild the view after an allocation that may grow memory.

## Compare with Rust

The role of `@export` resembles a named C-callable export in Rust. Blood puts the permission in `ffi: Ffi { symbols: [...] }`. The exported function is a small boundary around the ordinary calculation.

## Change the example

Change the calculation and update both its Blood test and the C caller's expected result. Rebuild the Wasm module before testing the browser.

## Run the compiled browser example

The browser calls the exported `lesson` function. The displayed answer is the same value checked by the C caller.

<div class="blood-demo" data-wasm="demo.wasm">
<form>
<label for="lesson-input">Input<input id="lesson-input" name="input" type="number" min="0" max="10000" step="1" value="7" required></label>
<button type="submit" class="btn btn-primary">Run Blood</button>
</form>
<p>Three times the input plus one: <output aria-live="polite">Loading compiled Blood...</output></p>
<p data-status>Loading demo.wasm.</p>
</div>
<script type="module" src="../assets/playground.js"></script>

[Download the compiled Wasm](demo.wasm). The controls pass the input to Blood. JavaScript only loads the module and displays its result.

Rebuild this module from the repository root:

```sh
node tools/build.mjs --only 12-ffi-wasm
```

The command uses Blood's `build foreign --target wasm32-unknown-unknown --emit cdylib` operation. See [the setup page](../index.md#rebuild-the-browser-examples) for compiler and linker requirements.

## Compile and run on your computer

Use Blood 0.0.19 and Clang 16 or newer. The supported host systems and installation steps are on [the setup page](../index.md#install-the-tools).

From the repository root, run:

```sh
cd 12-ffi-wasm
blood test
blood check
blood lint
blood build foreign.main -o .blood/demo
./.blood/demo
```

The built executable prints:

<!-- BEGIN SOURCE: native-output.txt -->
```text
22
```
<!-- END SOURCE: native-output.txt -->

Use `blood run` in this folder to build and run in one command. After editing, run the tests before rebuilding.

## Read the tests

<!-- BEGIN SOURCE: main_tests.blood -->
```blood
namespace foreign

test "the shared calculation has a native test" {
    assert transform(0) == 1
    assert transform(7) == 22
}
```
<!-- END SOURCE: main_tests.blood -->

## Read the guide source

This chapter uses `blood guide ffi`. [Read the captured guide](../sources/guides/ffi.txt) for the remaining operations and current limits.

[Previous: Measure before tuning](../11-performance/index.md)

[Next: Represent valid states](../13-style/index.md)
