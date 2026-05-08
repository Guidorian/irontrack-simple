// Semplice wrapper per localStorage con JSON automatico
export const storage = {
  get: (key, def) => {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def } catch { return def }
  },
  set: (key, val) => {
    try { localStorage.setItem(key, JSON.stringify(val)) } catch {}
  },
  remove: (key) => {
    try { localStorage.removeItem(key) } catch {}
  }
}
