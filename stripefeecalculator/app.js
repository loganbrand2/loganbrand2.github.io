import { hundredths, money, fee, invoice } from "./fees.js";

const $ = (id) => document.getElementById(id);
const net = $("net"), rate = $("rate"), fixed = $("fixed");
const commas = (s) => s.replace(/\B(?=(\d{3})+$)/g, ",");

// Each field keeps its last good text, and a keystroke that doesn't fit is undone.
function field(input, clean, fits) {
  let last = input.value;
  input.addEventListener("input", () => {
    const right = input.value.length - input.selectionEnd;
    const next = clean(input.value);
    const ok = fits.test(next.replace(/,/g, ""));
    input.value = ok ? next : last;
    const at = Math.max(0, input.value.length - right);
    input.setSelectionRange(at, at);
    last = input.value;
    update();
  });
}

field(net, (s) => {
  const [whole, ...rest] = s.replace(/[$,\s]/g, "").split(".");
  return commas(whole) + (rest.length ? "." + rest.join(".") : "");
}, /^\d{0,10}(\.\d{0,2})?$/);
field(rate, (s) => s.replace(/[%\s]/g, ""), /^\d{0,3}(\.\d{0,2})?$/);
field(fixed, (s) => s.replace(/[¢\s]/g, ""), /^\d{0,6}$/);
net.addEventListener("blur", () => { if (net.value) net.value = money(hundredths(net.value)); });

function show(name, cents) {
  const button = $(name), text = cents === null ? "–" : "$" + money(cents);
  const value = button.querySelector(".value");
  button.disabled = cents === null;
  if (value.textContent === text) return;
  value.textContent = text;
  button.dataset.copy = cents === null ? "" : money(cents);
  button.classList.remove("new");
  void button.offsetWidth; // restarts the reveal
  button.classList.add("new");
}

function update() {
  const n = hundredths(net.value), r = hundredths(rate.value), f = BigInt(fixed.value || "0");
  const result = invoice(n, r, f);
  $("problem").hidden = result !== null;
  rate.setAttribute("aria-invalid", result === null);
  show("out-net", result && result.net);
  show("out-fee", result && result.fee);
  show("out-gross", result && result.gross);

  const ready = result !== null && n > 0n;
  $("steps").hidden = !ready;
  $("no-steps").hidden = ready;
  if (!ready) return;
  const pct = `${Number(r) / 100}%`, g = money(result.gross);
  // The fee before rounding, in dollars, to six places.
  const raw = (result.gross * r + f * 10000n).toString().padStart(7, "0");
  $("s1").textContent = `Gross ≈ ($${money(n)} + ${f}¢) / (1 - ${pct})`;
  $("s2").textContent = `2. Calculate Fee = ${pct} × Gross + ${f}¢`;
  $("s2a").textContent = `Fee = ${pct} × $${g} + ${f}¢ = $${commas(raw.slice(0, -6))}.${raw.slice(-6)} → `;
  $("s2b").textContent = `$${money(result.fee)}`;
  $("s3a").textContent = `$${g} - $${money(result.fee)} = `;
  $("s3b").textContent = `$${money(result.net)}`;
}

for (const button of document.querySelectorAll(".copy")) {
  const tip = button.querySelector(".tip"), ask = tip.textContent;
  const reset = () => { tip.textContent = ask; };
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      tip.textContent = "Copied!";
    } catch {
      tip.textContent = "Couldn't copy";
    }
    $("said").textContent = tip.textContent;
    setTimeout(() => { reset(); $("said").textContent = ""; }, 1600);
  });
}

update();
