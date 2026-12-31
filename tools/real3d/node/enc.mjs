// PNG -> KTX2. node enc.mjs <in dir> <out dir> <part> <parts>
import {encodeToKTX2} from 'ktx2-encoder'; import sharp from 'sharp'; import fs from 'fs';
const [,,I,O,p,n]=process.argv; fs.mkdirSync(O,{recursive:true});
const dec=async b=>{const {data,info}=await sharp(b).ensureAlpha().raw().toBuffer({resolveWithObject:true});return{data:new Uint8Array(data),width:info.width,height:info.height};};
const L=fs.readdirSync(I).filter(f=>f.endsWith('.png')).sort((a,b)=>fs.statSync(I+'/'+b).size-fs.statSync(I+'/'+a).size);
for(let i=+p;i<L.length;i+=+n){const f=L[i],o=O+'/'+f.replace('.png','.ktx2'); if(fs.existsSync(o)&&fs.statSync(o).mtimeMs>fs.statSync(I+'/'+f).mtimeMs)continue;
 const k=f[0],data='FGN'.includes(k),t=Date.now(); // F, G, N = packed numbers (UASTC: no block smearing in the normals)
 const r=await encodeToKTX2(new Uint8Array(fs.readFileSync(I+'/'+f)),{isUASTC:data,generateMipmap:true,isPerceptual:!data,isSetKTX2SRGBTransferFunc:!data,imageDecoder:dec,...(data?{needSupercompression:true,enableRDO:true,rdoQualityLevel:+(process.env.RDO||2),uastcLDRQualityLevel:1}:{qualityLevel:k=='S'?200:k=='E'?220:170,compressionLevel:2})});
 fs.writeFileSync(o,r); console.log(f,(r.length/1024|0)+' KB',Date.now()-t,'ms');}
