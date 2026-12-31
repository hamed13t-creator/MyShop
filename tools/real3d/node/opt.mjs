// Blender's GLBs -> smaller ones: vertex order, quantised, EXT_meshopt_compression. node opt.mjs <in> <out>
import {NodeIO} from '@gltf-transform/core'; import {ALL_EXTENSIONS} from '@gltf-transform/extensions'; import {meshopt,prune,dedup} from '@gltf-transform/functions'; import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer'; import fs from 'fs';
const [,,I,O]=process.argv; fs.mkdirSync(O,{recursive:true}); await MeshoptEncoder.ready; await MeshoptDecoder.ready; let a=0,b=0;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
for(const f of fs.readdirSync(I)){const d=await io.read(I+'/'+f); d.setLogger({debug(){},info(){},warn(){},error:console.error}); await d.transform(prune({keepAttributes:true,keepExtras:true,keepLeaves:true}),dedup({propertyTypes:['Accessor']}),meshopt({encoder:MeshoptEncoder,level:'medium',quantizePosition:14,quantizeNormal:10,quantizeTexcoord:13})); const r=await io.writeBinary(d); fs.writeFileSync(O+'/'+f,r); a+=fs.statSync(I+'/'+f).size; b+=r.length;}
console.log((a/1024|0)+' -> '+(b/1024|0)+' KB');
