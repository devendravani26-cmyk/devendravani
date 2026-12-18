export interface Typography {headlineFont:string;bodyFont:string;headlineSize:number;bodySize:number;weight:number;align:'left'|'center'|'right'|'justify';lineHeight:number;letterSpacing:number;color:string;columns:number;imageFit:'contain'|'cover'}
export interface Article {id:string; headline:string; body:string; category:string; priority:string; status:string; author:string; image?:string}
export const seed:Article[]=[];
export function compose(articles:Article[]){const rank=['Breaking','Important','Normal','Low'];return articles.filter(a=>a.status==='Approved').sort((a,b)=>rank.indexOf(a.priority)-rank.indexOf(b.priority)||a.id.localeCompare(b.id)).map(a=>a.id)}
