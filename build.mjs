import {build} from 'esbuild'
await build({entryPoints:['main.tsx'],bundle:true,minify:true,jsx:'automatic',loader:{'.woff2':'dataurl','.woff':'dataurl'},outfile:'client.js'})
await build({entryPoints:['api.ts'],bundle:true,platform:'node',format:'esm',external:['./storage.mjs'],outfile:'api.mjs'})
