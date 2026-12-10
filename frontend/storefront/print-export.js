import supplierProfile from './assets/phone-templates/supplier-print-profile.json' with {type:'json'};
import {phoneTemplate} from './phone-templates.js';
import {caseFrameUrl} from './case-frames.js';
import {frozenPhoneColor} from './phone-colors.js';
import {photoEffect} from './beautify-core.js';
import {fonts} from './editor-model.js';
import {stickers} from './catalog.js';

// Same cover/object-position geometry as the editor. All coordinates are in
// the full template canvas, including its non-printing camera/frame margins.
export function coverRect(iw,ih,w,h,x=50,y=50){
 const scale=Math.max(w/iw,h/ih),width=iw*scale,height=ih*scale;
 return {x:(w-width)*x/100,y:(h-height)*y/100,width,height,scale};
}
export function photoRect(iw,ih,w,h,x=50,y=50,fit='cover'){
 if(fit==='cover')return coverRect(iw,ih,w,h,x,y);
 const scale=Math.min(w/iw,h/ih),width=iw*scale,height=ih*scale;
 return {x:(w-width)*x/100,y:(h-height)*y/100,width,height,scale};
}
export function textLines(text,maxWidth,measure){
 const lines=[];
 for(const paragraph of String(text).replace(/\r\n?/g,'\n').split('\n')){
  let line='';
  for(const token of paragraph.match(/\s+|[^\s]+/gu)||[]){
   if(line&&measure(line+token)>maxWidth){lines.push(line);line='';}
   for(const char of token){
    if(line&&measure(line+char)>maxWidth){lines.push(line);line='';}
    line+=char;
   }
  }
  lines.push(line);
 }
 return lines;
}

