---
title: "7. Split a program into packages"
order: 7
---

Move ticket pricing into a small library and call it from an app. A workspace connects the two local packages.

## Get the example

After [cloning the repository](../index.md#get-the-examples), open `07-packages/`. Each chapter is a separate program. Read [the full source](main.blood), [its tests](main_tests.blood), and [its manifest](package.blood).

## Read the program

<!-- BEGIN SOURCE: main.blood -->
```blood
namespace packagesdemo

pub fn total_price(tickets: u32) -> u32 {
    fare.subtotal(tickets) + 3
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${total_price(3)}\n")?
}
```
<!-- END SOURCE: main.blood -->

## Give the boundary a manifest

The app has its own `package.blood`. The `fare` folder has another manifest and owns the `fare` namespace.

The app's dependency points at `fare`. Both packages appear in the workspace at their common parent. A path dependency must resolve to a workspace member in this compiler version.

Run commands from the chapter folder. The workspace lets tests reach both the app and its local library.

## Read the files

The app adds a booking fee of three. The library charges seven per ticket. Keeping those decisions in separate functions lets their tests describe each rule.

The workspace is:

<!-- BEGIN SOURCE: workspace.blood -->
```blood
Workspace { members: [".", "fare"] }
```
<!-- END SOURCE: workspace.blood -->

The library is:

<!-- BEGIN SOURCE: fare/fare.blood -->
```blood
namespace fare

pub fn subtotal(tickets: u32) -> u32 {
    tickets * 7
}

test "each ticket costs seven" {
    assert subtotal(3) == 21
}
```
<!-- END SOURCE: fare/fare.blood -->

The app's manifest is:

<!-- BEGIN SOURCE: package.blood -->
```blood
Package {
    name: "packagesdemo"
    version: "0.1.0"
    entry: "packagesdemo.main"
    ffi: Ffi { symbols: ["lesson"] }
    deps: [Dep { name: "fare", source: .Path { path: "fare" } }]
}
```
<!-- END SOURCE: package.blood -->

## Add outside code deliberately

A dependency with `source: .Blood` comes from Blood's own repository at the matching compiler version. A Git dependency can name a tag, a branch, or a commit.

A lockfile records the exact dependency contents. Use `blood pkg lock` after changing dependencies and keep the resulting `package.lock` in version control.

A capability is permission to use a host facility, such as files or the clock. Dependency `caps` restrict those permissions. A `Grant` can let a named dependency path use a facility.

Native code also needs an FFI grant. FFI means a call boundary between languages. The [FFI chapter](../12-ffi-wasm/index.md) explains that boundary.

## Choose a package you already have

Read the package list before writing a parser, archive reader, database layer, or interface toolkit. The guide lists packages by purpose. Use `blood pkg add`, `info`, and `why` to inspect a dependency.

There is no central package registry in this release. A library can be shared through a Git repository and a version tag.

## Compare with Rust

A Blood package is similar in role to a Rust crate. Blood's `package.blood` and `workspace.blood` divide responsibilities that Cargo commonly places in `Cargo.toml`.

## Change the example

Give the library a bulk-price rule and test it there. Keep the booking fee in the app. Update the app test to cover the combined price.

## Run the compiled browser example

Three tickets cost twenty-one, then the app adds the fee. The compiled browser example includes the local library.

<div class="blood-demo" data-wasm="demo.wasm">
<form>
<label for="lesson-input">Tickets<input id="lesson-input" name="input" type="number" min="0" max="1000" step="1" value="3" required></label>
<button type="submit" class="btn btn-primary">Run Blood</button>
</form>
<p>Price including booking fee: <output aria-live="polite">Loading compiled Blood...</output></p>
<p data-status>Loading demo.wasm.</p>
</div>
<script type="module" src="../assets/playground.js"></script>

[Download the compiled Wasm](demo.wasm). The controls pass the input to Blood. JavaScript only loads the module and displays its result.

Rebuild this module from the repository root:

```sh
node tools/build.mjs --only 07-packages
```

The command uses Blood's `build packagesdemo --target wasm32-unknown-unknown --emit cdylib` operation. See [the setup page](../index.md#rebuild-the-browser-examples) for compiler and linker requirements.

## Compile and run on your computer

Use Blood 0.0.19 and Clang 16 or newer. The supported host systems and installation steps are on [the setup page](../index.md#install-the-tools).

From the repository root, run:

```sh
cd 07-packages
blood test
blood check
blood lint
blood build packagesdemo.main -o .blood/demo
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
namespace packagesdemo

test "the app calls its local dependency" {
    assert total_price(0) == 3
    assert total_price(3) == 24
}
```
<!-- END SOURCE: main_tests.blood -->

## Read the guide source

This chapter uses `blood guide packages`. [Read the captured guide](../sources/guides/packages.txt) for the remaining operations and current limits.

[Previous: Read bytes and UTF-8 text](../06-bytes/index.md)

[Next: Run scoped tasks](../08-concurrency/index.md)
