import {PhoneCall,CircleCheck,Users,ShoppingBag,Star} from 'lucide-react'
import {CallRecord} from '@/types/callpulse'
export default function KpiStrip({calls}:{calls:CallRecord[]}){
 const connected=calls.filter(c=>c.connected)
 const n=connected.length||1
 const count=(...values:string[])=>connected.filter(c=>values.includes(c.outcome)).length
 const values=[connected.length/calls.length,count('Resolved','Converted')/n,count('Transferred to Human')/n,count('Converted')/n]
 return <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">{[PhoneCall,CircleCheck,Users,ShoppingBag,Star].map((Icon,i)=><article key={i}>
 <div className="flex items-center gap-2 font-medium"><b className={'icon c'+i}><Icon/></b>{['Connect Rate','Resolution Rate','Human Transfer Rate','Conversion Rate','Avg Bot QA Score'][i]}</div>
 <h1 className="mt-3 tabular-nums">{i===4?(connected.reduce((s,c)=>s+c.qaScore,0)/n).toFixed(1):(100*values[i]).toFixed(1)+'%'}{i===4&&<small> / 100</small>}</h1>
 <p className="tabular-nums">{i===4?'Across connected calls':(i===0?connected.length:Math.round(values[i]*n))+' of '+(i===0?calls.length:n)+(i===0?' calls':' connected calls')}</p>
 </article>)}</div>
}
