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
  {id:'d1',area:'Ikeja',item:'Bakery rescue bag',seller:'Allen Avenue Bakery',was:6500,now:2500,left:6,mins:135,pickup:'8:30pm',rescues:47,stars:4.9,ready:'usually ready by 7:30pm',fresh:'Baked today · packed 6:40pm',verified:true,kg:2.4},
  {id:'d2',area:'Yaba',item:'Fruit & veg crate',seller:'Tejuosho Fresh Stall 12',was:9000,now:3800,left:4,mins:52,pickup:'7:45pm',rescues:31,stars:4.8,ready:'usually ready by 6:50pm',fresh:'Market-fresh today · packed 6:15pm',verified:true,kg:4.1},
  {id:'d3',area:'Lekki',item:'Restaurant surplus box',seller:'Admiralty Kitchen',was:14000,now:5500,left:3,mins:165,pickup:'9:00pm',rescues:58,stars:5.0,ready:'usually ready by 8:15pm',fresh:'Cooked this evening · packed 7:05pm',verified:true,kg:3.2},
  {id:'d4',area:'Surulere',item:'Bread & pastry bundle',seller:'Adeniran Ogunsanya Bakery',was:5200,now:1900,left:8,mins:24,pickup:'8:00pm',rescues:22,stars:4.7,ready:'usually ready by 7:10pm',fresh:'Baked today · packed 6:55pm',verified:false,kg:1.8},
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
  const [seller,setSeller]=useState({name:'',area:'Ikeja',item:'',was:'',now:'',left:'5',photo:''})
  const [listed,setListed]=useState('')
  const [alertMsg,setAlertMsg]=useState('')
  const [nowTick,setNowTick]=useState(Date.now())
  useEffect(()=>{const id=setInterval(()=>setNowTick(Date.now()),30000);return ()=>clearInterval(id)},[])
  useEffect(()=>{ if(!toast) return; const id=setTimeout(()=>setToast(''),6000); return ()=>clearTimeout(id) },[toast])

  const deals = useMemo(()=>[...extra,...seedDeals].map(d=>{
    const held = holds[d.id] && holds[d.id].until > nowTick
    return {...d, held: held?holds[d.id]:null, leftNow: Math.max(0, d.left - (held?1:0))}
  }),[extra,holds,nowTick])

  const shown = deals.filter(d=>!q.trim()||d.area.toLowerCase().includes(q.trim().toLowerCase())||d.item.toLowerCase().includes(q.trim().toLowerCase())||d.seller.toLowerCase().includes(q.trim().toLowerCase()))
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
    const d={id:'u'+Date.now(),area:seller.area,item:seller.item.trim(),seller:seller.name.trim(),was,now,left,mins:120,pickup:'tonight',rescues:0,stars:0,ready:'ready when you say',fresh:'Listed just now by the seller',verified:false,kg:2,photo:seller.photo||'',mine:true}
    const next=[d,...extra]; setExtra(next); save('listings',next)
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
    <header className="nav"><a className="brand" href="#top">SurplusScout</a><nav><a href="#deals">Deals</a><a href="#map">Map</a><a href="#areas">Areas</a><a href="#sellers">Sell surplus</a><a href="#impact">Impact</a></nav><a className="btn small" href={`https://wa.me/${WA}?text=${encodeURIComponent('Hi SurplusScout, I want surplus deals near me')}`}>WhatsApp</a></header>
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
      <div className="grid">
        {shown.map(d=><article className="card" key={d.id}>
          <span className="tag">{d.mine?'YOUR LISTING':'SAMPLE'}</span>
          <p className="area">{d.area}{near?` · ${distKm(near,AREAS[d.area]).toFixed(1)} km away`:''}</p>
          <h3>{d.item}</h3>
          {d.photo&&<img className="cardimg" src={d.photo} alt={`Photo of ${d.item} from ${d.seller}`}/>}
          <p className="sellerline">{d.seller} {d.verified&&<span className="verified" title="Kitchen visited and checked by SurplusScout">✓ Verified seller</span>}</p>
          <p className="trust">{d.rescues>0?`${d.rescues} rescues · ${d.stars.toFixed(1)} stars · ${d.ready}`:'New seller · first listing tonight'}</p>
          <p className="fresh">{d.fresh}</p>
          <p className="price"><s>{fmt(d.was)}</s> {fmt(d.now)}</p>
          <p><span className="dot" style={{background:pinColour(d.mins)}} aria-hidden="true"></span>{d.leftNow} left · pickup by {d.pickup} · {pinLabel(d.mins).toLowerCase()}</p>
          {d.held
            ? <div className="holdbox"><strong>Held for you · code {d.held.code}</strong><span>Show this code at pickup, pay {fmt(d.now)} there. Hold ends {new Date(d.held.until).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}.</span>
              <div className="rowbtns"><a className="btn" href={`https://wa.me/${WA}?text=${encodeURIComponent(`Hi SurplusScout, I reserved the ${d.item} in ${d.area}. My pickup code is ${d.held.code}.`)}`}>Confirm on WhatsApp</a>
              <button type="button" className="btn ghost" onClick={()=>release(d)}>Release hold</button></div></div>
            : <button type="button" className="btn" disabled={d.leftNow<=0} onClick={()=>reserve(d)}>{d.leftNow<=0?'Sold out':'Reserve · hold 30 min'}</button>}
        </article>)}
      </div>
      {shown.length===0&&<p className="empty">No sample deals in “{q}” yet. Try Ikeja, Yaba, Lekki or Surulere, or <a href={`https://wa.me/${WA}?text=${encodeURIComponent('Hi SurplusScout, please add my area')}`}>ask us to add your area on WhatsApp</a>.</p>}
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
        <label>Photo of the actual bag<input type="file" accept="image/*" onChange={onPhoto}/></label>
        {seller.photo&&<img className="cardimg" src={seller.photo} alt="Your surplus bag photo preview"/>}
        <button className="btn big" type="submit">List it now</button>
        {listed&&<p role="status">{listed}</p>}
      </form>
    </section>

    <section className="section">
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
  </main>
}
createRoot(document.getElementById('root')).render(<App/>); requestAnimationFrame(()=>{const l=document.getElementById('loader'); if(l) l.remove()})
