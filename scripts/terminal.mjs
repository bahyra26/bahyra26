// Renders assets/terminal.svg. Run: node scripts/terminal.mjs
import { writeFileSync } from 'node:fs';

const lines = [
  ['cmd', 'whoami'],
  ['big', 'Rayyan Ahmad Bahy'],
  ['cmd', 'cat roles.txt'],
  ['out', 'Information Technology student @ ITS Surabaya'],
  ['out', 'Programming Staff @ ICHIRO ITS'],
  ['out', 'Front-End Staff @ ARA 8.0'],
  ['cmd', 'ls projects/'],
  ['hi', 'subalap  tiny-grow  data-desa  goalkeeper  saber  koleara'],
  ['cmd', './tictactoe --vs-bot'],
  ['hi', 'Your move. The board is further down this page.'],
];
let y = 78, t = 0.4, body = '', clips = '';
lines.forEach(([kind, text], i) => {
  const big = kind === 'big';
  y += big ? 14 : 0;
  if (kind === 'cmd') {
    const w = text.length * 9.7 + 8, d = text.length * 0.055;
    clips += `<clipPath id="c${i}"><rect x="50" y="${y - 18}" width="${w}" height="26"><animate attributeName="width" values="0;0;${w}" keyTimes="0;${(t / (t + d)).toFixed(3)};1" dur="${(t + d).toFixed(2)}s"/></rect></clipPath>`;
    body += `<text x="32" y="${y}" class="p">$</text><text x="52" y="${y}" class="cmd" clip-path="url(#c${i})">${text}</text>`;
    t += d + 0.25;
  } else {
    body += `<text x="32" y="${y}" class="${kind} in" style="animation-delay:${t.toFixed(2)}s">${text}</text>`;
    t += 0.3;
  }
  y += big ? 34 : 27;
});
const H = y + 24;
const bot = `<g transform="translate(700 120)"><g class="bob">
<path d="M60 0v-20" stroke="#84A98C" stroke-width="5"/><circle cx="60" cy="-25" r="7" fill="#F2C14E" class="blip"/>
<rect x="8" y="0" width="104" height="76" rx="16" fill="#52796F"/><rect x="20" y="14" width="80" height="46" rx="10" fill="#0F1A1C"/>
<g class="eyes" fill="#CAD2C5"><rect x="36" y="28" width="12" height="18" rx="4"/><rect x="72" y="28" width="12" height="18" rx="4"/></g>
<rect x="22" y="84" width="76" height="58" rx="12" fill="#84A98C"/><rect x="42" y="100" width="36" height="8" rx="4" fill="#354F52"/><rect x="42" y="114" width="24" height="8" rx="4" fill="#354F52"/>
<rect x="0" y="88" width="14" height="42" rx="7" fill="#52796F"/><g class="wave"><rect x="106" y="50" width="14" height="46" rx="7" fill="#52796F"/></g>
<rect x="32" y="146" width="18" height="24" rx="6" fill="#52796F"/><rect x="70" y="146" width="18" height="24" rx="6" fill="#52796F"/></g>
<ellipse cx="60" cy="182" rx="46" ry="5" fill="#0A1214"/></g>`;
writeFileSync('assets/terminal.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 ${H}" role="img" aria-label="Terminal introducing Rayyan Ahmad Bahy, next to a waving robot">
<style>
text{font:16px ui-monospace,SFMono-Regular,Consolas,Menlo,monospace}
.p{fill:#F2C14E}.cmd{fill:#fff}.out{fill:#CAD2C5}.hi{fill:#84A98C}.big{font-size:32px;font-weight:700;fill:#fff}
.in{animation:in .35s both}.bob{animation:bob 3s ease-in-out infinite}
.eyes{transform-origin:60px 37px;animation:blink 4s infinite}.blip{animation:blip 1.6s infinite}
.wave{transform-origin:113px 94px;animation:wave 1.2s ease-in-out infinite alternate}.cur{animation:cur 1s steps(1) infinite}
@keyframes in{from{opacity:0}}@keyframes bob{50%{transform:translateY(-8px)}}
@keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
@keyframes blip{50%{opacity:.3}}@keyframes wave{from{transform:rotate(8deg)}to{transform:rotate(42deg)}}@keyframes cur{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style><defs>${clips}</defs>
<rect width="880" height="${H}" rx="14" fill="#16262A"/><path d="M0 14a14 14 0 0 1 14-14h852a14 14 0 0 1 14 14v26H0z" fill="#22383C"/>
<circle cx="24" cy="20" r="6" fill="#E07A5F"/><circle cx="44" cy="20" r="6" fill="#F2C14E"/><circle cx="64" cy="20" r="6" fill="#84A98C"/>
<text x="440" y="25" text-anchor="middle" fill="#CAD2C5" style="font-size:13px">bahyra26 ~ zsh</text>
${body}<text x="32" y="${y}" class="p">$</text><rect class="cur" x="52" y="${y - 14}" width="9" height="18" fill="#CAD2C5"/>
${bot}</svg>\n`);
