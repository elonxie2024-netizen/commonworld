// How amounts read in sentences: a number always carries its unit ("70 crowns", "3 shares"), never a bare figure.
export const money = n => { const r = Math.round(n); return `${r.toLocaleString('en-US')} ${Math.abs(r) === 1 ? 'crown' : 'crowns'}`; };
export const plural = (n, one, many = one + 's') => `${Math.round(n).toLocaleString('en-US')} ${Math.round(n) === 1 ? one : many}`;
