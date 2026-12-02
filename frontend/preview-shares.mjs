import {randomUUID} from 'node:crypto';

const uuid='[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}';
const credential=new RegExp(`^Bearer (${uuid})$`);
const imageRoute=new RegExp(`^/api/preview-shares/(${uuid})/poster\\.png$`);
const pngSignature=Buffer.from([137,80,78,71,13,10,26,10]);
const maxPosterBytes=5*1024*1024;
const maxShares=20;
const lifetimeMs=24*60*60*1000;

export function createPreviewShares({now=Date.now}={}){
 const owners=new Map();
 const shares=new Map();
 let pending=0;

 function remove(id){
  const share=shares.get(id);
  if(!share)return;
  shares.delete(id);
  owners.delete(share.owner);
 }

 return async function handlePreviewShare(req,res,pathname){
  const route=imageRoute.exec(pathname);
  const reply=(status,body='')=>{
   res.writeHead(status,{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Type':'application/json'});
   res.end(body?JSON.stringify(body):undefined);
  };
  for(const [id,share] of shares)if(share.expiresAt<=now())remove(id);
  if(route){
   if(!['GET','HEAD'].includes(req.method))return reply(405);
   const share=shares.get(route[1]);
   if(!share)return reply(404);
   res.writeHead(200,{
    'Content-Type':'image/png','Content-Length':share.poster.length,
    'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex',
   });
   return res.end(req.method==='HEAD'?undefined:share.poster);
  }
  if(pathname!=='/api/preview-shares')return reply(404);
  const owner=credential.exec(req.headers.authorization||'')?.[1];
  if(!owner)return reply(401);
  const id=owners.get(owner);
  if(req.method==='GET')return id?reply(200,{id}):reply(404);
  if(req.method==='DELETE'){
   remove(id);
   return reply(204);
  }
  if(req.method!=='PUT')return reply(405);
  if(id){req.resume();return reply(200,{id});}
  if(req.headers['content-type']!=='image/png'){req.resume();return reply(415);}
  if(Number(req.headers['content-length'])>maxPosterBytes){req.resume();return reply(413);}
  if(shares.size+pending>=maxShares){req.resume();return reply(503);}
  pending++;
  try{
   const chunks=[];
   let size=0;
   for await(const chunk of req.iterator({destroyOnReturn:false})){
    size+=chunk.length;
    if(size>maxPosterBytes){req.resume();return reply(413);}
    chunks.push(chunk);
   }
   const poster=Buffer.concat(chunks,size);
   if(poster.length<33||!poster.subarray(0,8).equals(pngSignature)||poster.toString('ascii',12,16)!=='IHDR'||
      poster.readUInt32BE(16)!==1080||poster.readUInt32BE(20)!==1350)return reply(422);
   const existing=owners.get(owner);
   if(existing)return reply(200,{id:existing});
   const shareId=randomUUID();
   owners.set(owner,shareId);
   shares.set(shareId,{owner,poster,expiresAt:now()+lifetimeMs});
   return reply(201,{id:shareId});
  }catch{
   if(!res.destroyed&&!res.headersSent)reply(400);
  }finally{pending--;}
 };
}
