// OWNER: Person 1. Ethiopian <-> Gregorian via Julian Day Number. Tested in ethiopian.test.js.
const ETH_EPOCH = 1724221; // JDN of 1 Meskerem 1 E.C.

export function gregToJdn(y, m, d) {
  const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}
export function jdnToGreg(j) {
  const a = j + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4);
  const d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
  return { y: 100 * b + d - 4800 + Math.floor(m / 10), m: m + 3 - 12 * Math.floor(m / 10), d: e - Math.floor((153 * m + 2) / 5) + 1 };
}
export function ethToJdn(y, m, d) {
  return ETH_EPOCH + 365 * (y - 1) + Math.floor(y / 4) + 30 * (m - 1) + d - 1;
}
export function jdnToEth(j) {
  const y = Math.floor((4 * (j - ETH_EPOCH) + 1463) / 1461);
  const m = Math.floor((j - ethToJdn(y, 1, 1)) / 30) + 1;
  return { y, m, d: j - ethToJdn(y, m, 1) + 1 };
}
export const gregToEth = (y, m, d) => jdnToEth(gregToJdn(y, m, d));
export const ethToGreg = (y, m, d) => jdnToGreg(ethToJdn(y, m, d));

export function validateEthDate(y, m, d) {
  if (!Number.isInteger(y) || y < 1900 || y > 2100) return "year";
  if (!Number.isInteger(m) || !Number.isInteger(d)) return "day";
  const maxDay = m >= 1 && m <= 12 ? 30 : m === 13 ? (y % 4 === 3 ? 6 : 5) : 0;
  return d >= 1 && d <= maxDay ? null : "day";
}

export function validateGregDate(y, m, d) {
  if (!Number.isInteger(y) || y < 1900 || y > 2100) return "year";
  if (!Number.isInteger(m) || !Number.isInteger(d) || m < 1 || m > 12) return "day";
  const leapYear = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return d >= 1 && d <= daysInMonth[m - 1] ? null : "day";
}

export const ETH_MONTHS = [
  ["መስከረም", "Meskerem"], ["ጥቅምት", "Tikimt"], ["ኅዳር", "Hidar"], ["ታኅሣሥ", "Tahsas"],
  ["ጥር", "Tir"], ["የካቲት", "Yekatit"], ["መጋቢት", "Megabit"], ["ሚያዝያ", "Miyazya"],
  ["ግንቦት", "Ginbot"], ["ሰኔ", "Sene"], ["ሐምሌ", "Hamle"], ["ነሐሴ", "Nehase"], ["ጳጉሜ", "Pagume"],
];
