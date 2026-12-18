import {useLayoutEffect,useRef,type CSSProperties,type ReactNode} from 'react'
import type {Part,Report} from './pagination'

interface Props {
 story:Part; page:number; report:Report; style:CSSProperties; photo:ReactNode; filled:boolean; columns:number
}

export function StoryFlow({story,page,report,style,photo,filled,columns}:Props){
 const ref=useRef<HTMLDivElement>(null)
 const body=story.body
 useLayoutEffect(()=>{
  const root=ref.current!
  const section=root.closest('section')!
  const copy=root.querySelector<HTMLElement>('.flow-text')!
  let disposed=false
  function arrange(){
   if(disposed||!root.clientWidth)return
   const width=root.clientWidth
   const available=Math.max(0,section.clientHeight-root.offsetTop-7)
   const gap=6
   const line=parseFloat(getComputedStyle(copy).lineHeight)
   const count=columns
   const col=(width+gap)/count-gap
   const span=Math.max(1,Math.floor(count/2))
   const start=Math.floor((count-span)/2)
   const picWidth=span*(col+gap)-gap
   const maxLines=Math.floor(available/line)
   const rows=filled?Math.max(1,Math.min(maxLines,Math.ceil(Math.min(picWidth*.68,available*.53)/line))):0
   const pic=root.querySelector<HTMLElement>('.image-slot')
   if(pic&&!filled)pic.removeAttribute('style')
   if(pic&&filled)Object.assign(pic.style,{width:picWidth+'px',left:start*(col+gap)+'px',height:Math.max(1,rows*line-4)+'px'})
   const words=body.match(/\s+|\S+\s*/gu)||[]
   const probe=document.createElement('div')
   probe.style.cssText='position:absolute;visibility:hidden;pointer-events:none;width:'+col+'px;top:0;left:0'
   copy.replaceChildren(probe)
   function distribute(lines:number,render=false){
    let at=0
    for(let i=0;i<count;i++){
     const skip=i>=start&&i<start+span?rows:0
     const room=(lines-skip)*line
     let lo=at,hi=Math.min(words.length,at+Math.ceil(col*lines))
     while(lo<hi){
      const mid=Math.ceil((lo+hi)/2)
      probe.textContent=words.slice(at,mid).join('')
      if(probe.offsetHeight<=room+.5)lo=mid
      else hi=mid-1
     }
     if(render){
      const block=document.createElement('div')
      block.style.cssText='position:absolute;left:'+i*(col+gap)+'px;top:'+skip*line+'px;width:'+col+'px'
      block.textContent=words.slice(at,lo).join('')
      copy.append(block)
     }
     at=lo
    }
    return at
   }
   let low=rows,high=maxLines
   if(distribute(high)===words.length){
    while(low<high){const mid=Math.floor((low+high)/2);if(distribute(mid)===words.length)high=mid;else low=mid+1}
   }
   const end=distribute(high,true)
   probe.remove()
   root.style.height=Math.ceil(high*line)+'px'
   root.dataset.columns=String(count)
   report(story,page,words.slice(0,end).join('').length)
   section.dispatchEvent(new Event('flowchange'))
  }
  const observer=new ResizeObserver(arrange)
  observer.observe(section)
  observer.observe(section.querySelector('h2')!)
  const author=section.querySelector('.press-author')
  if(author)observer.observe(author)
  arrange()
  document.fonts.ready.then(arrange)
  return()=>{disposed=true;observer.disconnect()}
 },[body,story.id,story.sourceIndex,story.sourcePage,story.slot,story.headline,story.author,columns,filled,JSON.stringify(style),page,report])
 return <div ref={ref} className={'story-flow '+(filled?'with-photo':'without-photo')}><div className="press-copy flow-text" style={style}/>{photo}</div>
}
