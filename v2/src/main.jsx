import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

const deals = [
  { area:'Ikeja', item:'Bakery rescue bag', was:'₦6,500', now:'₦2,500', left:'6 left', time:'Pickup by 8:30pm' },
  { area:'Yaba', item:'Fruit & veg crate', was:'₦9,000', now:'₦3,800', left:'4 left', time:'Pickup by 7:45pm' },
  { area:'Lekki', item:'Restaurant surplus box', was:'₦14,000', now:'₦5,500', left:'3 left', time:'Pickup by 9:00pm' },
  { area:'Surulere', item:'Bread & pastry bundle', was:'₦5,200', now:'₦1,900', left:'8 left', time:'Pickup by 8:00pm' },
]

function Scene(){
  const ref = useRef(null)
  useEffect(()=>{ let cleanup; (async()=>{ const THREE = await import('three'); if(!ref.current) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const weak = (navigator.deviceMemory||4) <= 2 || (navigator.hardwareConcurrency||4) <= 2
    if(reduced || weak || !ref.current) return
    let renderer; try{ renderer = new THREE.WebGLRenderer({canvas:ref.current, antialias:true, alpha:true}) }catch(e){ return }
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x1a1207, 9, 26)
    const cam = new THREE.PerspectiveCamera(42, 1, .1, 100)
    scene.add(new THREE.AmbientLight(0xffd9a0,.55))
    const sun = new THREE.DirectionalLight(0xffb347,2.2); sun.position.set(6,8,4); scene.add(sun)
    const rim = new THREE.PointLight(0x7ee2a8,18,20); rim.position.set(-5,3,-3); scene.add(rim)
    const mat = c=>new THREE.MeshStandardMaterial({color:c, roughness:.65})
    // rooftops / stalls
    for(let i=0;i<14;i++){
      const h=1+((i*37)%10)/4, b=new THREE.Mesh(new THREE.BoxGeometry(1.6,h,1.6), mat(i%3?0x3a2410:0x274435))
      b.position.set(-9+i*1.45, h/2-1.4, -6-((i*13)%4)); scene.add(b)
      const roof=new THREE.Mesh(new THREE.ConeGeometry(1.35,.8,4), mat(0xb4551d))
      roof.position.set(b.position.x,h-.95,b.position.z); roof.rotation.y=Math.PI/4; scene.add(roof)
    }
    // stall counter + awning
    const stall=new THREE.Group()
    const counter=new THREE.Mesh(new THREE.BoxGeometry(5,.25,2),mat(0x8a5a2b)); counter.position.y=-.6; stall.add(counter)
    ;[-2.3,2.3].forEach(x=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,3.4),mat(0x5b3a17));p.position.set(x,.9,-.8);stall.add(p)})
    const awn=new THREE.Mesh(new THREE.BoxGeometry(5.6,.12,2.6),mat(0x16a34a)); awn.position.set(0,2.55,-.4); awn.rotation.x=-.28; stall.add(awn)
    scene.add(stall)
    // crate + produce
    const crate=new THREE.Group()
    const box=new THREE.Mesh(new THREE.BoxGeometry(2.2,1.1,1.5),mat(0xa06a2c)); crate.add(box)
    const lid=new THREE.Mesh(new THREE.BoxGeometry(2.25,.14,1.55),mat(0xc07f35)); lid.position.y=.62; crate.add(lid)
    const cols=[0xff7a1a,0xe63946,0xffd23f,0x7ee2a8,0xff9e5e]
    const fruit=[]
    for(let i=0;i<18;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.24,20,16),mat(cols[i%5]));f.position.set(-.85+(i%6)*.34,.75+Math.floor(i/6)*.18,-.4+(i%3)*.4);crate.add(f);fruit.push(f)}
    crate.position.set(0,-.15,1.6); scene.add(crate)
    // bulbs
    const bulbs=[]
    for(let i=0;i<9;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.09,12,10),new THREE.MeshBasicMaterial({color:0xffd98a}));s.position.set(-4+i,2.15-Math.sin(i/8*Math.PI)*.35,.9);scene.add(s);bulbs.push(s)}
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(40,24),mat(0x201407)); ground.rotation.x=-Math.PI/2; ground.position.y=-1.45; scene.add(ground)
    let raf, prog=0
    const resize=()=>{const w=ref.current.clientWidth,h=ref.current.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
    resize(); addEventListener('resize',resize)
    const onScroll=()=>{const max=document.body.scrollHeight-innerHeight;prog=max>0?Math.min(1,scrollY/max):0}
    addEventListener('scroll',onScroll,{passive:true}); onScroll()
    const clock=new THREE.Clock()
    const tick=()=>{
      const t=clock.getElapsedTime(), p=prog
      // camera journey: dolly + orbit + crane
      const ang=-.55+p*2.1, dist=10.5-p*3.2
      cam.position.set(Math.sin(ang)*dist, 2.2+p*3.4, Math.cos(ang)*dist)
      cam.lookAt(0,.4+p*.6,0)
      lid.rotation.z = -Math.min(1,Math.max(0,(p-.18)*3))*1.15
      lid.position.x = -Math.min(1,Math.max(0,(p-.18)*3))*.9
      fruit.forEach((f,i)=>{f.position.y=.75+Math.floor(i/6)*.18+Math.sin(t*1.6+i)*.05+Math.min(1,Math.max(0,(p-.25)*2.5))*.55})
      bulbs.forEach((b,i)=>{b.material.color.setHSL(.1,1,.68+Math.sin(t*3+i)*.08)})
      crate.rotation.y = p*1.4
      renderer.render(scene,cam); raf=requestAnimationFrame(tick)
    }; tick()
    cleanup=()=>{cancelAnimationFrame(raf);removeEventListener('resize',resize);removeEventListener('scroll',onScroll);renderer.dispose()}
    })(); return ()=>cleanup&&cleanup()
  },[])
  return <canvas ref={ref} className="scene" aria-hidden="true"/>
}

