import type {Typography} from './model';
import type {Region} from './templates';
export function fitTypography(region:Region,headline:string):Typography {
 const width=region.w/12*580;
 const columns=region.columns;
 const headlineSize=Math.max(15,Math.min(region.id==='lead'?36:27,Math.floor(width/(Math.min(headline.length,40)*.48))));
 return {headlineFont:'Noto Sans Devanagari',bodyFont:'Noto Sans Devanagari',headlineSize,bodySize:9,weight:800,align:'justify',lineHeight:1.55,letterSpacing:0,color:'#171717',columns,imageFit:'contain'};
}
