import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BarChart3, Check, ChevronDown, Flower2, Leaf, LogIn, Menu, Minus, Plus, Search, ShoppingBag, SlidersHorizontal, Sprout, Trash2, UserRound, X } from 'lucide-react'
import { supabase } from './lib/supabase'
import { demoPlants, money } from './data/demoPlants'
import { useStore } from './store/storeContext'
import { dueForReview, hideFailedOrder, useInvoiceReview } from './store/useInvoiceReview'
import PlantArt from './components/PlantArt'
import AdminAnalytics from './components/AdminAnalytics'
import PaymentLinks from './components/PaymentLinks'
import PlantShelf, { PlantDetail } from './components/PlantShelf'

function Header() {
  const { cartCount, user, profile } = useStore()
  const [mobileOpen, setMobileOpen] = useState(false)
  return <header className="site-header">
    <div className="max-w-[1260px] mx-auto px-5 sm:px-9 h-[76px] flex items-center justify-between gap-4">
      <Link to="/" className="flex items-center gap-2 relative z-20" onClick={()=>setMobileOpen(false)}>
        <span className="brand-mark"><Sprout size={22} strokeWidth={1.7}/></span>
        <span className="font-semibold tracking-[.18em] text-base sm:text-lg">GREENROOM<span className="text-[#99a58e]">.</span></span>
      </Link>
      <nav className="hidden md:flex gap-9 text-sm font-medium text-[#68736a]">
        <HeaderLink to="/">Нүүр</HeaderLink>
        <HeaderLink to="/shop">Ургамлууд</HeaderLink>
        <HeaderLink to="/#about">Бидний тухай</HeaderLink>
        {profile?.role==='admin' && <HeaderLink to="/admin">Админ</HeaderLink>}
      </nav>
      <div className="flex items-center gap-2 sm:gap-4">
        <Link to={user?'/orders':'/auth'} aria-label="Миний бүртгэл" className="header-icon"><UserRound size={20} strokeWidth={1.6}/></Link>
        <Link to="/cart" aria-label={`Сагс, ${cartCount} бүтээгдэхүүн`} className="header-icon relative"><ShoppingBag size={20} strokeWidth={1.6}/>{cartCount>0 && <span className="count-badge">{cartCount}</span>}</Link>
        <button className="md:hidden header-icon" onClick={()=>setMobileOpen(v=>!v)} aria-label="Цэс">{mobileOpen?<X size={21}/>:<Menu size={21}/>}</button>
      </div>
    </div>
    {mobileOpen && <nav className="mobile-nav" onClick={()=>setMobileOpen(false)}>
      <HeaderLink mobile to="/">Нүүр</HeaderLink><HeaderLink mobile to="/shop">Ургамлууд</HeaderLink><HeaderLink mobile to="/#about">Бидний тухай</HeaderLink><Link to="/cart">Сагс</Link><Link to={user?'/orders':'/auth'}>Миний бүртгэл</Link>{profile?.role==='admin'&&<HeaderLink mobile to="/admin">Админ</HeaderLink>}
    </nav>}
  </header>
}

function Footer() {
  return <footer className="border-t border-[#e1e4d8] bg-[#eff1e8] mt-20">
    <div className="max-w-[1260px] mx-auto px-6 py-12 grid gap-8 md:grid-cols-3">
      <div><div className="font-bold tracking-[.2em] text-[#2a4936]">GREENROOM.</div><p className="mt-3 text-sm text-[#7c897c] max-w-xs">Таны ажил дахь амьд орчин.</p></div>
      <div><h4 className="font-medium mb-3">Дэлгүүр</h4><Link className="text-sm text-[#687869] hover:underline" to="/shop">Бүх ургамал</Link><p className="text-sm text-[#687869] mt-2">Арчилгааны зөвлөгөө бүтээгдэхүүн бүрд</p></div>
      <div><h4 className="font-medium mb-3">Холбоо барих</h4><p className="text-sm text-[#687869]">Улаанбаатар, Монгол</p><p className="text-sm text-[#687869] mt-2">88325880</p></div>
    </div>
    <p className="pb-6 text-center text-xs text-[#9aa399]">© 2026 GREENROOM. Ургамал бүрд тохирох орчин хэрэгтэй.</p>
  </footer>
}

function Notice() {
  const {isConfigured,dbError} = useStore()
  if (isConfigured&&!dbError) return null
  return <div className="mx-auto max-w-[1230px] px-6 mt-5">
    <div className="rounded-xl border border-[#dfcda4] bg-[#fff6dd] px-4 py-3 text-sm text-[#775e36]">
      {dbError || 'Дизайны демо горим ажиллаж байна. Бодит бүртгэл, CRUD, захиалгын хувьд Supabase .env.local тохируулна уу.'}
    </div>
  </div>
}

function Home() {
  const {products,loadingProducts} = useStore()
  return <>
    <section className="home-hero">
      <div className="max-w-[1260px] mx-auto px-6 md:px-10 relative z-10 pt-20 md:pt-28 pb-14 md:pb-16">
        <div className="max-w-[760px] mx-auto text-center">
          <p className="eyebrow tracking-[.28em] flex justify-center items-center gap-2"><Leaf size={15}/> ОФФИСЫН УРГАМАЛ · УЛААНБААТАР</p>
          <h1 className="serif text-[clamp(54px,8.4vw,118px)] leading-[.95] tracking-[-.046em] mt-6 text-[#254b37]">Bring nature <em className="font-normal">inside.</em></h1>
          <p className="mt-7 text-[#6c786d] text-base md:text-lg max-w-[550px] mx-auto leading-relaxed">Ажлын ширээнээс оффисын булан хүртэл — өдөр бүрийг илүү ногоон, тайван, бүтээлч болгох ургамлууд.</p>
          <div className="mt-9 flex justify-center gap-3 flex-wrap"><Link className="primary-btn" to="/shop">Ургамлууд үзэх <ArrowRight size={18}/></Link><Link to="/#collection" className="secondary-btn">Тавиуртай танилцах <ChevronDown size={17}/></Link></div>
        </div>
        <div className="flex items-center justify-center gap-7 sm:gap-12 mt-16 text-[#9ba596] uppercase text-[10px] sm:text-xs tracking-[.19em]"><span>Ногоон орчин</span><span className="w-1 h-1 bg-[#a7b6a2] rounded-full"/><span>Амар сонголт</span><span className="w-1 h-1 bg-[#a7b6a2] rounded-full"/><span>Оффист зориулав</span></div>
      </div>
    </section>
    <section className="max-w-[1160px] mx-auto px-5 sm:px-9 pt-16" id="collection">
      <div className="flex flex-col sm:flex-row gap-4 sm:items-end sm:justify-between mb-12">
        <div><p className="eyebrow">01 / ЦУГЛУУЛГА</p><h2 className="serif text-4xl sm:text-6xl text-[#284d39] mt-3">Амьд ургамлын тавиур<span className="text-[#b7c5b5]">.</span></h2><p className="text-[#879185] mt-3">Таалагдсан ургамал дээрээ дараад дэлгэрэнгүй үзээрэй.</p></div>
        <Link to="/shop" className="text-sm font-medium text-[#345640] flex items-center gap-2 hover:underline">Бүгдийг үзэх <ArrowRight size={17}/></Link>
      </div>
      {loadingProducts && <p className="text-center text-sm text-[#8d9889] pb-8">Ургамлуудыг ачаалж байна...</p>}
      <PlantShelf plants={products.filter(p=>p.active!==false).slice(0,12)}/>
    </section>
    <section id="about" className="mx-auto max-w-[1180px] mt-20 px-6 scroll-mt-28"><div className="about-panel">
      <div className="relative"><p className="eyebrow" style={{color:"#d3e3ce"}}>02 / БИДНИЙ ТУХАЙ</p><h2 className="serif text-4xl md:text-6xl leading-tight mt-5">Ногоон орчин <em>шинэ санаа</em> төрүүлнэ.</h2><div className="text-[#e3eee1] max-w-xl mt-5 leading-relaxed space-y-4">
      <p>GREENROOM бол оффис болон гэрийн орчинд тохирох ургамал, цэцгийг нэг дороос сонгох цахим дэлгүүр юм. Бид өдөр тутмын орон зайг илүү таатай, ногоон болгох энгийн сонголтыг санал болгож байна.</p>
      </div><div className="flex mt-6 text-xs text-[#e3eee1]"><div className="inline-flex items-center gap-2 rounded-xl border border-white/20 p-3"><Leaf size={18}/><span>Амар сонголт</span></div></div><Link to="/shop" className="inline-flex items-center gap-2 bg-[#f4f4e9] text-[#31553c] rounded-full px-6 py-3 mt-7 text-sm font-semibold">Ургамлаа сонгох <ArrowRight size={17}/></Link></div>
      <div className="flex justify-center items-end"><PlantArt plant={demoPlants[0]} className="w-60 h-[270px] sm:w-[310px] sm:h-[340px] drop-shadow-2xl"/></div>
    </div></section>
  </>
}

