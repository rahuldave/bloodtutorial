---
title: Run the chapter exercises
---

Each chapter ends with a change to try. The folders here contain working solutions or deliberate mistakes that the test command checks. Each exercise has its own package.

## Get and check every exercise

Clone [bloodtutorial](https://github.com/rahuldave/bloodtutorial), install the tools from [Setup](../index.md#install-the-tools), and run from the repository root:

```sh
make test
```

`make test` checks, lints, builds, and runs every working example and exercise. Its exercise runner is `tools/test-exercises.mjs`. The main test pass uses Blood's native test engine. The checks disable Blood's cache of test results, so each test runs again. They also check the deliberate mistakes listed below.

To check the rendered browser controls too, install the browser test tools once:

```sh
npm ci
npx playwright install chromium
make verify
```

On Linux, `npx playwright install --with-deps chromium` also installs the browser's system dependencies. On a Mac, the checker can use Google Chrome if it is installed. Its temporary browser and HTTP server close after the check, including when a check fails.

Read the [Linux verification runs](https://github.com/rahuldave/bloodtutorial/actions/workflows/verify.yml) for the same command on Ubuntu. The local JSON reports are `build/exercise-results.json` and `build/browser-results.json`.

## Run one working solution

For example, open the first exercise from the repository root:

```sh
cd exercises/01-first-program
blood test --engine native
blood check
blood lint
blood run
```

The program prints `18`. Use the same commands inside the other working exercise folders. The deliberate mistakes have separate instructions below.

| Exercise folder | Change and expected result |
|---|---|
| `01-first-program` | Three seats per guest; six guests need eighteen |
| `02-standard-library` | Three remainders after ten inserts |
| `03-language` | Triangle areas round down; base three and height three give four |
| `04-ownership` | A live view prevents changing its vector |
| `05-effects` | A room with capacity four rejects a request for five |
| `06-bytes` | Big-endian encoding of 513 starts with zero |
| `07-packages` | Ten tickets cost sixty in the library and sixty-three after the app fee |
| `08-concurrency` | Three batches give 165; a failed child reaches the parent's catch |
| `09-testing` | The incorrect formula fails at one row |
| `10-ui` | Decrement stops at zero |
| `11-performance` | A formula sums one through `count`, matches the tested answers, and uses zero heap allocations |
| `12-ffi-wasm` | `value * 4 + 2` returns thirty for seven through Blood, C, and Wasm |
| `13-style` | An open door refuses a lock message |
| `14-naming` | Full vectors show both removal orders for all four valid indices |
| `15-traps` | Invalid indexing stops the executable with status 101 |
| `10-ui/terminal-app` | Set accepts numbers and preserves the count on malformed or oversized input |

`make test` also checks the C caller and compiled Wasm in `12-ffi-wasm`. In other exercises, it checks task failures, terminal input, generated inputs, and performance commands.

## Check the deliberate mistakes

The `04-ownership` exercise must fail to compile. The `09-testing` exercise must fail its boundary test. The `15-traps` exercise must build, then stop with exit status 101. `make test` checks those outcomes so that an unrelated error cannot count as success.

Run each command from the repository root in its own subshell. Parentheses keep your shell in the repository root afterward.

```sh
(cd exercises/04-ownership && blood check)
echo $?
(cd exercises/09-testing && blood test -k 'page boundaries' --engine native)
echo $?
(cd exercises/15-traps && blood build recovery.main -o .blood/trap && ./.blood/trap)
echo $?
```

Each `echo $?` prints the previous command's exit status. The first two commands return status one. The last returns status 101. `make test` expects those failures and checks the diagnostic as well. Keep the mistakes in their exercise folders so that the main examples remain usable.

## Read the solutions

The following source blocks come from the files that the checks use. The runner builds exercises in `build/exercises/`, which keeps generated files out of the source folders.

<!-- BEGIN SOLUTIONS -->

### 01-first-program

[main.blood](01-first-program/main.blood)

```blood
namespace intro

pub fn seats(guests: u32) -> u32 {
    guests * 3
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${seats(6)}\n")?
}
```

[main_tests.blood](01-first-program/main_tests.blood)

```blood
namespace intro

test "three seats per guest" {
    assert seats(0) == 0
    assert seats(6) == 18
}
```


### 02-standard-library

[main.blood](02-standard-library/main.blood)

```blood
namespace standard

pub fn unique_count(count: u32) -> u32 {
    let seen: Set<u32> = Set.new()
    for i in 0..count {
        let _ = seen.insert(i % 3)
    }
    seen.len().to_u32()
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${unique_count(10)}\n")?
}
```

[main_tests.blood](02-standard-library/main_tests.blood)

```blood
namespace standard

test "three possible remainders" {
    assert unique_count(0) == 0
    assert unique_count(2) == 2
    assert unique_count(10) == 3
}
```


### 03-language

[main.blood](03-language/main.blood)

```blood
namespace syntax

@derive(Copy)
pub enum Shape {
    Square(u32)
    Triangle { pub base: u32, pub height: u32 }
    Rectangle { pub width: u32, pub height: u32 }
}

pub fn area(shape: Shape) -> u32 {
    match shape {
        .Square(side) => side * side,
        .Triangle { base, height } => triangle_area_rounded_down(base, height),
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

pub fn triangle_area_rounded_down(base: u32, height: u32) -> u32 {
    base * height / 2
}
```

[main_tests.blood](03-language/main_tests.blood)

```blood
namespace syntax

test "triangle areas round downward" {
    assert area(.Triangle { base: 4, height: 3 }) == 6
    assert area(.Triangle { base: 3, height: 3 }) == 4
    assert area(.Triangle { base: 0, height: 3 }) == 0
    assert area(.Square(4)) == 16
}
```


### 04-ownership

[main.blood](04-ownership/main.blood)

```blood
namespace loans

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let values: Vec<u32> = [1, 2]
    let snapshot = values.view_of()
    values.push(3)
    std.sys.Stdio.write_out("${snapshot.len()}\n")?
}
```


### 05-effects

[main.blood](05-effects/main.blood)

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

pub layer SmallRoom: Capacity {
    fn maximum() -> u32 { 4 }
}
```

[main_tests.blood](05-effects/main_tests.blood)

```blood
namespace failures

test "a small room reports the rejected request" {
    provide { SmallRoom } {
        assert checked_seats(4)? == 8
        let requested = try { checked_seats(5)? } catch { TooMany { requested } => requested }
        assert requested == 5
    }
}
```


### 06-bytes

[main.blood](06-bytes/main.blood)

```blood
namespace binary

pub fn first_byte(value: u32) -> u32 {
    let bytes = std.bytes.Bytes.new()
    bytes.push_u32_be(value)
    bytes.view_of()[0].to_u32()
}

priv fn round_trip(value: u32) -> u32 {
    let bytes = std.bytes.Bytes.new()
    bytes.push_u32_be(value)
    let reader = std.bytes.Reader.new(bytes)
    reader.u32_be() ?? 0
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${first_byte(513)}\n")?
}
```

[main_tests.blood](06-bytes/main_tests.blood)

```blood
namespace binary

test "big endian puts the highest byte first" {
    assert first_byte(513) == 0
    assert first_byte(0x01020304) == 1
    assert round_trip(513) == 513
    assert round_trip(65535) == 65535
}
```


### 07-packages

[main.blood](07-packages/main.blood)

```blood
namespace packagesdemo

pub fn total_price(tickets: u32) -> u32 {
    fare.subtotal(tickets) + 3
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${total_price(3)}\n")?
}
```

[main_tests.blood](07-packages/main_tests.blood)

```blood
namespace packagesdemo

test "the library discount and app fee stay separate" {
    assert total_price(0) == 3
    assert total_price(3) == 24
    assert total_price(9) == 66
    assert total_price(10) == 63
}
```

[fare/fare.blood](07-packages/fare/fare.blood)

```blood
namespace fare

pub fn subtotal(tickets: u32) -> u32 {
    tickets * (if tickets >= 10 { 6 } else { 7 })
}

test "bulk pricing starts at ten tickets" {
    assert subtotal(3) == 21
    assert subtotal(9) == 63
    assert subtotal(10) == 60
}
```


### 08-concurrency

[main.blood](08-concurrency/main.blood)

```blood
namespace tasksdemo

pub fn sum_to(count: u32) -> u32 {
    let total: u32 = 0
    for i in 0..count {
        total += i + 1
    }
    total
}

priv fn three_batches(count: u32) -> u32 {
    sum_to(count) + sum_to(count) + sum_to(count)
}

pub fn parallel_batches(count: u32) -> u32 needs { std.tasks.Tasks } {
    let (first, second, third) = all { sum_to(count), sum_to(count), sum_to(count) }
    first + second + third
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    provide { std.tasks.PoolTasks } {
        let _ = try { failing_batches()? } catch { BatchFailed { batch } => batch }
        std.sys.Stdio.write_out("${parallel_batches(10)}\n")?
    }
}

@derive(Copy)
pub struct BatchFailed { pub batch: u32 }

priv fn rejected_batch() -> u32 fails { BatchFailed } {
    fail BatchFailed { batch: 2 }
}

pub fn failing_batches() -> u32 needs { std.tasks.Tasks } fails { BatchFailed } {
    let (first, second, third) = all { sum_to(10), rejected_batch()?, sum_to(10) }
    first + second + third
}
```

[main_tests.blood](08-concurrency/main_tests.blood)

```blood
namespace tasksdemo

test "three tasks agree with sequential work" {
    provide { std.tasks.PoolTasks } {
        assert parallel_batches(10) == three_batches(10)
        assert parallel_batches(10) == 165
        assert parallel_batches(0) == 0
    }
}

test "the parent catches a failed child" {
    provide { std.tasks.PoolTasks } {
        let batch = try { failing_batches()? } catch { BatchFailed { batch } => batch }
        assert batch == 2
    }
}
```


### 09-testing

[main.blood](09-testing/main.blood)

```blood
namespace testingdemo

pub fn page_count(rows: u32) -> u32 {
    rows / 25
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${page_count(26)}\n")?
}
```

[main_tests.blood](09-testing/main_tests.blood)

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


### 10-ui

[main.blood](10-ui/main.blood)

```blood
namespace interface

@derive(Copy)
pub enum Msg { Increment, Decrement, Reset }

@derive(Copy)
pub struct State { pub count: u32 = 0 }

pub fn update(mut state: State, move msg: Msg) {
    match move msg {
        .Increment => state.count += 1,
        .Decrement => { if state.count > 0 { state.count -= 1 } },
        .Reset => state.count = 0,
    }
}

pub fn after_clicks(clicks: u32) -> u32 {
    let state = State {}
    for _i in 0..clicks { update(mut state, .Increment) }
    state.count
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${after_clicks(0)}\n")?
}
```

[main_tests.blood](10-ui/main_tests.blood)

```blood
namespace interface

test "decrement stops at zero" {
    let state = State {}
    update(mut state, .Decrement)
    assert state.count == 0
    update(mut state, .Increment)
    update(mut state, .Increment)
    update(mut state, .Decrement)
    assert state.count == 1
    update(mut state, .Reset)
    assert state.count == 0
}
```


### 11-performance

[main.blood](11-performance/main.blood)

```blood
namespace speed

pub fn sum_to(count: u32) -> u32 {
    (count.to_u64() * (count.to_u64() + 1) / 2).to_u32()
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

[main_tests.blood](11-performance/main_tests.blood)

```blood
namespace speed

test "the formula preserves results without allocating" {
    assert checked_sum(0) == 0
    assert checked_sum(1) == 1
    assert checked_sum(100) == 5050
    assert checked_sum(10000) == 50005000
}
```


### 12-ffi-wasm

[main.blood](12-ffi-wasm/main.blood)

```blood
namespace foreign

pub fn transform(value: u32) -> u32 {
    value * 4 + 2
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${transform(7)}\n")?
}
```

[main_tests.blood](12-ffi-wasm/main_tests.blood)

```blood
namespace foreign

test "native transform maps zero to two and seven to thirty" {
    assert transform(0) == 2
    assert transform(7) == 30
}
```

[host.c](12-ffi-wasm/host.c)

```c
#include <stdint.h>
#include <stdio.h>

extern uint32_t lesson(uint32_t input);

int main(void) {
    uint32_t result = lesson(7);
    printf("%u\n", result);
    return result == 30 ? 0 : 1;
}
```

[browser.blood](12-ffi-wasm/browser.blood)

```blood
namespace foreign

@export("lesson")
pub fn browser(input: u32) -> u32 {
    transform(input)
}
```


### 13-style

[main.blood](13-style/main.blood)

```blood
namespace idioms

@derive(Copy)
pub enum Door { Open, Closed, Locked }

pub fn next(door: Door) -> Door {
    match door {
        .Open => .Closed,
        .Closed => .Locked,
        .Locked => .Open,
    }
}

pub fn door_code(transitions: u32) -> u32 {
    let door: Door = .Open
    for _i in 0..transitions { door = next(door) }
    match door { .Open => 0, .Closed => 1, .Locked => 2 }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let _ = update(.Open, .Lock)
    std.sys.Stdio.write_out("${door_code(2)}\n")?
}

@derive(Copy)
pub enum Msg { Open, Close, Lock }

pub fn update(door: Door, msg: Msg) -> Door {
    match msg {
        .Open => .Open,
        .Close => .Closed,
        .Lock => match door { .Closed => .Locked, .Open => .Open, .Locked => .Locked },
    }
}
```

[main_tests.blood](13-style/main_tests.blood)

```blood
namespace idioms

test "an open door cannot be locked" {
    assert update(.Open, .Lock) is .Open
    assert update(.Closed, .Lock) is .Locked
    assert update(.Locked, .Open) is .Open
    assert update(.Open, .Close) is .Closed
}
```


### 14-naming

[main.blood](14-naming/main.blood)

```blood
namespace vocabulary

pub fn ordered(index: u64) -> Vec<u32> {
    let values: Vec<u32> = [10, 20, 30, 40]
    let _ = values.remove(index) ?? 0
    values
}

pub fn unordered(index: u64) -> Vec<u32> {
    let values: Vec<u32> = [10, 20, 30, 40]
    let _ = values.swap_remove(index) ?? 0
    values
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    for index in 0..4u64 {
        std.sys.Stdio.write_out("$index: ${std.json.encode(ordered(index))} / ${std.json.encode(unordered(index))}\n")?
    }
}
```

[main_tests.blood](14-naming/main_tests.blood)

```blood
namespace vocabulary

test "complete vectors show each removal order" {
    let ordered_rows: Vec<str> = ["[20,30,40]", "[10,30,40]", "[10,20,40]", "[10,20,30]"]
    let unordered_rows: Vec<str> = ["[40,20,30]", "[10,40,30]", "[10,20,40]", "[10,20,30]"]
    for index in 0..4u64 {
        assert std.json.encode(ordered(index)) == ordered_rows[index]
        assert std.json.encode(unordered(index)) == unordered_rows[index]
    }
}
```


### 15-traps

[main.blood](15-traps/main.blood)

```blood
namespace recovery

pub fn safe_lookup(index: u32) -> u32 {
    let values: Vec<u32> = [10, 20, 30]
    values[index.to_u64()]
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("${safe_lookup(3)}\n")?
}
```


### 10-ui/terminal-app

[main.blood](10-ui/terminal-app/main.blood)

```blood
namespace termcounter

pub fn apply(mut count: u32, command: str) -> bool {
    if command == "quit" { return false }
    if command == "+" { count += 1 }
    if command == "reset" { count = 0 }
    if command.starts_with("set ") {
        let value = std.num.parse_u64(command[4..]) ?? count.to_u64()
        if value <= std.u32.MAX.to_u64() { count = value.to_u32() }
    }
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

[main_tests.blood](10-ui/terminal-app/main_tests.blood)

```blood
namespace termcounter

test "set handles valid malformed and oversized input" {
    let count: u32 = 2
    assert apply(mut count, "set 42")
    assert count == 42
    assert apply(mut count, "set nope")
    assert count == 42
    assert apply(mut count, "set 4294967296")
    assert count == 42
    assert apply(mut count, "set 0")
    assert count == 0
    assert !apply(mut count, "quit")
}
```

<!-- END SOLUTIONS -->
