import { useState } from 'react'

const dateKey = value => new Date(new Date(value).getTime()+8*60*60*1000).toISOString().slice(0,10)
const money = value => new Intl.NumberFormat('mn-MN').format(value)+'₮'
function Series({title,rows,field,format=String}){
  const max=Math.max(1,...rows.map(row=>row[field]))
  return <section className="admin-table min-w-0">
    <h3 className="font-semibold mb-1">{title}</h3>
    <p className="text-xs text-[#758478] mb-5">Улаанбаатарын цагаар</p>
    <div className="flex items-end gap-1 sm:gap-2 h-44" role="img" aria-label={title+': '+rows.map(row=>row.date+' '+format(row[field])).join(', ')}>
      {rows.map(row=><div key={row.date} className="flex flex-col items-center justify-end flex-1 min-w-0 h-full">
        <span className="text-[10px] leading-none mb-1 max-w-full truncate" title={format(row[field])}>{row[field]?format(row[field]):'0'}</span>
        <div className="w-full max-w-10 bg-[#739c7e] rounded-t-md" style={{height:row[field]?Math.max(3,row[field]/max*80)+'%':'2px'}}/>
        <span className="text-[9px] mt-2 text-[#65766b]">{row.date.slice(5)}</span>
      </div>)}
    </div>
    <div className="mt-5 overflow-x-auto"><table className="w-full text-xs"><thead><tr><th>Огноо</th><th>Утга</th></tr></thead><tbody>{rows.map(row=><tr key={row.date}><td>{row.date}</td><td>{format(row[field])}</td></tr>)}</tbody></table></div>
  </section>
}
export default function AdminAnalytics({orders,users,payments,loading}){
  const [days,setDays]=useState(7)
  const today=new Date()
  const dates=Array.from({length:days},(_,i)=>dateKey(today.getTime()-(days-i-1)*86400000))
  const actual=orders.filter(o=>!o.order_items?.some(i=>i.products?.slug==='internal-botxon-test-1000'))
  const actualIds=new Set(actual.map(o=>o.id))
  const rows=dates.map(date=>({
    date,
    orders:actual.filter(o=>dateKey(o.created_at)===date).length,
    revenue:payments.filter(p=>p.status==='paid'&&actualIds.has(p.order_id)&&dateKey(p.created_at)===date).reduce((sum,p)=>sum+Number(p.amount),0),
    users:users.filter(u=>dateKey(u.created_at)===date).length
  }))
  return <section className="mb-9">
    <div className="flex flex-wrap justify-between items-center gap-3 mb-4"><div><h2 className="serif text-3xl">Үйл ажиллагааны статистик</h2><p className="text-sm text-[#65766b] mt-1">Бодит өгөгдөл · туршилтын захиалга орлогоос тусдаа</p></div><select className="input w-auto" aria-label="Статистикийн хугацаа" value={days} onChange={e=>setDays(Number(e.target.value))}><option value={7}>Сүүлийн 7 хоног</option><option value={14}>Сүүлийн 14 хоног</option></select></div>
    {loading?<div className="empty-state">Статистик ачаалж байна...</div>:<div className="grid lg:grid-cols-3 gap-4">
      <Series title="Шинэ захиалга" rows={rows} field="orders"/>
      <Series title="Баталгаажсан орлого" rows={rows} field="revenue" format={money}/>
      <Series title="Шинээр бүртгүүлсэн хэрэглэгч" rows={rows} field="users"/>
    </div>}
  </section>
}
