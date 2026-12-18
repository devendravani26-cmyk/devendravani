import {flowBeside} from './flowBeside';
import {useState,useLayoutEffect,useRef} from 'react'
import {ImageSlot} from './ImageSlot'
import type {Article,Typography} from './model'
import './writing.css'

type Options={side:'left'|'right'|'above';width:number;columns:number;headline:number;body:number;caption:string;strap:string;position:number;space:number}
const base:Options={side:'left',width:36,columns:0,headline:0,body:0,caption:'',strap:'',position:50,space:0}
interface Props{
 stories:(Article|undefined)[];title:string;page:number;selected:string
 images:Record<string,string>;formats:Record<string,Typography>
 edit:(a:Article|null,index:number)=>void;select:(id:string)=>void
 upload:(key:string,value:string)=>void;move:(a:number,b:number)=>void
}
export function Writing(p:Props){
 const rows=p.stories.flatMap((story,index)=>story?[{story,index}]:[])
 const [order,setOrder]=useState<number>()
 const [settings,set]=useState<Record<string,Options>>(()=>JSON.parse(localStorage.getItem('ns-writing')||'{}'))
 const page=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  const sheet=page.current!
  const check=()=>sheet.dataset.overflow=String((sheet.firstElementChild as HTMLElement).offsetHeight-(sheet.querySelector<HTMLElement>('.write-settings')?.offsetHeight||0)>942)
  const arrange=()=>{sheet.querySelectorAll<HTMLElement>('.write-layout').forEach(flowBeside);check()}
  arrange()
  sheet.addEventListener('load',arrange,true)
  document.fonts.ready.then(()=>{if(sheet.isConnected)arrange()})
  const observer=new ResizeObserver(check)
  observer.observe(sheet.firstElementChild!)
  check()
  return ()=>{observer.disconnect();sheet.removeEventListener("load",arrange,true)}
 })
 return <div className="press-page writing" ref={page}><div>
 <div className="write-head">{p.title}<small>पृष्ठ {p.page}</small></div>
 {rows.map(({story:a,index},i)=>{
 const key=p.page+'-'+a.id
 const o=settings[key]||base
 function update(patch:Partial<Options>){
 const next={...settings,[key]:{...o,...patch}}
 localStorage.setItem('ns-writing',JSON.stringify(next));set(next)
 }
 const image=p.images[a.id]??a.image
 const fmt=p.formats[a.id]
 const body=o.body||fmt?.bodySize||9
 const side=image&&o.side!=='above'
 const width=side?590*(1-o.width/100)-8:590
 const columns=o.columns||Math.max(1,Math.min(5,Math.ceil(a.body.length/180),Math.floor(width/(body*10))))
 const headline=o.headline||Math.max(16,Math.min(30,Math.floor(width*2.04/Math.max(1,Array.from(a.headline).length*.54))))
 const selected=p.selected===a.id
 return <div className={'write-row '+(selected?'chosen':'')} key={a.id} onClick={()=>p.select(a.id)} onDragOver={e=>e.preventDefault()} onDrop={e=>{if(order!==undefined)p.move(order,index);setOrder(undefined)}}>
 <div className="write-tools">
 <button draggable onDragStart={()=>setOrder(index)} onDragEnd={()=>setOrder(undefined)} title="Drag to reorder">⠿</button>
 <button disabled={!i} onClick={()=>p.move(index,rows[i-1].index)}>↑</button>
 <button disabled={i===rows.length-1} onClick={()=>p.move(index,rows[i+1].index)}>↓</button>
 <button onClick={()=>p.edit(a,index)}>Edit story</button>
 <button onClick={()=>update({...base,caption:o.caption,strap:o.strap})}>Auto layout</button>
 </div>
 <div key={a.body} className={'write-layout '+o.side} style={{gridTemplateColumns:side?(o.side==='left'?o.width+'% 1fr':'1fr '+o.width+'%'):'1fr',paddingBlock:o.space}}>
 {image&&<figure><ImageSlot src={image} onChange={src=>p.upload(a.id,src)}/>{o.caption&&<figcaption>{o.caption}</figcaption>}</figure>}
 <div className="write-text">
 {o.strap&&<div className="strap">{o.strap}</div>}
 <h2 style={{fontSize:headline,fontWeight:fmt?.weight||900,fontFamily:fmt?.headlineFont,color:fmt?.color}}>{a.headline}</h2>
 <div className="write-copy" style={{columnCount:columns,fontSize:body,fontFamily:fmt?.bodyFont,textAlign:fmt?.align,lineHeight:fmt?.lineHeight,color:fmt?.color,letterSpacing:fmt?.letterSpacing}}>{a.author&&<b>{a.author} । </b>}<span>{a.body}</span></div>
 </div><div className="write-copy write-tail" style={{columnCount:o.columns||Math.min(6,Math.floor(590/(body*10))),fontSize:body,fontFamily:fmt?.bodyFont,textAlign:fmt?.align,lineHeight:fmt?.lineHeight,color:fmt?.color,letterSpacing:fmt?.letterSpacing}}/></div>
 {selected&&<div className="write-settings">
 <label>Columns<select value={o.columns} onChange={e=>update({columns:+e.target.value})}>{[0,1,2,3,4,5,6].map(n=><option value={n} key={n}>{n||'Auto ('+columns+')'}</option>)}</select></label>
 <label>Headline<input type="range" min="12" max="48" value={headline} onChange={e=>update({headline:+e.target.value})}/></label>
 <label>Body<input type="range" min="7" max="18" step=".5" value={body} onChange={e=>update({body:+e.target.value})}/></label>
 <label>Spacing<input type="range" min="0" max="30" value={o.space} onChange={e=>update({space:+e.target.value})}/></label>
 {image?<><label>Photo position<select value={o.side} onChange={e=>update({side:e.target.value as Options['side']})}><option value="left">Left</option><option value="right">Right</option><option value="above">Above</option></select></label>
 <label>Photo width<input type="range" min="20" max="55" disabled={!side} value={o.width} onChange={e=>update({width:+e.target.value})}/></label>
 <label>Caption<input value={o.caption} onChange={e=>update({caption:e.target.value})}/></label></>:<ImageSlot onChange={src=>p.upload(a.id,src)}/>}
 <label>Top line<input value={o.strap} onChange={e=>update({strap:e.target.value})}/></label>
 </div>}
 </div>})}
 </div><button className="button write-add" onClick={()=>p.edit(null,p.stories.length)}>+ Paste news</button>
 <div className="flow-alert">Page full. Move a story to another page before export.</div></div>
}
