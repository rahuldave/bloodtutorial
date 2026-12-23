.PHONY: wasm test render preview publish

wasm:
	node tools/build.mjs
	node tools/test-wasm.mjs

test:
	node tools/build.mjs --native
	node tools/test-wasm.mjs

render:
	uvx --from smalldocs==0.5.13 smalldocs render . --strict

preview:
	uvx --from smalldocs==0.5.13 smalldocs preview .

publish: render
	uvx --from smalldocs==0.5.13 smalldocs publish gh-pages . --no-render
