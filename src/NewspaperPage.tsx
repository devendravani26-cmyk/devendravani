import {Masthead} from './Masthead'
import {useLayoutEffect} from 'react';
import {StoryFlow} from './StoryFlow';
import {ImageSlot} from './ImageSlot';
import {useRef,useState} from 'react';
import type {CSSProperties} from 'react';
import type {Part,Report} from './pagination';
import type {Typography} from './model';
import type {NewspaperTemplate,Region} from './templates';
import './newspaper.css';
interface Props {template:NewspaperTemplate;title?:string;articles?:(Part|undefined)[];report?:Report;mini?:boolean;page?:number;size?:number;selected?:string;onSelect?:(id:string)=>void;onAssign?:(index:number,id:string)=>void;onAdd?:(index:number)=>void;slotImages?:Record<string,string>;onImageChange?:(regionId:string,src:string)=>void;formatting?:Record<string,Typography>}
export function NewspaperPage({template,title='Davendravani',articles=[],mini=false,report,page=1,size=36,selected,onSelect,onAssign,onAdd,formatting={},slotImages={},onImageChange}:Props){
const style={'--press-accent':template.accent} as CSSProperties;
return <div className={'press-page press-'+template.slug+(mini?' press-mini':'')} style={style}>
<Masthead page={page} section={template.section}/>
<div className="press-grid">{template.regions.map((region,index)=><StoryRegion report={report} page={page} key={template.slug + ":" + page + ":" + region.id} region={region} slotImage={slotImages[region.id]} onImageChange={onImageChange} typography={articles[index]?formatting[articles[index].id]:undefined} article={region.kind==='advertisement'?undefined:articles[index]} index={index} mini={mini} size={size} selected={selected} onSelect={onSelect} onAssign={onAssign} onAdd={onAdd}/>)}</div>
<div className="press-footer"><span>{title}</span><span>{page}</span></div></div>
}
function StoryRegion({region,article,page,report,index,mini,size,selected,onSelect,onAssign,onAdd,typography,slotImage,onImageChange}:{region:Region;article?:Part;page:number;report?:Report;index:number;mini:boolean;size:number;selected?:string;onSelect?:Props['onSelect'];onAssign?:Props['onAssign'];onAdd?:Props['onAdd'];typography?:Typography;slotImage?:string;onImageChange?:Props['onImageChange']}){
const element=useRef<HTMLElement>(null);const[overflow,Overflow]=useState(false);
useLayoutEffect(()=>{
 const node=element.current!
 if(!article||region.kind==='advertisement'){
  Overflow(false)
  return
 }
 function check(){
  Overflow(node.scrollHeight>node.clientHeight+1 || node.scrollWidth>node.clientWidth+1)
 }
 const observer=new ResizeObserver(check)
 observer.observe(node)
 observer.observe(node.querySelector('.story-flow')!)
 node.addEventListener('flowchange',check)
 node.scrollTop=0
 check()
 return ()=>{
  observer.disconnect()
  node.removeEventListener('flowchange',check)
 }
},[article,region,typography,slotImage])
return <section ref={element} data-overflow={overflow&&!!article?'true':undefined} aria-label={region.label} className={'press-region' +(region.boxed?' press-boxed':'')+(region.kind==='advertisement'?' press-advertisement':'')+(article && article.id===selected?' press-selected':'')+(!article?' press-empty':'')} style={{left:`${region.x/12*100}%`,top:`${region.y}%`,width:`${region.w/12*100}%`,height:`${region.h}%`}} onClick={()=>{if(region.kind!=="advertisement")article?onSelect?.(article.id):onAdd?.(index)}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();e.stopPropagation();const id=e.dataTransfer.getData('text/plain');if(id&&!article?.previous&&region.kind!=='advertisement')onAssign?.(index,id)}}>
{article&&report?<><div className="press-category running-label">
 <span>{article.previous?'भाग '+article.sequence+(article.previous===page?'':' · पृष्ठ '+article.previous+' से'):article.category}</span>
 {article.next&&<b>{article.next===page?'आगे भाग '+(article.sequence+1):'शेष पृष्ठ '+article.next+' पर'}</b>}
 </div>
 {article.previous?<h2 className="continued-heading">{article.headline}</h2>:<h2 style={{fontSize:typography?.headlineSize??(region.id==='lead'?size:region.w<=3?15:20),fontFamily:typography?.headlineFont,fontWeight:typography?.weight,color:typography?.color,letterSpacing:typography?.letterSpacing}}>{article.headline}</h2>}
 {article.author&&<div className="press-author">{article.author}</div>}
 <StoryFlow story={article} page={page} report={report}
 columns={article.previous?region.columns:typography?.columns??region.columns}
 filled={!!(slotImage??article.image)}
 photo={article.previous?null:<ImageSlot src={slotImage??article.image} onChange={src=>onImageChange?.(region.id,src)}/>}
 style={{fontFamily:typography?.bodyFont,fontSize:typography?.bodySize,lineHeight:typography?.lineHeight,textAlign:typography?.align,color:typography?.color,letterSpacing:typography?.letterSpacing}}/>
 </>:<><div className="press-slot-label">{region.label}</div><div className="press-placeholder-heading"/>{region.photo&&(mini?<div className="press-photo-placeholder"><span>फोटो</span></div>:<ImageSlot src={slotImage} empty advertisement={region.kind==='advertisement'} onChange={src=>onImageChange?.(region.id,src)}/>)}<div className="press-placeholder-copy" style={{columnCount:region.columns}}>{Array.from({length:Math.max(8,Math.floor(region.h*region.columns/2))},(_,i)=><i key={i}/>)}</div>{!mini&&region.kind!=='advertisement'&&<button className="press-add" onClick={e=>{e.stopPropagation();onAdd?.(index)}}>+ समाचार पेस्ट करें</button>}</>}
</section>
}