function PlantTile({plant}) {
  const {addToCart} = useStore()
  return <article className="plant-card">
    <Link to={`/plant/${plant.slug}`} className="plant-card-art">
      {plant.image_url?<img src={plant.image_url} alt={plant.name} className="w-full h-full object-contain"/>:<PlantArt plant={plant} className="h-full w-full"/>}
      <span className="absolute top-4 left-4 bg-[#fffdf8]/90 rounded-full px-3 py-1 text-[10px] tracking-wide text-[#55735a]">{plant.category||'Ургамал'}</span>
    </Link>
    <div className="pt-4"><Link to={`/plant/${plant.slug}`} className="font-medium text-lg hover:text-[#477b51]">{plant.name}</Link>
      <p className="text-[#879186] text-sm mt-1">{plant.subtitle || plant.light || 'Оффисын ургамал'}</p>
      <div className="flex items-center justify-between mt-4"><strong className="text-[#304c36]">{money(plant.price)}</strong><button disabled={!plant.stock} className="small-add" aria-label={`${plant.name} сагсанд нэмэх`} onClick={()=>addToCart(plant)}><Plus size={19}/></button></div>
    </div>
  </article>
}

function Shop() {
  const {products,loadingProducts} = useStore()
  const [search,setSearch] = useState('')
  const [category,setCategory] = useState('Бүгд')
  const [sort,setSort] = useState('latest')
  const [maxPrice,setMaxPrice] = useState('')
  const [minPrice,setMinPrice] = useState('')
  const [fromDate,setFromDate] = useState('')
  const [toDate,setToDate] = useState('')
  const [page,setPage] = useState(1)
  const categories = ['Бүгд', ...new Set(products.filter(p=>p.active!==false).map(p=>p.category||'Ургамал'))]
  const filtered=useMemo(()=>{
    const arr=products.filter(p => p.active!==false && (p.name+' '+(p.description||'')).toLowerCase().includes(search.toLowerCase()) && (category==='Бүгд'||p.category===category) && (!maxPrice||p.price<=Number(maxPrice)) && (!minPrice||p.price>=Number(minPrice)) && (!fromDate||String(p.created_at||'').slice(0,10)>=fromDate) && (!toDate||Boolean(p.created_at)&&String(p.created_at).slice(0,10)<=toDate))
    return arr.sort((a,b)=>sort==='priceLow'?a.price-b.price:sort==='priceHigh'?b.price-a.price:sort==='name'?a.name.localeCompare(b.name):new Date(b.created_at)-new Date(a.created_at))
  },[products,search,category,maxPrice,minPrice,fromDate,toDate,sort])
  const resetFilters=()=>{setSearch('');setCategory('Бүгд');setMinPrice('');setMaxPrice('');setFromDate('');setToDate('');setSort('latest');setPage(1)}
  const perPage=8
  const pages=Math.max(1,Math.ceil(filtered.length/perPage))
  const currentPage=Math.min(page,pages)
  return <main className="page-shell">
    <div className="section-heading"><p className="eyebrow">УРГАМЛЫН ЦУГЛУУЛГА</p><h1 className="serif">Өөрийн <em>ургамлаа олоорой.</em></h1><p>Таны ажлын орчинд тохирох ургамлыг хайж олоорой.</p></div>
    <div className="filters defense-filters">
      <label className="searchbox"><Search size={19}/><input placeholder="Нэрээр хайх..." aria-label="Ургамал хайх" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/></label>
      <label><span className="sr-only">Ангилал</span><select value={category} onChange={e=>{setCategory(e.target.value);setPage(1)}}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
      <label><span className="sr-only">Үнийн доод хязгаар</span><input type="number" min="0" aria-label="Доод үнэ" placeholder="Доод үнэ (₮)" value={minPrice} onChange={e=>{setMinPrice(e.target.value);setPage(1)}}/></label>
      <label><span className="sr-only">Үнийн дээд хязгаар</span><input type="number" min="0" placeholder="Дээд үнэ (₮)" value={maxPrice} onChange={e=>{setMaxPrice(e.target.value);setPage(1)}}/></label>
      <label><span className="sr-only">Эрэмбэлэх</span><select value={sort} onChange={e=>{setSort(e.target.value);setPage(1)}}><option value="latest">Шинэ эхэнд</option><option value="priceLow">Үнэ өсөхөөр</option><option value="priceHigh">Үнэ буурахаар</option><option value="name">Нэрээр</option></select></label>
    </div>
    <div className="flex flex-wrap items-end gap-3 mb-5"><label className="form-field flex-1 min-w-[130px]">Нэмэгдсэн эхлэх огноо<input type="date" value={fromDate} max={toDate||undefined} onChange={e=>{setFromDate(e.target.value);setPage(1)}}/></label><label className="form-field flex-1 min-w-[130px]">Дуусах огноо<input type="date" value={toDate} min={fromDate||undefined} onChange={e=>{setToDate(e.target.value);setPage(1)}}/></label><button className="secondary-btn" onClick={resetFilters}>Шүүлтүүр цэвэрлэх</button></div>
    {(minPrice&&maxPrice&&Number(minPrice)>Number(maxPrice)||fromDate&&toDate&&fromDate>toDate)&&<p className="error-text mb-4" role="alert">Шүүлтүүрийн эхлэх, дуусах утгыг шалгана уу.</p>}
    <div className="flex items-center gap-2 text-xs text-[#899588] mb-6"><SlidersHorizontal size={15}/>{filtered.length} ургамал олдлоо</div>
    {loadingProducts?<div className="empty-state">Ачаалж байна...</div>:!filtered.length?<div className="empty-state"><Search className="mx-auto mb-4" size={32}/>Таны хайлтанд тохирох ургамал олдсонгүй.<button className="block text-[#456f50] underline mx-auto mt-3" onClick={resetFilters}>Шүүлтүүр цэвэрлэх</button></div>:<div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-7">{filtered.slice((currentPage-1)*perPage,currentPage*perPage).map(p=><PlantTile plant={p} key={p.id}/>)}</div>}
    {pages>1&&<div className="pagination">{Array.from({length:pages},(_,i)=><button key={i} className={i+1===currentPage?'active':''} onClick={()=>{setPage(i+1);window.scrollTo({top:200,behavior:'smooth'})}}>{i+1}</button>)}</div>}
  </main>
}

function PlantRoute() {
  const {slug} = useParams()
  const {products,loadingProducts} = useStore()
  const plant=products.find(p=>p.slug===slug&&p.active!==false)
  if(loadingProducts)return <div className="empty-state page-shell">Ургамлын мэдээлэл ачаалж байна...</div>
  return plant?<main className="page-shell"><Link to="/shop" className="back-link mb-6"><ArrowLeft size={17}/> Бүх ургамал</Link><PlantDetail plant={plant}/></main>:<div className="empty-state page-shell">Ургамал олдсонгүй. <Link to="/shop" className="underline">Дэлгүүр рүү буцах</Link></div>
}

function Auth() {
  const {user,isConfigured} = useStore()
  const navigate=useNavigate()
  const [mode,setMode] = useState('login')
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [fullName,setFullName] = useState('')
  const [error,setError] = useState('')
  const [notice,setNotice] = useState('')
  const [busy,setBusy] = useState(false)
  if (user && mode!=='reset') return <Navigate to="/orders" replace/>
  const submit=async e=>{
    e.preventDefault();setBusy(true);setError('');setNotice('')
    if (!isConfigured) {setError('Supabase холболтоо тохируулна уу.');setBusy(false);return}
    try {
      if(mode==='reset'){const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+'/reset-password'});if(error)throw error;setNotice('Нууц үг сэргээх холбоосыг и-мэйлээр илгээлээ.')}
      else if(mode==='register'){if(password.length<8)throw new Error('Нууц үг 8 ба түүнээс дээш тэмдэгттэй байх ёстой.');const {data,error}=await supabase.auth.signUp({email,password,options:{data:{full_name:fullName},emailRedirectTo:window.location.origin+'/auth'}});if(error)throw error;setNotice(data.session?'Бүртгэл амжилттай.':'Бүртгэл үүслээ. И-мэйлээ баталгаажуулна уу.');if(data.session)navigate('/orders')}
      else {const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;navigate('/orders')}
    } catch(err){setError(err.message)} finally {setBusy(false)}
  }
  return <main className="page-shell flex justify-center"><div className="auth-card">
    <div className="text-center"><span className="brand-mark mx-auto mb-5"><Sprout size={23}/></span><p className="eyebrow">GREENROOM-Д ТАВТАЙ МОРИЛ</p><h1 className="serif text-4xl mt-3">{mode==='register'?'Бүртгэл үүсгэх':mode==='reset'?'Нууц үг сэргээх':'Тавтай морил'}</h1><p className="text-sm text-[#829085] mt-3">{mode==='register'?'Ногоон ертөнцийн нэг хэсэг болоорой':mode==='reset'?'Бүртгэлтэй и-мэйлээ оруулна уу':'Бүртгэлээрээ нэвтрэн захиалгаа удирдаарай'}</p></div>
    <form onSubmit={submit} className="mt-8 space-y-4">{mode==='register'&&<label className="form-field">Таны нэр<input required minLength="2" value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Бүтэн нэр"/></label>}
      <label className="form-field">И-мэйл<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label>
      {mode!=='reset'&&<label className="form-field">Нууц үг<input required type="password" minLength={mode==='register'?8:1} autoComplete={mode==='register'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••"/></label>}
      {error&&<p role="alert" className="error-text">{error}</p>}{notice&&<p className="success-text">{notice}</p>}
      <button disabled={busy} className="primary-btn w-full justify-center" type="submit">{busy?'Түр хүлээнэ үү...':mode==='register'?'Бүртгүүлэх':mode==='reset'?'Холбоос илгээх':'Нэвтрэх'}<ArrowRight size={17}/></button>
    </form>
    <div className="mt-6 text-center text-sm text-[#65756b] space-y-3"><button className="hover:underline" onClick={()=>{setMode(mode==='register'?'login':'register');setError('')}}>{mode==='register'?'Бүртгэлтэй юу? Нэвтрэх':'Бүртгэл байхгүй юу? Бүртгүүлэх'}</button><br/><button className="hover:underline" onClick={()=>{setMode(mode==='reset'?'login':'reset');setError('')}}>{mode==='reset'?'Нэвтрэх рүү буцах':'Нууц үгээ мартсан уу?'}</button></div>
  </div></main>
}

function ResetPassword() {
  const [pass,setPass]=useState('')
  const [message,setMessage]=useState('')
  const submit=async e=>{e.preventDefault();const {error}=await supabase.auth.updateUser({password:pass});setMessage(error?error.message:'Нууц үг шинэчлэгдлээ. Нэвтэрнэ үү.')}
  return <main className="page-shell max-w-xl"><h1 className="serif text-4xl mb-7">Шинэ нууц үг</h1><form onSubmit={submit} className="space-y-4"><input required minLength="8" type="password" className="input" value={pass} onChange={e=>setPass(e.target.value)}/><button className="primary-btn">Шинэчлэх</button></form><p className="mt-3">{message}</p></main>
}

function Cart() {
  const {cart,changeQty,removeFromCart,total,user,placeOrder,isConfigured} = useStore()
  const navigate=useNavigate()
  const [phone,setPhone]=useState('')
  const [address,setAddress]=useState('')
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const checkout=async e=>{
    e.preventDefault()
    if(!user){navigate('/auth');return}
    setBusy(true);setError('')
    try{await placeOrder({phone,address});navigate('/orders',{state:{notice:'Захиалга үүслээ. Төлбөрийн төлөв хүлээгдэж байна.'}})}
    catch(err){setError(err.message)}
    finally{setBusy(false)}
  }
  return <main className="page-shell"><div className="section-heading"><p className="eyebrow">МИНИЙ САГС</p><h1 className="serif">Таны сагс</h1><p>{cart.length} төрлийн ургамал</p></div>
    {!cart.length?<div className="space-y-4">
      <div className="flex justify-end">
        <Link to="/shop" className="primary-btn">Ургамал сонгох <ArrowRight size={17}/></Link>
      </div>
      <div className="empty-state min-h-[260px] flex flex-col items-center justify-center gap-4" style={{ padding: '24px' }}>
        <ShoppingBag size={36} aria-hidden="true"/>
        <p>Таны сагс одоогоор хоосон байна.</p>
      </div>
    </div>:<div className="grid lg:grid-cols-[1.3fr_.7fr] gap-8 items-start">
      <div className="space-y-3">{cart.map(item=><div key={item.id} className="cart-item"><div className="cart-art"><PlantArt plant={item} className="h-full w-full"/></div><div className="flex-1 min-w-0"><p className="font-medium">{item.name}</p><p className="text-sm text-[#8b958b] mt-1">{money(item.price)}</p><div className="flex items-center gap-3 mt-4"><button onClick={()=>changeQty(item.id,item.quantity-1)} aria-label="Тоо хасах"><Minus size={16}/></button><span className="font-semibold text-sm">{item.quantity}</span><button onClick={()=>changeQty(item.id,item.quantity+1)} aria-label="Тоо нэмэх"><Plus size={16}/></button></div></div><div className="flex flex-col items-end justify-between h-full gap-6"><button aria-label="Устгах" onClick={()=>{if(window.confirm('Сагснаас хасах уу?'))removeFromCart(item.id)}}><Trash2 size={17} className="text-[#a5a4a0] hover:text-red-500"/></button><strong className="text-sm">{money(item.price*item.quantity)}</strong></div></div>)}</div>
      <form className="checkout-panel" onSubmit={checkout}><h2 className="serif text-3xl mb-6">Захиалгын мэдээлэл</h2><label className="form-field">Утасны дугаар<input required type="tel" inputMode="numeric" pattern="[0-9]{8}" maxLength="8" placeholder="99112233" value={phone} onChange={e=>setPhone(e.target.value)}/></label><label className="form-field mt-4">Хүргэлтийн хаяг<textarea required minLength="5" maxLength="400" placeholder="Дүүрэг, хороо, байр..." rows="3" value={address} onChange={e=>setAddress(e.target.value)}/></label>
        <div className="border-t border-[#e0e4db] flex items-center justify-between mt-6 pt-5"><span>Нийт</span><strong className="text-2xl">{money(total)}</strong></div>
        {!isConfigured&&<p className="text-xs mt-4 text-[#95673a]">Демо горим: захиалга Supabase холбосны дараа ажиллана.</p>}
        {error&&<p className="error-text mt-4" role="alert">{error}</p>}
        <button type="submit" disabled={busy||!isConfigured} className="primary-btn w-full mt-6 justify-center">{busy?'Үүсгэж байна...':user?'Захиалга үүсгэх':'Нэвтэрч захиалах'}<ArrowRight size={17}/></button>
        <p className="text-xs text-[#8c988d] leading-relaxed mt-4">Захиалга эхлээд “Хүлээгдэж буй” төлөвтэй үүснэ. Зөвхөн Botxon API-аар баталгаажсан төлбөрийг “Төлөгдсөн” болгоно.</p>
      </form>
    </div>}
  </main>
}

function RequireUser({children,admin=false}) {
  const {user,profile,authReady} = useStore()
  if(!authReady) return <div className="empty-state page-shell">Бүртгэл шалгаж байна...</div>
  if(!user) return <Navigate to="/auth" replace/>
  if(admin && !profile) return <div className="empty-state page-shell">Эрхийг шалгаж байна...</div>
  if(admin && profile.role!=='admin') return <Navigate to="/" replace/>
  return children
}

const failedInvoiceMessage = 'Нэхэмжлэх амжилтгүй болсон. Админтай холбогдоно уу.'
const orderFields = '*, order_items(quantity,unit_price,products(name)), qpay_invoices(invoice_id,created_at)'

function Orders() {
  const {user,profile} = useStore()
  const [orders,setOrders]=useState([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [paying,setPaying]=useState(null)
  const [canceling,setCanceling]=useState(null)
  const [invoice,setInvoice]=useState(null)
  useInvoiceReview(orders,setOrders,invoice?.orderId)
  const [checking,setChecking]=useState(false)
  const [testBusy,setTestBusy]=useState(false)
  const [notice,setNotice]=useState('')
  // QPay bank deep links require an installed mobile app; desktop browsers use QR.
  const isMobile = typeof navigator !== 'undefined' && (
    navigator.userAgentData?.mobile === true ||
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  )
  const paymentLinks = (invoice?.urls || []).filter(item=>{
    try {
      const url=new URL(item.link)
      return url.protocol==='https:' || (isMobile && /^[a-z][a-z0-9+.-]*:$/.test(url.protocol) && !['http:','javascript:','data:','file:','blob:','vbscript:','intent:','tel:','sms:','mailto:'].includes(url.protocol))
    } catch { return false }
  })
  useEffect(()=>{
    if(!supabase||!user)return
    let alive=true
    customerOrders(user.id).order('created_at',{ascending:false})
      .then(({data,error})=>{if(alive){setOrders(data||[]);setError(error?.message||'');setLoading(false)}})
    return ()=>{alive=false}
  },[user])
  const cancelOrder=async order=>{
    if(!window.confirm('Энэ захиалгыг цуцлах уу? Төлбөр төлөгдөөгүй захиалга цуцлагдаж, ургамлын үлдэгдэл буцаан нэмэгдэнэ.'))return
    setCanceling(order.id);setError('')
    try{
      const {data,error}=await supabase.functions.invoke('cancel-order',{body:{orderId:order.id}})
      if(error){
        let message=error.message
        try{const details=await error.context?.json();message=details?.error||message}catch{/* response may be unavailable */}
        throw new Error(message)
      }
      if(data?.status!=='cancelled')throw new Error('Захиалга цуцлагдсан эсэхийг баталгаажуулж чадсангүй.')
      setOrders(current=>current.filter(item=>item.id!==order.id))
    }catch(err){setError('Захиалга цуцлахад алдаа гарлаа: '+err.message)}
    finally{setCanceling(null)}
  }
  const signOut=async()=>{await supabase.auth.signOut()}
  const closeInvoice=()=>{
    setInvoice(null)
    setError('')
    setNotice('QR цонх хаагдлаа. Нэхэмжлэх хүчинтэй хэвээр; төлбөрөө шалгах эсвэл QR-г дахин нээж болно.')
  }
  const createTestOrder=async()=>{
    if(!window.confirm('1,000₮-ийн туршилтын захиалга үүсгэх үү? Банкны апп-аар баталгаажуулбал бодит мөнгө шилжинэ. Бараа хүргэхгүй.'))return
    setTestBusy(true);setError('');setNotice('')
    try{
      const {data,error}=await supabase.functions.invoke('botxon-test-order',{body:{}})
      if(error||!data?.orderId)throw new Error(error?.message||'Туршилтын захиалга үүссэнгүй.')
      const {data:row,error:readError}=await customerOrders(user.id).eq('id',data.orderId).single()
      if(readError||!row)throw new Error('Захиалгын жагсаалтаа шинэчилнэ үү.')
      if(dueForReview(row)){
        const status=await checkPayment(row.id,{reopen:true})
        if(status!=='pending')return
      }
      setOrders(items=>[row,...items.filter(item=>item.id!==row.id)])
      setNotice('1,000₮-ийн туршилтын захиалга бэлэн. QPay-аар төлөх товчийг дараарай.')
    }catch(err){setError(err.message)}
    finally{setTestBusy(false)}
  }
  const pay=async order=>{
    if(!order.payment_ref&&!window.confirm('QPay нэхэмжлэх үүсгэх үү? QR үүссэний дараа Botxon-оор хүчингүй болгох хүртэл захиалгыг цуцлах боломжгүй.'))return
    setPaying(order.id);setError('');setNotice('')
    try{
      // Cached QR data can outlive the invoice at the gateway.
      if(order.payment_ref?.startsWith('botxon:')&&order.payment_ref!=='botxon:creating'){
        const status=await checkPayment(order.id,{reopen:true})
        if(status!=='pending')return
      }
      const {data,error}=await supabase.functions.invoke('botxon-invoice',{body:{orderId:order.id}})
      if(error){
        let message=error.message
        try{const details=await error.context?.json();message=details?.error||message}catch{/* provider response may be unavailable */}
        throw new Error(message)
      }
      if(data?.status==='failed'){reportFailedInvoice(order.id);return}
      if(!data?.invoice_id)throw new Error('QPay нэхэмжлэх үүссэнгүй.')
      setInvoice({orderId:order.id,...data})
      const payment_ref='botxon:'+data.invoice_id
      setOrders(items=>items.map(item=>item.id===order.id?{...item,payment_ref}:item))
      if(!order.qpay_invoices){
        const {data:invoiceRow}=await supabase.from('qpay_invoices').select('invoice_id,created_at').eq('order_id',order.id).maybeSingle()
        if(invoiceRow)setOrders(items=>items.map(item=>item.id===order.id?{...item,qpay_invoices:invoiceRow}:item))
      }
    }catch(err){
      setError('QPay төлбөр: '+err.message)
      const {data:latest}=await supabase.from('orders').select('payment_ref,status,qpay_invoices(invoice_id,created_at)').eq('id',order.id).maybeSingle()
      if(latest)setOrders(items=>items.map(item=>item.id===order.id?{...item,...latest}:item))
    }
    finally{setPaying(null)}
  }
  const reportFailedInvoice=useCallback(orderId=>{
    const now=Date.now()
    setOrders(items=>hideFailedOrder(items,orderId,now))
    setInvoice(current=>current?.orderId===orderId?null:current)
    setError(failedInvoiceMessage)
  },[])
  useEffect(()=>{
    if(!invoice?.orderId)return
    const id=invoice.orderId
    let stopped=false,timer,inFlight=false
    const poll=async()=>{
      if(stopped||inFlight)return
      clearTimeout(timer);inFlight=true
      try{
        const {data,error}=await supabase.functions.invoke('botxon-status',{body:{orderId:id}})
        if(!stopped&&!error&&data?.status==='failed'){
          reportFailedInvoice(id);return
        }
        if(!stopped&&!error&&data?.status==='paid'){
          setOrders(items=>items.map(item=>item.id===id?{...item,status:'paid'}:item))
          setError('');setInvoice(null);setNotice('Төлбөр амжилттай баталгаажлаа.');return
        }
      }catch{/* manual check remains available */}finally{inFlight=false}
      if(!stopped)timer=setTimeout(poll,12000)
    }
    const onReturn=()=>{if(document.visibilityState==='visible')void poll()}
    timer=setTimeout(poll,12000)
    window.addEventListener('focus',onReturn)
    window.addEventListener('pageshow',onReturn)
    document.addEventListener('visibilitychange',onReturn)
    return ()=>{stopped=true;clearTimeout(timer);window.removeEventListener('focus',onReturn);window.removeEventListener('pageshow',onReturn);document.removeEventListener('visibilitychange',onReturn)}
  },[invoice?.orderId,reportFailedInvoice])
  const checkPayment=async(orderId,{reopen=false}={})=>{
    if(!orderId)return
    setChecking(true);setError('');setNotice('')
    try{
      const {data,error}=await supabase.functions.invoke('botxon-status',{body:{orderId}})
      if(error){
        let message=error.message
        try{const details=await error.context?.json();message=details?.error||message}catch{/* response unavailable */}
        throw new Error(message)
      }
      if(data?.status==='paid'){
        setOrders(items=>items.map(item=>item.id===orderId?{...item,status:'paid'}:item))
        setInvoice(null);setNotice('Төлбөр амжилттай баталгаажлаа.')
      }else if(data?.status==='failed'){
        reportFailedInvoice(orderId)
      }else if(reopen&&data?.status==='pending')return 'pending'
      else setError('QPay төлбөр хараахан баталгаажаагүй байна. Төлбөр хийсний дараа дахин шалгана уу.')
    }catch(err){setError('QPay шалгалт: '+err.message)}
    finally{setChecking(false)}
  }

  const hideOrder=async order=>{
    setCanceling(order.id);setError('');setNotice('')
    try{
      const {data,error}=await supabase.rpc('hide_pending_botxon_order',{p_order_id:order.id})
      if(error||data!==true){
        setError('Захиалгыг хасаж чадсангүй. Төлбөрийн төлөвийг дахин шалгана уу.')
        return
      }
      setOrders(items=>items.filter(item=>item.id!==order.id||item.status!=='pending'))
      setNotice('Захиалгыг жагсаалтаас хаслаа. Банкны нэхэмжлэхийг цуцлаагүй.')
    }catch{
      setError('Захиалгыг хасаж чадсангүй. Холболтоо шалгаад дахин оролдоно уу.')
    }finally{setCanceling(null)}
  }

  return <main className="page-shell"><div className="section-heading"><p className="eyebrow">МИНИЙ БҮРТГЭЛ</p><h1 className="serif">Миний захиалгууд</h1><p>Сайн байна уу, {profile?.full_name || user.email}</p><button className="secondary-btn mt-5" onClick={signOut}><LogIn size={17}/> Гарах</button></div>
    {notice&&<p className="mb-6 rounded-xl bg-[#e6efe3] p-4 text-sm" role="status">{notice}</p>}
    {error&&<p className="error-text mb-6" role="alert">{error}</p>}
    {profile?.role==='admin'&&<div className="order-card mb-6"><p className="eyebrow">ЗӨВХӨН АДМИН</p><h2 className="text-xl font-semibold mt-2">QPay төлбөрийн туршилт — 1,000₮</h2><p className="text-sm mt-2 text-[#748274]">Бараа хүргэхгүй. Банкны апп-аар зөвшөөрвөл бодит мөнгө шилжинэ.</p><button className="primary-btn mt-4" disabled={testBusy||Boolean(canceling)} onClick={createTestOrder}>{testBusy?'Үүсгэж байна...':'1,000₮ туршилтын захиалга үүсгэх'}<ArrowRight size={17}/></button></div>}
    {loading?<div className="empty-state">Захиалга ачаалж байна...</div>:!orders.length?<div className="space-y-4">
      <div className="flex justify-end">
        <Link to="/shop" className="primary-btn">Ургамал сонгох <ArrowRight size={17}/></Link>
      </div>
      <div className="empty-state min-h-[260px] flex flex-col items-center justify-center gap-4" style={{ padding: '24px' }}>
        <ShoppingBag size={36} aria-hidden="true"/>
        <p>Захиалгын түүх хоосон байна.</p>
      </div>
    </div>:<div className="space-y-5">{orders.map(o=><article className="order-card" key={o.id}><div className="flex flex-wrap gap-4 justify-between items-start"><div><p className="text-xs text-[#92a093]">#{o.id.slice(0,8)} · {new Date(o.created_at).toLocaleDateString('mn-MN')}</p><h3 className="text-xl font-semibold mt-2">{money(o.total_amount)}</h3></div><span className={o.status==='paid'?'status-paid':'status-pending'}>{o.status==='paid'?'Төлөгдсөн':o.status==='cancelled'?'Цуцлагдсан':'Хүлээгдэж буй'}</span></div>{o.status==='paid'&&o.address!=='QPay туршилт — хүргэлтгүй'&&<p className="mt-3 text-sm text-[#55715d]">Хүргэлт: {({unfulfilled:'Бэлтгээгүй',preparing:'Бэлтгэж буй',shipped:'Хүргэлтэд гарсан',delivered:'Хүргэгдсэн'})[o.fulfillment_status]||'Бэлтгээгүй'}</p>}<div className="mt-4 text-sm text-[#748274] space-y-1">{o.order_items?.map((i,j)=><p key={j}>{i.products?.name || 'Ургамал'} × {i.quantity} · {money(i.unit_price)}</p>)}</div>
      {o.status==='pending'&&<PendingOrderActions order={o} paying={paying} checking={checking}
        canceling={canceling} testBusy={testBusy} pay={pay} cancelOrder={cancelOrder}
        hideOrder={hideOrder} checkPayment={checkPayment}/>}
    </article>)}</div>}
    {invoice&&<div className="fixed inset-0 z-50 bg-[#15251b]/70 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="QPay төлбөр">
      <div className="bg-[#fafaf5] text-[#254b37] w-full max-w-md rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[94vh] overflow-y-auto">
        <div className="flex justify-between gap-4 items-center"><div><p className="eyebrow">QPay ТӨЛБӨР</p><h2 className="serif text-3xl mt-2">QR кодоор төлөх</h2></div><button className="rounded-full border border-[#d6e1d1] p-2" onClick={closeInvoice} aria-label="Хаах"><X size={20}/></button></div>
        <p className="mt-4 text-sm text-[#65766b]">{isMobile?'Банкны апп сонгох эсвэл QR кодыг өөр төхөөрөмжөөр уншуулна уу.':'Гар утасныхаа банкны аппын QR уншигчаар доорх кодыг уншуулна уу. Компьютер дээр банкны гар утасны апп нээгдэхгүй.'} Төлбөрийг автоматаар шалгана. Энэ нь бодит төлбөр байж болно.</p>
        {invoice.qr_image?<img className="mx-auto my-5 w-60 h-60 object-contain rounded-2xl bg-white p-3" alt="QPay төлбөрийн QR код" src={invoice.qr_image.startsWith('data:image/')?invoice.qr_image:`data:image/png;base64,${invoice.qr_image}`}/>:<p className="my-7 text-center text-sm text-[#8e7456]">QR зураг буцаагдаагүй. {paymentLinks.length?'Доорх холбоосыг ашиглана уу.':'Гар утаснаасаа сайтаа нээх эсвэл админтай холбогдоно уу.'}</p>}
        <div className="text-center font-semibold text-2xl">{money(invoice.amount)}</div>
        {paymentLinks.length>0&&<PaymentLinks key={invoice.invoice_id} links={paymentLinks} isMobile={isMobile}/>}
        {!isMobile&&<p className="mt-5 rounded-xl bg-[#e6efe3] p-3 text-center text-sm text-[#254b37]">Банкны аппын товчнууд зөвхөн гар утсан дээр харагдана. QR уншуулж төлсний дараа доорх товчийг дарна уу.</p>}
        {isMobile&&<p className="mt-4 text-center text-xs text-[#65766b]">Банкны апп суулгасан байх шаардлагатай. Safari эсвэл Chrome-оор сайтаа нээгээрэй. Төлсний дараа GREENROOM руу буцаж ирэхэд төлбөрийг автоматаар шалгана. Апп нээгдэхгүй бол өөр банк сонгох эсвэл QR код ашиглана уу.</p>}
        {error&&<p className="error-text mt-4" role="alert">{error}</p>}
        <button className="primary-btn w-full justify-center mt-6" disabled={checking} onClick={()=>checkPayment(invoice.orderId)}>{checking?'Шалгаж байна...':'Төлбөр шалгах'} <Check size={17}/></button>
        <button className="w-full mt-4 text-sm underline" onClick={closeInvoice}>QR хаах — дараа төлөх</button>
      </div>
    </div>}
  </main>
}

function fetchAdminData(){
  return Promise.all([
      supabase.from('orders').select('id,total_amount,status,fulfillment_status,payment_ref,created_at,profiles(full_name),order_items(products(slug))').order('created_at',{ascending:false}),
      supabase.from('profiles').select('id,full_name,role,created_at'),
      supabase.from('payments').select('id,order_id,amount,status,provider,created_at').order('created_at',{ascending:false}),
  ])
}

function Admin() {
  const {products,categories,refreshProducts} = useStore()
  const [tab,setTab]=useState('products')
  const [orders,setOrders]=useState([])
  const [users,setUsers]=useState([])
  const [payments,setPayments]=useState([])
  const [editing,setEditing]=useState(null)
  const empty={name:'',slug:'',description:'',subtitle:'',category_id:'',price:'',stock:'',form:'monstera',light:'Шууд бус гэрэл',water:'7 хоногт 1 удаа',pot_color:'#b99070',active:true,image_url:''}
  const [form,setForm]=useState(empty)
  const [image,setImage]=useState(null)
  const [preview,setPreview]=useState('')
  const [error,setError]=useState('')
  const [notice,setNotice]=useState('')
  const [busy,setBusy]=useState(false)
  const [adminLoading,setAdminLoading]=useState(true)
  const [query,setQuery]=useState('')
  const [statusFilter,setStatusFilter]=useState('all')
  const [deliveryBusy,setDeliveryBusy]=useState(null)
  const [paymentBusy,setPaymentBusy]=useState(null)

  const applyAdminResults=useCallback(([o,u,pm])=>{
    if(o.error||u.error||pm.error){setError('Админы өгөгдлийг бүрэн татаж чадсангүй. Дахин шинэчилнэ үү.');setAdminLoading(false);return}
    setOrders(o.data||[]);setUsers(u.data||[]);setPayments(pm.data||[]);setAdminLoading(false)
  },[])
  const loadAdmin=async()=>{
    setAdminLoading(true);setError('')
    try{applyAdminResults(await fetchAdminData())}
    catch{setError('Админы өгөгдлийг татаж чадсангүй.');setAdminLoading(false)}
  }
  useEffect(()=>{
    let active=true
    fetchAdminData().then(results=>{if(active)applyAdminResults(results)})
      .catch(()=>{if(active){setError('Админы өгөгдлийг татаж чадсангүй.');setAdminLoading(false)}})
    return ()=>{active=false}
  },[applyAdminResults])
  useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(''),4500);return()=>clearTimeout(timer)},[notice])
  const reconcilePayment=async order=>{
    setPaymentBusy(order.id);setError('')
    try{
      const {data,error}=await supabase.functions.invoke('botxon-admin-check',{body:{orderId:order.id}})
      if(error){let message=error.message;try{message=(await error.context?.json())?.error||message}catch{/* response unavailable */}throw new Error(message)}
      if(data?.status==='paid'){await loadAdmin();setNotice('Botxon төлбөр баталгаажлаа.')}
      else setNotice(data?.status==='failed'?'Нэхэмжлэх амжилтгүй байна.':'Төлбөр хараахан баталгаажаагүй байна.')
    }catch(err){setError(err.message)}finally{setPaymentBusy(null)}
  }
  const setDelivery=async(order,value)=>{
    if(order.status!=='paid'||!['unfulfilled','preparing','shipped','delivered'].includes(value))return
    setDeliveryBusy(order.id);setError('')
    try{
      const {data,error}=await supabase.from('orders').update({fulfillment_status:value}).eq('id',order.id).eq('status','paid').select('id,fulfillment_status').single()
      if(error||!data)throw new Error('Хүргэлтийн төлөвийг шинэчилж чадсангүй.')
      setOrders(current=>current.map(o=>o.id===order.id?{...o,fulfillment_status:data.fulfillment_status}:o))
      setNotice('Хүргэлтийн төлөв шинэчлэгдлээ.')
    }catch(err){setError(err.message)}finally{setDeliveryBusy(null)}
  }
  const startEdit=p=>{setEditing(p.id);setForm({...empty,...p,category_id:p.category_id||''});setImage(null);setPreview(p.image_url||'');window.scrollTo({top:150,behavior:'smooth'})}
  const reset=()=>{setEditing(null);setForm(empty);setImage(null);setPreview('');setError('');setNotice('')}
  const onFile=e=>{
    const f=e.target.files?.[0];if(!f)return
    if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>4*1024*1024){setError('JPG, PNG, WEBP зураг (4 MB хүртэл) оруулна уу.');return}
    setImage(f);setPreview(URL.createObjectURL(f));setError('')
  }
  const save=async e=>{
    e.preventDefault();setError('');setNotice('');setBusy(true)
    try{
      if(form.name.trim().length<2||!form.slug.trim().match(/^[a-z0-9-]+$/)||form.slug==='internal-botxon-test-1000'||form.price===''||form.stock===''||!Number.isSafeInteger(Number(form.price))||!Number.isSafeInteger(Number(form.stock))||Number(form.price)<1||Number(form.stock)<0||!form.category_id)throw new Error('Нэр, ангилал, үнэ, үлдэгдлээ шалгана уу.')
      let image_url=form.image_url||null
      if(image){
        const path=`catalog/${crypto.randomUUID()}.${image.name.split('.').pop().toLowerCase()}`
        const {error:uploadError}=await supabase.storage.from('plant-images').upload(path,image,{contentType:image.type,upsert:false})
        if(uploadError)throw uploadError
        image_url=supabase.storage.from('plant-images').getPublicUrl(path).data.publicUrl
      }
      const payload={name:form.name.trim(),slug:form.slug.trim().toLowerCase(),description:form.description,subtitle:form.subtitle,category_id:form.category_id,price:Number(form.price),stock:Number(form.stock),form:form.form,light:form.light,water:form.water,pot_color:form.pot_color,active:form.active,image_url}
      const query=editing?supabase.from('products').update(payload).eq('id',editing):supabase.from('products').insert(payload)
      const {error:saveError}=await query
      if(saveError)throw saveError
      await refreshProducts();reset();setNotice('Амжилттай хадгаллаа.')
    }catch(err){setError(err.message)}finally{setBusy(false)}
  }
  const remove=async plant=>{
    if(!window.confirm(`"${plant.name}" бүтээгдэхүүнийг устгах уу? Холбоотой захиалга байвал устгах боломжгүй.`))return
    const {error}=await supabase.from('products').delete().eq('id',plant.id)
    if(error)setError(error.message);else {await refreshProducts();setNotice('Бүтээгдэхүүн устгагдлаа.')}
  }
  const labels={paid:'Төлөгдсөн',pending:'Хүлээгдэж буй',cancelled:'Цуцлагдсан',failed:'Амжилтгүй',refunded:'Буцаагдсан'}
  const deliveryLabels={unfulfilled:'Бэлтгээгүй',preparing:'Бэлтгэж буй',shipped:'Хүргэлтэд гарсан',delivered:'Хүргэгдсэн'}
  const isTest=o=>o.order_items?.some(i=>i.products?.slug==='internal-botxon-test-1000')
  const actualOrders=orders.filter(o=>!isTest(o))
  const actualIds=new Set(actualOrders.map(o=>o.id))
  const revenue=payments.filter(p=>p.status==='paid'&&actualIds.has(p.order_id)).reduce((a,p)=>a+Number(p.amount),0)
  const matches=(...fields)=>fields.join(' ').toLowerCase().includes(query.trim().toLowerCase())
  const visibleOrders=orders.filter(o=>(statusFilter==='all'||o.status===statusFilter)&&matches(o.id,o.profiles?.full_name,labels[o.status],isTest(o)?'туршилт':''))
  const visibleUsers=users.filter(u=>(statusFilter==='all'||u.role===statusFilter)&&matches(u.full_name,u.id))
  const visiblePayments=payments.filter(p=>(statusFilter==='all'||p.status===statusFilter)&&matches(p.id,p.order_id,p.provider,labels[p.status]))
  const visibleProducts=products.filter(p=>(statusFilter==='all'||String(p.active!==false)===statusFilter)&&matches(p.name,p.slug,p.category))
  const filters=tab==='orders'?['pending','paid','cancelled']:tab==='users'?['admin','customer']:tab==='payments'?['pending','paid','failed','refunded']:['true','false']
  const filterLabel={...labels,admin:'Админ',customer:'Хэрэглэгч',true:'Идэвхтэй',false:'Нуугдсан'}
  return <main className="page-shell"><div className="section-heading"><p className="eyebrow">GREENROOM / УДИРДЛАГА</p><h1 className="serif">Админ самбар</h1><p>Бүтээгдэхүүн, захиалга, орлогын удирдлага</p></div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"><div className="stat-card"><span>Бүтээгдэхүүн</span><strong>{products.length}</strong><Leaf size={21}/></div><div className="stat-card"><span>Захиалга</span><strong>{actualOrders.length}</strong><ShoppingBag size={21}/></div><div className="stat-card"><span>Хэрэглэгч</span><strong>{users.length}</strong><UserRound size={21}/></div><div className="stat-card"><span>Баталгаажсан орлого</span><strong className="text-2xl">{money(revenue)}</strong><BarChart3 size={21}/></div></div>
    <AdminAnalytics orders={orders} users={users} payments={payments} loading={adminLoading}/>
    <div className="flex gap-3 overflow-auto border-b border-[#dce2d5] mb-8 pb-3">{[['products','Бүтээгдэхүүн'],['orders','Захиалга'],['users','Хэрэглэгч'],['payments','Төлбөр']].map(([value,label])=><button key={value} className={tab===value?'tab-active':'tab'} onClick={()=>{setTab(value);setQuery('');setStatusFilter('all')}}>{label}</button>)}</div>
    {error&&<p className="error-text mb-4" role="alert">{error}</p>}{notice&&<div className="greenroom-toast" role="status"><Check size={20}/><span>{notice}</span><button aria-label="Хаах" onClick={()=>setNotice('')}><X size={16}/></button></div>}
    <div className="flex flex-wrap gap-3 mb-6"><input className="input flex-1 min-w-[160px]" aria-label="Админ хайлт" placeholder="Нэр эсвэл дугаараар хайх..." value={query} onChange={e=>setQuery(e.target.value)}/><select className="input flex-1 min-w-[140px]" aria-label="Төлөвөөр шүүх" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option value="all">Бүх төлөв</option>{filters.map(v=><option key={v} value={v}>{filterLabel[v]||v}</option>)}</select><button className="secondary-btn" disabled={adminLoading} onClick={loadAdmin}>{adminLoading?'Ачаалж байна...':'Шинэчлэх'}</button></div>
    {tab==='products'&&<div className="grid xl:grid-cols-[.85fr_1.15fr] gap-8 items-start"><form className="admin-form space-y-4" onSubmit={save}><div className="flex items-center justify-between"><h2 className="serif text-2xl">{editing?'Бүтээгдэхүүн засах':'Шинэ ургамал'}</h2>{editing&&<button type="button" onClick={reset} aria-label="Болих"><X size={20}/></button>}</div>
      <label className="form-field">Нэр<input required minLength="2" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
      <label className="form-field">Slug (латин, URL)<input required pattern="[a-z0-9-]+" value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})}/></label>
      <label className="form-field">Ангилал<select required value={form.category_id} onChange={e=>setForm({...form,category_id:e.target.value})}><option value="">Сонгох</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <div className="grid grid-cols-2 gap-3"><label className="form-field">Үнэ (₮)<input type="number" required min="0" step="1" value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></label><label className="form-field">Үлдэгдэл<input type="number" required min="0" step="1" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})}/></label></div>
      <label className="form-field">Товч тайлбар<input value={form.subtitle} onChange={e=>setForm({...form,subtitle:e.target.value})}/></label>
      <label className="form-field">Дэлгэрэнгүй<textarea rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
      <div className="grid grid-cols-2 gap-3"><label className="form-field">Гэрэл<input value={form.light} onChange={e=>setForm({...form,light:e.target.value})}/></label><label className="form-field">Усалгаа<input value={form.water} onChange={e=>setForm({...form,water:e.target.value})}/></label></div>
      <label className="form-field">Ургамлын хэлбэр<select value={form.form} onChange={e=>setForm({...form,form:e.target.value})}>{['monstera','snake','ficus','cactus','pothos','flower','stem','succulent','palm','fern'].map(v=><option key={v}>{v}</option>)}</select></label>
      <label className="form-field">Зураг (JPG, PNG, WEBP / max 4MB)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={onFile}/></label>
      {preview&&<img src={preview} alt="Зургийн урьдчилсан харагдац" className="w-32 h-32 object-contain rounded-xl bg-[#f0f1e8]"/>}
      <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={form.active} onChange={e=>setForm({...form,active:e.target.checked})}/> Нийтэд харуулах</label>
      <button disabled={busy} className="primary-btn w-full justify-center" type="submit">{busy?'Хадгалж байна...':editing?'Өөрчлөлт хадгалах':'Бүтээгдэхүүн нэмэх'}<Check size={16}/></button>
      </form><div className="admin-table"><h2 className="serif text-2xl mb-5">Бүтээгдэхүүний жагсаалт</h2>{!visibleProducts.length&&<p className="text-sm text-[#65766b]">Бүтээгдэхүүн олдсонгүй.</p>}{visibleProducts.map(pl=><div key={pl.id} className="flex gap-3 justify-between items-center border-b border-[#e3e5df] py-3"><div><p className="font-medium text-sm">{pl.name}</p><p className="text-xs text-[#899588]">{money(pl.price)} · {pl.stock} ширхэг · {pl.active===false?'Нуугдсан':'Идэвхтэй'}</p></div><div className="flex gap-3 text-sm"><button className="text-[#376648] hover:underline" onClick={()=>startEdit(pl)}>Засах</button><button className="text-red-700 hover:underline" onClick={()=>remove(pl)}>Устгах</button></div></div>)}</div></div>}
    {tab==='orders'&&<div className="admin-table overflow-x-auto"><h2 className="serif text-2xl mb-4">Захиалгын мэдээлэл</h2>{!visibleOrders.length?<p className="text-sm text-[#65766b]">Захиалга олдсонгүй.</p>:<table className="w-full text-sm text-left"><thead><tr><th>Захиалга</th><th>Хэрэглэгч</th><th>Нийт</th><th>Огноо</th><th>Төлбөр</th><th>Хүргэлт</th></tr></thead><tbody>{visibleOrders.map(o=><tr key={o.id}><td>#{o.id.slice(0,8)}{isTest(o)&&<span className="block text-xs">Туршилт</span>}</td><td>{o.profiles?.full_name||'Хэрэглэгч'}</td><td>{money(o.total_amount)}</td><td>{new Date(o.created_at).toLocaleDateString('mn-MN')}</td><td>{labels[o.status]||o.status}{o.status==='pending'&&o.payment_ref?.startsWith('botxon:')&&o.payment_ref!=='botxon:creating'&&<button className="block text-[#376648] underline text-xs mt-2" disabled={paymentBusy===o.id} onClick={()=>reconcilePayment(o)}>{paymentBusy===o.id?'Шалгаж байна...':'QPay шалгах'}</button>}</td><td>{o.status==='paid'&&!isTest(o)?<select className="input" aria-label="Хүргэлтийн төлөв" disabled={deliveryBusy===o.id} value={o.fulfillment_status||'unfulfilled'} onChange={e=>setDelivery(o,e.target.value)}>{Object.entries(deliveryLabels).map(([v,label])=><option key={v} value={v}>{label}</option>)}</select>:isTest(o)?'Хүргэлтгүй':'Төлбөр хүлээж байна'}</td></tr>)}</tbody></table>}</div>}
    {tab==='users'&&<div className="admin-table overflow-x-auto"><h2 className="serif text-2xl mb-4">Хэрэглэгчид</h2>{!visibleUsers.length?<p className="text-sm">Хэрэглэгч олдсонгүй.</p>:<table className="w-full text-sm text-left"><thead><tr><th>Нэр</th><th>Эрх</th><th>Бүртгүүлсэн</th></tr></thead><tbody>{visibleUsers.map(u=><tr key={u.id}><td>{u.full_name||u.id.slice(0,8)}</td><td>{filterLabel[u.role]||u.role}</td><td>{new Date(u.created_at).toLocaleDateString('mn-MN')}</td></tr>)}</tbody></table>}<p className="text-xs mt-4 text-[#65766b]">Хэрэглэгчийн эрхийг зөвхөн Supabase-ийн хамгаалагдсан удирдлагаар өөрчилнө.</p></div>}
    {tab==='payments'&&<div className="admin-table overflow-x-auto"><h2 className="serif text-2xl mb-4">Төлбөрийн бүртгэл</h2>{!visiblePayments.length?<p className="text-sm">Төлбөр олдсонгүй.</p>:<table className="w-full text-sm text-left"><thead><tr><th>Захиалга</th><th>Үйлчилгээ</th><th>Дүн</th><th>Төлөв</th><th>Огноо</th></tr></thead><tbody>{visiblePayments.map(pm=><tr key={pm.id}><td>#{pm.order_id?.slice(0,8)||'—'}</td><td>{pm.provider==='qpay'?'QPay':pm.provider}</td><td>{money(pm.amount)}</td><td>{labels[pm.status]||pm.status}</td><td>{new Date(pm.created_at).toLocaleDateString('mn-MN')}</td></tr>)}</tbody></table>}<p className="text-xs mt-4 text-[#65766b]">Төлбөрийн төлөвийг зөвхөн сервер баталгаажуулна.</p></div>}
  </main>
}

function NotFound() {return <main className="page-shell empty-state"><Flower2 size={42} className="mx-auto mb-5"/><h1 className="serif text-4xl mb-3">Хуудас олдсонгүй</h1><Link to="/" className="primary-btn w-fit mx-auto mt-4">Нүүр рүү <ArrowRight size={17}/></Link></main>}

function GlobalToast(){const {toast,dismissToast}=useStore();return toast?<div className="greenroom-toast" role="status"><Check size={20}/><span>{toast.message}</span><button aria-label="Хаах" onClick={dismissToast}><X size={16}/></button></div>:null}

export default function App() {
  useHeaderScroll()
  return <div className="min-h-screen flex flex-col"><Header/><Notice/><div className="flex-1">
    <Routes><Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/plant/:slug" element={<PlantRoute/>}/><Route path="/auth" element={<Auth/>}/><Route path="/reset-password" element={<ResetPassword/>}/><Route path="/cart" element={<Cart/>}/><Route path="/orders" element={<RequireUser><Orders/></RequireUser>}/><Route path="/admin" element={<RequireUser admin><Admin/></RequireUser>}/><Route path="*" element={<NotFound/>}/></Routes>
  </div><Footer/><GlobalToast/></div>
}

function PendingOrderActions({ order, paying, checking, canceling, testBusy, pay, cancelOrder, hideOrder, checkPayment }) {
  const creating = order.payment_ref === 'botxon:creating'
  const hasInvoice = order.payment_ref?.startsWith('botxon:') && !creating
  const busy = Boolean(paying || canceling || checking || testBusy || creating)

  return <div className="flex flex-wrap gap-3 mt-5">
    <button disabled={busy} className="primary-btn" onClick={()=>pay(order)}>
      {paying===order.id?'Шилжүүлж байна...':hasInvoice?'QR дахин нээх':'QPay-аар төлөх'}<ArrowRight size={17}/>
    </button>
    {hasInvoice ? <>
      <button disabled={busy} className="secondary-btn" onClick={()=>hideOrder(order)}>
        <Trash2 size={17}/>{canceling===order.id?'Хасаж байна...':'Жагсаалтаас хасах'}
      </button>
      <button className="secondary-btn" disabled={busy} onClick={()=>checkPayment(order.id)}>
        Төлбөр шалгах <Check size={17}/>
      </button>
      <p className="w-full text-xs text-[#748274]">Жагсаалтаас хассан ч банкны нэхэмжлэх цуцлагдахгүй. Төлбөр батлагдвал захиалга дахин харагдана.</p>
    </> : <button disabled={busy} className="secondary-btn" onClick={()=>cancelOrder(order)}>
      <Trash2 size={17}/>{canceling===order.id?'Цуцалж байна...':'Захиалга цуцлах'}
    </button>}
  </div>
}

function customerOrders(userId) {
  // A verified late payment makes an archived order visible again.
  return supabase.from('orders').select(orderFields).eq('user_id',userId)
    .neq('status','cancelled').or('customer_hidden_at.is.null,status.neq.pending')
}

function HeaderLink({ to, mobile, children }) {
  const { pathname, hash } = useLocation()
  const current = pathname === '/' && hash === '#about' ? '/#about' : pathname
  const active = current === to
  const className = mobile ? undefined : active ? 'nav-active' : 'hover:text-[#234a36]'
  return <Link to={to} className={className} aria-current={active ? 'page' : undefined}>{children}</Link>
}

function useHeaderScroll() {
  const location = useLocation()
  const { loadingProducts } = useStore()
  const { pathname, hash } = location
  // The shelf above About may change height when the catalog finishes loading.
  const loadingShelf = pathname === '/' && hash === '#about' && loadingProducts

  useLayoutEffect(() => {
    if (pathname === '/' && (hash === '#about' || hash === '#collection')) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
    } else if (!hash && ['/', '/shop', '/admin'].includes(pathname)) {
      window.scrollTo(0, 0)
    }
  }, [location, pathname, hash, loadingShelf])
}
