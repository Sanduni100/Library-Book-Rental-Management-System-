// Generates a clean SVG cover for seeded books. The SVG is uploaded to GridFS
// exactly like a user-uploaded cover would be.
const PALETTES = {
  Fiction: ['#1c3d5a', '#3f7cac'],
  'Non-Fiction': ['#6b2d2d', '#b5543f'],
  Academic: ['#1d4f45', '#3d9a84'],
  Comics: ['#4a2a73', '#c4457a'],
};

const esc = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function wrap(text, max) {
  const lines = [];
  let cur = '';
  for (const word of text.split(/\s+/)) {
    if (cur && `${cur} ${word}`.length > max) {
      lines.push(cur);
      cur = word;
    } else {
      cur = cur ? `${cur} ${word}` : word;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export function generateCoverSvg({ title, author, category }) {
  const [c1, c2] = PALETTES[category] || PALETTES.Fiction;
  const titleLines = wrap(title, 14).slice(0, 5);
  const authorLines = wrap(author, 24).slice(0, 2);
  const startY = 170 - ((titleLines.length - 1) * 40) / 2;
  const titleSvg = titleLines
    .map((l, i) => `<text x="160" y="${startY + i * 40}" text-anchor="middle" font-family="Georgia, serif" font-size="31" font-weight="700" fill="#fff">${esc(l)}</text>`)
    .join('');
  const authorSvg = authorLines
    .map((l, i) => `<text x="160" y="${392 + i * 22}" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#ffffffd9">${esc(l)}</text>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 480" width="320" height="480">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
<rect width="320" height="480" fill="url(#g)"/>
<rect x="0" y="0" width="22" height="480" fill="#00000030"/>
<rect x="40" y="48" width="240" height="3" fill="#ffffff80"/>
<rect x="40" y="318" width="240" height="3" fill="#ffffff80"/>
${titleSvg}
${authorSvg}
<text x="160" y="455" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" letter-spacing="2" fill="#ffffffa0">${esc(category.toUpperCase())}</text>
</svg>`;
}
