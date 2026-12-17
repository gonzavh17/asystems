import {defineConfig} from 'astro/config'

// Exploration and comparison pages (src/lab) are served by `astro dev` only, so a
// production build publishes the site and nothing else. /studio/ stays available in
// development as an alias of the home page for the QA scripts in review/.
const lab={
 name:'asystems-lab',
 hooks:{
  'astro:config:setup'({command,injectRoute}){
   if(command!=='dev')return
   injectRoute({pattern:'/lab',entrypoint:'./src/lab/index.astro'})
   injectRoute({pattern:'/studio',entrypoint:'./src/pages/index.astro'})
   for(const page of ['studio-flow','studio-base','studio-before'])injectRoute({pattern:'/'+page,entrypoint:`./src/lab/${page}.astro`})
   injectRoute({pattern:'/[id]',entrypoint:'./src/lab/[id].astro'})
  }
 }
}

export default defineConfig({integrations:[lab]})
