// Astronomy for the Chinese calendar: apparent solar longitude (truncated VSOP87), solar terms, new moons and the
// lunar date. Taken from BaZi Academy (www/js/vsop.js, bazi.js, lunar.js), reduced to what this app needs.
const L0 = [[175347046,0,0],[3341656,4.6692568,6283.07585],[34894,4.6261,12566.1517],[3497,2.7441,5753.3849],[3418,2.8289,3.5231],
  [3136,3.6277,77713.7715],[2676,4.4181,7860.4194],[2343,6.1352,3930.2097],[1324,0.7425,11506.7698],[1273,2.0371,529.691],
  [1199,1.1096,1577.3435],[990,5.233,5884.927],[902,2.045,26.298],[857,3.508,398.149],[780,1.179,5223.694],[753,2.533,5507.553],
  [505,4.583,18849.228],[492,4.205,775.523],[357,2.92,0.067],[317,5.849,11790.629],[284,1.899,796.298],[271,0.315,10977.079],
  [243,0.345,5486.778],[206,4.806,2544.314],[205,1.869,5573.143],[202,2.458,6069.777],[156,0.833,213.299],[132,3.411,2942.463],
  [126,1.083,20.775],[115,0.645,0.98],[103,0.636,4694.003],[102,0.976,15720.839],[102,4.267,7.114],[99,6.21,2146.17],
  [98,0.68,155.42],[86,5.98,161000.69],[85,1.3,6275.96],[85,3.67,71430.7],[80,1.81,17260.15],[79,3.04,12036.46],
  [75,1.76,5088.63],[74,3.5,3154.69],[74,4.68,801.82],[70,0.83,9437.76],[62,3.98,8827.39],[61,1.82,7084.9],[57,2.78,6286.6],
  [56,4.39,14143.5],[56,3.47,6279.55],[52,0.19,12139.55],[52,1.33,1748.02],[51,0.28,5856.48],[49,0.49,1194.45],
  [41,5.37,8429.24],[41,2.4,19651.05],[39,6.17,10447.39],[37,6.04,10213.29],[37,2.57,1059.38],[36,1.71,2352.87],
  [36,1.78,6812.77],[33,0.59,17789.85],[30,0.44,83996.85],[30,2.74,1349.87],[25,3.16,4690.48]];
const L1 = [[628331966747,0,0],[206059,2.678235,6283.07585],[4303,2.6351,12566.1517],[425,1.59,3.523],[119,5.796,26.298],
  [109,2.966,1577.344],[93,2.59,18849.23],[72,1.14,529.69],[68,1.87,398.15],[67,4.41,5507.55],[59,2.89,5223.69],
  [56,2.17,155.42],[45,0.4,796.3],[36,0.47,775.52],[29,2.65,7.11],[21,5.34,0.98],[19,1.85,5486.78],[19,4.97,213.3],
  [17,2.99,6275.96],[16,0.03,2544.31],[16,1.43,2146.17],[15,1.21,10977.08],[12,2.83,1748.02],[12,3.26,5088.63],
  [12,5.27,1194.45],[12,2.08,4694],[11,0.77,553.57],[10,1.3,6286.6],[10,4.24,1349.87],[9,2.7,242.73],[9,5.64,951.72],
  [8,5.3,2352.87],[6,2.65,9437.76],[6,4.67,4690.48]];
const L2 = [[52919,0,0],[8720,1.0721,6283.0758],[309,0.867,12566.152],[27,0.05,3.52],[16,5.19,26.3],[16,3.68,155.42],
  [10,0.76,18849.23],[9,2.06,77713.77],[7,0.83,775.52],[5,4.66,1577.34],[4,1.03,7.11],[4,3.44,5573.14],[3,5.14,796.3],
  [3,6.05,5507.55],[3,1.19,242.73],[3,6.12,529.69],[3,0.31,398.15],[3,2.28,553.57],[2,4.38,5223.69],[2,3.75,0.98]];
