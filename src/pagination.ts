import {useCallback,useLayoutEffect,useMemo,useRef,useState} from 'react'
import type {Article} from './model'
import type {NewspaperTemplate} from './templates'

export type Part = Article & {
  sourcePage:number
  sourceIndex:number
  slot:number
  sequence:number
  previous?:number
  next?:number
}
export type Report = (story:Part, page:number, length:number)=>void
type Fit = {text:string; length:number}
type Sheet = (Part|undefined)[]
const key=(story:Part,page:number)=>[story.id,story.sourcePage,story.sourceIndex,page,story.slot].join('/')

// A fit is a boundary in the source string, never a second saved article.
export function usePagination(articles:Article[], layouts:Record<string,string[]>, count:number,
  template:NewspaperTemplate, writing:boolean, images:Record<string,Record<string,string>>) {
  const [fits,setFits]=useState<Record<string,Fit>>({})
  // Batch measurements from each render. Very long stories can span more
  // slots than React permits in one synchronous layout-effect chain.
  const queued=useRef(new Map<string,Fit>())
  const frame=useRef(0)
  useLayoutEffect(()=>()=>{cancelAnimationFrame(frame.current);frame.current=0},[])
  const report=useCallback<Report>((story,page,length)=>{
    queued.current.set(key(story,page),{text:story.body,length})
    if(frame.current)return
    frame.current=requestAnimationFrame(()=>{
      frame.current=0
      const measurements=Array.from(queued.current)
      queued.current.clear()
      setFits(old=>{
        let next=old
        for(const [id,fit] of measurements){
          if(old[id]?.text===fit.text&&old[id].length===fit.length)continue
          if(next===old)next={...old}
          next[id]=fit
        }
        return next
      })
    })
  },[])
  const edition=useMemo(()=>{
    const byId=new Map(articles.map(a=>[a.id,a]))
    const sheets:Sheet[]=Array.from({length:count},(_,p)=>
      (layouts[p+1]||[]).map((id,index)=>{
        const a=byId.get(id)
        if(!a||(!writing&&(!template.regions[index]||template.regions[index].kind==='advertisement')))return
        return {...a,sourcePage:p+1,sourceIndex:index,slot:index,sequence:1}
      }))
    const slots=template.regions.map((r,i)=>({r,i})).filter(({r})=>r.kind!=='advertisement')

    let pending=false,blocked=false
    for(let p=0;p<sheets.length;p++){
      const sheet=sheets[p]
      for(const part of sheet){
        if(!part)continue
        const fit=fits[key(part,p+1)]
        if(!fit||fit.text!==part.body){pending=true;continue}
        if(fit.length>=part.body.length)continue
        // Prevent a no-progress loop for impossible typography or oversized headings.
        if(!fit.length&&part.previous&&(!writing||sheet.find(Boolean)===part)){blocked=true;continue}
        let dest=p+1, index=-1
        if(writing){
          index=sheets[dest]?.length||0
        }else{
          // Start overflow on the following page. Then follow template reading order.
          if(part.previous)dest=p
          for(;dest<=sheets.length;dest++){
            const occupied=images[template.name+':'+(dest+1)]
            index=slots.find(({r,i})=>(dest!==p||i>part.slot)&&!sheets[dest]?.[i]&&!occupied?.[r.id])?.i??-1
            if(index>=0)break
          }
        }
        if(index<0){blocked=true;continue}
        part.next=dest+1
        const target=sheets[dest]??(sheets[dest]=[])
        target[index]={...part,slot:index,sequence:part.sequence+1,previous:p+1,next:undefined,body:part.body.slice(fit.length),image:undefined,author:''}
      }
    }
    return {sheets,pending,blocked}
  },[articles,layouts,count,template,writing,images,fits])
  useLayoutEffect(()=>{
    // Invalidate measurements for deleted stories without persisting fragments.
    const live=new Set(edition.sheets.flatMap((sheet,p)=>sheet.flatMap(a=>a?[key(a,p+1)]:[])))
    setFits(old=>Object.keys(old).every(k=>live.has(k))?old:Object.fromEntries(Object.entries(old).filter(([k])=>live.has(k))))
  },[edition.sheets])
  return {...edition,report}
}