export function exportImageUrl(src,baseUrl){
 // The same renderer runs at / and /admin/orders. Saved original asset paths
 // must always resolve at the site root, not inside the admin bundle directory.
 const url=new URL(src.replace(/^\.\/assets\//,'/assets/'),baseUrl);
 if(url.origin!==new URL(baseUrl).origin&&!/^data:image\/(png|jpeg|webp);base64,/.test(src))throw Error('An image could not be loaded. Try again.');
 return url.href;
}

export async function renderShareCase(design,model){
 const template=phoneTemplate(model,design.phoneTemplateId);
 const height=760,width=template?Math.round(height*template.printWidth/template.printHeight):400;
 const {output}=await drawArtwork(design,width,height);
 const ctx=output.getContext('2d');
 if(template){
  const resource=design.phoneColor?.resource;
  const color=resource?.templateId===template.id&&resource.width===template.sourceWidth&&resource.height===template.sourceHeight?resource:null;
  const [mask,overlay]=await Promise.all([loadImage(color?.mask||template.mask),loadImage(color?.overlay||template.previewOverlay)]);
  ctx.globalCompositeOperation='destination-in';
  ctx.drawImage(mask,0,0,width,height);
  ctx.globalCompositeOperation='source-over';
  ctx.drawImage(overlay,0,0,width,height);
 }else{
  ctx.globalCompositeOperation='destination-in';
  ctx.beginPath();ctx.roundRect(1,1,width-2,height-2,57);ctx.fill();
  ctx.globalCompositeOperation='source-over';
  ctx.strokeStyle='#b5a9bb';ctx.lineWidth=10;
  ctx.beginPath();ctx.roundRect(6,6,width-12,height-12,51);ctx.stroke();
  if(model){
   const samsung=model.startsWith('Samsung'),pro=/\bPro\b/i.test(model),lensCount=samsung||pro?3:2;
   ctx.fillStyle='#c7bdcc';ctx.beginPath();ctx.roundRect(29,30,samsung?59:pro?150:66,pro?149:145,23);ctx.fill();
   for(let index=0;index<lensCount;index++){
    const x=pro&&!samsung&&index===1?134:59,y=pro&&!samsung?[65,103,145][index]:56+index*43;
    ctx.fillStyle='#272433';ctx.beginPath();ctx.arc(x,y,pro&&!samsung?24:17,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#57536e';ctx.beginPath();ctx.arc(x-4,y-4,5,0,Math.PI*2);ctx.fill();
   }
  }
 }
 return output;
}
function loadImage(src){
 // Photos and remote asset paths must pass the existing origin check.
 return loadImageUrl(exportImageUrl(src,location.href));
}
function loadImageUrl(url){
 return new Promise((resolve,reject)=>{
  const image=new Image(),timer=setTimeout(()=>reject(Error('An image could not be loaded. Try again.')),15000);
  image.onload=()=>{clearTimeout(timer);resolve(image);};
  image.onerror=()=>{clearTimeout(timer);reject(Error('An image could not be loaded. Try again.'));};
  image.src=url;
 });
}
function canvas(width,height){const el=document.createElement('canvas');el.width=width;el.height=height;return el;}
function filter(ctx,value){
 if(value!=='none'&&!('filter' in ctx))throw Error('This browser cannot export photo effects. Try Chrome.');
 ctx.filter=value;
}
function drawCover(ctx,img,w,h,x,y,fit='cover'){
 const box=photoRect(img.naturalWidth,img.naturalHeight,w,h,x,y,fit);
 ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();ctx.drawImage(img,box.x,box.y,box.width,box.height);ctx.restore();
 return box.scale;
}
async function drawArtwork(design,w,h){
 const output=canvas(w,h),ctx=output.getContext('2d'),base=canvas(w,h),bg=base.getContext('2d');
 if(!ctx||!bg)throw Error('Image export is unavailable in this browser.');
 let effectiveDpi=Infinity;
 bg.fillStyle=design.background||'#fef4e8';bg.fillRect(0,0,w,h);
 if(design.image){
  const img=await loadImage(design.image),p=design.photoPlacement;
  if(p?.fit==='blur'){
   bg.save();filter(bg,`blur(${w*.04}px)`);bg.translate(-w*.06,-h*.06);
   drawCover(bg,img,w*1.12,h*1.12,50,50);bg.restore();
  }
  bg.save();
  if(p){bg.translate(w*p.x/100,h*p.y/100);bg.rotate(p.rotation*Math.PI/180);bg.scale(p.scale/100,p.scale/100);bg.translate(-w/2,-h/2);}
  const factor=drawCover(bg,img,w,h,design.photoX??50,design.photoY??50,p?.fit||'cover');
  effectiveDpi=300/(factor*(p?p.scale/100:1)*(design.zoom||100)/100);
  bg.restore();
 }else if(design.art&&design.art!=='solid'){
  // Current editable collections use declarative layers. Do not silently omit
  // a legacy SVG design if another caller tries exporting it.
  throw Error('Choose an editable design before exporting.');
 }
 ctx.save();filter(ctx,design.image||design.art!=='solid'?photoEffect(design):'none');
 const zoom=(design.zoom||100)/100;
 ctx.translate(w/2,h/2);ctx.scale(zoom,zoom);ctx.drawImage(base,-w/2,-h/2);ctx.restore();
 base.width=1; base.height=1;
 await document.fonts.ready;
 for(const layer of design.layers||[]){
  const width=w*layer.size/100;
  ctx.save();ctx.translate(w*layer.x/100,h*layer.y/100);ctx.rotate(layer.rotation*Math.PI/180);
  if(layer.type==='text'){
   const size=w*layer.size*.0018,lineHeight=size*1.15;
   ctx.font=`700 ${size}px ${fonts[layer.font]||fonts.sans}`;
   const lines=textLines(layer.text,width,t=>ctx.measureText(t).width),m=ctx.measureText('Mg');
   const ascent=m.fontBoundingBoxAscent??size*.8,descent=m.fontBoundingBoxDescent??size*.2;
   const baseline=-lines.length*lineHeight/2+(lineHeight-ascent-descent)/2+ascent;
   ctx.fillStyle=layer.color;ctx.textAlign='center';ctx.textBaseline='alphabetic';
   lines.forEach((line,i)=>ctx.fillText(line,0,baseline+i*lineHeight));
  }else{
   const src=layer.type==='image'?layer.src:stickers.find(s=>s.id===layer.asset)?.src;
   if(!src)throw Error('An image could not be loaded. Try again.');
   const img=await loadImage(src),height=width*img.naturalHeight/img.naturalWidth;
   filter(ctx,layer.type==='image'&&layer.source?.type!=='sticker'&&!layer.locked?photoEffect(design):'none');
   ctx.drawImage(img,-width/2,-height/2,width,height);
   if(!/\.svg(?:\?|$)/i.test(src))effectiveDpi=Math.min(effectiveDpi,300*img.naturalWidth/width);
  }
  ctx.restore();
 }
 const frame=caseFrameUrl(design.frame);
 if(frame)ctx.drawImage(await loadImageUrl(frame),0,0,w,h);
 return {output,effectiveDpi};
}

export function crc32(bytes){
 let crc=0xffffffff;
 for(const byte of bytes){crc^=byte;for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
 return (crc^0xffffffff)>>>0;
}
// Canvas normally writes 96 DPI. Replace pHYs, including its CRC, rather than
// merely renaming the file or relying on CSS/display dimensions.
function pngChunksWithDpi(bytes,dpi){
 const signature=[137,80,78,71,13,10,26,10];
 if(!signature.every((v,i)=>bytes[i]===v)||!Number.isFinite(dpi)||dpi<=0)throw Error('Invalid PNG export.');
 const physical=new Uint8Array(21),v=new DataView(physical.buffer),ppm=Math.round(dpi/.0254);
 v.setUint32(0,9);physical.set([112,72,89,115],4);v.setUint32(8,ppm);v.setUint32(12,ppm);physical[16]=1;v.setUint32(17,crc32(physical.subarray(4,17)));
 const chunks=[bytes.subarray(0,8)],view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 let ended=false;
 for(let offset=8;offset+12<=bytes.length;){
  const length=view.getUint32(offset),end=offset+length+12;
  if(end>bytes.length)throw Error('Invalid PNG export.');
  const type=String.fromCharCode(...bytes.subarray(offset+4,offset+8));
  if(type!=='pHYs')chunks.push(bytes.subarray(offset,end));
  if(type==='IHDR')chunks.push(physical);
  offset=end;if(type==='IEND'){ended=true;break;}
 }
 if(!ended)throw Error('Invalid PNG export.');
 return chunks;
}
export function pngWithDpi(bytes,dpi=300){
 const chunks=pngChunksWithDpi(bytes,dpi);
 const result=new Uint8Array(chunks.reduce((n,c)=>n+c.length,0));let offset=0;
 for(const chunk of chunks){result.set(chunk,offset);offset+=chunk.length;}
 return result;
}
export async function exportCase(design,model,kind='print',profileId=null){
 const template=phoneTemplate(model,design.phoneTemplateId);
 if(!template)throw Error('A print template is not available for this model yet.');
 if(template.previewOnly&&kind==='print')throw Error('This template is available for preview. Print dimensions have not been confirmed.');
 // The server selects an explicit supplier print profile for supported case styles.
 if(kind==='supplier-print'&&!template.id.startsWith('supplier-'))throw Error('A supplier print template is required.');
 if(!['print','preview','supplier-print'].includes(kind))throw Error('Invalid export type.');
 const frozen=kind==='preview'&&design.phoneColor?frozenPhoneColor(design.phoneColor):null;
 const color=frozen?.resource&&frozen.resource.templateId===template.id&&frozen.resource.width===template.sourceWidth&&frozen.resource.height===template.sourceHeight?frozen:null;
 if(profileId&&(kind!=='supplier-print'||profileId!==supplierProfile.id||model!==supplierProfile.model))throw Error('Unknown supplier print profile.');
 const profile=profileId?supplierProfile:null;
 const w=profile?.width??template.printWidth,h=profile?.height??template.printHeight;
 const dpi=profile?.dpi??template.dpi;
 const [{output,effectiveDpi},mask]=await Promise.all([drawArtwork(design,w,h),loadImage(profile?.mask||color?.resource.mask||template.mask)]);
 if(profile&&(mask.naturalWidth!==w||mask.naturalHeight!==h))throw Error('Invalid supplier print mask.');
 const ctx=output.getContext('2d');ctx.globalCompositeOperation='destination-in';ctx.drawImage(mask,0,0,w,h);ctx.globalCompositeOperation='source-over';
 if(kind==='preview'){
  ctx.drawImage(await loadImage(color?.resource.overlay||template.previewOverlay),0,0,w,h);
  ctx.globalCompositeOperation='destination-over';ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over';
 }
 const raw=await new Promise((resolve,reject)=>output.toBlob(b=>b?resolve(b):reject(Error('Image export failed. Try again.')),'image/png'));
 // The encoded PNG now owns the pixels. Release the large supplier canvas
 // before assembling its density metadata and rendering the small preview.
 if(profile){output.width=1;output.height=1;}
 const blob=dpi?new Blob(pngChunksWithDpi(new Uint8Array(await raw.arrayBuffer()),dpi),{type:'image/png'}):raw;
 return {blob,filename:`${template.id}-${kind}${dpi?'-'+dpi+'dpi':''}.png`,template,effectiveDpi};
}