const L3 = [[289,5.844,6283.076],[35,0,0],[17,5.49,12566.15],[3,5.2,155.42],[1,4.72,3.52],[1,5.3,18849.23],[1,5.97,242.73]];
const L4 = [[114,3.142,0],[8,4.13,6283.08],[1,3.84,12566.15]];
const L5 = [[1,3.14,0]];
const SERIES = [L0, L1, L2, L3, L4, L5];
const DEG = Math.PI / 180;

/** Apparent geocentric ecliptic longitude of the sun in degrees for a Julian Ephemeris Day. */
export function apparentSunLongitude(jde) {
  const tau = (jde - 2451545) / 365250;
  let L = 0, p = 1;
  for (const s of SERIES) { let sum = 0; for (const [a, b, c] of s) sum += a * Math.cos(b + c * tau); L += sum * p; p *= tau; }
  L = L / 1e8 / DEG + 180; // heliocentric Earth → geocentric Sun, degrees
  const T = tau * 10;
  const Om = (125.04452 - 1934.136261 * T) * DEG;
  const Ls = (280.4665 + 36000.7698 * T) * DEG, Lm = (218.3165 + 481267.8813 * T) * DEG;
  const dPsi = -17.2 * Math.sin(Om) - 1.32 * Math.sin(2 * Ls) - 0.23 * Math.sin(2 * Lm) + 0.21 * Math.sin(2 * Om); // arcsec
  L += (-0.09033 + dPsi - 20.4898) / 3600; // FK5, nutation, aberration
  return ((L % 360) + 360) % 360;
}

const DAY_MS = 86400000;
const mod = (a, n) => ((a % n) + n) % n;
export const jdFromMs = (ms) => ms / DAY_MS + 2440587.5;
export const msFromJd = (jd) => (jd - 2440587.5) * DAY_MS;
/** Apparent geocentric ecliptic longitude of the sun in degrees (VSOP87, ~1″). */
export function sunLongitude(jd) {
  return apparentSunLongitude(jd + 69 / 86400); // UT → TT (ΔT ≈ 69 s)
}
/** Find the instant (ms UTC) when the sun reaches `target` longitude, starting near `ms`. */
export function findSolarLongitude(target, ms) {
  let jd = jdFromMs(ms);
  for (let i = 0; i < 8; i++) {
    const diff = mod(target - sunLongitude(jd) + 180, 360) - 180;
    jd += diff / 0.98565;
    if (Math.abs(diff) < 1e-7) break;
  }
  return msFromJd(jd);
}
const DAY = 86400000;
const BJ = 8 * 3600000; // the Chinese calendar is defined for China Standard Time (UTC+8)
const SOLAR_TERMS = Array.from({ length: 24 }, (_, i) => ({ lon: (315 + i * 15) % 360 }));

const NM = [[-0.40720, 0, 0, 1, 0], [0.17241, 1, 1, 0, 0], [0.01608, 0, 0, 2, 0], [0.01039, 0, 0, 0, 2], [0.00739, 1, -1, 1, 0],
  [-0.00514, 1, 1, 1, 0], [0.00208, 2, 2, 0, 0], [-0.00111, 0, 0, 1, -2], [-0.00057, 0, 0, 1, 2], [0.00056, 1, 1, 2, 0],
  [-0.00042, 0, 0, 3, 0], [0.00042, 1, 1, 0, 2], [0.00038, 1, 1, 0, -2], [-0.00024, 1, -1, 2, 0]];
const FM = [[-0.40614, 0, 0, 1, 0], [0.17302, 1, 1, 0, 0], [0.01614, 0, 0, 2, 0], [0.01043, 0, 0, 0, 2], [0.00734, 1, -1, 1, 0],
  [-0.00515, 1, 1, 1, 0], [0.00209, 2, 2, 0, 0], [-0.00111, 0, 0, 1, -2], [-0.00057, 0, 0, 1, 2], [0.00056, 1, 1, 2, 0],
  [-0.00042, 0, 0, 3, 0], [0.00042, 1, 1, 0, 2], [0.00038, 1, 1, 0, -2], [-0.00024, 1, -1, 2, 0]];
