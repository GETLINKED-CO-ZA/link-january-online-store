// GET: products or an image. POST: admin.
import { timingSafeEqual, createHash } from 'node:crypto';
import { products, read, write } from './_store.js';
import { blocked, count } from './_limit.js';
const hash=s=>createHash('sha256').update(String(s)).digest();
export default async function handler(req,res){try{
  if(req.method==='GET'){
    const {img}=req.query;
    if(!img)return res.json(await products());
    if(!/^[\w-]+\.jpg$/.test(img))return res.status(404).end();
    const b=await read(`link-catalogue/images/${img}`);if(b?.statusCode!==200)return res.status(404).end();
    res.setHeader('Content-Type','image/jpeg');res.setHeader('Cache-Control','public, max-age=31536000, immutable');
    return res.send(Buffer.from(await new Response(b.stream).arrayBuffer()));
  }
  const {user,password,save,image}=req.body||{};
  if(blocked(req,'admin',10))return res.status(429).json({error:'Too many tries. Wait 15 minutes.'});
  if(!process.env.ADMIN_PASSWORD||user!=='LINK'||!timingSafeEqual(hash(password),hash(process.env.ADMIN_PASSWORD))){count(req,'admin');return res.status(401).json({error:'Wrong login'})}
  if(image){const name=`${Date.now()}.jpg`;await write(`link-catalogue/images/${name}`,Buffer.from(image,'base64'),'image/jpeg');return res.json({url:`/api/data?img=${name}`})}
  if(save)await write('link-catalogue/products.json',JSON.stringify(save),'application/json');
  res.json({ok:true});
}catch(e){console.error(e);res.status(500).json({error:e.message})}}
