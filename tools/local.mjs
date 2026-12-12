// Read only the built atlas, under the same nested URL it uses on GitHub Pages.
import {resolve,sep} from 'node:path'
import {stat} from 'node:fs/promises'
export const local='http://localhost/World-in-1500/'
export async function localPage(browser,width=1366,height=820,options={}){
 const page=await browser.newPage({viewport:{width,height},...options})
 const out=resolve('dist')
 await page.route('**/*',async route=>{
   const req=route.request()
   if(!req.url().startsWith(local))return route.abort()
   const path=decodeURIComponent(new URL(req.url()).pathname.slice('/World-in-1500/'.length))||'index.html'
   const file=resolve(out,path)
   if(!file.startsWith(out+sep))return route.abort()
   if(path.startsWith('views/')&&process.env.POSTERS)return route.fulfill({path:resolve('dist','earth.webp')})
   if(!await stat(file).catch(()=>false))return route.fulfill({status:404,body:'Not found'})
   return route.fulfill({path:file})
 })
 return page
}
