export const workflows=["COD Confirmation","Abandoned Cart Recovery","Order Tracking","Refund / Damaged Item"] as const
export const languages=["Hinglish","Hindi","Telugu-English","Tamil-English"] as const
export const outcomes=["Converted","Resolved","Transferred to Human","Dropped"] as const
export const modes=["None","ASR Mangled Entity/Address","Barge-In / Turn Loop","Objection Mishandling","Policy Dead-End"] as const
export interface CallTurn {
 id:number
 speaker:'bot'|'shopper'
 timestampSec:number
 text:string
 isFailureTurn?:boolean
 failureNote?:string
 asrRawWithoutKeyterms?:string
 asrWithKeyterms?:string
}
export interface CallRecord {
 id:string
 brand:string
 customerName:string
 workflow:typeof workflows[number]
 language:typeof languages[number]
 audioUrl:string
 durationSec:number
 connected:boolean
 outcome:typeof outcomes[number]
 failureMode:typeof modes[number]
 qaScore:number
 rubric:Record<'resolution'|'scriptAdherence'|'turnTaking'|'objectionHandling',number>
 tags:string[]
 rootCauseSummary:string
 turns:CallTurn[]
}
export interface ScriptFixResult {
 problemStatement:string
 rootCause:string
 edgeCases:[string,string,string,string]
 successMetric:string
 controlScript:string
 variantBScript:string
 simulatedFixedTurn:{shopper:string;oldBot:string;newBot:string}
 projectedTransferDropPct:number
}
