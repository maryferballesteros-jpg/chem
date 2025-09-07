import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// === Presets de materiales (trabajo de extracción W en eV) ===
const MATERIALS = [
  { key: "Na", name: "Sodio (Na)", W: 2.28 },
  { key: "K", name: "Potasio (K)", W: 2.30 },
  { key: "Cs", name: "Cesio (Cs)", W: 2.14 },
  { key: "Cu", name: "Cobre (Cu)", W: 4.65 },
  { key: "Zn", name: "Zinc (Zn)", W: 4.30 },
  { key: "Pt", name: "Platino (Pt)", W: 6.35 },
];

// === Constantes físicas ===
const H_eVs = 4.135667696e-15; // eV·s
const C = 2.99792458e8; // m/s
const E_CHARGE = 1.602176634e-19; // J/eV
const M_E = 9.10938356e-31; // kg

const clamp = (x, a, b) => Math.min(Math.max(x, a), b);

// Strings ES/EN
const STR = {
  es: {
    title: "Efecto Fotoeléctrico – Animación Interactiva",
    subtitle: "Ecuaciones de Einstein: Eₖ = hν − W y hν₀ = W",
    frequency: "Frecuencia (ν)",
    intensity: "Intensidad (flujo de fotones)",
    work: "Trabajo de extracción (W)",
    material: "Material",
    pause: "Pausar",
    resume: "Reanudar",
    reset: "Reset",
    photonE: "Energía del fotón",
    ek: "Energía cinética",
    threshold: "Frecuencia umbral",
    speed: "Velocidad del electrón (aprox.)",
    source: "Fuente",
    plate: "Placa metálica",
    emit: "hν ≥ W ⇒ hay fotoemisión",
    noemit: "hν < W ⇒ sin emisión, aunque aumente la intensidad",
    notes1: "• Aumenta ν por encima de ν₀ ⇒ cada fotón porta más energía (E = hν) y los electrones salen con mayor Eₖ.",
    notes2: "• Aumenta la intensidad con ν fijo ⇒ mayor tasa de emisión, pero la energía de cada fotoelectrón no cambia.",
    notes3: "• Si hν < W, no hay emisión: los fotones no superan el trabajo de extracción del material.",
    lang: "Idioma",
  },
  en: {
    title: "Photoelectric Effect – Interactive Animation",
    subtitle: "Einstein equations: K = hν − W and hν₀ = W",
    frequency: "Frequency (ν)",
    intensity: "Intensity (photon flux)",
    work: "Work function (W)",
    material: "Material",
    pause: "Pause",
    resume: "Resume",
    reset: "Reset",
    photonE: "Photon energy",
    ek: "Kinetic energy",
    threshold: "Threshold frequency",
    speed: "Electron speed (approx.)",
    source: "Source",
    plate: "Metal plate",
    emit: "hν ≥ W ⇒ emission",
    noemit: "hν < W ⇒ no emission, even if intensity increases",
    notes1: "• Increasing ν above ν₀ raises photon energy (E = hν) and emitted electrons have higher K.",
    notes2: "• Increasing intensity at fixed ν raises the emission rate, not the energy per photoelectron.",
    notes3: "• If hν < W there is no emission: photons cannot overcome the work function.",
    lang: "Language",
  },
};

