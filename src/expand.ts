import type {Region} from './templates'

export function expandStories(grid:HTMLElement,regions:Region[],occupied:boolean[]){
 const nodes=Array.from(grid.children) as HTMLElement[]
 const bounds=regions.map(r=>({...r}))
 function apply(){
  bounds.forEach((b,i)=>{
   const node=nodes[i]
   node.hidden=!occupied[i]&&bounds.some((other,j)=>occupied[j]&&intersects(b,other))
   Object.assign(node.style,{left:b.x/12*100+'%',width:b.w/12*100+'%',top:b.y+'%',height:b.h+'%'})
  })
 }
 function intersects(a:Region,b:Region){
  return a.x<b.x+b.w-.001&&b.x<a.x+a.w-.001&&a.y<b.y+b.h-.001&&b.y<a.y+a.h-.001
 }
 function expand(){
  nodes.forEach((node,i)=>{
   const flow=node.querySelector<HTMLElement>('.story-flow')
   if(!flow||!occupied[i])return
   const b=bounds[i]
   const excess=flow.offsetTop+flow.offsetHeight+7-node.clientHeight
   if(excess<=0||!grid.clientHeight)return
   const others=bounds.filter((_,j)=>j!==i&&occupied[j])
   const candidates:Region[]=[]
   for(const left of [b.x,0,...others.map(o=>o.x+o.w)]){
    if(left>b.x)continue
    for(const right of [b.x+b.w,12,...others.map(o=>o.x)]){
     if(right<b.x+b.w)continue
     const horizontal=others.filter(o=>o.x<right-.001&&o.x+o.w>left+.001)
     const top=Math.max(0,...horizontal.filter(o=>o.y+o.h<=b.y+.001).map(o=>o.y+o.h))
     const bottom=Math.min(100,...horizontal.filter(o=>o.y>=b.y+b.h-.001).map(o=>o.y))
     const candidate={...b,x:left,w:right-left,y:top,h:bottom-top}
     if(!others.some(o=>intersects(o,candidate)))candidates.push(candidate)
    }
   }
   const needed=b.h+excess/grid.clientHeight*100
   const widest=candidates.sort((a,b)=>b.w*b.h-a.w*a.h)[0]
   const best=needed>55&&widest?.w>b.w&&widest.h>=55?widest:candidates.find(c=>c.w===b.w&&c.h>=needed)??widest
   if(!best)return
   if(best.w>b.w+.001){
    b.x=best.x;b.w=best.w
   }else{
    b.h=Math.min(needed,best.h)
    b.y=Math.max(best.y,Math.min(b.y,best.y+best.h-b.h))
   }
   apply()
  })
 }
 apply()
 let frame=0
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(expand)}
 grid.addEventListener('flowchange',schedule,true)
 schedule()
 return ()=>{cancelAnimationFrame(frame);grid.removeEventListener('flowchange',schedule,true)}
}
