import { withSupabase } from 'npm:@supabase/server@^1'
import { ownedOrder, confirm, GatewayError, fail } from '../_shared/botxon.ts'
export default {
  fetch: withSupabase({auth:'user'},async(req,ctx)=>{
    if(req.method!=='POST')return Response.json({error:'Method not allowed'},{status:405})
    try{
      const order=await ownedOrder(ctx,req)
      if(order.status==='paid')return Response.json({status:'paid'})
      if(order.status!=='pending'||!order.payment_ref?.startsWith('botxon:')||order.payment_ref==='botxon:creating')
        throw new GatewayError(409,'Botxon нэхэмжлэх олдсонгүй.')
      const status=await confirm(ctx.supabaseAdmin,order,order.payment_ref.slice(7))
      return Response.json({status})
    }catch(e){return fail(e)}
  })
}
