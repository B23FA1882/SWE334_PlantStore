import { withSupabase } from 'npm:@supabase/server@^1'
export default {
  fetch: withSupabase({auth:'user'},async(req,ctx)=>{
    if(req.method!=='POST')return Response.json({error:'Method not allowed'},{status:405})
    try {
      const {data:{user},error:authError}=await ctx.supabase.auth.getUser()
      if(authError||!user)return Response.json({error:'Нэвтэрнэ үү.'},{status:401})
      const {data:profile,error:profileError}=await ctx.supabaseAdmin.from('profiles').select('role').eq('id',user.id).single()
      if(profileError||profile?.role!=='admin')return Response.json({error:'Зөвхөн админ туршина.'},{status:403})
      const {data,error}=await ctx.supabaseAdmin.rpc('create_botxon_test_order_service',{p_user_id:user.id})
      if(error||!data)return Response.json({error:'Туршилтын захиалга үүссэнгүй.'},{status:409})
      return Response.json({orderId:data,amount:1000})
    }catch{return Response.json({error:'Туршилтын захиалгын серверийн алдаа.'},{status:500})}
  })
}
