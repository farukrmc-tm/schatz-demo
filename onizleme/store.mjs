// Atomic snapshots are separated from word overrides and append-only review events.
// Each tab must present the version it read. A stale writer never replaces newer work.
export function openStore(factory=globalThis.indexedDB,name='schatz-study-preview') {
  return new Promise((resolve,reject)=>{
    const request=factory.open(name,1);
    request.onupgradeneeded=()=>{
      for(const table of ['levels','words','events']) request.result.createObjectStore(table);
    };
    request.onerror=request.onblocked=()=>reject(Error('Depolama açılamadı'));
    request.onsuccess=()=>{
      const db=request.result;
      db.onversionchange=()=>db.close();
      resolve({
        close:()=>db.close(),
        load(id) {
          return new Promise((done,fail)=>{
            const tx=db.transaction(['levels','words']);
            const stats=tx.objectStore('levels').get(id), words=tx.objectStore('words').get(id);
            tx.oncomplete=()=>done({stats:stats.result,words:words.result||[]});
            tx.onabort=()=>fail(tx.error);
          });
        },
        commit(id,revision,stats,words,event) {
          return new Promise((done,fail)=>{
            const tx=db.transaction(['levels','words','events'],'readwrite');
            const table=tx.objectStore('levels'), current=table.get(id);
            let conflict=false;
            current.onsuccess=()=>{
              if((current.result?.revision||0)!==revision) {conflict=true;tx.abort();return;}
              try {
                if(event) tx.objectStore('events').add(event,event.id);
                if(words) tx.objectStore('words').put(words,id);
                table.put({...stats,revision:revision+1},id);
              } catch {tx.abort();}
            };
            tx.oncomplete=()=>done(revision+1);
            tx.onabort=()=>fail(Error(conflict?'Bu seviye başka sekmede değişti. Sayfayı yenile.':'Kaydedilemedi. Boş alanı kontrol edip yeniden dene.'));
          });
        }
      });
    };
  });
}

// Free exercises may queue rapid saves. A planned grade is published to memory only on commit.
export function writer(store,id,stats) {
  let pending=Promise.resolve(),revision=stats.revision||0;
  return (next=stats,words,event)=>{
    const snapshot=structuredClone(next);
    const write=pending.then(async()=>{
      if(!store) throw Error('Cihazda kayıt açılamadı. Tarayıcı depolamasına izin verip sayfayı yenile.');
      revision=await store.commit(id,revision,snapshot,words,event);
      if (next!==stats) {
        for(const k of Object.keys(stats)) if(!(k in snapshot)) delete stats[k];
        Object.assign(stats,snapshot);
      }
      stats.revision=revision;
    });
    pending=write.catch(()=>{});
    return write;
  };
}