function Countdown(){
  const [s,setS]=useState(2*3600+14*60+9)
  useEffect(()=>{const id=setInterval(()=>setS(v=>v>0?v-1:v),1000);return ()=>clearInterval(id)},[])
  const h=String(Math.floor(s/3600)).padStart(2,'0'),m=String(Math.floor(s%3600/60)).padStart(2,'0'),x=String(s%60).padStart(2,'0')
  return <div className="count" aria-label={`Sample pickup window closes in ${h} hours ${m} minutes`}>{h}:{m}:{x}<span>sample pickup window</span></div>
}

function App(){
  const [q,setQ]=useState('')
  const shown=deals.filter(d=>!q.trim()||d.area.toLowerCase().includes(q.trim().toLowerCase())||d.item.toLowerCase().includes(q.trim().toLowerCase()))
  return <main>
    <header className="nav"><a className="brand" href="#top">SurplusScout</a><nav><a href="#deals">Deals</a><a href="#areas">Areas</a><a href="#sellers">Sell surplus</a></nav><a className="btn small" href="https://wa.me/2349133227445?text=Hi%20SurplusScout%2C%20I%20want%20surplus%20deals%20near%20me">WhatsApp</a></header>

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
        </form>
        <div className="chips">{['All','Ikeja','Yaba','Lekki','Surulere'].map(a=><button key={a} type="button" className={'chip'+((q===a||(a==='All'&&!q))?' on':'')} onClick={()=>{setQ(a==='All'?'':a);document.getElementById('deals').scrollIntoView({behavior:'smooth'})}}>{a}</button>)}</div>
        <p className="note">Demo experience. Deals below are sample listings, clearly labelled.</p>
      </div>
      <div className="scrollcue" aria-hidden="true">Scroll the film ↓</div>
    </section>

    <div className="marquee" aria-hidden="true"><div>Ikeja ✦ Yaba ✦ Lekki ✦ Surulere ✦ Ajah ✦ Ikorodu ✦ Festac ✦ Maryland ✦ Ikeja ✦ Yaba ✦ Lekki ✦ Surulere ✦ Ajah ✦ Ikorodu ✦ Festac ✦ Maryland ✦</div></div>

    <section className="section" id="deals">
      <img className="wide-img" src="./images/crate-packing.webp" alt="Hands packing bread and oranges into a surplus crate at dusk" loading="lazy"/>
      <p className="kicker dark">Scene two · the crate opens</p>
      <h2>Tonight's sample deals</h2>
      <Countdown/>
      <div className="grid">
        {shown.map(d=><article className="card" key={d.area}>
          <span className="tag">SAMPLE</span><p className="area">{d.area}</p><h3>{d.item}</h3>
          <p className="price"><s>{d.was}</s> {d.now}</p><p>{d.left} · {d.time}</p>
          <a className="btn ghost" href={`https://wa.me/2349133227445?text=${encodeURIComponent('Hi SurplusScout, I want the '+d.item+' in '+d.area)}`}>Reserve on WhatsApp</a>
        </article>)}
      </div>
      {shown.length===0&&<p className="empty">No sample deals in “{q}” yet. Try Ikeja, Yaba, Lekki or Surulere, or <a href="https://wa.me/2349133227445?text=Hi%20SurplusScout%2C%20please%20add%20my%20area">ask us to add your area on WhatsApp</a>.</p>}
      {q&&shown.length>0&&<p className="empty">Showing {shown.length} sample deal{shown.length>1?'s':''} for “{q}”. <button type="button" className="linkbtn" onClick={()=>setQ('')}>Show all areas</button></p>}
    </section>

    <section className="section darksec" id="areas">
      <p className="kicker">Scene three · map flight</p><h2>One city, four pickup runs</h2>
      <svg className="lagosmap" viewBox="0 0 800 420" role="img" aria-label="Stylised map of Lagos showing Ikeja, Yaba, Surulere and Lekki pickup areas">
        <path d="M40 300 C180 260 260 320 400 285 C540 250 620 300 760 265 L760 420 L40 420 Z" fill="#123524"/>
        <path d="M40 315 C200 285 330 330 470 300 C590 275 680 305 760 285" fill="none" stroke="#2f7d5b" strokeWidth="10" strokeLinecap="round" opacity=".7"/>
        <path d="M150 110 C260 160 330 150 420 205 C520 265 610 240 690 285" fill="none" stroke="#f59e0b" strokeWidth="4" strokeDasharray="10 8" strokeLinecap="round"/>
        {[['Ikeja',150,110],['Yaba',420,205],['Surulere',330,250],['Lekki',690,285]].map(([a,x,y],i)=><g key={a}><circle cx={x} cy={y} r="26" fill="#16a34a" stroke="#fbbf24" strokeWidth="4"/><text x={x} y={y+7} textAnchor="middle" fontSize="22" fontWeight="900" fill="#fff">{i+1}</text><text x={x} y={y-40} textAnchor="middle" fontSize="26" fontWeight="900" fill="#fff7e8">{a}</text></g>)}
        <text x="400" y="385" textAnchor="middle" fontSize="20" fill="#a7d7bb">Lagos Lagoon</text>
      </svg>
      <ol className="route">{['Ikeja','Yaba','Lekki','Surulere'].map((a,i)=><li key={a}><span>{i+1}</span>{a}</li>)}</ol>
      <p className="lede">The camera cranes up from the stall and flies the route your dinner takes home. New areas join as sellers list surplus.</p>
    </section>

    <section className="section split">
      <div><p className="kicker dark">Scene four · phone deal</p><h2>Reserve in one tap</h2>
      <p>See a deal, tap WhatsApp, agree pickup, pay the seller at collection. No app download, works on low-cost Android and weak connections.</p>
      <ul className="steps"><li>Scout surplus near you</li><li>Reserve before the timer ends</li><li>Pick up before closing</li></ul></div>
      <img className="side-img" src="./images/phone-pickup.webp" alt="Customer picking up a surplus grocery bag in a Lagos bakery" loading="lazy"/><div className="phone" aria-label="Sample phone showing a reserved deal"><p className="area">IKEJA · SAMPLE</p><h3>Bakery rescue bag</h3><p className="price">₦2,500</p><p>Pickup by 8:30pm</p><span className="reserved">Reserved ✓</span></div>
    </section>

    <section className="section darksec" id="sellers">
      <p className="kicker">Scene five · seller story</p><h2>Sell what would go to waste</h2>
      <img className="side-img seller" src="./images/seller-portrait.webp" alt="Market seller smiling beside her stall at golden hour" loading="lazy"/><blockquote>“At closing time the shelf still has good food. SurplusScout turns that shelf into tonight's sales instead of tomorrow's waste.”</blockquote>
      <p className="note light">Illustrative seller story for this demo, not a real testimonial.</p>
      <a className="btn" href="https://wa.me/2349133227445?text=Hi%20SurplusScout%2C%20I%20want%20to%20list%20surplus%20food">List your surplus</a>
    </section>

    <section className="section">
      <h2>Questions</h2>
      <details><summary>Are these real deals?</summary><p>Not yet. This is a demo with sample listings so sellers and buyers can see the experience. Real listings will replace them area by area.</p></details>
      <details><summary>How do I pay?</summary><p>Reserve on WhatsApp and pay the seller at pickup, unless the seller offers another option.</p></details>
      <details><summary>Who can sell?</summary><p>Bakeries, restaurants, grocers and market stalls with good surplus food near closing time.</p></details>
    </section>

    <footer className="final">
      <h2>Before nightfall,<br/>scout it.</h2>
      <a className="btn big" href="https://wa.me/2349133227445?text=Hi%20SurplusScout%2C%20show%20me%20surplus%20deals%20near%20me">Get deals on WhatsApp</a>
      <p>SurplusScout Lagos · Demo with sample listings · Built in Lagos</p>
    </footer>
  </main>
}
createRoot(document.getElementById('root')).render(<App/>); requestAnimationFrame(()=>{const l=document.getElementById('loader'); if(l) l.remove()})
