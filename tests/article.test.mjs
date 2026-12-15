import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {articleText,termText,pronunciation,notes} from '../german.mjs';
import {pronounce,stopSpeaking} from '../pronounce.mjs';

test('Yalnızca sağlanan artikel renklendirilir, sözlük kaydı korunur',()=>{
  for(const [prefix,word] of [['der','Name'],['die','Stadt'],['das','Wort']]) {
    const inline=Object.freeze({term:prefix+' '+word,article:prefix});
    const expected=`<span class="article ${prefix}">${prefix}</span> ${word}`;
    assert.equal(articleText(inline),expected);
    assert.equal(articleText({term:word,article:prefix}),expected);
    assert.equal(articleText({de:prefix+' '+word}),expected);
    assert.equal(articleText(word),word);
    assert.equal(termText(inline),inline.term);
  }
  const long='die doppelte Staatsbürgerschaft/Staatsangehörigkeit';
  const wrapped=articleText({term:long,grammar:'İsim kalıbı'});
  assert.ok(wrapped.includes('/<wbr>'));
  assert.equal(wrapped.replace(/<[^>]*>/g,''),long);
  assert.equal(pronunciation({term:'der Name, -n'}),'der Name');
  assert.match(articleText('das Wort, Wörter'),/das<\/span> Wort<span class="notation plural">, Wörter/);
  assert.equal(notes({term:'der Name, -n'}),'');
  assert.match(notes({term:'Wort',plural:'Wörter',exampleDe:'Das ist ein Wort.'}),/Wörter.*\n.*Das ist ein Wort\./);
  assert.equal(articleText({term:'<img onerror="x">',article:'die'}).includes('<img'),false);
});
test('Cümle, zamir ve açıklama metinleri nötr kalır',()=>{
  for(const s of ['Das ist ein Wort.', 'das verstehe ich nicht.', 'Die Stadt ist groß.', 'der', 'die meisten', 'Kennst du die Stadt?', 'die Umwelt schützen']) assert.equal(articleText(s),s);
  assert.equal(articleText({term:'Das Beispiel',grammar:'Cümle'}),'Das Beispiel');
  assert.equal(articleText('das Wort (z. B. die Frau / der Mann)').match(/class="article/g)?.length,1);
  assert.equal(articleText('der Mann / die Frau').match(/class="article/g)?.length,2);
  assert.equal(articleText({term:'das Studium unterbrechen / die Unterbrechung des Studiums',grammar:'Fiil / İsim'}).match(/class="article/g)?.length,1);
  assert.match(articleText({term:'der Bedarf an + D',grammar:'İsim'}),/class="article der"/);
});
test('İki temada üç artikelin zemin ve kart kontrastı en az 4,5:1',()=>{
  const css=readFileSync(new URL('../schatz.css',import.meta.url),'utf8');
  const L=hex=>{
    const [r,g,b]=hex.match(/../g).map(v=>parseInt(v,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
    return .2126*r+.7152*g+.0722*b;
  };
  for(const [fg,bg] of [[['1D4ED8','B91C1C','047857'],['FFFFFF','F6F7F9']],[['93C5FD','FCA5A5','6EE7B7'],['1B1D25','121318']]]) {
    fg.forEach((hex,i)=>{
      assert.ok(css.includes('--'+['der','die','das'][i]+':#'+hex));
      for(const surface of bg){
        const [low,high]=[L(hex),L(surface)].sort((a,b)=>a-b);
        assert.ok((high+.05)/(low+.05)>=4.5);
      }
    });
  }
});
test('Telaffuz yalnızca yerel bir Almanca ses seçer ve durdurulabilir',()=>{
  const button={setAttribute(){},removeAttribute(){}};
  const alerts=[],audio=[];
  const local={lang:'de-DE',localService:true};
  const list=[{lang:'de-DE',localService:false},{lang:'en',localService:true}];
  globalThis.speechSynthesis={getVoices:()=>list,speak:u=>audio.push(u),cancel:()=>audio.push(null)};
  globalThis.SpeechSynthesisUtterance=class {constructor(s){this.text=s;}};
  try {
    const speak=()=>pronounce({term:'Wort',article:'das'},button,s=>alerts.push(s));
    speak();
    assert.equal(alerts.length,1);
    assert.equal(audio.length,0);
    list.push(local);
    speak();
    assert.equal(audio[0].voice,local);
    assert.equal(audio[0].text,'das Wort');
    stopSpeaking();
    assert.equal(audio[1],null);
  } finally {
    delete globalThis.speechSynthesis;
    delete globalThis.SpeechSynthesisUtterance;
  }
});
