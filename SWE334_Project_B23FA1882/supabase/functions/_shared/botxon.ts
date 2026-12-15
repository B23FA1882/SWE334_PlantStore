import QRCode from 'npm:qrcode@1.5.4'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { Buffer } from 'node:buffer'
export class GatewayError extends Error {
  constructor(public status: number, message: string, public upstreamStatus?: number) { super(message) }
}
export const validOrder = (v: unknown): v is string => typeof v==='string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)
export const validInvoice = (v: unknown): v is string => typeof v==='string' && v.length>0 && v.length<=200 && v!=='creating'
export function configured() {
  const key=Deno.env.get('BOTXON_GATEWAY_KEY')
  const secret=Deno.env.get('BOTXON_WEBHOOK_SECRET')
  const base=Deno.env.get('BOTXON_GATEWAY_URL') || 'https://botxon.chat'
  if (!key || !secret || base !== 'https://botxon.chat') throw new GatewayError(503,'Botxon төлбөрийн тохиргоо дутуу байна.')
  return {key,secret,base}
}
export async function gateway(method: 'GET'|'POST',id?: string,body?: unknown,timeout=6000) {
  const {key,base}=configured()
  const res=await fetch(base+'/api/gateway/v1/invoices'+(id?'/'+encodeURIComponent(id):''),{
    method,headers:{Authorization:'Bearer '+key,'Content-Type':'application/json',Accept:'application/json'},
    ...(body===undefined?{}:{body:JSON.stringify(body)}),redirect:'error',signal:AbortSignal.timeout(timeout)
  })
  if(!res.ok)throw new GatewayError(res.status===429?429:502,'Botxon API алдаа ('+res.status+').',res.status)
  return await res.json()
}
export function signatureOK(raw: string,signature: string) {
  const secret=Deno.env.get('BOTXON_WEBHOOK_SECRET')
  if(!secret || !/^sha256=[a-f0-9]{64}$/i.test(signature))return false
  const expected='sha256='+createHmac('sha256',secret).update(raw,'utf8').digest('hex')
  return timingSafeEqual(Buffer.from(signature),Buffer.from(expected))
}
export function fail(e: unknown) {
  return Response.json({error:e instanceof GatewayError?e.message:'Төлбөрийн серверийн алдаа. Дахин шалгана уу.'},{status:e instanceof GatewayError?e.status:502})
}
export async function ownedOrder(ctx: any,req: Request) {
  const {data:{user},error:authError}=await ctx.supabase.auth.getUser()
  if(authError||!user)throw new GatewayError(401,'Нэвтэрнэ үү.')
  const body=await req.json().catch(()=>null)
  if(!validOrder(body?.orderId))throw new GatewayError(400,'Захиалгын ID буруу байна.')
  const {data:order,error}=await ctx.supabase.from('orders').select('id,user_id,status,total_amount,payment_ref').eq('id',body.orderId).eq('user_id',user.id).single()
  if(error||!order)throw new GatewayError(404,'Захиалга олдсонгүй.')
  return order
}
export function checkIdentity(result: any,order: any,id: string) {
  if(result?.id!==id || result.orderRef!==order.id || Number(result.amount)!==Number(order.total_amount))
    throw new GatewayError(409,'Нэхэмжлэхийн дугаар эсвэл дүн тохирохгүй байна.')
}
export async function confirm(admin: any,order: any,id: string,timeout=6000) {
  const result=await gateway('GET',id,undefined,timeout)
  checkIdentity(result,order,id)
  if(result.status!=='paid')return result.status==='failed'?'failed':'pending'
  const {error}=await admin.rpc('confirm_botxon_payment_service',{p_order_id:order.id,p_invoice_id:id,p_amount:Number(order.total_amount)})
  if(error)throw new GatewayError(409,'Төлбөр бүртгэгдсэнгүй. Дахин шалгана уу.')
  return 'paid'
}
export async function invoiceDisplay(result: any) {
  const qrText=typeof result.qrText==='string'&&result.qrText.length<=12000?result.qrText:null
  let qrImage=typeof result.qrImage==='string' && /^data:image\/png;base64,[a-z0-9+/=]+$/i.test(result.qrImage)&&result.qrImage.length<900000?result.qrImage:null
  if(!qrImage&&qrText) { try{qrImage=await QRCode.toDataURL(qrText,{width:320,margin:2})}catch{/* links may still be available */} }
  const urls=(Array.isArray(result.urls)?result.urls:[]).filter((item: any)=>{
    if(typeof item?.link!=='string'||item.link.length>4000)return false
    try{const u=new URL(item.link);return u.protocol==='https:'||(/^[a-z][a-z0-9+.-]*:$/.test(u.protocol)&&!['http:','javascript:','data:','file:','blob:','vbscript:','intent:','tel:','sms:','mailto:'].includes(u.protocol))}catch{return false}
  }).slice(0,30).map((item: any)=>({name:String(item.name||'Банкны апп').slice(0,100),link:item.link}))
  if(typeof result.shortUrl==='string'){try{const u=new URL(result.shortUrl);if(u.protocol==='https:'&&u.hostname==='s.qpay.mn')urls.push({name:'QPay холбоос',link:u.href})}catch{}}
  return {qr_image:qrImage,qr_text:qrText,urls}
}
