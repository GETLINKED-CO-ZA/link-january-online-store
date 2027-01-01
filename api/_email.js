// LINK Allround email design.
import { money, shortDate, esc } from './_content.js';
export function siteURL(req){const h=process.env.SITE_URL||process.env.VERCEL_PROJECT_PRODUCTION_URL||req.headers.host;return /^https?:/.test(h)?h.replace(/\/+$/,''):`https://${h}`}
export function emailHTML(p,site){
const logo=`${site}/assets/link-email-emblem-v2.png`,td='style="padding:9px 0;border-bottom:1px solid #e9e4dc;font-size:13px;color:#49433d"';
const rows=(p.items||[]).map(i=>`<tr><td ${td}>${esc(i.description)} × ${i.quantity}</td><td align="right" ${td}>${i.notes==='Quote to follow'?'Quote':money(i.amount*i.quantity)}</td></tr>`).join('');
return `<body style="margin:0;background:#f8f6f1;font-family:Arial,sans-serif"><table width="100%" style="padding:35px 12px"><tr><td align="center"><table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fff">
<tr><td align="center" style="background:#7b1c1c;padding:22px"><img src="${logo}" width="66" height="66" alt="LINK" style="display:block;margin:0 auto 15px"><div style="font-size:9px;letter-spacing:3px;color:#e7d8b6">CONNECTION • OPPORTUNITY • GROWTH</div></td></tr>
<tr><td style="padding:38px 35px"><div style="width:42px;height:2px;background:#b99a55"></div><h1 style="font:25px Georgia,serif;color:#7b1c1c">${esc(p.subject)}</h1><p>${esc(p.message).replace(/\n/g,'<br>')}</p>
<table width="100%" cellpadding="0" cellspacing="0"><tr><td ${td}>Reference</td><td align="right" ${td}>${esc(p.reference)}</td></tr><tr><td ${td}>Date</td><td align="right" ${td}>${shortDate(p.date)}</td></tr>${rows}<tr><td ${td}><b>Total</b></td><td align="right" ${td}><b>${money(p.total)}</b></td></tr></table>
${p.payUrl?`<p align="center"><a href="${esc(p.payUrl)}" style="display:inline-block;background:#7b1c1c;color:#fff;padding:14px 40px;font-weight:bold;text-decoration:none">${esc(p.payLabel)}</a></p>`:''}</td></tr>
<tr><td style="padding:25px 30px;background:#f8f6f1;font-size:11px;color:#756e65;line-height:1.9"><b style="font:17px Georgia,serif;letter-spacing:3px;color:#7b1c1c">LINK</b><br>SECURE. SAFE. SWIFT.<br>office@getlinked.co.za<br>www.getlinked.co.za<br>+27 74 571 8332</td></tr></table></td></tr></table></body>`}
