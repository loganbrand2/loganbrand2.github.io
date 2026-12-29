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

// What Stripe Invoicing adds on top of the card fee: 0.4% of the amount paid (its Starter plan, checked Dec 28, 2026).
export const INVOICE_RATE = 40n;

// The smallest invoice that leaves `net` after the fees. The card fee and the invoicing fee are rounded separately.
// Returns null when the rates reach 100%, because no invoice could ever cover them.
export function invoice(net, rate, fixed, extraRate = 0n) {
  const left = 10000n - rate - extraRate;
  if (left <= 0n) return null;
  if (net === 0n) return { gross: 0n, card: 0n, extra: 0n, fee: 0n, net: 0n };
  // Rounding moves the two fees by a cent at most, so start a cent low and step up to the first amount that works.
  for (let gross = (net + fixed - 1n) * 10000n / left; ; gross++) {
    const card = fee(gross, rate, fixed), extra = fee(gross, extraRate, 0n);
    if (gross - card - extra >= net) return { gross, card, extra, fee: card + extra, net: gross - card - extra };
  }
}
