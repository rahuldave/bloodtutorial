# bloodtutorial

Learn Blood through small programs with visible source, tests, and compile commands. Smalldocs renders the Markdown into a site with live examples compiled to WebAssembly.

Read [the published tutorial](https://rahuldave.com/bloodtutorial/). The site uses Folio, with light and dark modes.

Start with [the tutorial](index.md). Each numbered folder contains an example. The [terminal counter](10-ui/terminal-app/index.md) has a separate folder and native run instructions.

## Get and run the examples

```sh
git clone https://github.com/rahuldave/bloodtutorial.git
cd bloodtutorial
cd 01-first-program
blood test
blood run
```

Use Blood 0.0.19 and Clang 16 or newer. See [installation and platform requirements](index.md#install-the-tools) before compiling.

## Build the tutorial

From the repository root:

```sh
make test
make render
make preview
```

The browser builds also need Node.js, Clang with the wasm32 target, and wasm-ld. Rendering uses uv to run Smalldocs 0.5.13. The [setup page](index.md) gives the exact commands.

Every guide topic from `blood guide list` has a chapter. Read [Sources and coverage](sources.md) for the topic map, captured guides, and writing credits.

## Publish updates

Commit and push your source changes. Then publish from the repository root:

```sh
make publish
```

The command builds and checks the site, then pushes the rendered pages to the `gh-pages` branch. GitHub Pages serves that branch at the published address above.

## Edit an example

Edit the actual `.blood` files in the example's folder, then run its native tests. The source blocks in Markdown are regenerated from those files.

If you deliberately change a browser example's answers, update its `cases` entry in `lessons.json`. Each case pairs an input with its expected result. Both `make test` and `make render` check those pairs.

Run `make test` to update the captured outputs and compiled modules. Run `make render` to rebuild the site. After an exercise that intentionally breaks the code, restore the working version before the full build.

Generated code blocks come from the same source files that Blood compiles. Browser panels call the compiled modules. JavaScript supplies the controls and display.
