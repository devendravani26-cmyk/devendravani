import {useLayoutEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import type {Props} from './Writing'
import {ImageSlot} from './ImageSlot'
import './blank.css'

type Block={
 id:string;kind:'Headline'|'Text'|'Photo';x:number;y:number;w:number;h:number
 text:string;size:number;font:string;color:string;columns:number;align:'left'|'center'|'right'|'justify'
}
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,Math.round(n)))
const height=710
export function BlankCanvas(p:Props){
 const key='ns-blank-blocks-'+p.page
 const [blocks,setBlocks]=useState<Block[]>(()=>JSON.parse(localStorage.getItem(key)||'[]'))
 const [active,select]=useState('')
 const [error,setError]=useState('')
 const canvas=useRef<HTMLDivElement>(null)
 const b=blocks.find(item=>item.id===active)
 const bottom=Math.max(0,...blocks.map(item=>item.y+item.h))
 function save(next:Block[]){
  setBlocks(next)
  try{localStorage.setItem(key,JSON.stringify(next));setError('')}
  catch{setError('Unable to save this layout. Browser storage is full.')}
 }
 function change(id:string,patch:Partial<Block>){
  save(blocks.map(item=>item.id===id?{...item,...patch}:item))
 }
 function choose(id:string){select(id);p.select('')}
 function add(kind:Block['kind']){
  const title=kind==='Headline',w=canvas.current!.clientWidth
  const h=title?64:160
  const width=title?w:Math.floor(w/2)-5
  const xs=[0,...blocks.map(v=>v.x+v.w+5)]
  const ys=[5,...blocks.map(v=>v.y+v.h+5)].sort((a,b)=>a-b)
  const slot=ys.flatMap(y=>xs.map(x=>({x,y}))).find(({x,y})=>
   x+width<=w&&y+h<=height&&blocks.every(v=>
    x>=v.x+v.w||x+width<=v.x||y>=v.y+v.h||y+h<=v.y))
  if(!slot){setError('Make room for this block or add a page.');return}
  const id=crypto.randomUUID()
  save([...blocks,{id,kind,...slot,w:width,h,
   text:'',size:title?28:11,font:'Noto Sans Devanagari',color:'#171717',columns:1,align:title?'center':'justify'}])
  p.retain()
  choose(id)
 }
 useLayoutEffect(()=>{
  if(p.selected||!p.controls)select('')
 },[p.selected,p.controls])
 useLayoutEffect(()=>{
  const nodes=canvas.current!.querySelectorAll<HTMLElement>('.blank-copy')
  function check(){nodes.forEach(n=>n.dataset.overflow=String(n.scrollHeight>n.clientHeight||n.scrollWidth>n.clientWidth))}
  check()
  document.fonts.ready.then(check)
 },[blocks])
 function handle(item:Block,resize:boolean){
  return <button className={'blank-handle '+(resize?'resize':'move')} aria-label={resize?'Resize block':'Move block'}
   onPointerDown={e=>{
    e.preventDefault()
    choose(item.id)
    const el=e.currentTarget,area=canvas.current!,width=area.clientWidth
    const scale=area.getBoundingClientRect().width/width
    const x=e.clientX,y=e.clientY
    el.setPointerCapture(e.pointerId)
    el.onpointermove=ev=>{
     const dx=(ev.clientX-x)/scale,dy=(ev.clientY-y)/scale
     change(item.id,resize?{w:clamp(item.w+dx,60,width-item.x),h:clamp(item.h+dy,32,height-item.y)}
      :{x:clamp(item.x+dx,0,width-item.w),y:clamp(item.y+dy,0,height-item.h)})
    }
    el.onlostpointercapture=()=>{el.onpointermove=null}
   }}>{resize?'↘':'✥'}</button>
 }
 return <div className="blank-canvas" ref={canvas} style={{height:bottom?bottom+5:0}} onClick={e=>e.stopPropagation()}>
 {blocks.map(item=><div key={item.id} className={'blank-block'+(item===b?' active':'')}
  style={{left:item.x,top:item.y,width:item.w,height:item.h}} onClick={()=>choose(item.id)}>
  {item.kind==='Photo'?<ImageSlot src={p.images[item.id]} onChange={src=>p.upload(item.id,src)}/>:
   <div className="blank-copy" data-kind={item.kind} style={{fontFamily:item.font,fontSize:item.size,fontWeight:item.kind==='Headline'?900:400,
    color:item.color,textAlign:item.align,columnCount:item.columns}}>{item.text}</div>}
  {handle(item,false)}{handle(item,true)}
 </div>)}
 {p.controls&&createPortal(<div className="write-settings blank-settings" onClick={e=>e.stopPropagation()}>
 {(['Headline','Text','Photo'] as const).map(kind=><button key={kind} onClick={()=>add(kind)}>+ {kind}</button>)}
 {b&&<><button onClick={()=>select('')}>Done</button>
 <label className="wide">Block<select value={b.id} onChange={e=>choose(e.target.value)}>{blocks.map((v,i)=><option key={v.id} value={v.id}>{i+1} · {v.kind}</option>)}</select></label>
 {b.kind!=='Photo'&&<>
 <label className="wide">{b.kind}<textarea rows={5} value={b.text} onChange={e=>change(b.id,{text:e.target.value})}/></label>
 <label>Font<select value={b.font} onChange={e=>change(b.id,{font:e.target.value})}>{['Noto Sans Devanagari','Noto Serif Devanagari','Arial','Georgia','serif'].map(f=><option key={f}>{f}</option>)}</select></label>
 <label>Size · {b.size}px<input type="range" min="7" max="72" value={b.size} onChange={e=>change(b.id,{size:+e.target.value})}/></label>
 <label>Align<select value={b.align} onChange={e=>change(b.id,{align:e.target.value as Block['align']})}>{['left','center','right','justify'].map(a=><option key={a}>{a}</option>)}</select></label>
 <label>Columns<select value={b.columns} onChange={e=>change(b.id,{columns:+e.target.value})}>{[1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select></label>
 <label>Color<input type="color" value={b.color} onChange={e=>change(b.id,{color:e.target.value})}/></label>
 </>}
 <button onClick={()=>{save(blocks.filter(v=>v!==b));select('');if(p.images[b.id])p.upload(b.id,'')}}>Delete block</button></>}
 {error&&<span role="alert" className="wide">{error}</span>}
 </div>,p.controls)}
 </div>
}