// [coefficient, M multiplier, M' multiplier, F multiplier] small terms shared by both phases (no E factor)
const SMALL = [[-0.00007, 2, 1, 0], [0.00004, 0, 2, -2], [0.00004, 3, 0, 0], [0.00003, 1, 1, -2], [0.00003, 0, 2, 2],
  [-0.00003, 1, 1, 2], [0.00003, -1, 1, 2], [-0.00002, -1, 1, -2], [-0.00002, 1, 3, 0], [0.00002, 0, 4, 0]];
const A_COEF = [0.000325, 0.000165, 0.000164, 0.000126, 0.000110, 0.000062, 0.000060, 0.000056, 0.000047, 0.000042, 0.000040, 0.000037, 0.000035, 0.000023];

/** Instant (ms UTC) of new moon (phase 0) or full moon (phase 0.5) for lunation number k (k = 0 ≈ 6 Jan 2000). */
export function moonPhaseMs(k, phase = 0) {
  k += phase;
  const T = k / 1236.85;
  const JDE = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T - 0.000000150 * T ** 3 + 0.00000000073 * T ** 4;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  const M = (2.5534 + 29.10535670 * k - 0.0000014 * T * T - 0.00000011 * T ** 3) * DEG;
  const Mp = (201.5643 + 385.81693528 * k + 0.0107582 * T * T + 0.00001238 * T ** 3 - 0.000000058 * T ** 4) * DEG;
  const F = (160.7108 + 390.67050284 * k - 0.0016118 * T * T - 0.00000227 * T ** 3 + 0.000000011 * T ** 4) * DEG;
  const O = (124.7746 - 1.56375588 * k + 0.0020672 * T * T + 0.00000215 * T ** 3) * DEG;
  let c = 0;
  for (const [a, e, m, mp, f] of (phase ? FM : NM)) c += a * (e === 2 ? E * E : e ? E : 1) * Math.sin(m * M + mp * Mp + f * F);
  c += -0.00017 * Math.sin(O);
  for (const [a, m, mp, f] of SMALL) c += a * Math.sin(m * M + mp * Mp + f * F);
  const A = [299.77 + 0.107408 * k - 0.009173 * T * T, 251.88 + 0.016321 * k, 251.83 + 26.651886 * k, 349.42 + 36.412478 * k,
    84.66 + 18.206239 * k, 141.74 + 53.303771 * k, 207.14 + 2.453732 * k, 154.84 + 7.306860 * k, 34.52 + 27.261239 * k,
    207.19 + 0.121824 * k, 291.34 + 1.844379 * k, 161.72 + 24.198154 * k, 239.56 + 25.513099 * k, 331.55 + 3.592518 * k];
  A.forEach((x, i) => { c += A_COEF[i] * Math.sin(x * DEG); });
  return msFromJd(JDE + c) - 69000; // TT → UT (ΔT ≈ 69 s)
}

const kNear = (ms) => Math.floor((jdFromMs(ms) - 2451550.09766) / 29.530588861);

/** New and full moons between two instants: [{ type: 'new'|'full', ms }] */
export function moonEvents(fromMs, toMs) {
  const out = [];
  for (let k = kNear(fromMs) - 1; k <= kNear(toMs) + 1; k++) {
    for (const [type, ph] of [['new', 0], ['full', 0.5]]) {
      const ms = moonPhaseMs(k, ph);
      if (ms >= fromMs && ms < toMs) out.push({ type, ms });
    }
  }
  return out.sort((a, b) => a.ms - b.ms);
}

