import { get, put } from '@vercel/blob';
import { readFileSync } from 'node:fs';
export const token=()=>process.env.BLOB_READ_WRITE_TOKEN;
export const read=path=>get(path,{access:'private',token:token(),useCache:false});
export const write=(path,body,contentType)=>put(path,body,{access:'private',addRandomSuffix:false,allowOverwrite:true,contentType,token:token()});
// Applies the package wording to the original list and to a catalogue already saved in admin.
function upgrade(list){
  for(const p of list){
    if(p.x==='from')p.x='';
    p.inc=String(p.inc||'').replace(/^Proposed:\s*(.)/,(_,c)=>c.toUpperCase());
    if(p.inc==='Custom logo design')p.inc='3 branding discussion sessions, 3 logo concepts, 1 final selection with refinement';
    if(p.name==='Posters & Flyers'){p.name='Poster Design';p.inc='One poster design';
      list.push({...p,i:list.length,name:'Flyer Design',inc:'One flyer design',price:650,star:''});}
  }
  return list;
}
export async function products(){
  const b=token()&&await read('link-catalogue/products.json');
  return upgrade(b?.statusCode===200?JSON.parse(await new Response(b.stream).text()):JSON.parse(readFileSync(new URL('../products.json',import.meta.url))));
}
