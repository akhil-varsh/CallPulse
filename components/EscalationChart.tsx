import {ResponsiveContainer,BarChart,Bar,XAxis,YAxis,Cell,Tooltip,CartesianGrid} from 'recharts'
import {CallRecord,modes} from '@/types/callpulse'
export default function EscalationChart({calls}:{calls:CallRecord[]}){
 const failed=calls.filter(c=>['Dropped','Transferred to Human'].includes(c.outcome))
 const data=modes.slice(1).map((name,i)=>({name,count:failed.filter(c=>c.failureMode===name).length,color:['#6755eb','#9884fa','#ff9966','#f16f93'][i]})).sort((a,b)=>b.count-a.count)
 return <article className="my-5"><div className="flex justify-between"><h2>Escalation root causes</h2><small>{failed.length} transferred or dropped calls</small></div>
 <ResponsiveContainer width="100%" height={192}><BarChart data={data} layout="vertical" margin={{top:12,right:45}}>
 <CartesianGrid horizontal={false} stroke="#eeeef5" strokeDasharray="4 4"/><YAxis width={185} type="category" dataKey="name" axisLine={false} tickLine={false} tick={{fill:'#414457',fontSize:12}}/><XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} fontSize={11}/><Tooltip cursor={false}/><Bar dataKey="count" radius={5} barSize={18} label={{position:'right',fontSize:12}}>{data.map(d=><Cell key={d.name} fill={d.color}/>)}</Bar></BarChart></ResponsiveContainer></article>
}
