import workflow from '../api/workflow.js'
import { createServer } from 'node:http'
import { readFile,readdir } from 'node:fs/promises'
const base=new URL('../public/',import.meta.url)
const files=new Set(await readdir(base))
const mime={html:'text/html',js:'text/javascript',css:'text/css',webmanifest:'application/manifest+json',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2'}
createServer(async(req,res)=>{
 if(req.url==='/api/workflow')return workflow(req,res)
 const file=req.url.split('?')[0].slice(1)||'index.html'
 if(!files.has(file)||!['GET','HEAD'].includes(req.method))return res.writeHead(404).end()
 const body=await readFile(new URL(file,base))
 res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]||'text/plain'})
 res.end(req.method==='HEAD'?undefined:body)
}).listen(Number(process.env.PORT||4173),'127.0.0.1')
