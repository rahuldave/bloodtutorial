.PHONY: wasm test test-site verify render preview publish

wasm:
	node tools/build.mjs
	node tools/test-wasm.mjs

test:
	node tools/build.mjs --native
	node tools/test-wasm.mjs
	node tools/test-exercises.mjs

test-site: render
	npm run test:browser

verify: test test-site

render:
	uvx --from smalldocs==0.5.13 smalldocs render . --strict

preview:
	uvx --from smalldocs==0.5.13 smalldocs preview .

publish: render
	uvx --from smalldocs==0.5.13 smalldocs publish gh-pages . --no-render
