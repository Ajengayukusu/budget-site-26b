// Small money and date helpers. Amounts are US dollars; spending is
// stored as a negative number, income as a positive one.

export function usd(amount) {
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  return sign + "$" + abs.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function usdShort(amount) {
  const abs = Math.abs(amount);
  if (abs >= 1000) {
    return (amount < 0 ? "-" : "") + "$" + (abs / 1000).toFixed(1) + "k";
  }
  return usd(amount);
}

export function usdWhole(amount) {
  return (amount < 0 ? "-" : "") + "$" + Math.abs(Math.round(amount)).toLocaleString("en-US");
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function monthLabel(yyyymm) {
  const [y, m] = yyyymm.split("-").map(Number);
  return MONTH_NAMES[m - 1] + " " + y;
}

export function monthShort(yyyymm) {
  const [y, m] = yyyymm.split("-").map(Number);
  return MONTH_NAMES[m - 1].slice(0, 3);
}

export function dayLabel(isoDate) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][date.getUTCDay()];
  return weekday + ", " + MONTH_NAMES[m - 1].slice(0, 3) + " " + d;
}

export function monthOf(isoDate) {
  return isoDate.slice(0, 7);
}

export function daysInMonth(yyyymm) {
  const [y, m] = yyyymm.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}
