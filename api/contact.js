import template from './_template.js';
import { siteURL } from './_email.js';
import { esc } from './_content.js';
import { blocked, count } from './_limit.js';
const FOUNDER='founder@getlinked.co.za';
async function send(mail){const r=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':process.env.BREVO_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({sender:{name:'GET LINK',email:process.env.BREVO_SENDER_EMAIL||'office@getlinked.co.za'},...mail})});if(!r.ok)throw Object.assign(new Error(`Brevo ${r.status}: ${await r.text()}`),{status:502})}
export default async function handler(req,res){try{
  if(req.method!=='POST')return res.status(405).end();
  const b=req.body||{};
  if(b.website)return res.json({ok:true}); // hidden field: only bots fill it in
  if(b.join){
    const mail=String(b.email||'').trim().toLowerCase().slice(0,120);
    if(!/^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(mail))return res.status(400).end();
    if(blocked(req,'join',3))return res.status(429).end();count(req,'join');
    const list=Number(process.env.BREVO_LIST_ID);
    const r=await fetch('https://api.brevo.com/v3/contacts',{method:'POST',headers:{'api-key':process.env.BREVO_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({email:mail,updateEnabled:true,...(list&&{listIds:[list]})})});
    if(!r.ok)throw new Error(await r.text());
    try{await send({to:[{email:FOUNDER}],subject:'New email ecosystem member | GET LINK',htmlContent:`<p>${esc(mail)} joined from the store pop-up.</p>`})}catch(e){console.error(e)}
    return res.json({ok:true});
  }
  if(blocked(req,'contact',3))return res.status(429).end();
  const clean=(v,n)=>String(v||'').trim().slice(0,n);
  const safe=v=>clean(v,40).replace(/[^\p{L}\p{M} '-]/gu,''),name=safe(b.name),surname=safe(b.surname),email=clean(b.email,120).toLowerCase(),phone=clean(b.phone,30),message=clean(b.message,3000);
  if(!name||!surname||!phone||!message||!/^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(email))return res.status(400).end();
  let attachment;
  if(b.file){const file=clean(b.file.name,120),content=String(b.file.content||'');
    if(!/\.(png|jpe?g|pdf)$/i.test(file)||!content||content.length>4.2e6||!/^[A-Za-z0-9+/]+={0,2}$/.test(content))return res.status(400).end();
    attachment=[{name:file,content}];}
  if(!process.env.BREVO_API_KEY){console.error('BREVO_API_KEY is not set');return res.status(503).end();}
  count(req,'contact');
  const row=(k,v)=>`<p style="margin:0 0 12px"><strong>${k}</strong><br>${esc(v).replace(/\r?\n/g,'<br>')}</p>`;
  const details=row('Name',`${name} ${surname}`)+row('Email',email)+row('Number',phone)+row('Message',message)+(attachment?row('Attachment',attachment[0].name):'');
  const site=siteURL(req);
  const html=(subject,content,foot)=>{const v={subject,content_html:content,optional_footer:foot,logo_url:`${site}/assets/link-email-emblem-v2.png`};return template.replace(/\{\{(\w+)\}\}/g,(_,k)=>v[k]??'')};
  await send({to:[{email:FOUNDER}],replyTo:{email},subject:`Store contact: ${name} ${surname} | GET LINK`,htmlContent:html('New contact message',details,'Sent from the contact page on the LINK store.'),...(attachment&&{attachment})});
  // The team has the message now, so a failed copy must not ask the visitor to send it again.
  try{await send({to:[{email}],replyTo:{email:'office@getlinked.co.za'},subject:'We received your message | GET LINK',htmlContent:html('We received your message',`<p>Hello ${esc(name)},</p><p>Thank you so much for your request, we truly appreciate you reaching out to LINK. An agent will be in contact with you soon.</p><p>ADVANCE YOUR WORLD</p>`,'You are receiving this because this address was entered on the LINK contact page.')})}catch(e){console.error(e)}
  res.json({ok:true});
}catch(e){console.error(e);res.status(e.status||500).json({error:'Could not send'})}}
