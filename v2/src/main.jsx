import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

const WA = '2349133227445'
const AREAS = {
  Ikeja:{lat:6.6018,lon:3.3515,x:150,y:110},
  Yaba:{lat:6.5095,lon:3.3711,x:420,y:205},
  Surulere:{lat:6.4969,lon:3.3559,x:330,y:255},
  Lekki:{lat:6.4474,lon:3.4723,x:690,y:285},
}
const seedDeals = [
  {id:'d5',area:'Ikeja',hood:'Ikeja GRA',cat:'Meals',item:'Jollof + chicken rescue box',seller:'Mama Put Kitchen',was:4500,now:2200,left:5,mins:95,pickup:'8:00pm',rescues:64,stars:4.9,ready:'usually ready by 7:00pm',fresh:'Cooked this evening · packed 6:30pm',verified:true,kg:1.6,km:0.8,inside:'Smoky party jollof, grilled chicken, fried plantain and a drink. Contents vary with the day\'s surplus.',img:'./images/crate-packing.webp'},
  {id:'d6',area:'Yaba',hood:'Yaba',cat:'Bakery',item:'Croissant & pastry bag',seller:'Sabo Corner Bakery',was:3800,now:1500,left:7,mins:70,pickup:'7:30pm',rescues:39,stars:4.8,ready:'usually ready by 6:45pm',fresh:'Baked today · packed 6:20pm',verified:true,kg:0.9,km:1.4,inside:'Croissants, danishes and sweet buns from today\'s bake. Contents vary.',img:'./images/hero-market.webp'},
  {id:'d7',area:'Lekki',hood:'Victoria Island',cat:'Groceries',item:'Yoghurt & fresh essentials',seller:'Admiralty Grocers',was:7200,now:3400,left:4,mins:150,pickup:'9:00pm',rescues:27,stars:4.7,ready:'usually ready by 8:00pm',fresh:'Chilled, in date · packed 7:10pm',verified:false,kg:2.2,km:3.1,inside:'Yoghurt pots, milk, eggs and fruit nearing date but well within it.',img:'./images/phone-pickup.webp'},
  {id:'d8',area:'Surulere',hood:'Surulere',cat:'Meals',item:'Meat pie & small chops box',seller:'Adeniran Snacks',was:3000,now:1400,left:9,mins:40,pickup:'7:45pm',rescues:44,stars:4.8,ready:'usually ready by 6:55pm',fresh:'Fried this afternoon · packed 6:35pm',verified:true,kg:1.1,km:1.9,inside:'Meat pies, puff puff, spring rolls and samosas. Contents vary.',img:'./images/seller-portrait.webp'},
  {id:'d1',area:'Ikeja',hood:'Allen Avenue',cat:'Bakery',km:1.2,img:'./images/hero-market.webp',inside:'Assorted breads and pastries from today\'s bake. Contents vary.',item:'Bakery rescue bag',seller:'Allen Avenue Bakery',was:6500,now:2500,left:6,mins:135,pickup:'8:30pm',rescues:47,stars:4.9,ready:'usually ready by 7:30pm',fresh:'Baked today · packed 6:40pm',verified:true,kg:2.4},
  {id:'d2',area:'Yaba',hood:'Yaba',cat:'Groceries',km:2.4,img:'./images/crate-packing.webp',inside:'Seasonal fruit and vegetables, market-fresh today. Contents vary.',item:'Fruit & veg crate',seller:'Tejuosho Fresh Stall 12',was:9000,now:3800,left:4,mins:52,pickup:'7:45pm',rescues:31,stars:4.8,ready:'usually ready by 6:50pm',fresh:'Market-fresh today · packed 6:15pm',verified:true,kg:4.1},
  {id:'d3',area:'Lekki',hood:'Lekki',cat:'Meals',km:4.6,img:'./images/phone-pickup.webp',inside:'Chef\'s surplus mains and sides from tonight\'s service. Contents vary.',item:'Restaurant surplus box',seller:'Admiralty Kitchen',was:14000,now:5500,left:3,mins:165,pickup:'9:00pm',rescues:58,stars:5.0,ready:'usually ready by 8:15pm',fresh:'Cooked this evening · packed 7:05pm',verified:true,kg:3.2},
  {id:'d4',area:'Surulere',hood:'Surulere',cat:'Bakery',km:0.6,img:'./images/seller-portrait.webp',inside:'Bread loaves and pastries from today. Contents vary.',item:'Bread & pastry bundle',seller:'Adeniran Ogunsanya Bakery',was:5200,now:1900,left:8,mins:24,pickup:'8:00pm',rescues:22,stars:4.7,ready:'usually ready by 7:10pm',fresh:'Baked today · packed 6:55pm',verified:false,kg:1.8},
]
const fmt = n => '₦' + n.toLocaleString('en-NG')
const load = (k,d) => { try{ const v=localStorage.getItem('ss-'+k); return v?JSON.parse(v):d }catch(e){ return d } }
const save = (k,v) => { try{ localStorage.setItem('ss-'+k,JSON.stringify(v)) }catch(e){} }
function distKm(a,b){ const R=6371,r=x=>x*Math.PI/180; const dLa=r(b.lat-a.lat),dLo=r(b.lon-a.lon); const h=Math.sin(dLa/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dLo/2)**2; return 2*R*Math.asin(Math.sqrt(h)) }
const pinColour = m => m>120 ? '#16a34a' : m>=30 ? '#f59e0b' : '#dc2626'
const pinLabel = m => m>120 ? 'Over 2 hours left' : m>=30 ? 'Under 2 hours left' : 'Under 30 minutes left'

function Countdown(){
  const [s,setS]=useState(2*3600+14*60+9)
  useEffect(()=>{const id=setInterval(()=>setS(v=>v>0?v-1:v),1000);return ()=>clearInterval(id)},[])
  const h=String(Math.floor(s/3600)).padStart(2,'0'),m=String(Math.floor(s%3600/60)).padStart(2,'0'),x=String(s%60).padStart(2,'0')
  return <div className="count" aria-label={`Sample pickup window closes in ${h} hours ${m} minutes`}>{h}:{m}:{x}<span>sample pickup window</span></div>
}

