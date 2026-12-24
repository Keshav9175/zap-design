/** The start page opens once per visit. After someone picks the designs, "/" goes straight to the storefront. */
const KEY = 'zapkart-start-seen';

export const markSeen = () => { try { sessionStorage.setItem(KEY, '1'); } catch { /* private window */ } };

const seen = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return true; } };

/** True for /start, and for "/" on a new visit. Every other address opens as usual, so shared links keep working. */
export function opensStart() {
  if (/^\/start(\/|$)/.test(location.pathname)) return true;
  if (location.pathname !== '/' || seen()) return false;
  history.replaceState(null, '', '/start');
  return true;
}
