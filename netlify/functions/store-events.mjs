const names=new Set(['visit','pricing_view','demo_study','demo_rescue','buy_click','checkout_open','checkout_close','checkout_error','purchase','guide_signup'])
const channels=new Set(['tiktok','instagram','pinterest','facebook','youtube','google','other','direct'])
export default async req=>{
 if(req.method!=='POST'||!['https://zerohours.store','https://www.zerohours.store'].includes(req.headers.get('origin'))||!req.headers.get('content-type')?.startsWith('application/json'))return new Response(null,{status:403})
 try{
 const {event,source}=await req.json()
 if(!names.has(event)||!channels.has(source))throw Error()
 console.log(JSON.stringify({storeEvent:event,source}))
 return new Response(null,{status:204})
 }catch{return new Response(null,{status:400})}
}