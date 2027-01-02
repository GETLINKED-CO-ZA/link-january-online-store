// GET: products or an image. POST: admin.
import { timingSafeEqual, createHash } from 'node:crypto';
import { products, read, write } from './_store.js';
import { blocked, count } from './_limit.js';
const hash=s=>createHash('sha256').update(String(s)).digest();
export default async function handler(req,res){try{
  if(req.method==='GET'){
    const {img,popup}=req.query;
    if(popup){const s=await read('link-catalogue/popup.json').catch(()=>null);
      return res.json({on:true,seconds:3,title:'Like Takealot, but for your business',text:'Hello and welcome! Pull up a chair, your next big move starts here.',button:'Join our email ecosystem',...(s?.statusCode===200?JSON.parse(await new Response(s.stream).text()):{})});}
    if(!img)return res.json(await products());
    if(!/^[\w-]+\.jpg$/.test(img))return res.status(404).end();
    const b=await read(`link-catalogue/images/${img}`);if(b?.statusCode!==200)return res.status(404).end();
    res.setHeader('Content-Type','image/jpeg');res.setHeader('Cache-Control','public, max-age=31536000, immutable');
    return res.send(Buffer.from(await new Response(b.stream).arrayBuffer()));
  }
  const {user,password,save,image,popup}=req.body||{};
  if(blocked(req,'admin',10))return res.status(429).json({error:'Too many tries. Wait 15 minutes.'});
  if(!process.env.ADMIN_PASSWORD||user!=='LINK'||!timingSafeEqual(hash(password),hash(process.env.ADMIN_PASSWORD))){count(req,'admin');return res.status(401).json({error:'Wrong login'})}
  if(image){const name=`${Date.now()}.jpg`;await write(`link-catalogue/images/${name}`,Buffer.from(image,'base64'),'image/jpeg');return res.json({url:`/api/data?img=${name}`})}
  if(popup)await write('link-catalogue/popup.json',JSON.stringify(popup),'application/json');
  if(save){
    if(!Array.isArray(save)||!save.length||!save.every(p=>p&&String(p.name||'').trim()&&(p.price===null||p.price>=0)))return res.status(400).json({error:'Every product needs a name and a valid price.'});
    await write('link-catalogue/products-backup.json',JSON.stringify(await products()),'application/json');
    await write('link-catalogue/products.json',JSON.stringify(save),'application/json');
  }
  res.json({ok:true});
}catch(e){console.error(e);res.status(500).json({error:e.message})}}
