---
title: "6. Read bytes and UTF-8 text"
order: 6
---

Encode an integer as four bytes and read it back. Then check why the length of UTF-8 text may differ from its number of letters.

## Get the example

After [cloning the repository](../index.md#get-the-examples), open `06-bytes/`. Each chapter is a separate program. Read [the full source](main.blood), [its tests](main_tests.blood), and [its manifest](package.blood).

## Read the program

<!-- BEGIN SOURCE: main.blood -->
```blood
namespace binary

pub fn low_byte(value: u32) -> u32 {
    let bytes = std.bytes.Bytes.new()
    bytes.push_u32_le(value)
    bytes.view_of()[0].to_u32()
}

priv fn round_trip(value: u32) -> u32 {
    let bytes = std.bytes.Bytes.new()
    bytes.push_u32_le(value)
    let reader = std.bytes.Reader.new(bytes)
    reader.u32_le() ?? 0
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${low_byte(513)}\n")?
}
```
<!-- END SOURCE: main.blood -->

## Distinguish bytes from text

A byte is an unsigned eight-bit value. A `[u8]` value borrows bytes, while `Vec<u8>` owns them. The type `std.bytes.Bytes` owns a growable byte buffer.

The type `str` owns UTF-8 text. UTF-8 represents some characters with several bytes. The text test uses five bytes for the four letters in its sample.

Binary data is not necessarily valid UTF-8. Keep it as bytes until a text operation validates it.

## Choose the byte order

Little-endian encoding writes the least significant byte first. The number 513 has bytes 1, 2, 0, and 0 in that order.

The call `push_u32_le` states both the integer size and the byte order. A `Reader` reads the same representation through `u32_le()`. It returns an optional value when enough bytes remain.

Use a matching read and write operation for each field. For a message with several fields, also check that the reader consumed the expected bytes.

## Choose when to copy

A slice borrows storage. Converting borrowed bytes to an owned string validates the text and copies it.

The call `Bytes.into_str(move bytes)` can transfer the buffer into a string after validation. The caller then gives up ownership of the bytes.

Use `with_capacity(n)` to reserve space with an initial length of zero. Use `zeroed(n)` when the buffer must already contain `n` zero bytes.

For a repeatable binary format, the guide also describes `bind.Pack`. A format must define how values become bytes, including integer sizes and encoding rules.

## Compare with Rust

The distinction between Blood's `[u8]` and `Vec<u8>` resembles Rust's borrowed byte slice and owned vector. Blood's owned `str` differs from Rust's borrowed `str`.

## Change the example

Use big-endian writes and matching reads. Add a test for the first byte of 513. Keep the round-trip test so that both directions agree.

## Run the compiled browser example

Compare 255, 256, and 513. The first byte repeats every 256 values.

<div class="blood-demo" data-wasm="demo.wasm">
<form>
<label for="lesson-input">Unsigned integer<input id="lesson-input" name="input" type="number" min="0" max="65535" step="1" value="513" required></label>
<button type="submit" class="btn btn-primary">Run Blood</button>
</form>
<p>First little-endian byte: <output aria-live="polite">Loading compiled Blood...</output></p>
<p data-status>Loading demo.wasm.</p>
</div>
<script type="module" src="../assets/playground.js"></script>

[Download the compiled Wasm](demo.wasm). The controls pass the input to Blood. JavaScript only loads the module and displays its result.

Rebuild this module from the repository root:

```sh
node tools/build.mjs --only 06-bytes
```

The command uses Blood's `build binary --target wasm32-unknown-unknown --emit cdylib` operation. See [the setup page](../index.md#rebuild-the-browser-examples) for compiler and linker requirements.

## Compile and run on your computer

Use Blood 0.0.19 and Clang 16 or newer. The supported host systems and installation steps are on [the setup page](../index.md#install-the-tools).

From the repository root, run:

```sh
cd 06-bytes
blood test
blood check
blood lint
blood build binary.main -o .blood/demo
./.blood/demo
```

The built executable prints:

<!-- BEGIN SOURCE: native-output.txt -->
```text
1
```
<!-- END SOURCE: native-output.txt -->

Use `blood run` in this folder to build and run in one command. After editing, run the tests before rebuilding.

## Read the tests

<!-- BEGIN SOURCE: main_tests.blood -->
```blood
namespace binary

test "integer encoding has an explicit byte order" {
    assert low_byte(513) == 1
    assert round_trip(65535) == 65535
}

test "text validation preserves UTF-8" {
    let bytes = std.bytes.Bytes.new()
    bytes.push_str("café")
    assert bytes.len() == 5
    assert bytes.to_str()? == "café"
}
```
<!-- END SOURCE: main_tests.blood -->

## Read the guide source

This chapter uses `blood guide bytes`. [Read the captured guide](../sources/guides/bytes.txt) for the remaining operations and current limits.

[Previous: Declare services and failures](../05-effects/index.md)

[Next: Split a program into packages](../07-packages/index.md)
