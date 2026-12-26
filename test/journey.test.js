import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const load=file=>readFileSync('public/'+file,'utf8')
test('One eleven-module workspace with no separate meeting page',()=>{
 const html=load('index.html')
 assert.equal(new Set([...html.matchAll(/id="view-([^"]+)"/g)].map(m=>m[1])).size,11)
 assert.doesNotMatch(html,/meeting\.html|mailto:|cdn\.tailwindcss/)
 for(const name of ['roles','feasibility']){
   const window={}
   runInNewContext(load(name+'.js'),{window})
   assert.equal(window[name].length,8)
 }
})
test('Only public build assets are precached',()=>{
 const assets=JSON.parse(load('sw.js').match(/const files=(.*)/)[1])
 for(const path of assets){
  assert.ok(existsSync('public'+path))
  assert.doesNotMatch(path,/api\/|\.env|\.sql|\.pem/)
 }
 for(const file of ['finance.js','journey.js','index.html','ward.html','manifest.webmanifest'])assert.ok(assets.includes('/'+file))
})
