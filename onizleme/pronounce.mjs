import {pronunciation} from './german.mjs';

// No audio on navigation, grading or reveal. Never use an online synthesis voice.
// Ask the platform to populate its asynchronously loaded voice list before a tap.
try {globalThis.speechSynthesis?.getVoices();} catch { /* Optional system setting. */ }
let current;
export function stopSpeaking() {
  if(!current) return;
  const active=current;
  current=undefined;
  active.button.removeAttribute('aria-busy');
  active.engine.cancel();
}
export function pronounce(word,button,notify) {
  stopSpeaking();
  const unavailable='Telaffuz için cihazına Almanca ses yükle.';
  const engine=globalThis.speechSynthesis;
  const Say=globalThis.SpeechSynthesisUtterance;
  if(!engine || !Say) return notify('Tarayıcın sesli telaffuzu desteklemiyor.');
  let voices;
  try {voices=engine.getVoices().filter(v=>v.localService && /^de([-_]|$)/i.test(v.lang));}
  catch {return notify(unavailable);}
  const voice=voices.find(v=>/^de[-_]DE$/i.test(v.lang))||voices[0];
  if(!voice) return notify(unavailable);
  const utterance=new Say(pronunciation(word));
  utterance.voice=voice;
  utterance.lang=voice.lang;
  utterance.rate=.92;
  current={button,engine,utterance};
  button.setAttribute('aria-busy','true');
  utterance.onend=utterance.onerror=event=>{
    if(current?.utterance!==utterance) return;
    current=undefined;
    button.removeAttribute('aria-busy');
    if(event?.error) notify('Telaffuz başlatılamadı.');
  };
  try {engine.speak(utterance);}
  catch {stopSpeaking();notify('Telaffuz başlatılamadı.');}
}
