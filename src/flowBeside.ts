export function flowBeside(layout:HTMLElement){
 const copy=layout.querySelector<HTMLElement>('.write-copy')!
 const tail=layout.querySelector<HTMLElement>('.write-tail')!
 const figure=layout.querySelector('figure')
 const image=figure?.querySelector('img')
 const text=copy.querySelector('span')!
 const full=text.textContent+tail.textContent
 text.textContent=full
 tail.textContent=''
 tail.hidden=true
 if(!image||layout.classList.contains('above'))return
 const ratio=image.naturalWidth?image.naturalHeight/image.naturalWidth:0.7
 const target=Math.max(135,figure!.clientWidth*Math.min(1.45,ratio)+(figure!.querySelector('figcaption')?.offsetHeight||0))
 const heading=copy.offsetTop-copy.parentElement!.offsetTop
 const height=Math.max(70,target-heading)
 if(copy.offsetHeight<height*1.22)return
 const words=full.match(/\s+|\S+\s*/gu)||[]
 let low=0,high=words.length
 while(low<high){
  const mid=Math.ceil((low+high)/2)
  text.textContent=words.slice(0,mid).join('')
  if(copy.offsetHeight<=height)low=mid
  else high=mid-1
 }
 text.textContent=words.slice(0,low).join('')
 tail.textContent=words.slice(low).join('')
 tail.hidden=!tail.textContent
}
