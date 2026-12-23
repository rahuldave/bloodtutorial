---
title: "3. Describe data and control flow"
order: 3
---

Represent a square and a rectangle with one type. The program chooses a shape from the input and calculates its area.

## Get the example

After [cloning the repository](../index.md#get-the-examples), open `03-language/`. Each chapter is a separate program. Read [the full source](main.blood), [its tests](main_tests.blood), and [its manifest](package.blood).

## Read the program

<!-- BEGIN SOURCE: main.blood -->
```blood
namespace syntax

@derive(Copy)
pub enum Shape {
    Square(u32)
    Rectangle { pub width: u32, pub height: u32 }
}

pub fn area(shape: Shape) -> u32 {
    match shape {
        .Square(side) => side * side,
        .Rectangle { width, height } => width * height,
    }
}

pub fn shape_area(size: u32) -> u32 {
    let shape: Shape = if size % 2 == 0 {
        .Square(size)
    } else {
        .Rectangle { width: size, height: 3 }
    }
    area(shape)
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${shape_area(5)}\n")?
}
```
<!-- END SOURCE: main.blood -->

## Give each case its own data

An enum is a type with named alternatives. Here, `Shape` is either a square with one side or a rectangle with a width and a height.

A struct groups fields that exist together. An enum chooses one alternative at a time. The `match` expression must cover every alternative, so a new shape requires a new area calculation.

The annotation `@derive(Copy)` lets a shape copy by value. It is suitable here because the shape contains only integers. For an owning value such as a vector, an explicit clone is a different operation.

## Follow the choice

An `if` expression can produce a value. Even inputs create a square, while odd inputs create a rectangle with height three.

The leading dot in `.Square(size)` works because the expected type is already `Shape`. For an optional value, use `if value is .Some(item)` to handle one alternative.

A range such as `0..count` excludes its upper end. The range `1..=count` includes it. A loop that carries values can use `loop (i: u64 = 0) { ... continue(i + 1) }`.

## Add behavior and reuse it

A method is a function whose first argument is its receiver. A definition named `Shape.area` can give shapes an `area()` call.

A trait names behavior that several types can implement. A generic function uses a type parameter so that one definition can work with several types. Read the guide's traits section before adding a generic bound.

A closure is an unnamed function passed at a call. Blood lets you pass closures directly, but does not let you store them in local variables or struct fields.

## Compare with Rust

Rust readers will recognize exhaustive matching and enums with data. Blood uses dot paths and leading-dot alternatives. It uses conversion methods such as `to_u64()` instead of Rust's `as` cast.

## Change the example

Add a circle-like integer approximation or a triangle alternative. Add its match arm and tests. Explain the approximation in the function name.

## Run the compiled browser example

Try four and five. Four selects a square with area sixteen. Five selects a rectangle with area fifteen.

<div class="blood-demo" data-wasm="demo.wasm">
<form>
<label for="lesson-input">Size<input id="lesson-input" name="input" type="number" min="0" max="1000" step="1" value="5" required></label>
<button type="submit" class="btn btn-primary">Run Blood</button>
</form>
<p>Area: <output aria-live="polite">Loading compiled Blood...</output></p>
<p data-status>Loading demo.wasm.</p>
</div>
<script type="module" src="../assets/playground.js"></script>

[Download the compiled Wasm](demo.wasm). The controls pass the input to Blood. JavaScript only loads the module and displays its result.

Rebuild this module from the repository root:

```sh
node tools/build.mjs --only 03-language
```

The command uses Blood's `build syntax --target wasm32-unknown-unknown --emit cdylib` operation. See [the setup page](../index.md#rebuild-the-browser-examples) for compiler and linker requirements.

## Compile and run on your computer

Use Blood 0.0.19 and Clang 16 or newer. The supported host systems and installation steps are on [the setup page](../index.md#install-the-tools).

From the repository root, run:

```sh
cd 03-language
blood test
blood check
blood lint
blood build syntax.main -o .blood/demo
./.blood/demo
```

The built executable prints:

<!-- BEGIN SOURCE: native-output.txt -->
```text
15
```
<!-- END SOURCE: native-output.txt -->

Use `blood run` in this folder to build and run in one command. After editing, run the tests before rebuilding.

## Read the tests

<!-- BEGIN SOURCE: main_tests.blood -->
```blood
namespace syntax

test "match handles both shapes" {
    assert area(.Square(4)) == 16
    assert area(.Rectangle { width: 5, height: 3 }) == 15
    assert shape_area(8) == 64
}
```
<!-- END SOURCE: main_tests.blood -->

## Read the guide source

This chapter uses `blood guide language`. [Read the captured guide](../sources/guides/language.txt) for the remaining operations and current limits.

[Previous: Use the standard library](../02-standard-library/index.md)

[Next: Borrow, change, and move values](../04-ownership/index.md)
