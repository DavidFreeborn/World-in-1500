import {defineConfig} from 'vite'
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'

// Tiny build-time indexes let the browser start surface images, figures and
// geometry together. All dimensions come from the freshly baked plates.
export default defineConfig(()=>{
 const plates={},materials={}
 for(const file of readdirSync('public/plates').filter(x=>x.endsWith('.json'))){
   plates[file.slice(0,-5)]=JSON.parse(readFileSync('public/plates/'+file,'utf8'))
 }
 for(const file of readdirSync('public/models').filter(x=>x.endsWith('.bin')&&!x.endsWith('-relief.bin'))){
   const data=gunzipSync(readFileSync('public/models/'+file))
   const {name,parts}=JSON.parse(data.subarray(0,data.indexOf(10)))
   materials[name]=[...new Set(parts.map(p=>p.kind))]
 }
 return {define:{__PLATES__:JSON.stringify(plates),__MATERIALS__:JSON.stringify(materials)},worker:{format:'es'}}
})