function App(){
  const [q,setQ]=useState('')
  const [extra,setExtra]=useState(()=>load('listings',[]))
  const [holds,setHolds]=useState(()=>load('holds',{}))
  const [follows,setFollows]=useState(()=>load('follows',[]))
  const [streak,setStreak]=useState(()=>load('streak',{count:0,month:''}))
  const [impact,setImpact]=useState(()=>load('impact',{bags:312,saved:486000,kg:1200}))
  const [near,setNear]=useState(null)
  const [nearMsg,setNearMsg]=useState('')
  const [toast,setToast]=useState('')
  const [seller,setSeller]=useState({name:'',area:'Ikeja',item:'',was:'3500',now:'1800',left:'6',photo:'',cat:'Meals',window:'7:00–9:00 PM'})
  const [listed,setListed]=useState('')
  const [alertMsg,setAlertMsg]=useState('')
  const [nowTick,setNowTick]=useState(Date.now())
  const [cat,setCat]=useState('All')
  const [hood,setHood]=useState('All Lagos')
  const [hoodOpen,setHoodOpen]=useState(false)
  const [detail,setDetail]=useState(null)
  const [tab,setTab]=useState('discover')
  const [qty,setQty]=useState({})
  const [subs,setSubs]=useState(()=>load('subs',[]))
  const [chat,setChat]=useState([{from:'bot',text:'Hi, I am Scout. Send an area like Ikeja and I will show tonight\'s rescue bags.'}])
  const [chatIn,setChatIn]=useState('')
  const [payMsg,setPayMsg]=useState('')
  const [sellerProfile,setSellerProfile]=useState(()=>load('sellerProfile',null))
  const [buyer,setBuyer]=useState(()=>load('buyer',null))
  const [auth,setAuth]=useState({phone:'',code:'',sent:'',name:'',bank:'',acct:''})
  const [authMsg,setAuthMsg]=useState('')
  const [approvals,setApprovals]=useState(()=>load('approvals',{}))
  useEffect(()=>{const id=setInterval(()=>setNowTick(Date.now()),30000);return ()=>clearInterval(id)},[])
  useEffect(()=>{ const bc=('BroadcastChannel' in window)?new BroadcastChannel('surplus-scout'):null
    const onMsg=e=>{ if(e.data&&e.data.type==='listing'){ setExtra(load('listings',[])); setToast('New live listing just dropped.') } }
    if(bc) bc.onmessage=onMsg
    const onStore=e=>{ if(e.key==='ss-listings') setExtra(load('listings',[])) }
    addEventListener('storage',onStore)
    return ()=>{ if(bc) bc.close(); removeEventListener('storage',onStore) } },[])
  useEffect(()=>{
    const pages={home:['top','impact','deals','map','areas','bot'],reserved:['reserved'],sell:['sellers','dashboard','leaderboard'],profile:['profile'],admin:['profile'],terms:['legal','faq']}
    const apply=()=>{
      const r=(location.hash.replace('#/','').split('/')[0])||'home'
      const page=pages[r]?r:'home'
      const show=new Set(pages[page])
      document.querySelectorAll('main section').forEach(sec=>{ sec.style.display=show.has(sec.id)?'':'none' })
      document.title='SurplusScout Lagos — '+(page==='home'?'Food rescued before nightfall':page[0].toUpperCase()+page.slice(1))
      window.scrollTo(0,0)
    }
    apply(); addEventListener('hashchange',apply); return ()=>removeEventListener('hashchange',apply)
  },[])
  useEffect(()=>{ if(!toast) return; const id=setTimeout(()=>setToast(''),6000); return ()=>clearTimeout(id) },[toast])

  const deals = useMemo(()=>[...extra,...seedDeals].map(d=>{
    const held = holds[d.id] && holds[d.id].until > nowTick
    return {...d, held: held?holds[d.id]:null, leftNow: Math.max(0, d.left - (held?1:0))}
  }),[extra,holds,nowTick])

  const shown = deals.filter(d=>(cat==='All'||d.cat===cat||(cat==='Within 2 km'&&(d.km||9)<=2))&&(hood==='All Lagos'||d.hood===hood||d.area===hood)&&(!q.trim()||d.area.toLowerCase().includes(q.trim().toLowerCase())||(d.hood||'').toLowerCase().includes(q.trim().toLowerCase())||d.item.toLowerCase().includes(q.trim().toLowerCase())||d.seller.toLowerCase().includes(q.trim().toLowerCase())))
    .sort((a,b)=> near ? distKm(near,AREAS[a.area])-distKm(near,AREAS[b.area]) : a.mins-b.mins)

  function reserve(d){
    if(d.held){ setToast(`Already held for you. Pickup code ${d.held.code}.`); return }
    if(d.leftNow<=0){ setToast('That sample bag just sold out. Try another area.'); return }
    const code = 'SS-' + Math.random().toString(36).slice(2,6).toUpperCase()
    const next = {...holds,[d.id]:{code,until:Date.now()+30*60*1000}}
    setHolds(next); save('holds',next)
    const month = new Date().toISOString().slice(0,7)
    const st = streak.month===month ? {count:streak.count+1,month} : {count:1,month}
    setStreak(st); save('streak',st)
    const im = {bags:impact.bags+1, saved:impact.saved+(d.was-d.now), kg:Math.round((impact.kg+d.kg)*10)/10}
    setImpact(im); save('impact',im)
    if(!buyer){ const b={id:'buyer-'+Date.now(),created:new Date().toISOString(),rescues:1}; setBuyer(b); save('buyer',b) }
    setToast(`Held for 30 minutes. Pickup code ${code}. Show it at ${d.seller}, pay ${fmt(d.now)} at collection.`)
  }
  function release(d){
    const next={...holds}; delete next[d.id]; setHolds(next); save('holds',next)
    setToast('Hold released. The bag is back for another scout.')
  }
  function nearMe(){
    setNearMsg('Finding you…')
    if(!navigator.geolocation){ setNearMsg('Location is not available in this browser. Pick an area below instead.'); return }
    navigator.geolocation.getCurrentPosition(
      pos=>{ const p={lat:pos.coords.latitude,lon:pos.coords.longitude}; setNear(p)
        const best=Object.entries(AREAS).sort((a,b)=>distKm(p,a[1])-distKm(p,b[1]))[0]
        setNearMsg(`You are nearest ${best[0]} (${distKm(p,best[1]).toFixed(1)} km). Deals below are sorted by distance.`); setQ('')
        document.getElementById('deals').scrollIntoView({behavior:'smooth'}) },
      ()=>setNearMsg('Location permission was declined. Pick an area below instead, it works the same.'),
      {timeout:8000})
  }
  function toggleFollow(area){
    const next = follows.includes(area) ? follows.filter(a=>a!==area) : [...follows,area]
    setFollows(next); save('follows',next)
    setAlertMsg(next.includes(area)
      ? `Following ${area}. In the live service you would get a WhatsApp ping when a bag drops there. Confirm on WhatsApp so we can reach you.`
      : `Stopped following ${area}.`)
  }
  function listSurplus(e){
    e.preventDefault()
    const was=parseInt(seller.was,10), now=parseInt(seller.now,10), left=parseInt(seller.left,10)
    if(!seller.name.trim()||!seller.item.trim()||!(was>0)||!(now>0)||now>=was||!(left>0)){
      setListed('Check the form: business name, item, a normal price, a lower rescue price, and how many bags.'); return }
    const d={id:'u'+Date.now(),area:seller.area,item:seller.item.trim(),seller:seller.name.trim(),was,now,left,mins:120,pickup:'tonight',rescues:0,stars:0,ready:'ready when you say',fresh:'Listed just now by the seller',verified:false,kg:2,photo:seller.photo||'',mine:true,cat:seller.cat,hood:seller.area,km:1.0,inside:'Seller-listed surplus. Contents vary; ask the shop about allergens.',pickup:seller.window}
    const next=[d,...extra]; setExtra(next); save('listings',next); try{ new BroadcastChannel('surplus-scout').postMessage({type:'listing'}) }catch(e){}
    setListed(`Listed. Your ${d.item} is live at the top of tonight's deals in ${d.area} at ${fmt(now)}. Send it to us on WhatsApp to go fully live with buyers.`)
    setQ(''); document.getElementById('deals').scrollIntoView({behavior:'smooth'})
  }
  function onPhoto(e){
    const f=e.target.files&&e.target.files[0]; if(!f) return
    const r=new FileReader(); r.onload=()=>setSeller(s=>({...s,photo:String(r.result)})); r.readAsDataURL(f)
  }
  const level = streak.count>=10?'Rescue Legend':streak.count>=5?'Night Scout':streak.count>=1?'First Rescue':'New Scout'
  const shelter = deals.filter(d=>d.mins<30 && d.leftNow>0)

  return <main>
    <header className="nav"><a className="brand" href="#/">SurplusScout</a><nav><a href="#/">Discover</a><a href="#/reserved">Reserved</a><a href="#/sell">Sell surplus</a><a href="#/profile">Profile</a><a href="#/admin">Admin</a><a href="#/terms">Terms</a></nav><a className="btn small" href={`https://wa.me/${WA}?text=${encodeURIComponent('Hi SurplusScout, I want surplus deals near me')}`}>WhatsApp</a></header>
    {toast&&<div className="toast" role="status">{toast}</div>}

    <section className="hero" id="top">
      <img className="hero-img" src="./images/hero-market.webp" alt="Lagos market stall at golden hour with bread, oranges and greens" fetchPriority="high"/>
      <div className="hero-copy">
        <p className="kicker">Lagos · golden hour</p>
        <h1>Food rescued<br/>before nightfall.</h1>
        <p className="lede">Bakeries, restaurants and market stalls list surplus before closing. You scout it, reserve it, pick it up for less.</p>
        <form className="search" onSubmit={e=>{e.preventDefault();document.getElementById('deals').scrollIntoView({behavior:'smooth'})}}>
          <label className="sr" htmlFor="q">Search your area</label>
          <input id="q" value={q} onChange={e=>setQ(e.target.value)} placeholder="Try Ikeja, Yaba, Lekki…"/>
          <button className="btn" type="submit">Scout deals</button>
          <button className="btn ghostlight" type="button" onClick={nearMe}>Near me</button>
        </form>
        {nearMsg&&<p className="note" role="status">{nearMsg}</p>}
        <div className="chips">{['All','Ikeja','Yaba','Lekki','Surulere'].map(a=><button key={a} type="button" className={'chip'+((q===a||(a==='All'&&!q))?' on':'')} onClick={()=>{setQ(a==='All'?'':a);document.getElementById('deals').scrollIntoView({behavior:'smooth'})}}>{a}</button>)}</div>
        <p className="note">Demo experience. Deals below are sample listings, clearly labelled. Every button works.</p>
      </div>
      <div className="scrollcue" aria-hidden="true">Scroll ↓</div>
    </section>

    <div className="marquee" aria-hidden="true"><div>Ikeja ✦ Yaba ✦ Lekki ✦ Surulere ✦ Ajah ✦ Ikorodu ✦ Festac ✦ Maryland ✦ Ikeja ✦ Yaba ✦ Lekki ✦ Surulere ✦ Ajah ✦ Ikorodu ✦ Festac ✦ Maryland ✦</div></div>

    <section className="section" id="impact">
      <p className="kicker dark">Tonight in Lagos · sample impact</p>
      <h2>The rescue counter</h2>
      <div className="impactgrid">
        <div className="impact"><strong>{impact.bags.toLocaleString()}</strong><span>bags rescued tonight</span></div>
        <div className="impact"><strong>{fmt(impact.saved)}</strong><span>saved by buyers</span></div>
        <div className="impact"><strong>{impact.kg>=1000?(impact.kg/1000).toFixed(2)+' tonnes':impact.kg+' kg'}</strong><span>kept from landfill</span></div>
        <div className="impact"><strong>{streak.count}</strong><span>your rescues this month · {level}</span></div>
      </div>
      <p>Reserve a bag below and watch your streak and the counter move. {streak.count>=1?'Badge earned: '+level+'.':'Your first rescue earns the First Rescue badge.'}</p>
    </section>

    <section className="section" id="deals">
      <img className="wide-img" src="./images/crate-packing.webp" alt="Hands packing bread and oranges into a surplus crate at dusk" loading="lazy"/>
      <p className="kicker dark">Tonight · live sample board</p>
      <h2>Tonight's sample deals</h2>
      <Countdown/>
      <div className="filterbar">
        <button type="button" className="chip darkchip" onClick={()=>setHoodOpen(true)}>Lagos • {hood} ▾</button>
        {['All','Meals','Bakery','Groceries','Within 2 km'].map(c=><button key={c} type="button" className={'chip darkchip'+(cat===c?' on':'')} onClick={()=>setCat(c)}>{c}</button>)}
        {q&&<button type="button" className="chip darkchip" onClick={()=>setQ('')}>✕ Clear search</button>}
      </div>
      <div className="grid">
        {shown.map(d=><article className="card" key={d.id}>
          <span className="tag">{d.mine?'YOUR LISTING':'SAMPLE'}</span><span className="disc">−{Math.round((1-d.now/d.was)*100)}%</span>
          {(d.photo||d.img)&&<button type="button" className="imgbtn" onClick={()=>setDetail(d)} aria-label={'View '+d.item}><img className="cardimg" src={d.photo||d.img} alt={d.item+' from '+d.seller} loading="lazy"/></button>}
          <p className="area">{d.hood||d.area} · {d.cat||'Meals'}{near?` · ${distKm(near,AREAS[d.area]).toFixed(1)} km away`:(d.km?` · ${d.km} km`:'' )}</p>
          <h3><button type="button" className="titlebtn" onClick={()=>setDetail(d)}>{d.item}</button></h3>
          <p className="sellerline">{d.seller} {d.verified&&<span className="verified" title="Kitchen visited and checked by SurplusScout">✓ Verified seller</span>}</p>
          <p className="trust">{d.rescues>0?`${d.rescues} rescues · ${d.stars.toFixed(1)} stars · ${d.ready}`:'New seller · first listing tonight'}</p>
          <p className="fresh">{d.fresh}</p>
          <p className="safetyline">Food safety: packed {d.packed||'6:40pm'} · safe until {d.safeUntil||'10:30pm'} · keep chilled after pickup</p>
          <p className="price"><s>{fmt(d.was)}</s> {fmt(d.now)} <span className="save">You save {fmt(d.was-d.now)}</span></p>
          <p><span className="dot" style={{background:pinColour(d.mins)}} aria-hidden="true"></span>{d.leftNow} left · pickup by {d.pickup} · {pinLabel(d.mins).toLowerCase()}</p>
          {d.held
            ? <div className="holdbox"><strong>Held for you · code {d.held.code}</strong><span>Show this code at pickup, pay {fmt(d.now)} there. Hold ends {new Date(d.held.until).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}.</span>
              <div className="rowbtns"><button type="button" className="btn" onClick={()=>setPayMsg(`Commitment payment ready: ${fmt(Math.round(d.now*0.2))} (20% of ${fmt(d.now)}) holds your bag and kills no-shows. Paystack checkout switches on the moment Diamond adds his Paystack key, no setup or monthly fee, about 1.5% + ₦100 per successful payment.`)}>Pay 20% commitment</button><a className="btn ghost" href={`https://wa.me/${WA}?text=${encodeURIComponent(`Hi SurplusScout, I reserved the ${d.item} in ${d.area}. My pickup code is ${d.held.code}.`)}`}>Confirm on WhatsApp</a>
              <button type="button" className="btn ghost" onClick={()=>release(d)}>Release hold</button></div></div>
            : <div className="rowbtns"><button type="button" className="btn" disabled={d.leftNow<=0} onClick={()=>reserve(d)}>{d.leftNow<=0?'Sold out':'Reserve · hold 30 min'}</button>
              <label className="qty">Bags <input type="number" min="1" max={d.leftNow} value={qty[d.id]||1} onChange={e=>setQty({...qty,[d.id]:Math.max(1,parseInt(e.target.value)||1)})}/></label>
              {(qty[d.id]||1)>=5&&<span className="bundle">Bundle: {qty[d.id]} bags = {fmt(d.now*qty[d.id])} · campus/office pickup</span>}</div>}
        </article>)}
      </div>
      {shown.length===0&&<div className="empty"><h3>No rescues match that yet</h3><p>Try another area or category.</p><button type="button" className="btn" onClick={()=>{setQ('');setCat('All');setHood('All Lagos')}}>Clear all filters</button></div>}
      {q&&shown.length>0&&<p className="empty">Showing {shown.length} sample deal{shown.length>1?'s':''} for “{q}”. <button type="button" className="linkbtn" onClick={()=>setQ('')}>Show all areas</button></p>}
    </section>

    <section className="section darksec" id="map">
      <p className="kicker">Live rescue map · sample pins</p><h2>One city, four pickup runs</h2>
      <svg className="lagosmap" viewBox="0 0 800 420" role="img" aria-label="Stylised map of Lagos with live sample rescue pins in Ikeja, Yaba, Surulere and Lekki">
        <path d="M40 300 C180 260 260 320 400 285 C540 250 620 300 760 265 L760 420 L40 420 Z" fill="#123524"/>
        <path d="M40 315 C200 285 330 330 470 300 C590 275 680 305 760 285" fill="none" stroke="#2f7d5b" strokeWidth="10" strokeLinecap="round" opacity=".7"/>
        <path d="M150 110 C260 160 330 150 420 205 C520 265 610 240 690 285" fill="none" stroke="#f59e0b" strokeWidth="4" strokeDasharray="10 8" strokeLinecap="round"/>
        {deals.map(d=>{const a=AREAS[d.area];return <g key={d.id} onClick={()=>{setQ(d.area);document.getElementById('deals').scrollIntoView({behavior:'smooth'})}} style={{cursor:'pointer'}}>
          <title>{d.item} in {d.area}, {fmt(d.now)}, {pinLabel(d.mins)}</title>
          <circle cx={a.x} cy={a.y} r="30" fill={pinColour(d.mins)} opacity=".25"><animate attributeName="r" values="24;40;24" dur="2.4s" repeatCount="indefinite"/></circle>
          <circle cx={a.x} cy={a.y} r="24" fill={pinColour(d.mins)} stroke="#fff7e8" strokeWidth="4"/>
          <text x={a.x} y={a.y+7} textAnchor="middle" fontSize="19" fontWeight="900" fill="#fff">{d.leftNow}</text>
          <text x={a.x} y={a.y-42} textAnchor="middle" fontSize="26" fontWeight="900" fill="#fff7e8">{d.area}</text>
          <text x={a.x} y={a.y+52} textAnchor="middle" fontSize="17" fill="#fde68a">{fmt(d.now)}</text></g>})}
        <text x="400" y="392" textAnchor="middle" fontSize="20" fill="#a7d7bb">Lagos Lagoon · tap a pin to see its deals</text>
      </svg>
      <div className="legend"><span><i style={{background:'#16a34a'}}></i>Over 2 hours</span><span><i style={{background:'#f59e0b'}}></i>Under 2 hours</span><span><i style={{background:'#dc2626'}}></i>Under 30 minutes</span></div>
      <p className="lede">Pins are coloured by time left before closing. The number is bags remaining.</p>
    </section>

    <section className="section" id="reserved">
      <p className="kicker dark">Your pickups</p><h2>Reserved</h2>
      <p>Show the code at the counter during the pickup window.</p>
      {deals.filter(d=>d.held).length===0
        ? <div className="empty"><h3>Nothing reserved yet</h3><p>Reserve a bag and your pickup code will live here.</p><a className="btn" href="#deals">Browse tonight's deals</a></div>
        : <div className="grid">{deals.filter(d=>d.held).map(d=><article className="card" key={d.id}><p className="area">{d.hood||d.area}</p><h3>{d.item}</h3><p>{d.seller} · pickup by {d.pickup}</p><p className="price">{fmt(d.now)}</p><div className="holdbox"><strong>Pickup code {d.held.code}</strong><span>Hold ends {new Date(d.held.until).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}. Pay at the counter.</span></div></article>)}</div>}
    </section>

    <section className="section" id="areas">
      <p className="kicker dark">Price drop alerts</p><h2>Follow your area</h2>
      <p>Follow an area and, in the live service, a WhatsApp ping lands when a bag drops near you. Try it:</p>
      <div className="chips darkchips">{Object.keys(AREAS).map(a=><button key={a} type="button" className={'chip'+(follows.includes(a)?' on':'')} onClick={()=>toggleFollow(a)}>{follows.includes(a)?'Following '+a+' ✓':'Follow '+a}</button>)}</div>
      {alertMsg&&<p role="status">{alertMsg} {follows.length>0&&<a href={`https://wa.me/${WA}?text=${encodeURIComponent('Hi SurplusScout, alert me when surplus drops in '+follows.join(', '))}`}>Confirm alerts on WhatsApp</a>}</p>}
      <div className="safety">
        <h3>End-of-night safety net</h3>
        {shelter.length>0
          ? <p>{shelter.map(d=>`${d.item} in ${d.area}`).join(' · ')} close in under 30 minutes. Unsold at closing, bags like these are auto-offered free to nearby shelters and community fridges, so food never hits landfill.</p>
          : <p>When a bag is unsold near closing, it is auto-offered free to nearby shelters and community fridges, so food never hits landfill.</p>}
        <a className="btn ghost" href={`https://wa.me/${WA}?text=${encodeURIComponent('Hi SurplusScout, I run a shelter or community fridge and want end-of-night surplus')}`}>Register a shelter or fridge</a>
      </div>
    </section>

    <section className="section split">
      <div><p className="kicker dark">Reserve in one tap</p><h2>Your pickup code is the trust moment</h2>
      <p>Tap reserve and the bag is held for you for 30 minutes with a pickup code. Pay the seller at collection. No app download, works on low-cost Android and weak connections.</p>
      <ul className="steps"><li>Scout surplus near you</li><li>Reserve, get your code</li><li>Show the code, pay, pick up before closing</li></ul></div>
      <img className="side-img" src="./images/phone-pickup.webp" alt="Customer picking up a surplus grocery bag in a Lagos bakery" loading="lazy"/>
    </section>

    <section className="section darksec" id="sellers">
      <p className="kicker">Seller dashboard · 60 seconds</p><h2>Sell what would go to waste</h2>
      <img className="side-img seller" src="./images/seller-portrait.webp" alt="Market seller smiling beside her stall at golden hour" loading="lazy"/>
      <blockquote>“At closing time the shelf still has good food. SurplusScout turns that shelf into tonight's sales instead of tomorrow's waste.”</blockquote>
      <p className="note light">Illustrative seller story for this demo, not a real testimonial. Verified sellers get the ✓ badge after we visit and check the kitchen.</p>
      <form className="sellerform" onSubmit={listSurplus}>
        <h3>List tonight's surplus</h3>
        <label>Business name<input value={seller.name} onChange={e=>setSeller({...seller,name:e.target.value})} placeholder="e.g. Allen Avenue Bakery"/></label>
        <label>Area<select value={seller.area} onChange={e=>setSeller({...seller,area:e.target.value})}>{Object.keys(AREAS).map(a=><option key={a}>{a}</option>)}</select></label>
        <label>What is left?<input value={seller.item} onChange={e=>setSeller({...seller,item:e.target.value})} placeholder="e.g. Bakery rescue bag"/></label>
        <label>Normal price (₦)<input inputMode="numeric" value={seller.was} onChange={e=>setSeller({...seller,was:e.target.value.replace(/[^0-9]/g,'')})} placeholder="6500"/></label>
        <label>Rescue price (₦)<input inputMode="numeric" value={seller.now} onChange={e=>setSeller({...seller,now:e.target.value.replace(/[^0-9]/g,'')})} placeholder="2500"/></label>
        <label>Bags available<input inputMode="numeric" value={seller.left} onChange={e=>setSeller({...seller,left:e.target.value.replace(/[^0-9]/g,'')})}/></label>
        <div><span className="flabel">Category</span><div className="chips">{['Meals','Bakery','Groceries'].map(c=><button key={c} type="button" className={'chip'+(seller.cat===c?' on':'')} onClick={()=>setSeller({...seller,cat:c})}>{c}</button>)}</div></div>
        <div><span className="flabel">Pickup window</span><div className="chips">{['5:30–8:00 PM','7:00–9:00 PM','8:00–10:00 PM'].map(w=><button key={w} type="button" className={'chip'+(seller.window===w?' on':'')} onClick={()=>setSeller({...seller,window:w})}>{w}</button>)}</div></div>
        {parseInt(seller.was)>0&&parseInt(seller.now)>0&&parseInt(seller.now)<parseInt(seller.was)&&<p className="discbanner">{Math.round((1-parseInt(seller.now)/parseInt(seller.was))*100)}% discount — strong rescue deal for tonight</p>}
        <label>Photo of the actual bag<input type="file" accept="image/*" onChange={onPhoto}/></label>
        {seller.photo&&<img className="cardimg" src={seller.photo} alt="Your surplus bag photo preview"/>}
        <button className="btn big" type="submit">List it now</button>
        {listed&&<p role="status">{listed}</p>}
      </form>
    </section>

    <section className="section" id="leaderboard">
      <p className="kicker dark">Rescue leaderboard · tonight</p><h2>Which area rescues most?</h2>
      <ol className="board">{Object.keys(AREAS).map(a=>({a,n:deals.filter(d=>d.area===a).reduce((t,d)=>t+d.rescues,0)})).sort((x,y)=>y.n-x.n).map((r,i)=><li key={r.a}><span>{i+1}</span><strong>{r.a}</strong><em>{r.n} rescues</em></li>)}</ol>
      <div className="safety"><h3>Repeat rescue subscription</h3>
      <p>Same bag, same day, every week. We ping you on WhatsApp before it drops.</p>
      <div className="chips darkchips">{['Every Friday · Bakery bag','Every Sunday · Family box','Weeknights · Student rescue'].map(x=><button key={x} type="button" className={'chip'+(subs.includes(x)?' on':'')} onClick={()=>{const n=subs.includes(x)?subs.filter(y=>y!==x):[...subs,x];setSubs(n);save('subs',n)}}>{subs.includes(x)?'Subscribed ✓ ':'Subscribe · '}{x}</button>)}</div>
      {subs.length>0&&<p role="status">Active: {subs.join(' · ')}. <a href={`https://wa.me/${WA}?text=${encodeURIComponent('Hi SurplusScout, start my repeat rescue: '+subs.join(', '))}`}>Confirm on WhatsApp</a></p>}</div>
    </section>

    <section className="section darksec" id="bot">
      <p className="kicker">WhatsApp ordering bot · try it</p><h2>Message an area, get tonight's bags</h2>
      <div className="chatbox" aria-live="polite">{chat.map((m,i)=><p key={i} className={'msg '+m.from}>{m.text}</p>)}</div>
      <form className="search" onSubmit={e=>{e.preventDefault();const t=chatIn.trim();if(!t)return
        const area=Object.keys(AREAS).find(a=>t.toLowerCase().includes(a.toLowerCase()))
        const found=area?deals.filter(d=>d.area===area&&d.leftNow>0):[]
        const reply=area?(found.length?`Tonight in ${area}: `+found.map(d=>`${d.item} ${fmt(d.now)} (${d.leftNow} left, pickup by ${d.pickup})`).join(' · ')+'. Reply with the bag name and I will hold it with a pickup code.':'No bags left in '+area+' tonight. Try another area.')
          :'Send an area name: Ikeja, Yaba, Lekki or Surulere.'
        const named=deals.find(d=>t.toLowerCase().includes(d.item.split(' ')[0].toLowerCase())&&d.leftNow>0)
        setChat(c=>[...c,{from:'me',text:t},{from:'bot',text:named&&!area?`Held: ${named.item} in ${named.area}. Tap Reserve on its card for your pickup code, or confirm here on WhatsApp.`:reply}]);setChatIn('')}}>
        <label className="sr" htmlFor="chatin">Message Scout</label>
        <input id="chatin" value={chatIn} onChange={e=>setChatIn(e.target.value)} placeholder="Try: Ikeja"/>
        <button className="btn" type="submit">Send</button>
        <a className="btn ghostlight" href={`https://wa.me/${WA}?text=${encodeURIComponent('Ikeja')}`}>Open real WhatsApp</a>
      </form>
      <p className="note">Demo of the bot flow. The live bot runs on Meta's WhatsApp Cloud API, first 1,000 conversations a month free.</p>
    </section>

    <section className="section" id="dashboard">
      <p className="kicker dark">Seller earnings dashboard · sample</p><h2>Revenue recovered, not wasted</h2>
      <div className="impactgrid">
        <div className="impact"><strong>{fmt(extra.reduce((t,d)=>t+d.now*Math.min(d.left,3),0)+18400)}</strong><span>recovered tonight</span></div>
        <div className="impact"><strong>{fmt(96400)}</strong><span>recovered this week</span></div>
        <div className="impact"><strong>{deals.reduce((t,d)=>t+d.rescues,0)}</strong><span>rescues by listed sellers</span></div>
        <div className="impact"><strong>{extra.length}</strong><span>your live listings on this device</span></div>
      </div>
      <div className="safety"><h3>Impact certificate</h3>
      <p>Monthly card sellers post: “We kept 84kg of good food from landfill with SurplusScout.”</p>
      <button type="button" className="btn" onClick={()=>{const c=document.createElement('canvas');c.width=1080;c.height=1080;const x=c.getContext('2d');x.fillStyle='#171006';x.fillRect(0,0,1080,1080);x.fillStyle='#f59e0b';x.font='900 64px Georgia';x.fillText('SurplusScout',70,150);x.fillStyle='#fff7e8';x.font='700 54px Georgia';x.fillText('84kg of good food',70,420);x.fillText('kept from landfill',70,500);x.font='400 40px sans-serif';x.fillStyle='#fde68a';x.fillText('Rescued, not wasted · Lagos',70,620);const a=document.createElement('a');a.download='surplusscout-certificate.png';a.href=c.toDataURL('image/png');a.click()}}>Download certificate card</button></div>
      {payMsg&&<p className="empty" role="status">{payMsg}</p>}
    </section>

    <section className="section" id="profile">
      <p className="kicker dark">Profiles</p><h2>Sellers get a profile. Buyers barely need one.</h2>
      <div className="grid">
        <article className="card"><h3>Seller profile</h3>
        {sellerProfile
          ? <div><p className="sellerline">{sellerProfile.name} {approvals[sellerProfile.phone]&&<span className="verified">✓ Verified seller</span>}</p>
            <p>{sellerProfile.area} · {sellerProfile.phone}</p>
            <p>Payout: {sellerProfile.bank} ····{String(sellerProfile.acct).slice(-4)}</p>
            <p>Trust score builds with every rescue. Earnings show in your dashboard above.</p>
            <button type="button" className="btn ghost" onClick={()=>{setSellerProfile(null);save('sellerProfile',null)}}>Sign out</button></div>
          : <form className="mini-form" onSubmit={e=>{e.preventDefault()
              if(!auth.sent){ if(auth.phone.replace(/[^0-9]/g,'').length<10){setAuthMsg('Enter a valid phone number.');return}
                const code=String(Math.floor(1000+Math.random()*9000)); setAuth({...auth,sent:code}); setAuthMsg(`Demo code ${code}. In live mode this arrives by WhatsApp/SMS through Supabase phone auth.`); return }
              if(auth.code!==auth.sent){setAuthMsg('That code does not match. Try again.');return}
              if(!auth.name.trim()||!auth.bank.trim()||auth.acct.replace(/[^0-9]/g,'').length<10){setAuthMsg('Add business name, bank and a 10-digit account number.');return}
              const prof={name:auth.name.trim(),phone:auth.phone,area:seller.area,bank:auth.bank.trim(),acct:auth.acct}
              setSellerProfile(prof); save('sellerProfile',prof); setAuthMsg('Seller profile created. List tonight\'s surplus above.') }}>
            <label>Phone number<input inputMode="tel" value={auth.phone} onChange={e=>setAuth({...auth,phone:e.target.value})} placeholder="0803 000 0000"/></label>
            {auth.sent&&<><label>4-digit code<input inputMode="numeric" value={auth.code} onChange={e=>setAuth({...auth,code:e.target.value.replace(/[^0-9]/g,'').slice(0,4)})}/></label>
            <label>Business name<input value={auth.name} onChange={e=>setAuth({...auth,name:e.target.value})} placeholder="Allen Avenue Bakery"/></label>
            <label>Bank<input value={auth.bank} onChange={e=>setAuth({...auth,bank:e.target.value})} placeholder="GTBank"/></label>
            <label>Account number<input inputMode="numeric" value={auth.acct} onChange={e=>setAuth({...auth,acct:e.target.value.replace(/[^0-9]/g,'').slice(0,10)})}/></label></>}
            <button type="submit" className="btn">{auth.sent?'Create seller profile':'Send phone code'}</button>
            {authMsg&&<p role="status">{authMsg}</p>}</form>}
        </article>
        <article className="card"><h3>Buyer profile</h3>
        {buyer
          ? <div><p className="sellerline">Rescue profile active</p><p>{streak.count} rescues this month · {level}</p>
            <p>Following: {follows.length?follows.join(', '):'no areas yet'} · Subscriptions: {subs.length||0}</p>
            <p>Created automatically at your first reserve. No password, ever. Your WhatsApp number is your identity.</p></div>
          : <div><p>No signup wall. Reserve your first bag and your profile creates itself: pickup codes, streaks, follows and subscriptions saved to it. Name and WhatsApp number only.</p>
            <button type="button" className="btn" onClick={()=>{
              const url=import.meta.env?.VITE_SUPABASE_URL, key=import.meta.env?.VITE_SUPABASE_ANON_KEY
              if(url&&key){ location.href=`${url}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(location.href)}` }
              else { const b={id:'buyer-google-'+Date.now(),created:new Date().toISOString(),rescues:0,provider:'google'}; setBuyer(b); save('buyer',b) }
            }}>Continue with Google</button>
            <p className="trust">Google sign-in switches on with your free Supabase keys. Until then this creates your buyer profile on this device.</p></div>}
        </article>
        <article className="card"><h3>Admin · Diamond's view</h3>
          <p>{deals.length} live listings · {deals.filter(d=>d.held).length} active holds · {extra.length} seller listings on this device</p>
          {sellerProfile
            ? <div><p>{sellerProfile.name} ({sellerProfile.area}) {approvals[sellerProfile.phone]?'· verified ✓':'· awaiting verification'}</p>
              <button type="button" className="btn" onClick={()=>{const n={...approvals,[sellerProfile.phone]:!approvals[sellerProfile.phone]};setApprovals(n);save('approvals',n)}}>{approvals[sellerProfile.phone]?'Remove verified badge':'Approve verified badge'}</button></div>
            : <p>No seller profile on this device yet. Create one and approve its verified badge here. In live mode this lists every seller and order from Supabase.</p>}
          <p className="trust">Orders: {deals.filter(d=>d.held).map(d=>`${d.item} · ${d.held.code}`).join(' · ')||'none yet'}</p>
        </article>
      </div>
    </section>


    <section className="section" id="legal">
      <p className="kicker dark">Trust</p><h2>Terms, privacy and food safety</h2>
      <div className="grid">
        <article className="card"><h3>Terms of use</h3>
          <p>SurplusScout is a marketplace. Partner shops list food they did not sell in time at a lower price; you reserve it and collect from the shop. When you order, you buy from the shop. The shop is responsible for the food. SurplusScout runs the platform and takes a 15% commission on rescued sales. Joining is free for sellers and buyers.</p>
          <p>One account per person. Do not resell rescue bags, hold food you do not mean to collect, or cause trouble for shops or other customers. Repeated no-shows may switch your account to pay-online-only.</p>
          <p>Prices are in naira and include everything. Pay online through Paystack, or pay a small deposit online and the rest in cash where the shop allows it.</p>
        </article>
        <article className="card"><h3>Privacy</h3>
          <p>We collect only what pickup needs: your name, phone or WhatsApp number, area follows, reservations and pickup codes. Seller payout details are used only to pay sellers. We do not sell personal data. You can ask us to delete your profile and history at any time.</p>
        </article>
        <article className="card"><h3>Seller food-safety agreement</h3>
          <p>By listing, a seller agrees: food is freshly prepared or properly stored, never scrap or plate leftovers; packed and safe-until times are honest; allergen information is stated where known; items past their safe-until time are withdrawn, not sold; the kitchen can be visited for verification before the verified badge is granted.</p>
          <p>Shops are responsible for their food, prices, item details, dates and food-safety rules. SurplusScout may remove listings or sellers that break this agreement.</p>
        </article>
      </div>
    </section>

    <section className="section" id="faq">
      <h2>Questions</h2>
      <details><summary>Are these real deals?</summary><p>Not yet. This is a demo with sample listings so sellers and buyers can see the experience. Real listings will replace them area by area. Everything on this page works: search, near me, reserve holds, follows and seller listing.</p></details>
      <details><summary>How do I pay?</summary><p>Reserve to get a pickup code, then pay the seller at pickup, unless the seller offers another option.</p></details>
      <details><summary>Who can sell?</summary><p>Bakeries, restaurants, grocers and market stalls with good surplus food near closing time. Use the 60-second form above.</p></details>
      <details><summary>What happens to unsold food?</summary><p>Near closing it is auto-offered free to shelters and community fridges through the end-of-night safety net.</p></details>
    </section>

    <footer className="final">
      <h2>Before nightfall,<br/>scout it.</h2>
      <a className="btn big" href={`https://wa.me/${WA}?text=${encodeURIComponent('Hi SurplusScout, show me surplus deals near me')}`}>Get deals on WhatsApp</a>
      <p>SurplusScout Lagos · Demo with sample listings · Built in Lagos</p>
    </footer>
    {hoodOpen&&<div className="sheetwrap" role="dialog" aria-modal="true" aria-label="Choose your neighbourhood" onClick={()=>setHoodOpen(false)}>
      <div className="sheet" onClick={e=>e.stopPropagation()}><h3>Choose your neighbourhood</h3>
      <div className="chips darkchips">{['All Lagos','Ikeja GRA','Allen Avenue','Ikeja','Opebi','Maryland','Yaba','Surulere','Victoria Island','Lekki'].map(h=><button key={h} type="button" className={'chip'+(hood===h?' on':'')} onClick={()=>{setHood(h);setHoodOpen(false);document.getElementById('deals').scrollIntoView({behavior:'smooth'})}}>{h}</button>)}</div>
      <button type="button" className="btn ghost" onClick={()=>setHoodOpen(false)}>Close</button></div></div>}
    {detail&&<div className="sheetwrap" role="dialog" aria-modal="true" aria-label={detail.item} onClick={()=>setDetail(null)}>
      <div className="sheet detail" onClick={e=>e.stopPropagation()}>
      <button type="button" className="backbtn" onClick={()=>setDetail(null)}>← Back</button>
      {(detail.photo||detail.img)&&<img className="detailimg" src={detail.photo||detail.img} alt={detail.item}/>}
      <p className="area">{detail.hood||detail.area} · {detail.cat||'Meals'}{detail.km?` · ${detail.km} km`:''}</p>
      <h3>{detail.item}</h3><p className="sellerline">{detail.seller} {detail.verified&&<span className="verified">✓ Verified seller</span>}</p>
      <p className="trust">{detail.rescues>0?`${detail.rescues} rescues · ${detail.stars.toFixed(1)} stars`:''} · {detail.fresh}</p>
      <p className="price"><s>{fmt(detail.was)}</s> {fmt(detail.now)} <span className="save">You save {fmt(detail.was-detail.now)} (−{Math.round((1-detail.now/detail.was)*100)}%)</span></p>
      <div className="holdbox"><strong>Pickup window: by {detail.pickup}</strong><span>Show your pickup code at the counter. {detail.leftNow} left.</span></div>
      <h4>What's inside</h4><p>{detail.inside||'Surplus from tonight. Contents vary.'}</p>
      <h4>Good to know</h4><p>Contents vary with the day's surplus. Allergens: ask the shop. Pay at pickup, no payment taken here.</p>
      {detail.held
        ? <p className="holdbox"><strong>Held for you · code {detail.held.code}</strong></p>
        : <button type="button" className="btn big" onClick={()=>{reserve(detail);setDetail(null)}}>Reserve for pickup · {fmt(detail.now)}</button>}
      </div></div>}
    <nav className="bottomnav" aria-label="Main">
      <a href="#/" className={tab==='discover'?'on':''} onClick={()=>setTab('discover')}>🧭<span>Discover</span></a>
      <a href="#/reserved" className={tab==='reserved'?'on':''} onClick={()=>setTab('reserved')}>🧾<span>Reserved{deals.filter(d=>d.held).length?` (${deals.filter(d=>d.held).length})`:''}</span></a>
      <a href="#/sell" className={tab==='sell'?'on':''} onClick={()=>setTab('sell')}>🏪<span>Sell</span></a>
    </nav>
  </main>
}
createRoot(document.getElementById('root')).render(<App/>); requestAnimationFrame(()=>{const l=document.getElementById('loader'); if(l) l.remove()})
