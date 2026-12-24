import {z} from 'zod'
import {languages,workflows,modes,outcomes} from '@/types/callpulse'
import {judge,available} from '../ai'
const score=z.int().min(0).max(100)
const schema=z.object({
 brand:z.string(),customerName:z.string(),language:z.enum(languages),connected:z.boolean(),outcome:z.enum(outcomes),failureMode:z.enum(modes),qaScore:score,
 rubric:z.object({resolution:score,scriptAdherence:score,turnTaking:score,objectionHandling:score}),
 tags:z.array(z.string()),rootCauseSummary:z.string(),
 turns:z.array(z.object({id:z.int(),speaker:z.enum(['bot','shopper']),timestampSec:z.number(),text:z.string(),isFailureTurn:z.boolean(),failureNote:z.string()})).min(1)
})
const error=(error:string,status=400)=>Response.json({error},{status})
export async function POST(req:Request){
 try{
 const form=await req.formData()
 const audio=form.get('audio')
 const workflow=z.enum(workflows).safeParse(form.get('workflow'))
 const terms=String(form.get('keyterms')||'').split(',').map(x=>x.trim()).filter(Boolean)
 const durationSec=Number(form.get('duration'))
 if(!(audio instanceof File)||!audio.size||audio.size>4000000||!workflow.success||terms.length>50||!(durationSec>0&&durationSec<=30))return error('Use a clip up to 30 seconds, 4 MB and at most 50 terms.')
 const key=process.env.SARVAM_API_KEY
 if(!key||!available)return error('Configure SARVAM_API_KEY and the selected judge key in .env.local.',503)
 const body=new FormData()
 body.set('file',audio)
 body.set('model','saaras:v4')
 body.set('mode','codemix')
 terms.forEach(t=>body.append('keyterms',t))
 const res=await fetch('https://api.sarvam.ai/speech-to-text',{method:'POST',headers:{'api-subscription-key':key},body})
 if(!res.ok)return error('Transcription failed. Check audio format and Sarvam access.',502)
 const {transcript}=await res.json()
 if(!transcript)return error('No speech detected.')
 const record=await judge('Score D2C voice QA 0–100. Preserve exact transcript turns, estimate timestamps in seconds, flag failed responses, use Unknown for missing names.',{transcript,workflow:workflow.data,durationSec},schema)
 return Response.json({...record,workflow:workflow.data,durationSec,id:crypto.randomUUID(),audioUrl:''})
 }catch{return error('Could not analyze clip. Check provider access and retry.',502)}
}
