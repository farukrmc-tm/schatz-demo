import {fields,uid,readTable,planImport,importChanges} from './vocab.mjs';
import {lengths} from './modes.mjs';
import {formats} from './classic.mjs';
import {esc,dialogShell} from './ui.mjs';

const option=(key,name,selected)=>`<option value="${esc(key)}" ${key===selected?'selected':''}>${esc(name)}</option>`;
const options=(obj,v)=>Object.entries(obj).map(([key,title])=>option(key,title,v)).join('');
const select=(id,label,obj,v)=>`<label class="form-field">${label}<select id="${id}">${options(obj,v)}</select></label>`;
const button=(a,label,id='',css='primary wide')=>`<button data-a="${a}" data-id="${esc(id)}" class="${css}">${label}</button>`;
const check=(id,label,on)=>`<label class="check-row"><input type="checkbox" id="${id}" ${on?'checked':''}>${esc(label)}</label>`;
const text=(id,label,value='',type='text')=>`<label class="form-field">${esc(label)}<input type="${type}" id="${id}" value="${esc(value)}" autocomplete="off"></label>`;
const status={add:'Yeni',duplicate:'Aynı',update:'Güncelle',ambiguous:'Eşleştir',error:'Hatalı',skip:'Atla'};
const value=id=>document.getElementById(id)?.value?.trim()||'';
const checked=id=>document.getElementById(id)?.checked;
const fieldKeys=Object.keys(fields).filter(k=>k!=='external');

