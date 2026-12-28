// The fee math, in whole cents. BigInt keeps every cent exact at any size.

// "3,000.5" -> 300050n. Also reads a percentage: "2.9" -> 290n hundredths of a percent.
export function hundredths(text) {
  const [whole, part = ""] = text.replace(/[^\d.]/g, "").split(".");
  return BigInt((whole || "0") + part.slice(0, 2).padEnd(2, "0"));
}

// 300991n -> "3,009.91"
export function money(cents) {
  const s = cents.toString().padStart(3, "0");
  return s.slice(0, -2).replace(/\B(?=(\d{3})+$)/g, ",") + "." + s.slice(-2);
}

// Stripe rounds its fee to the nearest cent, with half a cent going up.
export const fee = (gross, rate, fixed) => (gross * rate + fixed * 10000n + 5000n) / 10000n;

// The smallest invoice that leaves at least `net` after the fee. Returns null when the rate is 100% or more,
// because no invoice could ever cover it.
export function invoice(net, rate, fixed) {
  if (rate >= 10000n) return null;
  if (net === 0n) return { gross: 0n, fee: 0n, net: 0n };
  const gross = ((net + fixed) * 10000n - 5000n) / (10000n - rate) + 1n;
  const f = fee(gross, rate, fixed);
  return { gross, fee: f, net: gross - f };
}
