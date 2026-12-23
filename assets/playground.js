// JavaScript connects the form to Blood. The calculation lives in demo.wasm.
async function mount(panel) {
  const input = panel.querySelector("input");
  const form = panel.querySelector("form");
  const output = panel.querySelector("output");
  const status = panel.querySelector("[data-status]");
  const buttons = [...panel.querySelectorAll("button")];
  buttons.forEach(button => button.disabled = true);
  try {
    const url = new URL(panel.dataset.wasm, document.baseURI);
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Wasm download returned HTTP ${response.status}.`);
    const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), {});
    instance.exports.__wasm_call_ctors?.();
    function run() {
      if (!input.reportValidity()) return;
      const value = Number(input.value);
      if (!Number.isSafeInteger(value)) return;
      try {
        const result = instance.exports.lesson(value) >>> 0;
        output.textContent = instance.exports.alternate
          ? `remove: ${result}; swap_remove: ${instance.exports.alternate(value) >>> 0}`
          : String(result);
        status.textContent = "Ran compiled Blood.";
        panel.dataset.state = "ready";
      } catch (error) {
        output.textContent = "The compiled program stopped.";
        status.textContent = error.message;
        panel.dataset.state = "error";
      }
    }
    form.addEventListener("submit", event => { event.preventDefault(); run(); });
    panel.querySelector("[data-increment]")?.addEventListener("click", () => {
      input.value = String(Math.min(Number(input.max), Number(input.value) + 1));
      run();
    });
    panel.querySelector("[data-reset]")?.addEventListener("click", () => { input.value = "0"; run(); });
    buttons.forEach(button => button.disabled = false);
    run();
  } catch (error) {
    panel.dataset.state = "error";
    output.textContent = "Example could not load.";
    status.textContent = `${error.message} Serve the rendered site over HTTP; see the setup page.`;
  }
}
document.querySelectorAll(".blood-demo").forEach(mount);
