import {shuffle} from './core.mjs?v=38';

export const ratingLabels={known:'Biliyorum',unsure:'Kararsızım',repeat:'Tekrar et'};
export function ratingSummary(ids,ratings={}){
 const result={known:0,unsure:0,repeat:0,new:0};
 for(const id of ids)result[Object.hasOwn(ratingLabels,ratings[id])?ratings[id]:'new']++;
 return result;
}
export function focusIds(ids,ratings={}){return ids.filter(id=>ratings[id]!=='known').sort((a,b)=>({repeat:0,unsure:1}[ratings[a]]??2)-({repeat:0,unsure:1}[ratings[b]]??2));}
export function reviewQueue(ids,ratings={},random=Math.random){
 const weighted=ids.flatMap(id=>Array({repeat:4,unsure:2}[ratings[id]]||1).fill(id));
 const pending=shuffle(weighted,random),result=[];
 while(pending.length){let i=pending.findIndex(id=>id!==result.at(-1));if(i<0)i=0;result.push(pending.splice(i,1)[0]);}
 return result;
}
