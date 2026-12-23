---
title: Run a terminal counter
order: 11
---

Run a small counter in your terminal. The app reads a line, changes the count, and prints the result. It also accepts commands piped from a shell.

## Get the example

Clone [bloodtutorial](https://github.com/rahuldave/bloodtutorial) as described on [the setup page](../../index.md#get-the-examples). This app is in `10-ui/terminal-app/`.

The source is [main.blood](main.blood), and the tests are [main_tests.blood](main_tests.blood).

## Read the code

<!-- BEGIN SOURCE: main.blood -->
```blood
namespace termcounter

pub fn apply(mut count: u32, command: str) -> bool {
    if command == "quit" { return false }
    if command == "+" { count += 1 }
    if command == "reset" { count = 0 }
    true
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed } {
    std.sys.Stdio.write_out("Type +, reset, or quit, then press Enter.\n")?
    let count: u32 = 0
    let chunk = std.bytes.Bytes.new()
    let line = std.bytes.Bytes.new()
    loop {
        chunk.clear()
        if std.sys.Stdio.read_in(mut chunk)? == 0 { break }
        for byte in chunk.view_of() {
            if byte == '\n' {
                let command = line.to_str()?
                let keep_running = apply(mut count, command.trim())
                line.clear()
                if !keep_running { return }
                std.sys.Stdio.write_out("Count: $count\n")?
            } else if byte != '\r' {
                line.push_byte(byte)
            }
        }
    }
}
```
<!-- END SOURCE: main.blood -->

The `apply` function changes the count or asks the caller to stop. It has no terminal operations, so its test can call it directly.

The `main` function reads chunks from standard input. It accumulates bytes until a newline arrives, so one read does not have to contain exactly one command.

The app accepts `+`, `reset`, and `quit`, all ASCII commands written with basic letters and symbols. Send each command with a newline. A blank or unknown command leaves the count unchanged and prints it.

The byte buffer is cleared before each read so that it can reuse its storage. A second buffer keeps any command that is not complete yet.

## Compile and run

Use Blood 0.0.19 and Clang 16 or newer. The app works with ordinary standard input and output on Blood's supported macOS and Linux hosts.

On macOS, use Apple Silicon and macOS 15 or newer. Install Xcode Command Line Tools. On Linux, use the processor and glibc requirements listed on [the setup page](../../index.md#install-the-tools).

From the repository root:

```sh
cd 10-ui/terminal-app
blood test
blood check
blood lint
blood build termcounter.main -o .blood/counter
./.blood/counter
```

For a build-and-run shortcut, use `blood run` in the same folder.

Type `+` and press Enter. Repeat that command, then type `reset` and press Enter. Type `quit` and press Enter to finish. Ctrl-D ends input in a typical macOS or Linux terminal. Ctrl-C interrupts the app.

The app uses line input. It does not switch the terminal into a special input mode or require a graphical display.

## Pipe a repeatable session

In a POSIX shell, using the command syntax shared by macOS and Linux:

```sh
printf '+\n+\nreset\n+\nquit\n' | ./.blood/counter
```

The captured output is:

<!-- BEGIN SOURCE: native-output.txt -->
```text
Type +, reset, or quit, then press Enter.
Count: 1
Count: 2
Count: 0
Count: 1
```
<!-- END SOURCE: native-output.txt -->

The repository's `make test` command builds this executable, sends those commands to its input, and compares its output with the expected session.

A browser page has no ordinary terminal input stream. This app has no embedded Wasm version. The [browser counter](../index.md) demonstrates the related state changes through HTML controls.

## Read the tests

<!-- BEGIN SOURCE: main_tests.blood -->
```blood
namespace termcounter

test "commands update the count and quit ends the session" {
    let count: u32 = 0
    assert apply(mut count, "+")
    assert count == 1
    assert apply(mut count, "reset")
    assert count == 0
    assert !apply(mut count, "quit")
}

test "unknown and blank commands preserve the count" {
    let count: u32 = 7
    assert apply(mut count, "")
    assert apply(mut count, "unknown")
    assert count == 7
    assert !apply(mut count, "quit")
    assert count == 7
}
```
<!-- END SOURCE: main_tests.blood -->

## Compare with Rust

A Rust command-line app can keep a handler without terminal operations separate from its input loop. Blood marks the count's exclusive borrow with `mut` in both the function and the call.

## Change the app

Add a command that sets the count from a number. Parse it with a typed numeric function, handle malformed input, and test the command handler before trying the terminal.

[Return to the interface chapter](../index.md)
