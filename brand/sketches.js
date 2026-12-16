/* Hand-drawn Montessori material sketches. Injects an SVG sprite; use with <svg><use href="#sk-tower"/></svg>.
   Style: ink outline drawn twice with a pencil wobble, colour fill offset slightly like a print. */
(function(){
const INK = '#2b2b33';
const ink = (d, w = 2.4) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" class="sk-line"/>`;
const twice = d => `<g filter="url(#sk-pencil)">${ink(d)}</g><g filter="url(#sk-pencil2)" opacity=".55">${ink(d,1.4)}</g>`;
const rect = (x,y,w,h) => `M${x} ${y}h${w}v${h}h${-w}z`;
const fillR = (x,y,w,h,c) => `<rect x="${x+2.5}" y="${y+2.5}" width="${w}" height="${h}" rx="1.5" fill="${c}" filter="url(#sk-pencil)"/>`;

// Pink tower: 7 cubes, biggest at bottom (shown in perspective-free front view)
function tower(){ let y = 104, out = '', lines = ''; const sizes = [56,48,40,32,25,18,12], pinks = ['#ec4899','#f0569f','#f264a6','#f472b6','#f685c0','#f8a0cd','#fab8d9'];
  sizes.forEach((s,i) => { const h = Math.max(8, s*0.42); y -= h; const x = 60 - s/2; out += fillR(x,y,s,h,pinks[i]); lines += rect(x,y,s,h) + ' '; });
  return out + twice(lines); }
// Bead chain: a gently curved string with coloured beads
function beads(){ const C = ['#d92d20','#22c55e','#ec4899','#ffb020','#3b82f6','#8b5cf6','#9ca3af','#a16207','#ec4899','#22c55e']; let o = `<g filter="url(#sk-pencil)">${ink('M8 72 C 38 20, 82 118, 112 52', 1.6)}</g>`, l = '';
  const bz = (t, a, b, c, d) => (1-t)**3*a + 3*(1-t)**2*t*b + 3*(1-t)*t**2*c + t**3*d;
  for (let i = 0; i < 10; i++) { const t = 0.04 + i*0.102, x = bz(t,8,38,82,112), y = bz(t,72,20,118,52); o += `<circle cx="${x+1.5}" cy="${y+1.5}" r="6" fill="${C[i]}" filter="url(#sk-pencil)"/>`; l += `M${x+6} ${y} a6 6 0 1 0 0 .01 `; }
  return o + twice(l); }
// Golden bead thousand cube (isometric)
function golden(){ const g = '#f5b301', gd = '#d99a00';
  const top = 'M60 22 L98 40 L60 58 L22 40 Z', left = 'M22 40 L60 58 L60 102 L22 84 Z', right = 'M98 40 L60 58 L60 102 L98 84 Z';
  let dots = ''; for (let i = 1; i < 4; i++) for (let j = 1; j < 4; j++) { dots += `<circle cx="${22 + i*9.5}" cy="${40 + i*4.5 + j*11}" r="2.2" fill="${gd}"/><circle cx="${60 + i*9.5}" cy="${58 - i*4.5 + j*11}" r="2.2" fill="${gd}"/>`; }
  return `<g filter="url(#sk-pencil)"><path d="${top}" fill="#ffd34d"/><path d="${left}" fill="${g}"/><path d="${right}" fill="${gd}"/></g>${dots}` + twice(top + left + right); }
// Sandpaper letter on a pink board
function letter(){ return `<rect x="26" y="18" width="70" height="88" rx="4" fill="#f9a8d4" filter="url(#sk-pencil)"/>` + twice(rect(24,16,70,88)) +
  `<g filter="url(#sk-grain)"><path d="M70 50c-4-8-22-9-24 6-2 14 10 22 20 12M70 46v28c0 4 4 6 8 4" fill="none" stroke="#4b5563" stroke-width="9" stroke-linecap="round"/></g>`; }
// Number rods: red and blue segments
function rods(){ let o = '', l = ''; for (let r = 0; r < 5; r++) { const len = 20 + r*20, y = 22 + r*17; for (let s = 0; s < len/20; s++) o += `<rect x="${12 + s*20 + 2}" y="${y+2}" width="20" height="10" fill="${s%2 ? '#3b82f6' : '#d92d20'}" filter="url(#sk-pencil)"/>`; l += rect(12, y, len, 10) + ' '; }
  return o + twice(l); }
// Brown stair: prisms of decreasing height
function stair(){ let o = '', l = ''; for (let i = 0; i < 7; i++) { const h = 10 + i*9, x = 14 + i*13, y = 100 - h; o += `<rect x="${x+2}" y="${y+2}" width="13" height="${h}" fill="${i%2 ? '#8b5a2b' : '#a0673f'}" filter="url(#sk-pencil)"/>`; l += rect(x, y, 13, h) + ' '; }
  return o + twice(l); }
// Knobbed cylinder block
function cylinders(){ let o = `<rect x="10" y="62" width="100" height="30" rx="3" fill="#e9c58f" filter="url(#sk-pencil)"/>`, l = rect(8,60,100,30) + ' ';
  for (let i = 0; i < 5; i++) { const x = 20 + i*20, r = 4 + i*1.3; o += `<ellipse cx="${x}" cy="75" rx="${r+2}" ry="4" fill="#7c5a2e"/>`; l += `M${x-2} ${75 - 12 - i*3} v${12 + i*3} M${x-5} ${75 - 14 - i*3} h6 `; }
  return o + twice(l) + `<g fill="#cfa36b">${[0,1,2,3,4].map(i => `<circle cx="${20+i*20}" cy="${75-14-i*3}" r="3.4"/>`).join('')}</g>`; }
// Sandpaper globe
function globe(){ return `<circle cx="62" cy="56" r="34" fill="#60a5fa" filter="url(#sk-pencil)"/><g filter="url(#sk-grain)" fill="#a16207"><path d="M40 40c8-6 18-4 20 4s-6 10-4 16-6 10-12 6-10-20-4-26z"/><path d="M68 34c10 0 20 8 18 18s-10 6-12 14-8 6-10-2 0-22 4-30z"/></g>` +
  twice('M60 54m-34 0a34 34 0 1 0 68 0a34 34 0 1 0-68 0 M60 88v14 M40 104h40'); }

const S = { tower, beads, golden, letter, rods, stair, cylinders, globe };
const defs = `<defs>
<filter id="sk-pencil"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter>
<filter id="sk-pencil2"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter>
<filter id="sk-grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="2" result="n"/><feColorMatrix in="n" type="saturate" values="0" result="g"/><feComposite in="SourceGraphic" in2="g" operator="in" result="c"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="c"/></feMerge></filter>
</defs>`;
const sprite = `<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0" aria-hidden="true">${defs}${Object.entries(S).map(([k,f]) => `<symbol id="sk-${k}" viewBox="0 0 120 120">${f()}</symbol>`).join('')}</svg>`;
window.SKETCH_NAMES = { tower:'Pink Tower', beads:'Bead chain', golden:'Golden beads', letter:'Sandpaper letter', rods:'Number rods', stair:'Brown stair', cylinders:'Knobbed cylinders', globe:'Sandpaper globe' };
document.body.insertAdjacentHTML('afterbegin', sprite);
})();
