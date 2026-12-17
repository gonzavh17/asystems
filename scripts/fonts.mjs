// Satoshi (Indian Type Foundry, via Fontshare) is not committed to this public
// repository. Before dev and build, this downloads the four weights the site uses
// from Fontshare into public/fonts/, which is git-ignored. Existing files are kept.
import {mkdir,writeFile,access} from 'node:fs/promises'

const weights=[400,500,700,900]
const dir=new URL('../public/fonts/',import.meta.url)
const missing=[]
for(const w of weights){try{await access(new URL(`${w}.woff2`,dir))}catch{missing.push(w)}}
if(!missing.length)process.exit(0)

const css=await (await fetch(`https://api.fontshare.com/v2/css?f[]=satoshi@${missing.join(',')}&display=swap`)).text()
await mkdir(dir,{recursive:true})
for(const block of css.split('@font-face').slice(1)){
 const weight=+block.match(/font-weight:\s*(\d+)/)?.[1]
 const src=block.match(/url\('([^']+\.woff2)'\)/)?.[1]
 if(!missing.includes(weight)||!src)continue
 const response=await fetch(src.startsWith('//')?'https:'+src:src)
 if(!response.ok)throw new Error(`Satoshi ${weight}: HTTP ${response.status}`)
 await writeFile(new URL(`${weight}.woff2`,dir),Buffer.from(await response.arrayBuffer()))
 missing.splice(missing.indexOf(weight),1)
 console.log(`fonts: Satoshi ${weight} downloaded`)
}
if(missing.length)throw new Error('fonts: missing Satoshi weights '+missing.join(', '))