export default function PhotoelectricEffect() {
  const [language, setLanguage] = useState("es");
  const L = STR[language];

  const [frequencyTHz, setFrequencyTHz] = useState(600);
  const [intensity, setIntensity] = useState(8);
  const [materialKey, setMaterialKey] = useState("Na");

  const material = MATERIALS.find((m) => m.key === materialKey) || MATERIALS[0];
  const workFunctionEV = material.W;

  // Derivados
  const frequencyHz = frequencyTHz * 1e12;
  const photonEnergyEV = H_eVs * frequencyHz;
  const thresholdNuHz = workFunctionEV / H_eVs;
  const thresholdNuTHz = thresholdNuHz / 1e12;
  const EkEV = Math.max(0, photonEnergyEV - workFunctionEV);
  const EkJ = EkEV * E_CHARGE;
  const electronSpeed = EkEV > 0 ? Math.sqrt((2 * EkJ) / M_E) : 0;
  const speedAsC = EkEV > 0 ? electronSpeed / C : 0;

  const [running, setRunning] = useState(true);
  const [photons, setPhotons] = useState([]);
  const [electrons, setElectrons] = useState([]);

  useEffect(() => {
    if (!running) return;
    const base = 200;
    const id = setInterval(() => {
      const expected = (intensity / 1000) * base;
      let n = Math.floor(expected);
      if (Math.random() < expected - n) n += 1;
      if (n <= 0) return;
      setPhotons((prev) => [
        ...prev,
        ...Array.from({ length: n }).map(() => ({
          id: crypto.randomUUID?.() || `${Math.random()}`,
          y: -60 + Math.random() * 120,
          color: photonEnergyEV >= workFunctionEV ? "#facc15" : "#a3a3a3",
        })),
      ].slice(-60));
    }, base);
    return () => clearInterval(id);
  }, [intensity, running, photonEnergyEV, workFunctionEV]);

  const onPhotonHit = () => {
    if (photonEnergyEV < workFunctionEV) return;
    const v = electronSpeed;
    const pxDistance = 320;
    const t = clamp(1.0 * (1e6 / Math.max(1e5, v)) * (pxDistance / 320), 0.35, 2.0);
    const e = { id: crypto.randomUUID?.() || `${Math.random()}`, dur: t, y: -40 + Math.random() * 80 };
    setElectrons((prev) => [...prev.slice(-30), e]);
  };

  useEffect(() => {
    const t = setInterval(() => {
      setPhotons((p) => p.slice(-60));
      setElectrons((e) => e.slice(-40));
    }, 2000);
    return () => clearInterval(t);
  }, []);

  const badge = (label, value) => (
    <div className="text-xs bg-slate-100 rounded-full px-2 py-1 font-medium border border-slate-200">{label}: <span className="font-semibold">{value}</span></div>
  );

  return (
    <div className="w-full min-h-screen bg-white p-6 text-slate-800">
      <div className="flex items-center justify-between max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold mb-1">{L.title}</h1>
        <div className="flex items-center gap-2 text-xs">
          <span>{L.lang}</span>
          <select className="border rounded px-2 py-1" value={language} onChange={(e)=>setLanguage(e.target.value)}>
            <option value="es">Español</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>
      <p className="text-center text-sm mb-4">{L.subtitle}</p>

      {/* Controles */}
      <div className="grid md:grid-cols-4 gap-4 max-w-5xl mx-auto mb-6">
        <div className="p-4 rounded-2xl border shadow-sm">
          <div className="font-semibold mb-1">{L.material}</div>
          <select className="w-full border rounded px-2 py-1" value={materialKey} onChange={(e)=>setMaterialKey(e.target.value)}>
            {MATERIALS.map(m => (
              <option key={m.key} value={m.key}>{m.name} – W={m.W.toFixed(2)} eV</option>
            ))}
          </select>
        </div>
        <div className="p-4 rounded-2xl border shadow-sm">
          <div className="flex items-center justify-between mb-1"><span className="font-semibold">{L.frequency}</span>{badge("ν₀", `${thresholdNuTHz.toFixed(1)} THz`)}</div>
          <input type="range" min={100} max={1500} value={frequencyTHz} onChange={(e)=>setFrequencyTHz(parseFloat(e.target.value))} className="w-full" />
          <div className="flex justify-between text-xs mt-1"><span>100 THz</span><span>{frequencyTHz.toFixed(0)} THz</span><span>1500 THz</span></div>
          <p className="text-xs mt-2">{L.photonE}: <span className="font-semibold">{photonEnergyEV.toFixed(2)} eV</span></p>
        </div>
        <div className="p-4 rounded-2xl border shadow-sm">
          <div className="font-semibold mb-1">{L.intensity}</div>
          <input type="range" min={0} max={30} step={1} value={intensity} onChange={(e)=>setIntensity(parseFloat(e.target.value))} className="w-full" />
          <div className="flex justify-between text-xs mt-1"><span>0</span><span>{intensity} fot/s</span><span>30</span></div>
          <div className="mt-2 flex gap-2">
            <button onClick={()=>setRunning((r)=>!r)} className="px-3 py-1 rounded-full text-xs bg-slate-900 text-white">{running?STR[language].pause:STR[language].resume}</button>
            <button onClick={()=>{setPhotons([]); setElectrons([]);}} className="px-3 py-1 rounded-full text-xs bg-white border">{L.reset}</button>
          </div>
        </div>
        <div className="p-4 rounded-2xl border shadow-sm">
          <div className="text-xs">{L.ek}</div>
          <div className="text-lg font-semibold">Eₖ = {(EkEV).toFixed(2)} eV</div>
          <div className="text-xs">{EkEV>0?"✔":"✖"} {EkEV>0?L.emit:L.noemit}</div>
          <div className="mt-2 text-xs">{L.threshold}: <span className="font-semibold">{thresholdNuTHz.toFixed(1)} THz</span></div>
          <div className="text-xs">{L.speed}: <span className="font-semibold">{(electronSpeed/1e6).toFixed(2)} ×10⁶ m/s</span> (v/c ≈ {speedAsC.toFixed(4)})</div>
        </div>
      </div>

      {/* Escenario */}
      <div className="relative max-w-5xl mx-auto h-[320px] rounded-2xl border bg-gradient-to-b from-sky-50 to-white overflow-hidden">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-600">{L.source}</div>
        <div className="absolute left-1/2 top-0 h-full w-2 bg-slate-700 shadow-[0_0_10px_rgba(0,0,0,0.2)]" />
        <div className="absolute left-1/2 -translate-x-1/2 top-2 text-[11px] text-slate-600">{L.plate}</div>

        <div className="absolute left-1/2 -translate-x-1/2 bottom-2 px-3 py-1 rounded-full text-[11px] border bg-white">
          {photonEnergyEV >= workFunctionEV ? L.emit : L.noemit}
        </div>

        <AnimatePresence>
          {photons.map((p) => (
            <motion.div
              key={p.id}
              className="absolute top-1/2 -translate-y-1/2 h-3 w-3 rounded-full"
              initial={{ x: 16 + Math.random()*20, y: p.y, opacity: 0.9 }}
              animate={{ x: "50%", y: p.y, opacity: 1 }}
              transition={{ duration: 2.0, ease: "linear" }}
              onAnimationComplete={onPhotonHit}
              style={{ background: p.color, boxShadow: `0 0 8px ${p.color}` }}
            />
          ))}
        </AnimatePresence>

        <AnimatePresence>
          {electrons.map((e) => (
            <motion.div
              key={e.id}
              className="absolute top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full"
              initial={{ x: "50%", y: e.y, opacity: 1 }}
              animate={{ x: "95%", y: e.y, opacity: 1 }}
              transition={{ duration: e.dur, ease: "linear" }}
              style={{ background: "#2563eb", boxShadow: "0 0 10px rgba(37,99,235,0.7)" }}
            />
          ))}
        </AnimatePresence>

        <div className="absolute right-3 top-3 text-[12px] bg-white/80 rounded-xl p-2 border">
          <div className="font-semibold">Einstein</div>
          <div>Eₖ = hν − W</div>
          <div>hν₀ = W</div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto mt-4 text-sm leading-relaxed">
        <p className="mb-2">{L.notes1}</p>
        <p className="mb-2">{L.notes2}</p>
        <p>{L.notes3}</p>
      </div>
    </div>
  );
}
