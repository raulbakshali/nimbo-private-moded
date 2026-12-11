import { privacyPolicy, termsOfUse, LegalDoc } from '../src/legalText';
import * as fs from 'fs';
const email = process.env.SUPPORT_EMAIL || '';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const page = (d: LegalDoc, other: string, otherT: string) => {
  let body = '', ul = false;
  for (const b of d.blocks) {
    if ('li' in b) { if (!ul) { body += '<ul>'; ul = true; } body += `<li>${esc(b.li)}</li>`; continue; }
    if (ul) { body += '</ul>'; ul = false; }
    body += 'h' in b ? `<h2>${esc(b.h)}</h2>` : `<p>${esc(b.p)}</p>`;
  }
  if (ul) body += '</ul>';
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${d.title} — Nimbo</title><style>
body{margin:0;font-family:-apple-system,Segoe UI,Roboto,Inter,sans-serif;background:#EAF5FF;color:#2D4258}
.top{background:linear-gradient(135deg,#4FA8F5,#2F86E0);color:#fff;padding:28px 20px}
.top a{color:#fff;text-decoration:none;font-weight:800;font-size:20px}
main{max-width:760px;margin:-18px auto 40px;background:#fff;border-radius:24px;padding:28px 26px;box-shadow:0 10px 30px rgba(40,90,160,.12)}
h1{margin:0;font-size:30px;color:#0F2A4A}.u{color:#6E869E;font-size:14px;margin:6px 0 10px}
h2{font-size:19px;color:#0F2A4A;margin:26px 0 6px}p,li{font-size:16px;line-height:1.6}ul{padding-left:22px}
footer{text-align:center;color:#6E869E;font-size:14px;padding-bottom:30px}footer a{color:#2F86E0}
</style></head><body><div class="top"><a href="../">☁️ Nimbo Cloud</a></div><main>
<h1>${d.title}</h1><div class="u">Last updated: ${d.updated}</div>${body}</main>
<footer><a href="${other}">${otherT}</a> · © ${new Date().getFullYear()} Nimbo Cloud</footer></body></html>`;
};
fs.writeFileSync('' + (process.env.OUT || 'site/nimbo') + '/privacy.html', page(privacyPolicy(email), 'terms.html', 'Terms of Use'));
fs.writeFileSync('' + (process.env.OUT || 'site/nimbo') + '/terms.html', page(termsOfUse(email), 'privacy.html', 'Privacy Policy'));
console.log('site ok');
