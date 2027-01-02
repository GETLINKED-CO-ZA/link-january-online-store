import { products } from './_store.js';
import { pdfBuffer } from './_pdf.js';
import { emailHTML, siteURL } from './_email.js';
import { saveDetails } from './_receipt.js';
import { payLink, newPayId } from './_pay.js';
import { randomBytes } from 'node:crypto';
import { saveRecord } from './_shared.js';
import { blocked, count } from './_limit.js';
const FOUNDER='founder@getlinked.co.za';
async function send(mail){const r=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':process.env.BREVO_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({sender:{name:'GET LINK',email:process.env.BREVO_SENDER_EMAIL||'office@getlinked.co.za'},...mail})});if(!r.ok)throw new Error(await r.text())}
export default async function handler(req,res){try{
  if(req.method!=='POST')return res.status(405).end();
  if(blocked(req,'order',5))return res.status(429).end();count(req,'order');
  const {phone,bag}=req.body||{},name=String(req.body?.name||'').replace(/[^\p{L}\p{M} '-]/gu,'').trim().slice(0,60),email=String(req.body?.email||'').trim().toLowerCase();
  if(!name||!phone||!/^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(email))return res.status(400).end();
  const all=await products();
  const items=Object.entries(bag||{}).filter(([i,q])=>all[i]&&all[i].price!==null&&all[i].c!=='P'&&q>=1&&q<100).map(([i,q])=>{const p=all[i];return{description:p.name,quantity:Math.floor(q),amount:p.price||0,notes:p.price===null?'Quote to follow':p.x==='month'?'First month':p.x==='from'?'Starting price':''}});
  if(!items.length)return res.status(400).end();
  const total=items.reduce((s,i)=>s+i.amount*i.quantity,0),date=new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Johannesburg'});
  const words=String(name).replace(/[^a-zA-Z0-9 ]/g,' ').trim().split(/\s+/),code=(words.length>1?words.map(w=>w[0]).join(''):words[0]).slice(0,3).toUpperCase()||'CLI';
  const d=date.slice(2).split('-').reverse().join('.');
  const ref=`LINK-${code}.${randomBytes(2).toString('hex').toUpperCase()}-${d}`,site=siteURL(req),payId=newPayId();
  const p={type:'quotation',reference:ref,date,clientName:String(name).slice(0,80),contactPerson:String(name).slice(0,80),contactNumber:String(phone).slice(0,30),serviceName:'Catalogue selection',items,sub:total,discount:0,total,recipients:[email],subject:'Your cart selection',message:`Hello ${name},\nThank you so much for your request, we truly appreciate it. An agent will be in contact with you soon. Your selection is attached.`};
  if(process.env.PAYSTACK_SECRET_KEY&&total>0){await saveDetails(payId,p);p.payLabel='Confirm & Pay';p.payUrl=payLink(site,{id:payId,ref,amount:total,email})}
  const attachment=[{name:`${ref}.pdf`,content:(await pdfBuffer(p)).toString('base64')}];
  await send({to:[{email}],subject:`CART SELECTION ${ref} | GET LINK`,htmlContent:emailHTML(p,site),attachment});
  try{
    await send({to:[{email:FOUNDER}],replyTo:{email},subject:`New cart ${ref}`,htmlContent:emailHTML({...p,payUrl:'',subject:'New cart selection',message:`${p.clientName}\n${email}\n${p.contactNumber}`},site),attachment});
    await saveRecord({reference:ref,type:'quotation',clientName:p.clientName,total,recipients:[email],sentAt:new Date().toISOString()});
  }catch(e){console.error(e)}
  res.json({ok:true,reference:ref,total,payUrl:p.payUrl||''});
}catch(e){console.error(e);res.status(500).json({error:'Could not send'})}}
