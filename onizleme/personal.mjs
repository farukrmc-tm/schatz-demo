import {lengths} from './modes.mjs';
import {formats} from './classic.mjs';
import {esc,dialogShell} from './ui.mjs';

const option=(key,name,selected)=>`<option value="${esc(key)}" ${key===selected?'selected':''}>${esc(name)}</option>`;
const options=(obj,v)=>Object.entries(obj).map(([key,title])=>option(key,title,v)).join('');
const select=(id,label,obj,v)=>`<label class="form-field">${label}<select id="${id}">${options(obj,v)}</select></label>`;
const check=(id,label,on)=>`<label class="check-row"><input type="checkbox" id="${id}" ${on?'checked':''}>${esc(label)}</label>`;
const text=(id,label,value='',type='text')=>`<label class="form-field">${esc(label)}<input type="${type}" id="${id}" value="${esc(value)}" autocomplete="off"></label>`;
export function createSettings({ctx,modal,showDialog,get}) {
  function show(title,body) {
    showDialog(dialogShell(title,body+'<p role="alert" class="warn" id="warning"></p>'));
    modal.scrollTop=0;
  }
  function settings(mode='cards') {
    const tabs=ctx.view!=='set'?'':select('mode-setting','Bölüm',{cards:'Kartlar',test:'Test',match:'İkili eşleştirme',race:'Kelime yarışı',general:'Genel ve akıllı tekrar'},mode);
    if(mode!=='general') {
      const p=ctx.plans[mode],n=p.choices.length;
      const field=(key,label,values,current)=>Object.keys(values).length<2?'':select('pref-'+key,label,values,String(current)).replace('<select ',`<select data-pref="${key}" `);
      const sizes=Object.fromEntries(lengths.filter(k=>k<n || k===p.size || k==='all')
        .map(k=>[k,k==='all'?'Tümü ('+n+')':k>n?k+' (bu tur '+n+')':k]));
      return show('Ayarlar',tabs+
        (formats[mode]?field('classic',mode==='match'?'Süre':'Çalışma biçimi',{true:mode==='match'?'Süresiz':formats[mode][0],false:formats[mode][1]},p.classic):'')+
        (mode==='match'?'':field('reverse','Yön',{false:'Almanca → Türkçe',true:'Türkçe → Almanca'},p.reverse))+
        (mode==='cards' && n>1?field('shuffle','Kart sırası',{false:'Sırayla',true:'Karıştır'},p.mix):'')+
        (n>5 && (mode!=='match'||p.classic)?field('limit','Tur uzunluğu',sizes,p.size):'')+
        `${p.reason?`<p class="hint">${esc(p.reason)}</p>`:''}<p class="hint">Tercihler otomatik kaydedilir.</p>`);
    }
    const s=ctx.stats;
    show('Ayarlar',tabs+`<div id="general-settings">
      ${text('goal-setting','Günlük hedef · 1–40 kelime',s.goal,'number')}
      ${text('new-setting','Günlük yeni kelime sınırı · 0–40',s.limit,'number')}
      ${select('direction','Yeni kartlar', {de:'Almanca → Türkçe',tr:'Türkçe → Almanca',article:'Artikel',plural:'Çoğul'},s.direction)}
      <p class="hint">Önce süresi gelen kartlar gösterilir. Bu seçim yeni kartlara uygulanır.</p>
      ${select('style','Tema',{light:'Açık',dark:'Koyu',system:'Sistem'},get('schatz:preview:theme')||'light')}
      ${'vibrate' in navigator?check('haptic','Puan verirken hafif titreşim',s.vibrate):''}
      </div>
      <details class="fold"><summary>Yazılım ve tasarım</summary>

        <a class="link" href="vendor/ts-fsrs.LICENSE.txt" target="_blank" rel="noopener">ts-fsrs 5.4.2 · MIT</a><br>
        <a class="link" href="vendor/studydeck.LICENSE.txt" target="_blank" rel="noopener">StudyDeck · MIT</a><br>
        <a class="link" href="assets/OFL.txt" target="_blank" rel="noopener">DM Sans · SIL OFL 1.1</a><br>
        <a class="link" href="assets/Grandstander.OFL.txt" target="_blank" rel="noopener">Grandstander · SIL OFL 1.1</a>
      </details>`);
  }
  return settings;
}
