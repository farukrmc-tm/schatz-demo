// Formatting only. Never edit a record, derive its gender or process running prose.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const articles=new Set(['der','die','das']);
const leading=/^(der|die|das)(\s+)(.+)$/iu;
const head=/^(?:[\p{Lu}][\p{L}\p{M}\p{N}()…-]*)(?:\s+\p{Lu}[\p{L}\p{M}-]*)*$/u;
// Add only a layout break, preserving the original spelling and textContent.
const headword=s=>esc(s).replace(/\/(?=\p{Lu})/gu,'/<wbr>');
const annotated=/^(?:[-–¨\p{L}]+(?:\/[-–¨\p{L}]+)?|die \p{Lu}[\p{L}-]*)$/u;

export function termText(word) {
  const raw=word.term??word.de??'';
  return articles.has(word.article) && raw && !/^(der|die|das)(?:\s|$)/iu.test(raw.trim()) ? word.article+' '+raw : raw;
}
export function article(value) {
  const key=value.toLowerCase();
  return articles.has(key)?`<span class="article ${key}">${esc(value)}</span>`:esc(value);
}

// Dictionary entries may contain variants, parenthesised usage and plural suffixes.
// Only the start of a headword is eligible. Never scan an example for articles.
function segment(raw,explicit,nominal) {
  const match=leading.exec(raw);
  if(!match) return headword(raw);
  const [,prefix,space,rest]=match;
  const core=rest.split(/\s+\(/u,1)[0];
  const [name,plural,...other]=core.split(/,\s*/u);
  const pluralName=/^…[\p{L}-]+$/u.test(name) && rest.includes('(Pl.)');
  const variants=/^[\p{Ll}…]+(?:\/[\p{Ll}…]+)+ \p{Lu}[\p{L}\p{M}]+$/u.test(name);
  const single=pluralName || variants || head.test(name) || /^\p{Lu}[\p{L}\p{M}-]*(?:\s+\p{Ll}[\p{L}\p{M}-]+)?$/u.test(name) && /\(Pl\.\)$/u.test(rest);
  const phrase=nominal && /^[\p{L}\p{M}\p{N}…/+ -]+$/u.test(name) && /\p{Lu}/u.test(name);
  if(!explicit && (!single && !phrase || (!nominal && (other.length || plural!==undefined && !annotated.test(plural))))) return esc(raw);
  const tail=rest.slice(name.length);
  const inflection=plural && !other.length && annotated.test(plural);
  return article(prefix)+space+headword(name)+(tail?`<span class="notation${inflection?' plural':''}">${esc(tail)}</span>`:'');
}

export function articleText(word) {
  const w=typeof word==='string'?{term:word}:word;
  const text=termText(w);
  const kinds=(w.grammar||'').split(/\s+\/\s+/u);
  let kind=0;
  const nominal=()=>/^(İsim|Nomen|Substantiv)\b/iu.test(kinds[kind]||'');
  if(!nominal() && /^(Fiil|Verb|Satz|Cümle|Pronomen|Zamir|Kalıp)\b/iu.test(w.grammar||'') && !w.grammar.includes('/')) return esc(text);
  // Group alternatives only at top level, so a note in parentheses stays plain.
  let result='',start=0,depth=0;
  for(const m of text.matchAll(/[()]|\s+(?:=|\/|→)\s+/gu)) {
    if(m[0]==='(') depth++;
    else if(m[0]===')') depth=Math.max(0,depth-1);
    else if(!depth) {
      result+=segment(text.slice(start,m.index),!start && articles.has(w.article),nominal())+m[0];
      if(m[0].trim()==='/' && kind+1<kinds.length) kind++;
      start=m.index+m[0].length;
    }
  }
  return result+segment(text.slice(start),!start && articles.has(w.article),nominal());
}
export function pronunciation(word) {
  const text=termText(word);
  const first=text.split(/\s+(?:=|\/|\()/u,1)[0].split(',')[0];
  return (leading.test(first)?first:text.split(/\s+\(/,1)[0]).trim();
}
export function notes(w,{plural=true}={}) {
  const parts=[plural && w.plural && !w.term.includes(', '+w.plural)?'Çoğul · '+w.plural:'',
    w.present,w.past,w.perfect,w.prefix].filter(Boolean);
  return `${parts.length?`<small>${parts.map(esc).join(' · ')}</small>`:''}
    ${w.exampleDe?`<p lang="de">${esc(w.exampleDe)}</p>`:''}
    ${[w.exampleTr,w.note].filter(Boolean).map(s=>`<small>${esc(s)}</small>`).join('')}`.trim();
}
