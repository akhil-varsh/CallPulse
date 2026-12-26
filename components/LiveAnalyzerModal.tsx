import {useState,useRef,useEffect} from 'react'
import {workflows,CallRecord} from '@/types/callpulse'
export default function LiveAnalyzerModal({close,add}:{close:()=>void,add:(c:CallRecord)=>void}){
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{dialog.current?.showModal()},[])
 const [file,set]=useState<File>()
 const [status,msg]=useState('')
 const recorder=useRef<MediaRecorder|null>(null)
 useEffect(()=>()=>{recorder.current?.stream.getTracks().forEach(t=>t.stop())},[])
 async function record(){
 try{
 const r=new MediaRecorder(await navigator.mediaDevices.getUserMedia({audio:true}))
 recorder.current=r
 r.ondataavailable=e=>set(new File([e.data],'voice.'+(e.data.type.includes('mp4')?'mp4':'webm'),{type:e.data.type}))
 r.onstop=()=>{r.stream.getTracks().forEach(t=>t.stop());msg('')}
 r.start()
 msg('Recording…')
 setTimeout(()=>{if(r.state==='recording')r.stop()},29000)
 }catch{msg('Microphone unavailable. Upload a file instead.')}
 }
 return <dialog ref={dialog} onCancel={close} aria-labelledby="analyze-title"><article><button className="secondary float-right" onClick={close}>Close</button><h2 id="analyze-title">Analyze a call</h2><p className="mt-4">Use a clip up to 30 seconds and 4 MB. Analysis sends audio to Sarvam and the transcript to the configured AI provider.</p>
 <form className="grid gap-4 mt-6" onSubmit={async e=>{
 e.preventDefault()
 if(!file)return
 const body=new FormData(e.currentTarget)
 msg('Analyzing…')
 try{
 const audio=new Audio(URL.createObjectURL(file))
 await new Promise((resolve,reject)=>{audio.onloadedmetadata=resolve;audio.onerror=reject})
 if(!isFinite(audio.duration)){
 audio.currentTime=1e7
 await new Promise(resolve=>audio.onseeked=resolve)
 }
 body.set('duration',String(audio.duration))
 body.set('audio',file)
 const response=await fetch('/api/analyze',{method:'POST',body})
 const data=await response.json()
 if(response.ok)add({...data,audioUrl:audio.src})
 else msg(data.error)
 }catch{msg('Unable to analyze this file. Try a smaller WAV or MP3.')}
 }}>
 <label>Workflow<select name="workflow">{workflows.map(w=><option key={w}>{w}</option>)}</select></label>
 <label>Upload WAV or MP3<input disabled={status.endsWith('…')} type="file" accept=".wav,.mp3" onChange={e=>set(e.target.files?.[0])}/></label>
 <button type="button" className="secondary" disabled={status==='Analyzing…'} onClick={()=>status==='Recording…'?recorder.current?.stop():record()}>{status==='Recording…'?'Stop recording':'Record clip'}</button>{file && <small>Selected clip · {file.name}</small>}
 <label>Keyterms<input className="w-full border p-2" name="keyterms" defaultValue="COD, pincode, refund, exchange, Koramangala, Hyderabad, Mokobara, Mamaearth"/></label>
 <span role="status">{status}</span><button className="primary" disabled={!file||status.endsWith('…')}>Analyze clip</button></form></article></dialog>
}
