import masthead from './davendravani-masthead.jpeg'

export function Masthead({section,page}:{section?:string;page:number}){
 return <div className="edition-head">
  <img src={masthead} width={1598} height={531} alt="देवेन्द्र वाणी" />
  <div className="edition-line">
   <time dateTime="2026-12-18">शुक्रवार १८ दिसंबर २०२६</time>
   <strong>{section}</strong>
   <b>पृष्ठ {String(page).padStart(2,'0')}</b>
  </div>
 </div>
}
