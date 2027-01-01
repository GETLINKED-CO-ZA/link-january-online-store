import { get, put } from '@vercel/blob';
import { readFileSync } from 'node:fs';
export const token=()=>process.env.BLOB_READ_WRITE_TOKEN;
export const read=path=>get(path,{access:'private',token:token(),useCache:false});
export const write=(path,body,contentType)=>put(path,body,{access:'private',addRandomSuffix:false,allowOverwrite:true,contentType,token:token()});
export async function products(){
  const b=token()&&await read('link-catalogue/products.json');
  return b?.statusCode===200?JSON.parse(await new Response(b.stream).text()):JSON.parse(readFileSync(new URL('../products.json',import.meta.url)));
}
