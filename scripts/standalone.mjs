import {readFile, writeFile, mkdir} from 'node:fs/promises'
import {resolve, relative} from 'node:path'
const get = async path => {
  const root = resolve('dist'), file = resolve(root,path)
  if (relative(root,file).startsWith('..')) throw Error('Invalid build path')
  return readFile(file,'utf8')
}
let page = await get('index.html')
for (const [tag,path] of page.matchAll(/<script [^>]*src="([^"]+)"[^>]*><\/script>/g)) {
  const code = (await get(path)).replace(/<\/script/gi,'<\\/script')
  page=page.replace(tag,()=>'<script type="module">'+code+'</script>')
}
for(const [tag,path] of page.matchAll(/<link [^>]*href="([^"]+\.css)"[^>]*>/g)){
  const css=await get(path)
  page=page.replace(tag,()=>'<style>'+css+'</style>')
}
if (/src="\.\/assets|href="\.\/assets|<!-- PROFILE -->/.test(page)) throw Error('Failed to inline assets')
const licenses = await Promise.all(['three','@fontsource-variable/space-grotesk'].map(async name=>
  name+'\n'+await readFile('node_modules/'+name+'/LICENSE','utf8')))
licenses.push('qrcode-generator\nCopyright (c) 2009 Kazuhiko Arase\n'+licenses[0].slice(licenses[0].indexOf('Permission is hereby')))
page=page.replace('</body>',()=> '<!--\n'+licenses.join('\n\n').replaceAll('--','- -')+'\n-->\n</body>')
await mkdir('preview',{recursive:true})
await writeFile('preview/JH-4A48.html',page)
