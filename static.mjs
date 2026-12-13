import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const ROOT = path.dirname(fileURLToPath(import.meta.url))
const TYPES = {'.html':'text/html; charset=utf-8','.mp3':'audio/mpeg','.png':'image/png','.json':'application/json; charset=utf-8'}
const PORT = Number(process.env.PORT || 8793)
http.createServer((req,res)=>{
  let u = decodeURIComponent((req.url||'/').split('?')[0])
  if (u === '/') u = '/index.html'
  const f = path.join(ROOT, u)
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('not found'); return }
  const type = TYPES[path.extname(f)] || 'application/octet-stream'
  const size = fs.statSync(f).size
  const range = req.headers.range
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range) || []
    const start = m[1] ? parseInt(m[1]) : 0
    const end = m[2] ? parseInt(m[2]) : size - 1
    res.writeHead(206, {'Content-Type':type,'Content-Range':`bytes ${start}-${end}/${size}`,'Accept-Ranges':'bytes','Content-Length':end-start+1,'Cache-Control':'public, max-age=86400'})
    fs.createReadStream(f,{start,end}).pipe(res)
  } else {
    res.writeHead(200, {'Content-Type':type,'Content-Length':size,'Accept-Ranges':'bytes','Cache-Control':'public, max-age=86400'})
    fs.createReadStream(f).pipe(res)
  }
}).listen(PORT, '0.0.0.0', ()=>console.log('static on '+PORT))