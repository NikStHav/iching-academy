// Premium unlock: one-time, non-consumable in-app purchase via StoreKit 2 / Google Play Billing
// (@capgo/native-purchases). Everything happens on the device – no server, no account. Same design as BaZi Academy.
import { isNative, platform, plugin } from './cap.js';
import { TEST_BUILD, WEB_BUILD } from './build-flags.js';
import { t } from './i18n.js';

export const PRODUCT_ID = 'iching_premium';
export const FREE_LESSONS = 7;           // lessons 1–7 are free
export const FREE_READINGS = 10;         // readings that can be kept in the journal without Premium
export const FREE_QUIZ = ['trigrams', 'names'];
export const FALLBACK_PRICE = '€4.99';

const KEY = 'iching.premium';
const read = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };

/** Website version: Premium features are shown as "available in the app" instead of a purchase. */
export const WEB = WEB_BUILD;
export const isTestBuild = TEST_BUILD;
const Store = plugin('NativePurchases');

let premium = !WEB && (TEST_BUILD || read(KEY, false)); // cached so the app works offline
let price = FALLBACK_PRICE;
const listeners = new Set();
const setPremium = (v) => { if (TEST_BUILD) v = true; if (WEB) v = false; if (premium !== v) { premium = v; write(KEY, v); listeners.forEach((f) => f(v)); } };

export const isPremium = () => premium;
export const onChange = (fn) => listeners.add(fn);
export const getPrice = () => price;
export const storeName = platform === 'ios' ? 'Apple' : platform === 'android' ? 'Google Play' : 'app store';
export const lessonIsLocked = (index) => !premium && index >= FREE_LESSONS;
export const quizIsLocked = (cat) => !premium && !FREE_QUIZ.includes(cat);
export const journalFull = (count) => !premium && count >= FREE_READINGS;

function owns(purchases) {
  return (purchases || []).some((p) => p.productIdentifier === PRODUCT_ID
    && !p.revocationDate                                             // iOS: refunded purchases are revoked
    && (platform !== 'android' || String(p.purchaseState) === '1')); // Android: 1 = PURCHASED
}

/** Refresh entitlement and price from the store (call on start-up). */
export async function init() {
  if (!Store) return;
  try {
    const { products } = await Store.getProducts({ productIdentifiers: [PRODUCT_ID], productType: 'inapp' });
    if (products?.[0]?.priceString) price = products[0].priceString;
  } catch { /* store not reachable – keep fallback price */ }
  try {
    const { purchases } = await Store.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true });
    setPremium(owns(purchases));
  } catch { /* offline – keep cached state */ }
}

/** Start the purchase. Resolves to 'purchased' | 'pending' | 'cancelled' | 'error:<message>'. */
export async function buy() {
  if (!Store) {
    // Browser preview only (never shipped behaviour): simulate the purchase so the flow can be tested.
    if (!isNative && confirm(t('Browser preview – simulate buying Premium?'))) { setPremium(true); return 'purchased'; }
    return 'cancelled';
  }
  try {
    const r = await Store.purchaseProduct({ productIdentifier: PRODUCT_ID, productType: 'inapp', quantity: 1 });
    if (platform === 'android' && String(r?.purchaseState) === '2') return 'pending';
    setPremium(true);
    return 'purchased';
  } catch (e) {
    const msg = String(e?.message || e);
    if (/cancel/i.test(msg)) return 'cancelled';
    return 'error:' + msg;
  }
}

/** Restore a previous purchase (required by Apple). Resolves to true if Premium is active afterwards. */
export async function restore() {
  if (!Store) return premium;
  try { await Store.restorePurchases(); } catch { /* fall through to getPurchases */ }
  try {
    const { purchases } = await Store.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true });
    setPremium(owns(purchases));
  } catch { /* keep state */ }
  return premium;
}
