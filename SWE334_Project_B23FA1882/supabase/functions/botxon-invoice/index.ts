import { withSupabase } from 'npm:@supabase/server@^1'
import { configured, gateway, GatewayError, ownedOrder, validInvoice, checkIdentity, invoiceDisplay, fail } from '../_shared/botxon.ts'

export default {
  fetch: withSupabase({auth:'user'},async(req,ctx)=>{
    if(req.method!=='POST')return Response.json({error:'Method not allowed'},{status:405})
    try {
      configured()
      const order=await ownedOrder(ctx,req)
      if(order.status!=='pending')throw new GatewayError(409,'Захиалга хүлээгдэж буй төлөвтэй биш байна.')
      const amount=Number(order.total_amount)
      if(!Number.isSafeInteger(amount)||amount<=0)throw new GatewayError(400,'Захиалгын дүн бүхэл төгрөг байх ёстой.')
      const admin=ctx.supabaseAdmin
      const {data:existing,error:readError}=await admin.from('qpay_invoices').select('invoice_id,qr_image,qr_text,urls,status').eq('order_id',order.id).maybeSingle()
      if(readError)throw new GatewayError(502,'Нэхэмжлэх шалгаж чадсангүй.')
      if(existing && order.payment_ref==='botxon:'+existing.invoice_id && existing.status==='pending')
        return Response.json({...existing,amount,provider:'qpay'})
      if(order.payment_ref==='botxon:creating')throw new GatewayError(409,'Нэхэмжлэх үүсгэх хүсэлт бүртгэгдсэн. Давхар төлбөрөөс сэргийлж админтай холбогдоно уу.')
      if(order.payment_ref||existing)throw new GatewayError(409,'Өмнөх төлбөрийн нэхэмжлэхтэй захиалга байна. Шинэ захиалга үүсгэнэ үү.')
      // Reserve the order before calling the non-idempotent remote API.
      const {data:claimed,error:claimError}=await admin.from('orders').update({payment_ref:'botxon:creating'})
        .eq('id',order.id).eq('user_id',order.user_id).eq('status','pending').is('payment_ref',null).select('id')
      if(claimError||!claimed?.length)throw new GatewayError(409,'Захиалгын төлөв өөрчлөгдсөн байна.')
      // If creation has an ambiguous result, keep the claim rather than create a second payable invoice.
      let result
      try {
        result=await gateway('POST',undefined,{amount,description:'GREENROOM захиалга #'+order.id.slice(0,8),orderRef:order.id},12000)
      } catch(e) {
        // Documented explicit rejections: no invoice created. Unknown/network/502 failures remain locked.
        if(e instanceof GatewayError && [400,401,429].includes(e.upstreamStatus||0))
          await admin.from('orders').update({payment_ref:null}).eq('id',order.id).eq('status','pending').eq('payment_ref','botxon:creating')
        throw e
      }
      if(!validInvoice(result?.id))throw new GatewayError(502,'Botxon нэхэмжлэхийн ID буруу байна.')
      checkIdentity(result,order,result.id)
      const display=await invoiceDisplay(result)
      const {error:saveError}=await admin.rpc('save_botxon_invoice_service',{p_order_id:order.id,p_invoice_id:result.id,p_amount:amount,p_qr_image:display.qr_image,p_qr_text:display.qr_text,p_urls:display.urls})
      if(saveError)throw new GatewayError(502,'Нэхэмжлэх хадгалагдсангүй. Давхар төлбөрөөс сэргийлж админтай холбогдоно уу.')
      return Response.json({invoice_id:result.id,...display,amount,provider:'qpay',status:'pending'})
    }catch(e){return fail(e)}
  })
}
