/* Number, time and year formatting (English / Korean). Output is HTML (exponents use <sup>). */
(function (root) {
'use strict';
const Decimal = root.Decimal;
const D = x => (x instanceof Decimal ? x : new Decimal(x));
const opts = { lang: 'en', notation: 'en' }; // notation: 'en' | 'ko' | 'sci'

const EN = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
const KO = ['', '만', '억', '조', '경', '해', '자', '양', '구', '간', '정', '재', '극', '항하사', '아승기', '나유타', '불가사의', '무량대수'];
const EN_LIMIT = 1e36, KO_LIMIT = 1e72, SCI_FROM = 1e4, EXP_PLAIN = 1e9;

const trim = s => (s.indexOf('.') >= 0 ? s.replace(/\.?0+$/, '') : s);
const floorTo = (n, d) => { const p = Math.pow(10, d); return Math.floor(n * p + 1e-9) / p; };
const commas = n => Math.floor(n).toLocaleString('en-US');

// plain numbers: 1 digit -> one decimal, 2+ digits -> none
function plain(n) {
  if (n === 0) return '0';
  if (n < 0.001) return '0';
  if (n < 0.1) return trim(n.toFixed(3));
  if (n < 10) return trim(floorTo(n, 1).toFixed(1));
  return commas(n);
}
function enSuffix(n, exp) {
  let k = Math.floor(Math.log10(n) / 3);
  let m = n / Math.pow(10, 3 * k);
  const dec = exp ? 3 : (m < 10 ? 1 : 0);
  m = floorTo(m, dec);
  if (m >= 1000) { k++; m = floorTo(m / 1000, exp ? 3 : 1); }
  return trim(m.toFixed(dec)) + ' ' + EN[k];
}
function koUnits(n) {
  let k = Math.floor(Math.log10(n) / 4);
  const unit = Math.pow(10, 4 * k);
  let top = Math.floor(n / unit + 1e-9);
  if (top >= 10000) { k++; return koUnits(Math.pow(10, 4 * k)); }
  let s = top + KO[k];
  if (k >= 1) {
    const next = Math.floor((n - top * unit) / (unit / 1e4) + 1e-6);
    if (next > 0 && next < 10000) s += next + KO[k - 1];
  }
  return s;
}
function sci(x, exp) {
  const L = x.log10();
  if (L.lt(EXP_PLAIN)) {
    const l = L.toNumber(); let e = Math.floor(l); const dec = exp ? 3 : 1;
    let m = floorTo(Math.pow(10, l - e), dec);
    if (m >= 10) { m = 1; e++; }
    return trim(m.toFixed(dec)) + '×10<sup>' + commas(e) + '</sup>';
  }
  return '10<sup>' + fmt(L, true) + '</sup>';
}
// exp=true: the number is itself an exponent (English notation keeps up to 3 decimals)
function fmt(x, exp) {
  x = D(x);
  if (x.sign < 0) return '-' + fmt(x.neg(), exp);
  if (x.eq(0)) return '0';
  if (x.layer >= 3) {
    const sl = x.slog(10).toNumber();
    if (sl >= 5) return '10↑↑' + trim(floorTo(sl, 1).toFixed(1));
  }
  const n = opts.notation;
  const plainLimit = n === 'en' ? 1000 : SCI_FROM;
  if (x.lt(plainLimit)) return plain(x.toNumber());
  if (n === 'en' && x.lt(EN_LIMIT)) return enSuffix(x.toNumber(), exp);
  if (n === 'ko' && x.lt(KO_LIMIT)) return koUnits(x.toNumber());
  return sci(x, exp);
}
// integer-ish counts (levels, people) keep full digits below 1e6
function fmtInt(x) { x = D(x); return x.lt(1e6) && opts.notation !== 'ko' ? commas(x.toNumber()) : (x.lt(1e4) ? commas(x.toNumber()) : fmt(x)); }
function fmtTime(s) {
  const ko = opts.lang === 'ko';
  if (!isFinite(s)) return '∞';
  if (s < 60) return Math.floor(s) + (ko ? '초' : 's');
  if (s < 3600) return Math.floor(s / 60) + (ko ? '분 ' : 'm ') + Math.floor(s % 60) + (ko ? '초' : 's');
  if (s < 86400) return Math.floor(s / 3600) + (ko ? '시간 ' : 'h ') + Math.floor(s % 3600 / 60) + (ko ? '분' : 'm');
  return Math.floor(s / 86400) + (ko ? '일 ' : 'd ') + Math.floor(s % 86400 / 3600) + (ko ? '시간' : 'h');
}
function fmtYear(y) {
  const ko = opts.lang === 'ko';
  if (y >= 1e7) return ko ? fmt(y) + '년' : 'Year ' + fmt(y);
  if (y < 1) {
    const b = Math.max(1, Math.round(-y));
    if (ko) return '기원전 ' + (b >= 1e4 ? koUnits(b) : b) + '년';
    return commas(b) + ' BC';
  }
  const v = Math.floor(y);
  return ko ? v + '년' : 'Year ' + (v < 10000 ? String(v) : commas(v));
}
// additive bonus (fraction): under 100% as a percentage, from 100% as +Nx
function add(frac) { return frac < 1 ? '+' + Math.floor(frac * 100 + 1e-9) + '%' : '+' + fmt(frac) + 'x'; }
root.Fmt = { opts, fmt, fmtInt, fmtTime, fmtYear, plain, add };
if (typeof module !== 'undefined') module.exports = root.Fmt;
})(typeof window !== 'undefined' ? window : globalThis);