export function personal({ctx,modal,showDialog,closeDialog,update,theme,get}) {
  let table, plan, decisions, raw, editing, busy=false, page=0, checkedCollections, sense;
  function show(title,body) {
    showDialog(dialogShell(title,body+'<p role="alert" class="warn" id="warning"></p>'));
    modal.scrollTop=0;
  }
  function edit(w={},back=false) {
    if (!back) {
      checkedCollections=ctx.stats.collections.filter(c=>c.ids.includes(w.id)).map(c=>c.id);
      sense=false;
    }
    editing=w;
    const row=k=>['note','exampleDe','exampleTr'].includes(k)?
      `<label class="form-field">${fields[k]}<textarea id="v-${k}">${esc(w[k])}</textarea></label>`:
      text('v-'+k,fields[k]+(k==='de'?' *':''),w[k]);
    show(w.id?'Kelimeyi düzenle':'Kelime ekle',`
      ${row('de')}${row('tr')}
      <details class="fold"><summary>Ayrıntılar ve not</summary>${fieldKeys.slice(2).map(row).join('')}</details>
      ${w.id?check('new-sense','Anlam değişti, yeni kartla başla',sense):''}
      ${ctx.stats.collections.length?'<h3>Koleksiyonlar</h3>'+ctx.stats.collections.map(c=>check('c-'+c.id,c.name,checkedCollections.includes(c.id))).join(''):''}
      ${button('store-word','Kaydet')}${button('collection','Yeni koleksiyon oluştur','','link')}`);
    document.querySelector('#v-de').focus();
  }
  function formWord() {
    return {...editing,...Object.fromEntries(fieldKeys.map(k=>[k,value('v-'+k)]))};
  }
  function upload() {
    show('Kelimelerimi ekle',`<p class="dialog-desc">${ctx.course.label} listesine eklenir. Kelimelerin bu tarayıcıda kalır.</p>
      ${button('add','Tek kelime ekle','','secondary wide')}
      <label class="form-field">CSV veya metin dosyası<input type="file" id="file" accept=".csv,.txt,.tsv,text/plain,text/csv"></label>
      <label class="form-field">Ya da buraya yapıştır<textarea rows="5" id="paste" placeholder="Her satıra bir kelime veya tablo yapıştır.">${esc(raw)}</textarea></label>
      <details class="fold"><summary>Dosya biçimi</summary>
        ${select('delimiter','Ayırıcı',{auto:'Otomatik',semicolon:'Noktalı virgül',comma:'Virgül',tab:'Sekme',single:'Satır başına tek kelime'},'auto')}
        ${select('header','İlk satır',{auto:'Otomatik',yes:'Sütun adları',no:'Kelime'},'auto')}
      </details>
      <a class="link" href="kelimeler.csv" download>Boş CSV şablonunu indir</a>
      ${button('preview','Önizle')}`);
  }
  function preview() {
    plan=planImport(table,ctx.course.all,decisions);
    const counts={};
    for(const row of plan) counts[row.status]=(counts[row.status]||0)+1;
    const summary=Object.entries(status).filter(([k])=>counts[k] || k==='add').map(([k,label])=>label+' '+(counts[k]||0)).join(' · ');
    const blocked=counts.error||counts.ambiguous;
    const rows=plan.slice(page,page+30).map(r=>{
      const issue=r.status==='ambiguous'||r.status==='error';
      const choices={};
      if(r.candidates) {
        choices.new='Ayrı kayıt oluştur';
        for (const w of r.candidates) choices[w.id]='Güncelle · '+(w.article||'')+' '+w.de+' · '+(w.tr||'Anlam eksik');
      }
      if(r.old) choices.sense='Yeni anlam kartıyla güncelle';
      const pick=issue||r.old||decisions.has(r.line)?`<select aria-label="${r.line}. satır için karar" data-decision="${r.line}">
        ${options({'':issue?'Karar ver':'Otomatik',...choices,skip:'Bu satırı atla'},decisions.get(r.line)||'')}</select>`:'';
      return `<div class="import-row"><small>${r.line}. satır · ${status[r.status]}</small>
        <div>${esc(r.value.de)} · ${esc(r.value.tr||'Anlam eksik')}</div>
        ${r.old?`<small>Önceki kayıt · ${esc(r.old.de)} · ${esc(r.old.tr)}</small>`:''}
        ${r.error?`<strong class="warn">${esc(r.error)}</strong>`:''}${pick}
        ${button('fix','Satırı düzenle',r.line,'link')}</div>`;
    }).join('');
    const mapping=table.columns.map((c,i)=>`<label class="form-field">${esc(c.title)}<select data-column="${i}">
      ${options({'':'Ek bilgi olarak sakla',...fields},c.key)}</select></label>`).join('');
    show('İçe aktarma önizlemesi',`<p class="dialog-desc" role="status">${summary}</p>
      <details class="fold"><summary>Sütunlar · ${table.columns.map(c=>fields[c.key]||'Ek bilgi').join(', ')}</summary>${mapping}
        ${button('apply-map','Eşleştirmeyi uygula','','secondary wide')}</details>
      ${!plan.length?'<p>Eklenecek satır bulunamadı.</p>':''}
      ${blocked?'<p class="warn">İşaretli satırları düzelt veya atla.</p>':
        counts.add||counts.update?button('import-ok','Listeye aktar'):''}
      ${button('upload-back','Metni düzenle','','link')}
      ${rows}<div class="title-row">${page?button('prev-page','Önceki','','link'):''}${page+30<plan.length?button('next-page','Sonraki','','link'):''}</div>
      ${button('close','İptal','','secondary wide')}`);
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
        `<p class="hint">${p.reason||p.description}</p><p class="hint">Değişiklikler otomatik kaydedilir.</p>`);
    }
    const s=ctx.stats;
    const skins={klasik:'Klasik',uzay:'Uzay'};
    const active=document.documentElement.dataset.skin;
    const preferred=get('schatz:preview:theme:skin')||'klasik';
    show('Ayarlar',tabs+`<div id="general-settings"><p class="dialog-desc">${ctx.course.label} · Akıllı tekrar</p>
      ${text('goal-setting','Günlük hedef · 1–40 kelime',s.goal,'number')}
      ${text('new-setting','Günlük yeni kelime sınırı · 0–40',s.limit,'number')}
      ${select('direction','Yeni kartlar', {de:'Almanca → Türkçe',tr:'Türkçe → Almanca',article:'Artikel',plural:'Çoğul'},s.direction)}
      <p class="hint">Önce süresi gelen kartlar gösterilir. Bu seçim yeni kartlara uygulanır.</p>
      ${select('skin','Varsayılan görünüm',skins,preferred)}
      ${preferred!==active?`<p class="hint" id="preview-skin">Şu anda ${skins[active]} görünümünü deniyorsun.</p>`:''}
      ${select('style','Tema',{light:'Açık',dark:'Koyu',system:'Sistem'},get('schatz:preview:theme')||'light')}
      ${'vibrate' in navigator?check('haptic','Puan verirken hafif titreşim',s.vibrate):''}
      </div>
      <details class="fold"><summary>Yazılım ve tasarım</summary>
        <p>Schatz · Özgün arayüz ve çizimler</p>
        <a class="link" href="vendor/ts-fsrs.LICENSE.txt" target="_blank" rel="noopener">ts-fsrs 5.4.2 · MIT</a><br>
        <a class="link" href="vendor/studydeck.LICENSE.txt" target="_blank" rel="noopener">StudyDeck · MIT</a><br>
        <a class="link" href="assets/OFL.txt" target="_blank" rel="noopener">DM Sans · SIL OFL 1.1</a><br>
        <a class="link" href="assets/Grandstander.OFL.txt" target="_blank" rel="noopener">Grandstander · SIL OFL 1.1</a>
      </details>`);
  }
  function collection(id,word,back) {
    const c=ctx.stats.collections.find(t=>t.id===id);
    show(c?'Koleksiyonu yeniden adlandır':'Koleksiyon oluştur',
      text('collection-name','Ad',c?.name)+button('save-collection','Kaydet',id)+
      `<input type="hidden" id="member" value="${esc(word)}"><input type="hidden" id="back-edit" value="${back?'1':''}">`);
  }
  async function act(a,id) {
    if(busy) return;
    const {course,stats}=ctx, w=course.all.find(w=>w.id===id);
    const next=structuredClone(stats);
    switch(a) {
      case 'settings':return settings(id);
      case 'add':return edit();
      case 'edit':return edit(w);
      case 'store-word': {
        const entry=formWord();
        if(!entry.de) throw Error('Almanca kelime veya ifade gir.');
        if(entry.article && !['der','die','das'].includes(entry.article)) throw Error('Artikel der, die veya das olmalı.');
        entry.id ||= 'local-'+uid();
        if(checked('new-sense')) entry.sense=uid();
        for (const c of next.collections) {
          c.ids=c.ids.filter(i=>i!==entry.id);
          if(checked('c-'+c.id)) c.ids.push(entry.id);
        }
        return update(next,[entry],'Kelime kaydedildi');
      }
      case 'archive':return update(next,[{...w,archived:!w.archived}],w.archived?'Kelime geri alındı':'Arşive taşındı');
      case 'collection': {
        const back=!!document.querySelector('#v-de');
        if(back) {
          editing=formWord();
          checkedCollections=stats.collections.filter(c=>checked('c-'+c.id)).map(c=>c.id);
          sense=checked('new-sense');
        }
        return collection(id,'',back);
      }
      case 'member':return collection('',id,false);
      case 'save-collection': {
        const name=value('collection-name'),word=value('member'),back=value('back-edit');
        if(!name) throw Error('Bir koleksiyon adı gir.');
        if(next.collections.some(c=>c.id!==id && c.name===name)) throw Error('Bu adı zaten kullandın.');
        if(id) next.collections.find(c=>c.id===id).name=name;
        else next.collections.push({name,id:uid(),ids:word?[word]:[]});
        await update(next,[],'Koleksiyon kaydedildi');
        if(back) {checkedCollections.push(next.collections.at(-1).id);edit(editing,true);}
        return;
      }
      case 'upload':raw='';return upload();
      case 'upload-back':return upload();
      case 'preview': {
        raw=document.querySelector('#paste').value;
        decisions=new Map();page=0;
        table=readTable(raw,({semicolon:';',comma:',',tab:'\t',single:''})[value('delimiter')]??'auto',value('header')||'auto');
        if(!table.columns.length) throw Error('Bir dosya seç veya kelimelerini yapıştır.');
        if(!table.columns.some(c=>c.key==='de')) table.columns[0].key='de';
        return preview();
      }
      case 'apply-map':
        for(const el of modal.querySelectorAll('[data-column]')) table.columns[+el.dataset.column].key=el.value;
        decisions.clear();page=0;return preview();
      case 'prev-page':case 'next-page':page+=a==='prev-page'?-30:30;return preview();
      case 'fix': {
        const row=table.rows.find(r=>r.line===+id);
        return show(id+'. satırı düzenle',table.columns.map(({key,title},i)=>`<label class="form-field">${esc(fields[key]||title)}<textarea id="cell-${i}">${esc(row.cells[i])}</textarea></label>`).join('')+
          button('apply-fix','Düzelt',id)+button('cancel-fix','Önizlemeye dön','','link'));
      }
      case 'cancel-fix':return preview();
      case 'apply-fix': {
        const row=table.rows.find(r=>r.line===+id);
        row.cells=table.columns.map((_,i)=>value('cell-'+i));
        row.error='';row.fixed=true;
        decisions.delete(+id);return preview();
      }
      case 'import-ok': {
        const changes=importChanges(plan);
        await update(next,changes,changes.length+' kayıt işlendi');
        table=plan=raw=undefined;
        return;
      }
    }
  }
  function warn(e) {
    const el=modal.querySelector('#warning');
    if(el) {el.textContent=e.message;el.scrollIntoView?.({block:'nearest'});}
  }
  modal.addEventListener('change',async({target})=>{
    try {
      if(target.id==='file' && target.files.length) {
        const paste=modal.querySelector('#paste');
        paste.value=new TextDecoder('utf-8',{fatal:true}).decode(await target.files[0].arrayBuffer());
      }
      if(target.dataset.decision) {
        decisions.set(+target.dataset.decision,target.value);
        preview();
      }
      if(target.dataset.column) {
        const confirm=modal.querySelector('[data-a="import-ok"]');
        if(confirm) confirm.disabled=true;
      }
    } catch {warn(Error('Dosya okunamadı. UTF-8 metin kullan.'));}
  });
  return async(a,id)=>{
    if(busy) return;
    try {
      const task=act(a,id);
      busy=true;
      await task;
    } catch(e) {warn(e);}
    finally {busy=false;}
  };
}
