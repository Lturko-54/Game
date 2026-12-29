// Hard Monkey — l'habillage des panneaux posés au mur : biseau, liseré, rivets. Rien qu'on n'écrive deux fois.
export function habiller(c, x, y, w, h, o = {}) {
  const { teinte = '#8a6436', fond = ['#211a12', '#0b0908'], r = 26 } = o, chemin = (m, rr) => { c.beginPath(); c.roundRect(x + m, y + m, w - 2 * m, h - 2 * m, rr); };
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, fond[0]); g.addColorStop(1, fond[1]); chemin(2, r); c.fillStyle = g; c.fill();
  const b = c.createLinearGradient(x, y, x + w, y + h); b.addColorStop(0, '#f3d9a4'); b.addColorStop(.18, teinte); b.addColorStop(.55, '#2c1f10'); b.addColorStop(.82, teinte); b.addColorStop(1, '#e8c98e');
  c.lineWidth = 9; c.strokeStyle = b; chemin(6, r - 4); c.stroke(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,226,170,.28)'; chemin(15, r - 11); c.stroke();
  if (h > 120) for (const [u, v] of [[24, 24], [w - 24, 24], [24, h - 24], [w - 24, h - 24]]) { c.fillStyle = '#1a120a'; c.beginPath(); c.arc(x + u, y + v, 6, 0, 7); c.fill(); c.fillStyle = '#e8c98e'; c.beginPath(); c.arc(x + u - 1, y + v - 1, 3.5, 0, 7); c.fill(); }
}
