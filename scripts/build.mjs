import {readFileSync as read,writeFileSync as write,copyFileSync as copy,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
const files={'chart.js/dist/chart.umd.js':'chart.js','lucide/dist/umd/lucide.min.js':'icons.js'}
for(const [from,to] of Object.entries(files))copy('node_modules/'+from,'public/'+to)
let fonts=''
for(const [key,name] of [['inter','Inter'],['jetbrains-mono','JetBrains Mono']]){
 for(const weight of [400,500,600,700,...(key==='inter'?[800,900]:[])]){
 const path=key+'-latin-'+weight+'-normal.woff2'
 copy('node_modules/@fontsource/'+key+'/files/'+path,'public/'+path)
 fonts+='@font-face{font-family:"'+name+'";src:url('+path+');font-weight:'+weight+';font-display:swap}\n'
 }}
execFileSync(process.execPath,['node_modules/tailwindcss/lib/cli.js','-c','tailwind.config.cjs','--content','./public/index.html','-o','public/ui.css','--minify'])
write('public/ui.css',fonts+read('public/ui.css','utf8'))
const assets=readdirSync('public').filter(f=>f!=='sw.js'&&!f.startsWith('.')).sort()
const hash=createHash('sha256')
for(const f of assets)hash.update(f).update(read('public/'+f))
write('public/sw.js',read('scripts/sw.template','utf8').replace('BUILDKEY',hash.digest('hex').slice(0,16)).replace('ASSETS',JSON.stringify(['/',...assets.map(f=>'/'+f)])))
