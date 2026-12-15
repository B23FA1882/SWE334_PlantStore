import { withSupabase } from 'npm:@supabase/server@^1'
import { signatureOK, validOrder, validInvoice, confirm, GatewayError, fail } from '../_shared/botxon.ts'
export default {
  fetch: withSupabase({auth:'none'},async(req,ctx)=>{
    if(req.method!=='POST')return Response.json({error:'Method not allowed'},{status:405})
    try{
      const raw=await req.text()
      if(raw.length>64000||!signatureOK(raw,req.headers.get('x-botxon-signature')||''))return Response.json({error:'Bad signature'},{status:401})
      const evt=JSON.parse(raw)
      if(evt?.event!=='invoice.paid')return Response.json({ok:true})
      if(!validOrder(evt.orderRef)||!validInvoice(evt.invoiceId)||!Number.isSafeInteger(evt.amount)||evt.amount<=0)
        throw new GatewayError(400,'Invalid event')
      const {data:order,error}=await ctx.supabaseAdmin.from('orders').select('id,status,total_amount,payment_ref').eq('id',evt.orderRef).single()
      if(error||!order||order.payment_ref!=='botxon:'+evt.invoiceId||Number(order.total_amount)!==evt.amount)
        throw new GatewayError(409,'Invoice/order mismatch')
      if(order.status==='paid')return Response.json({ok:true})
      // Signed callback is a notification only. GET is authoritative.
      const status=await confirm(ctx.supabaseAdmin,order,evt.invoiceId,3500)
      return Response.json({ok:true,status})
    }catch(e){return fail(e)}
  })
}
