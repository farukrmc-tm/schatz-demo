// One import namespace per course. External IDs are data, never object keys or DOM IDs.
export const fields = {
  de:'Almanca', tr:'Türkçe', article:'Artikel', plural:'Çoğul', grammar:'Tür',
  present:'Präsens', past:'Präteritum', perfect:'Perfekt', prefix:'Ayrılabilir ön ek',
  exampleDe:'Örnek (Almanca)', exampleTr:'Örnek (Türkçe)', level:'Seviye',
  group:'Kategori', note:'Not', external:'Kaynak kimliği', target:'Cümledeki hedef',
  alternatives:'Kabul edilen yazımlar (| ile ayır)'
};
const names = Object.keys(fields);
const aliases = [
  'almanca de deutsch german wort kelime term word', 'turkce tr turkish anlam definition ceviri',
  'artikel article', 'cogul plural', 'tur wortart grammar', 'praesens prasens present',
  'praeteritum prateritum past', 'perfekt perfect', 'ayrilabilironek onek prefix',
  'ornekde examplede beispiel', 'ornektr exampletr', 'seviye level niveau', 'kategori konu category group',
  'not note notes', 'id kimlik external', 'hedef target', 'alternatif alternatifler alternatives'
];
const headerKey = s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/ı/g,'i').replace(/[^a-z]/g,'');
const header = s=>names[aliases.findIndex(list=>list.split(' ').includes(headerKey(s)))];
const normalize = s=>String(s??'').normalize('NFC').trim().replace(/\s+/gu,' ');
export const uid = ()=>crypto.randomUUID();

function parse(text,sep) {
  const rows=[];
  let line=1, start=1, cells=[], value='', quoted=false, closed=false, error='';
  function finish() {
    cells.push(value.trim());
    if (cells.some(Boolean)||cells.length>1||error) rows.push({line:start,cells,error});
    cells=[]; value=''; closed=false; error='';
    start=line+1;
  }
  for (let i=0;i<text.length;i++) {
    const c=text[i];
    if (quoted) {
      if (c==='"') {
        if (text[i+1]==='"') {value+='"'; i++;}
        else {quoted=false;closed=true;}
      } else {value+=c;if(c==='\n') line++;}
    } else if (c==='\n') {finish();line++;}
    else if (c===sep) {cells.push(value.trim());value='';closed=false;}
    else if (c==='"' && !value.trim() && !closed) {value='';quoted=true;}
    else {
      if (closed && c.trim()) error='Tırnaktan sonra ayırıcı bekleniyor';
      value+=c;
    }
  }
  if (quoted) error='Kapanmamış tırnak';
  finish();
  return rows;
}

export function readTable(raw,separator='auto',withHeader='auto') {
  const text=raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  const best=['\t',';',','].map(sep=>{
    const rows=parse(text,sep);
    const first=rows[0]?.cells||[];
    return {sep,rows,score:first.filter(header).length*100+Math.min(first.length,50)};
  }).sort((a,b)=>b.score-a.score)[0];
  // A German source line can already contain a comma and a plural suffix.
  const notation=best.sep===',' && best.rows.some(r=>r.cells[1]?.match(/^[-–¨]/u)) &&
    !best.rows[0]?.cells.some(c=>header(c)==='de');
  const sep=separator==='auto'?(notation?'':best.sep):separator;
  const rows=best.sep===sep?best.rows:parse(text,sep);
  const first=rows[0]?.cells||[];
  const titled=withHeader==='yes' || (withHeader==='auto' && first.some(v=>header(v)==='de'));
  if (titled) rows.shift();
  const width=rows.reduce((n,r)=>Math.max(n,r.cells.length),first.length);
  const used=new Set();
  const columns=Array.from({length:width},(_,i)=>{
    const title=titled && first[i] || 'Sütun '+(i+1);
    let key=titled?header(title):names[i];
    if (used.has(key)) key=undefined;
    used.add(key);
    return {title,key:key||''};
  });
  return {sep,titled,columns,rows,width:first.length};
}

