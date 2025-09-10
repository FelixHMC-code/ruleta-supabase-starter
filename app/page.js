"use client";
import React, { useState, useRef } from "react";
import { motion } from "framer-motion";

const SEGMENTS = [
  { label: "10% de descuento", color: "#F59E0B", probability: 0.35, code: "DESC10" },
  { label: "Envío gratis", color: "#10B981", probability: 0.25, code: "ENVIO" },
  { label: "Gracias por participar", color: "#6B7280", probability: 0.20, code: null },
  { label: "Regalo sorpresa", color: "#8B5CF6", probability: 0.10, code: "REGALO" },
  { label: "15% de descuento", color: "#EF4444", probability: 0.07, code: "DESC15" },
  { label: "30% de descuento (raro)", color: "#3B82F6", probability: 0.03, code: "DESC30" },
];

function weightedRandomIndex(weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  let rnd = Math.random() * sum;
  for (let i = 0; i < weights.length; i++) {
    if (rnd < weights[i]) return i;
    rnd -= weights[i];
  }
  return weights.length - 1;
}

export default function Page() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [message, setMessage] = useState("");
  const wheelRef = useRef(null);
  const size = 320; const anglePer = 360 / SEGMENTS.length;

  async function handleSpin() {
    setMessage("");
    if (!name.trim() || !email.trim()) { setMessage("Por favor, captura nombre y email."); return; }

    const check = await fetch(`/api/spins?email=${encodeURIComponent(email)}`);
    if (check.ok) {
      const existing = await check.json();
      if (existing && existing.email) { setMessage("Este email ya participó."); return; }
    }

    setSpinning(true);
    try {
      const idx = weightedRandomIndex(SEGMENTS.map((s) => s.probability));
      const stopAngle = 360 * 6 + (360 - (idx * anglePer + anglePer/2));
      await wheelRef.current?.startAnimation(stopAngle);
      const prize = SEGMENTS[idx];
      const payload = { name, email, prize: prize.label, code: prize.code, timestamp: new Date().toISOString() };
      await fetch("/api/spins", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      setMessage(prize.code ? `¡Felicidades! Ganaste ${prize.label} con código ${prize.code}` : `Resultado: ${prize.label}`);
    } catch (e) { setMessage("Error al girar."); } finally { setSpinning(false); }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-slate-50">
      <div className="max-w-5xl grid md:grid-cols-2 gap-8 items-start">
        <div className="space-y-4">
          <h1 className="text-3xl font-bold">Ruleta de premios</h1>
          <input className="border rounded-xl p-2 w-full" placeholder="Nombre" value={name} onChange={(e)=>setName(e.target.value)} />
          <input className="border rounded-xl p-2 w-full" placeholder="Email" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} />
          <button disabled={spinning} onClick={handleSpin} className="p-3 bg-black text-white rounded-xl disabled:opacity-50">{spinning?"Girando…":"Girar"}</button>
          {message && <div className="p-3 border rounded-xl bg-white">{message}</div>}
        </div>
        <div className="flex flex-col items-center gap-4"><Wheel ref={wheelRef} segments={SEGMENTS} size={size}/></div>
      </div>
    </div>
  );
}

const Wheel = React.forwardRef(function Wheel({segments,size},ref){
  const [rotation,setRotation]=useState(0);
  React.useImperativeHandle(ref,()=>({startAnimation:(deg)=>new Promise((res)=>{setRotation((p)=>p+deg);setTimeout(res,4200);})}));
  const r=size/2; const ang=360/segments.length;
  return (<div style={{width:size,height:size}} className="relative">
    <motion.div style={{width:size,height:size}} className="rounded-full shadow-xl" animate={{rotate:rotation}} transition={{type:'tween',duration:4,ease:[0.2,0.9,0.1,1]}}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
        {segments.map((seg,i)=>{const a1=(i*ang-90)*Math.PI/180;const a2=((i+1)*ang-90)*Math.PI/180;const x1=r+r*Math.cos(a1);const y1=r+r*Math.sin(a1);const x2=r+r*Math.cos(a2);const y2=r+r*Math.sin(a2);const path=`M ${r} ${r} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`;return(<g key={i}><path d={path} fill={seg.color}/><text x={r} y={r} transform={`rotate(${i*ang+ang/2} ${r} ${r}) translate(${r*0.72} ${r}) rotate(90)`} textAnchor="middle" dominantBaseline="middle" style={{fontSize:12,fill:'white'}}>{seg.label}</text></g>);})}
      </svg>
    </motion.div>
    <div className="absolute -top-3 left-1/2 -translate-x-1/2"><div className="w-0 h-0 border-l-8 border-r-8 border-b-[16px] border-transparent border-b-black"/></div>
  </div>);
});
