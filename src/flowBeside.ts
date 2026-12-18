// Measure the actual rendered columns. Only the view is split, never the source.
export function flowBeside(layout:HTMLElement,full:string,available:number){
 const copy=layout.querySelector<HTMLElement>('.write-copy')!
 const tail=layout.querySelector<HTMLElement>('.write-tail')!
 const figure=layout.querySelector('figure')
 const image=figure?.querySelector('img')
 const text=copy.querySelector('span')!
 const words=full.match(/\s+|\S+\s*/gu)||[]
 function fit(node:HTMLElement,start:number,fits:()=>boolean){
  let low=start,high=words.length
  while(low<high){
   const mid=Math.ceil((low+high)/2)
   node.textContent=words.slice(start,mid).join('')
   if(fits())low=mid
   else high=mid-1
  }
  node.textContent=words.slice(start,low).join('')
  return low
 }
 text.textContent=full
 tail.textContent=''
 tail.hidden=true
 const withinPage=()=>layout.offsetHeight<=available
 if(image&&!layout.classList.contains('above')){
  const ratio=image.naturalWidth?image.naturalHeight/image.naturalWidth:0.7
  const target=Math.max(135,figure!.clientWidth*Math.min(1.45,ratio)+(figure!.querySelector('figcaption')?.offsetHeight||0))
  const heading=copy.offsetTop-copy.parentElement!.offsetTop
  const height=Math.max(70,target-heading)
  if(copy.offsetHeight>=height*1.22){
   const end=fit(text,0,()=>copy.offsetHeight<=height&&withinPage())
   if(end>0&&end<words.length){
    tail.hidden=false
    fit(tail,end,withinPage)
    tail.hidden=!tail.textContent
    return text.textContent.length+tail.textContent.length
   }
  }
 }
 if(!withinPage())fit(text,0,withinPage)
 return text.textContent.length
}
