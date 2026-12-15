import { withSupabase } from 'npm:@supabase/server@^1'
import { validOrder, confirm, GatewayError, fail } from '../_shared/botxon.ts'
// Admin can verify an invoice, but cannot manually assign paid status.
export default {
  fetch: withSupabase({auth:'user'},async(req,ctx)=>{
    if(req.method!=='POST')return Response.json({error:'Method not allowed'},{status:405})
    try{
      const {data:{user},error:authError}=await ctx.supabase.auth.getUser()
      if(authError||!user)throw new GatewayError(401,'Нэвтэрнэ үү.')
      const {data:profile,error:profileError}=await ctx.supabaseAdmin.from('profiles').select('role').eq('id',user.id).single()
      if(profileError||profile?.role!=='admin')throw new GatewayError(403,'Зөвхөн админ шалгана.')
      const body=await req.json().catch(()=>null)
      if(!validOrder(body?.orderId))throw new GatewayError(400,'Захиалгын ID буруу байна.')
      const {data:order,error}=await ctx.supabaseAdmin.from('orders').select('id,status,total_amount,payment_ref').eq('id',body.orderId).single()
      if(error||!order)throw new GatewayError(404,'Захиалга олдсонгүй.')
      if(!order.payment_ref?.startsWith('botxon:')||order.payment_ref==='botxon:creating')throw new GatewayError(409,'Botxon нэхэмжлэх олдсонгүй.')
      if(order.status==='paid')return Response.json({status:'paid'})
      if(order.status!=='pending')throw new GatewayError(409,'Захиалгын төлөв тохирохгүй.')
      return Response.json({status:await confirm(ctx.supabaseAdmin,order,order.payment_ref.slice(7))})
    }catch(e){return fail(e)}
  })
}
