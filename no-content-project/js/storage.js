const PREFIX = "no-content:";
export const load = (key, fallback = null) => {
  try { const value = localStorage.getItem(PREFIX + key); return value === null ? fallback : JSON.parse(value); }
  catch { return fallback; }
};
export const save = (key, value) => {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
  catch { return false; }
};
export const remove = key => localStorage.removeItem(PREFIX + key);