/** All 24 solar terms between two instants: [{ ...term, ms }] */
export function solarTermsBetween(fromMs, toMs) {
  const out = [];
  for (let t = fromMs - 20 * DAY; t < toMs + 20 * DAY; t += 5 * DAY) { // the sun moves ~5° in 5 days, so no term is skipped
    const lon = Math.round(sunLongitude(jdFromMs(t)) / 15) * 15 % 360;
    const term = SOLAR_TERMS.find((x) => x.lon === lon);
    const ms = findSolarLongitude(lon, t);
    if (ms >= fromMs && ms < toMs && !out.some((o) => Math.abs(o.ms - ms) < DAY)) out.push({ ...term, ms });
  }
  return out.sort((a, b) => a.ms - b.ms);
}

// Day number of an instant in China (days since 1970-01-01, UTC+8)
const bjDay = (ms) => Math.floor((ms + BJ) / DAY);

/** Lunar months of the "sui" that ends at the winter solstice of `year`: [{ startDay, num, leap }] (startDay in China day numbers). */
function suiMonths(year) {
  const ws1 = findSolarLongitude(270, Date.UTC(year - 1, 11, 21)), ws2 = findSolarLongitude(270, Date.UTC(year, 11, 21));
  const news = moonEvents(ws1 - 40 * DAY, ws2 + 40 * DAY).filter((e) => e.type === 'new').map((e) => bjDay(e.ms));
  const i11 = news.filter((d) => d <= bjDay(ws1)).length - 1;
  const j11 = news.filter((d) => d <= bjDay(ws2)).length - 1;
  const starts = news.slice(i11, j11 + 2); // month 11 … next month 11, plus the month after
  const months = [];
  const leapYear = j11 - i11 === 13;
  const zq = solarTermsBetween(ws1 - DAY, ws2 + 40 * DAY).filter((t) => t.lon % 30 === 0).map((t) => bjDay(t.ms));
  let num = 11, leapUsed = false;
  for (let i = 0; i < starts.length - 1; i++) {
    let leap = false;
    if (i > 0) {
      const hasZq = zq.some((d) => d >= starts[i] && d < starts[i + 1]);
      if (leapYear && !leapUsed && !hasZq && i < j11 - i11) { leap = true; leapUsed = true; }
      else num = num % 12 + 1;
    }
    months.push({ startDay: starts[i], endDay: starts[i + 1], num, leap });
  }
  return months;
}

const cache = new Map();
function monthsAround(year) {
  if (!cache.has(year)) {
    const a = suiMonths(year), b = suiMonths(year + 1);
    const all = [...a];
    for (const m of b) if (!all.some((x) => x.startDay === m.startDay)) all.push(m);
    cache.set(year, all);
  }
  return cache.get(year);
}

export const MONTH_NAMES = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
const DIGITS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
export const dayName = (d) => (d <= 10 ? '初' + DIGITS[d] : d < 20 ? '十' + DIGITS[d - 10] : d === 20 ? '二十' : d < 30 ? '廿' + DIGITS[d - 20] : '三十');

/** Lunar date of a calendar date (as observed in China). */
export function lunarDate(year, month, day) {
  const dn = Date.UTC(year, month - 1, day) / DAY;
  for (const y of [year, year - 1]) {
    const m = monthsAround(y).find((x) => dn >= x.startDay && dn < x.endDay);
    if (m) {
      // lunar year: months 11/12 before New Year belong to the previous lunar year
      const ny = monthsAround(year).filter((x) => x.num === 1 && !x.leap && x.startDay <= dn).pop() || monthsAround(year - 1).filter((x) => x.num === 1 && !x.leap && x.startDay <= dn).pop();
      const lunarYear = ny ? new Date(ny.startDay * DAY).getUTCFullYear() : year - 1;
      const d = dn - m.startDay + 1;
      return { year: lunarYear, month: m.num, leap: m.leap, day: d, monthLength: m.endDay - m.startDay,
        label: `${m.leap ? '闰' : ''}${MONTH_NAMES[m.num - 1]}${dayName(d)}` };
    }
  }
  return null;
}