export function mapRow(row,columns) {
  const entry={}, extra=[];
  columns.forEach(({key,title},i)=>{
    const value=row.cells[i]||'';
    if (key) entry[key]=value;
    else extra.push([title,value]);
  });
  if (extra.length) entry.extra=extra;
  return entry;
}
const fingerprint = w=>JSON.stringify([...names.filter(k=>k!=='external').map(k=>w[k]||''),w.extra||[]]);
export function planImport(table,words,decisions=new Map()) {
  const keys=table.columns.map(c=>c.key).filter(Boolean);
  if (!keys.includes('de') || new Set(keys).size!==keys.length)
    throw Error('Almanca sütununu seç. Her alanı yalnızca bir sütuna bağla.');
  const exact=new Map(), source=new Map(), similar=new Map(), claimed=new Set();
  function index(w) {
    exact.set(fingerprint(w),w);
    if (w.external) source.set(w.external,w);
    const key=normalize(w.de);
    if(!similar.has(key)) similar.set(key,[]);
    similar.get(key).push(w);
  }
  words.forEach(index);
  return table.rows.map(row=>{
    const value=mapRow(row,table.columns);
    const choice=decisions.get(row.line);
    const result={line:row.line,value};
    if (choice==='skip') return {...result,status:'skip'};
    const error=row.error || (!row.fixed && row.cells.length>table.width?'Fazla sütun':'') ||
      (!value.de?'Almanca eksik':'') ||
      (value.article && !['der','die','das'].includes(value.article)?'Artikel geçersiz':'');
    if (error) return {...result,status:'error',error};
    const candidates=similar.get(normalize(value.de))||[];
    let old=value.external?source.get(value.external):exact.get(fingerprint(value));
    if (!old && !value.external && !choice && candidates.length)
      return {...result,status:'ambiguous',candidates:candidates.filter(w=>!w.pending)};
    if (choice && !['new','sense'].includes(choice)) old=words.find(w=>w.id===choice);
    if (old && (old.pending || claimed.has(old.id))) {
      if (!old.pending || fingerprint(old)!==fingerprint(value))
        return {...result,status:'error',error:'Aynı kimlik birden fazla satırda'};
      return {...result,status:'duplicate'};
    }
    if (old) {
      const merged={...old,...Object.fromEntries(Object.entries(value).filter(([,v])=>!!v))};
      if (value.extra) merged.extra=[...(old.extra||[]).filter(([k])=>!value.extra.some(([name])=>k===name)),...value.extra];
      if (fingerprint(old)===fingerprint(merged)) return {...result,status:'duplicate'};
      claimed.add(old.id);
      return {...result,status:'update',id:old.id,old,value:merged,newSense:choice==='sense'};
    }
    index({...value,pending:true});
    return {...result,status:'add'};
  });
}

export function importChanges(plan) {
  if (plan.some(r=>['error','ambiguous'].includes(r.status))) throw Error('İşaretlenen satırları düzelt veya atla.');
  return plan.filter(r=>['add','update'].includes(r.status)).map(r=>{
    const {term,definition,query,pending,...data}=r.value;
    return {...data,id:r.id||'local-'+uid(),...(r.newSense?{sense:uid()}:{})};
  });
}

// Read only an explicitly provided article and a single headword, never infer a plural.
export function noun(w) {
  const text=(w.term||w.de).trim();
  const match=/^(der|die|das) (\p{Lu}[\p{L}\p{M}-]+)(?:,\s*([-–¨\p{L}]+))?$/u.exec(text);
  const article=w.article||match?.[1];
  const stem=match?.[2] || (/^[\p{L}\p{M}-]+$/u.test(text)?text:'');
  const plural=w.plural||match?.[3];
  return {article:stem && article,stem,plural:stem && plural};
}

export function gap(w) {
  const sentence=w.exampleDe;
  const target=w.target||w.term;
  if (!target || !sentence || sentence.trim()===target) return;
  const i=sentence.indexOf(target);
  if (i<0 || sentence.indexOf(target,i+1)>=0) return;
  const end=i+target.length;
  if (/[\p{L}\p{M}\d]/u.test((sentence[i-1]||'')+(sentence[end]||''))) return;
  return {prompt:sentence.slice(0,i)+' _____ '+sentence.slice(end),answer:target};
}

export function exercises(words,kind) {
  const pool=[], answers=new Map();
  for(const w of words) {
    const {article,stem,plural}=noun(w);
    const pair=kind==='gap'?gap(w):kind==='write'?{prompt:w.tr,answer:w.term}:
      {prompt:stem,answer:kind==='article'?article:plural};
    if (!pair?.prompt || !pair.answer) continue;
    const variants=[pair.answer];
    if (kind==='write'||(kind==='gap' && pair.answer===w.term))
      variants.push(...(w.alternatives||'').split('|').map(s=>s.trim()).filter(Boolean));
    const key=normalize(pair.prompt);
    if (!answers.has(key)) answers.set(key,new Set());
    answers.get(key).add(normalize(pair.answer));
    pool.push({...pair,variants,w,key});
  }
  return pool.filter(p=>answers.get(p.key).size===1);
}
export function checkText(input,variants) {
  const actual=normalize(input);
  const correct=variants.some(s=>normalize(s)===actual);
  const expected=[...normalize(variants[0])], letters=[...actual];
  let i=0;
  while (i<expected.length && expected[i]===letters[i]) i++;
  return {correct,at:i+1,expected:expected[i]||'son',received:letters[i]||'son'};
}
