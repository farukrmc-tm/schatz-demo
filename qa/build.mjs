import {readFileSync,mkdirSync,copyFileSync} from 'node:fs';
import {dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
const check=process.argv.includes('--check');
const self={registration:{scope:'https://example.test/'},addEventListener(){}};
const files=runInNewContext(readFileSync('sw.js','utf8')+'\nfiles',{self,URL});
for(const file of [...files,'sw.js','.nojekyll']) {
  const data=readFileSync(file);
  if (/\.(mjs|js)$/.test(file)) {
    execFileSync(process.execPath,['--check',file]);
    if(/\b(Audio|AudioContext|AudioWorklet)\b/.test(data.toString()) ||
      (file!=='pronounce.mjs' && /\b(speechSynthesis|SpeechSynthesisUtterance)\b/.test(data.toString())))
      throw Error('Medya kodu bulundu · '+file);
  }
  if(!check) {
    mkdirSync('dist/'+dirname(file),{recursive:true});
    copyFileSync(file,'dist/'+file);
  }
}
console.log(files.length+2,check?'dosya doğrulandı':'dosya dist içine kopyalandı');
