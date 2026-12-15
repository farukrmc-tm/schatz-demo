import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {posix} from 'node:path';

// A separate, self-contained preview. The installable site still uses real modules and sw.js.
const source=path=>readFileSync('dist/'+path,'utf8');
const data=(type,bytes)=>'data:'+type+';base64,'+Buffer.from(bytes).toString('base64');
const inline=(path,type)=>data(type,readFileSync('dist/'+path));
const media=content=>content
  .replace(/assets\/[\w-]+\.svg/g,p=>inline(p,'image/svg+xml'))
  .replace(/assets\/[\w-]+\.woff2/g,p=>inline(p,'font/woff2'))
  .replace('href="kelimeler.csv" download','href="'+inline('kelimeler.csv','text/csv')+'" download="kelimeler.csv"')
  .replace(/href="([^"]+\.txt)" target="_blank" rel="noopener"/g,(_,p)=>
    'href="'+inline(p,'text/plain')+'" download="'+posix.basename(p)+'"');
const imports={};
function collect(filename) {
  const name='schatz/'+filename;
  if(name in imports) return name;
  imports[name]='';
  const code=media(source(filename)).replace(/from '(\.[^']+\.mjs)'/g,(_,rel)=>
    "from '"+collect(posix.join(posix.dirname(filename),rel))+"'")
    .replace("fetch('./data.json')","Promise.resolve(new Response(document.getElementById('catalog').textContent))")
    .replace("if ('serviceWorker' in navigator && window.isSecureContext)",'if (false)');
  imports[name]=data('text/javascript',code);
  return name;
}
const entry=collect('schatz.mjs');
const html=media(source('index.html').replace(/  <link rel="(?:manifest|preload)"[^\n]+\n/g,''))
  .replace(/<link rel="stylesheet" href="([\w-]+\.css)">/g,(_,path)=>'<style>'+media(source(path))+'</style>')
  .replace('<script type="module" src="schatz.mjs"></script>',()=>
    '<script type="importmap">'+JSON.stringify({imports})+'</script>\n'+
    '<script type="application/json" id="catalog">'+source('data.json').replace(/</g,'\\u003c')+'</script>\n'+
    '<script type="module">import "'+entry+'"</script>');
mkdirSync('preview',{recursive:true});
writeFileSync('preview/Schatz.html',html);
console.log('Tek dosyalık önizleme oluşturuldu.');
