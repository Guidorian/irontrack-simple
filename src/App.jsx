import { useState, useEffect, useRef, useCallback } from 'react'
import { storage } from './lib/storage.js'
import { hrMonitor, getZone } from './lib/heartRate.js'

// ─── EXERCISE LIBRARY ────────────────────────────────────────────────────────
const EX = [
  {id:"bench",name:"Panca Piana",muscle:"Petto",equipment:"Bilanciere",emoji:"🏋️",difficulty:"Intermedio",description:"Esercizio fondamentale per il petto.",muscles:["Petto grande","Deltoide ant.","Tricipite"],steps:["Sdraiati sulla panca","Impugna il bilanciere più largo delle spalle","Abbassa verso il petto","Spingi esplosivamente"],tips:"Scapole retratte durante tutto il movimento."},
  {id:"incline_bench",name:"Panca Inclinata",muscle:"Petto",equipment:"Bilanciere",emoji:"📐",difficulty:"Intermedio",description:"Enfatizza la parte alta del petto.",muscles:["Petto alto","Deltoide ant.","Tricipite"],steps:["Panca inclinata 30-45°","Abbassa verso la clavicola","Spingi verso l'alto"],tips:"Non esagerare con l'inclinazione."},
  {id:"db_press",name:"Panca Manubri",muscle:"Petto",equipment:"Manubri",emoji:"🤲",difficulty:"Principiante",description:"Maggior range of motion.",muscles:["Petto grande","Deltoide ant.","Tricipite"],steps:["Manubri ai lati del petto","Spingi verso l'alto","Abbassa controllando"],tips:"Più stretch rispetto al bilanciere."},
  {id:"pushup",name:"Piegamenti",muscle:"Petto",equipment:"Corpo libero",emoji:"🙆",difficulty:"Principiante",description:"Classico esercizio a corpo libero.",muscles:["Petto","Deltoide ant.","Tricipite"],steps:["Posizione plank","Piega i gomiti","Spingi su"],tips:"Mani più larghe = più petto."},
  {id:"dips",name:"Dips Parallele",muscle:"Petto",equipment:"Corpo libero",emoji:"📊",difficulty:"Intermedio",description:"Petto inferiore e tricipiti.",muscles:["Petto grande","Tricipite"],steps:["Parallele con braccia estese","Inclinati in avanti","Scendi a spalle sotto i gomiti","Spingi"],tips:"Inclinazione avanti = petto. Verticale = tricipiti."},
  {id:"deadlift",name:"Stacco da Terra",muscle:"Schiena",equipment:"Bilanciere",emoji:"💪",difficulty:"Avanzato",description:"Il re degli esercizi.",muscles:["Erettori","Glutei","Ischio-crurali","Trapezio"],steps:["Piedi larghezza fianchi","Schiena dritta core contratto","Spingi i piedi nel suolo","Gambe e schiena insieme"],tips:"Non arrotondare mai la schiena."},
  {id:"rdl",name:"Stacco Rumeno",muscle:"Schiena",equipment:"Bilanciere",emoji:"🔃",difficulty:"Intermedio",description:"Enfatizza ischio-crurali e glutei.",muscles:["Ischio-crurali","Glutei","Erettori"],steps:["Piega i fianchi mantenendo gambe semi-tese","Scendi fino allo stretch","Risali contraendo i glutei"],tips:"Spingi i fianchi indietro."},
  {id:"pullup",name:"Trazioni Prona",muscle:"Schiena",equipment:"Corpo libero",emoji:"🔝",difficulty:"Intermedio",description:"Larghezza della schiena.",muscles:["Gran dorsale","Bicipite","Romboidi"],steps:["Presa prona più larga delle spalle","Retrai le scapole","Tira il mento sopra la sbarra"],tips:"Concentrati sulla retrazione scapolare."},
  {id:"chinup",name:"Trazioni Supina",muscle:"Schiena",equipment:"Corpo libero",emoji:"⬆️",difficulty:"Intermedio",description:"Più bicipite delle trazioni prona.",muscles:["Gran dorsale","Bicipite"],steps:["Presa supina larghezza spalle","Tira il mento sopra la sbarra","Scendi controllando"],tips:"Più facile grazie ai bicipiti."},
  {id:"row",name:"Rematore Bilanciere",muscle:"Schiena",equipment:"Bilanciere",emoji:"🚣",difficulty:"Intermedio",description:"Spessore della schiena.",muscles:["Gran dorsale","Romboidi","Trapezio","Bicipite"],steps:["Busto a 45°","Tira verso l'ombelico","Controlla la discesa"],tips:"Niente momentum del busto."},
  {id:"db_row",name:"Rematore Manubrio",muscle:"Schiena",equipment:"Manubri",emoji:"💼",difficulty:"Principiante",description:"Unilaterale per correggere asimmetrie.",muscles:["Gran dorsale","Romboidi","Bicipite"],steps:["Appoggia ginocchio sulla panca","Tira verso il fianco","Controlla la discesa"],tips:"Ruota leggermente il busto."},
  {id:"lat_pulldown",name:"Lat Machine",muscle:"Schiena",equipment:"Macchina",emoji:"🎯",difficulty:"Principiante",description:"Simulazione trazione alla macchina.",muscles:["Gran dorsale","Bicipite"],steps:["Blocca le cosce","Tira verso il petto retraendo le scapole","Controlla il ritorno"],tips:"Non tirare dietro la testa."},
  {id:"squat",name:"Squat",muscle:"Gambe",equipment:"Bilanciere",emoji:"🏋️",difficulty:"Intermedio",description:"Il re degli esercizi per le gambe.",muscles:["Quadricipiti","Glutei","Ischio-crurali","Core"],steps:["Bilanciere sulle trappie","Piedi larghezza spalle","Scendi mantenendo petto alto","Spingi attraverso i talloni"],tips:"Ginocchia non collassino verso l'interno."},
  {id:"leg_press",name:"Leg Press",muscle:"Gambe",equipment:"Macchina",emoji:"🦿",difficulty:"Principiante",description:"Pressa per le gambe alla macchina.",muscles:["Quadricipiti","Glutei","Ischio-crurali"],steps:["Schiena ben appoggiata","Spingi estendendo le gambe","Abbassa controllando"],tips:"Piedi alti = più glutei."},
  {id:"lunge",name:"Affondi",muscle:"Gambe",equipment:"Corpo libero",emoji:"🚶",difficulty:"Principiante",description:"Unilaterale per gambe e glutei.",muscles:["Quadricipiti","Glutei"],steps:["Passo avanti","Scendi a ginocchio quasi a terra","Risali spingendo"],tips:"Busto verticale."},
  {id:"leg_curl",name:"Leg Curl",muscle:"Gambe",equipment:"Macchina",emoji:"🔁",difficulty:"Principiante",description:"Isolamento ischio-crurali.",muscles:["Ischio-crurali"],steps:["Sdraiati prono","Porta i talloni verso i glutei","Controlla la discesa"],tips:"Non sollevare i fianchi."},
  {id:"hip_thrust",name:"Hip Thrust",muscle:"Gambe",equipment:"Bilanciere",emoji:"🍑",difficulty:"Principiante",description:"Il migliore per l'attivazione glutea.",muscles:["Glutei","Ischio-crurali"],steps:["Schiena sulla panca","Bilanciere sul bacino","Spingi i fianchi in alto","1 secondo in cima"],tips:"Contrai i glutei al massimo."},
  {id:"calf_raise",name:"Calf Raise",muscle:"Gambe",equipment:"Corpo libero",emoji:"🦶",difficulty:"Principiante",description:"Per i polpacci.",muscles:["Gastrocnemio","Soleo"],steps:["Sul bordo di un gradino","Scendi con i talloni","Sali sulle punte al massimo"],tips:"Varia le punte."},
  {id:"ohp",name:"Overhead Press",muscle:"Spalle",equipment:"Bilanciere",emoji:"🏛️",difficulty:"Intermedio",description:"Fondamentale per le spalle.",muscles:["Deltoide ant.","Deltoide lat.","Tricipite","Trapezio"],steps:["Bilanciere sui deltoidi","Core contratto","Spingi verticalmente","Testa sotto il bilanciere"],tips:"Non inarcare la schiena bassa."},
  {id:"db_shoulder_press",name:"Pressa Manubri Spalle",muscle:"Spalle",equipment:"Manubri",emoji:"🏗️",difficulty:"Principiante",description:"Libertà di movimento per le spalle.",muscles:["Deltoide ant.","Deltoide lat.","Tricipite"],steps:["Manubri all'altezza delle orecchie","Spingi in alto","Abbassa controllando"],tips:"Non abbassare sotto le spalle."},
  {id:"lateral_raise",name:"Alzate Laterali",muscle:"Spalle",equipment:"Manubri",emoji:"↔️",difficulty:"Principiante",description:"Larghezza delle spalle.",muscles:["Deltoide laterale"],steps:["Manubri ai fianchi","Solleva lateralmente fino alle spalle","Abbassa lentamente"],tips:"Mignolo leggermente più alto."},
  {id:"face_pull",name:"Face Pull",muscle:"Spalle",equipment:"Cavi",emoji:"😤",difficulty:"Principiante",description:"Fondamentale per la salute delle spalle.",muscles:["Deltoide post.","Romboidi","Trapezio medio"],steps:["Cavo all'altezza del viso","Tira verso il viso aprendo i gomiti","Mani ai lati della testa"],tips:"Essenziale per bilanciare il lavoro di spinta."},
  {id:"curl",name:"Curl Bilanciere",muscle:"Bicipiti",equipment:"Bilanciere",emoji:"💪",difficulty:"Principiante",description:"Classico isolamento bicipiti.",muscles:["Bicipite","Brachiale","Brachioradiale"],steps:["Presa supina","Gomiti fissi","Porta il bilanciere verso le spalle","Scendi lentamente"],tips:"Non dondolare il busto."},
  {id:"db_curl",name:"Curl Manubri",muscle:"Bicipiti",equipment:"Manubri",emoji:"🔨",difficulty:"Principiante",description:"Alternato per ogni braccio.",muscles:["Bicipite","Brachiale"],steps:["Curla alternando","Supina il polso durante","Scendi controllando"],tips:"Supinazione in cima = massima contrazione."},
  {id:"hammer_curl",name:"Hammer Curl",muscle:"Bicipiti",equipment:"Manubri",emoji:"🔧",difficulty:"Principiante",description:"Presa neutra per brachioradiale.",muscles:["Brachioradiale","Brachiale","Bicipite"],steps:["Presa neutra (pollice in alto)","Curla mantenendo la presa","Scendi lentamente"],tips:"Spessore del braccio."},
  {id:"tricep_pushdown",name:"Pushdown Tricipiti",muscle:"Tricipiti",equipment:"Cavi",emoji:"⬇️",difficulty:"Principiante",description:"Classico isolamento tricipiti.",muscles:["Tricipite"],steps:["Cavo alto barra o corda","Gomiti fissi ai fianchi","Estendi spingendo verso il basso","Contrai completamente"],tips:"Con la corda dividi le mani in basso."},
  {id:"skull_crusher",name:"French Press",muscle:"Tricipiti",equipment:"Bilanciere",emoji:"💀",difficulty:"Intermedio",description:"Isolamento tricipiti sulla panca.",muscles:["Tricipite (capo lungo)"],steps:["Sdraiato con bilanciere EZ","Braccia perpendicolari","Piega i gomiti verso la fronte","Estendi tornando su"],tips:"Gomiti fissi durante il movimento."},
  {id:"plank",name:"Plank",muscle:"Core",equipment:"Corpo libero",emoji:"📏",difficulty:"Principiante",description:"Isometrico fondamentale per il core.",muscles:["Retto addominale","Trasverso","Obliqui"],steps:["Posizione sui gomiti","Corpo dritto","Contrai l'addome","Mantieni"],tips:"No bacino alto o basso."},
  {id:"crunch",name:"Crunch",muscle:"Core",equipment:"Corpo libero",emoji:"🔃",difficulty:"Principiante",description:"Base per il retto addominale.",muscles:["Retto addominale"],steps:["Ginocchia piegate","Solleva le spalle contraendo","Scendi controllando"],tips:"Non tirare il collo."},
  {id:"leg_raise",name:"Leg Raise",muscle:"Core",equipment:"Corpo libero",emoji:"🦵",difficulty:"Intermedio",description:"Addome inferiore.",muscles:["Retto addominale (basso)","Flessori anca"],steps:["Gambe estese","Solleva fino a 90°","Abbassa senza toccare"],tips:"Premi la schiena bassa al pavimento."},
  {id:"burpee",name:"Burpees",muscle:"Full Body",equipment:"Corpo libero",emoji:"🏃",difficulty:"Intermedio",description:"Cardio completo.",muscles:["Full Body","Cardio"],steps:["Scendi a terra","Posizione plank","Salta i piedi avanti","Salta in alto"],tips:"Ritmo sostenibile."},
  {id:"kettlebell_swing",name:"Kettlebell Swing",muscle:"Full Body",equipment:"Kettlebell",emoji:"⚙️",difficulty:"Intermedio",description:"Glutei schiena e condizionamento.",muscles:["Glutei","Ischio-crurali","Core","Spalle"],steps:["Kettlebell tra i piedi","Porta indietro tra le gambe","Spingi i fianchi avanti","Lascia oscillare fino alle spalle"],tips:"Movimento dai fianchi non dalla schiena."},
]

const MUSCLE_GROUPS = ["Tutti","Petto","Schiena","Gambe","Spalle","Bicipiti","Tricipiti","Core","Full Body"]

const DEFAULT_WORKOUTS = [
  {id:"w1",name:"PUSH DAY",icon:"💥",color:"#FF6B00",exercises:[{exerciseId:"bench",name:"Panca Piana",emoji:"🏋️",sets:4,reps:10},{exerciseId:"ohp",name:"Overhead Press",emoji:"🏛️",sets:3,reps:10},{exerciseId:"incline_bench",name:"Panca Inclinata",emoji:"📐",sets:3,reps:12},{exerciseId:"lateral_raise",name:"Alzate Laterali",emoji:"↔️",sets:4,reps:15},{exerciseId:"tricep_pushdown",name:"Pushdown Tricipiti",emoji:"⬇️",sets:3,reps:12}]},
  {id:"w2",name:"PULL DAY",icon:"🔗",color:"#00B4D8",exercises:[{exerciseId:"deadlift",name:"Stacco da Terra",emoji:"💪",sets:4,reps:5},{exerciseId:"pullup",name:"Trazioni Prona",emoji:"🔝",sets:4,reps:8},{exerciseId:"row",name:"Rematore Bilanciere",emoji:"🚣",sets:3,reps:10},{exerciseId:"curl",name:"Curl Bilanciere",emoji:"💪",sets:3,reps:12},{exerciseId:"face_pull",name:"Face Pull",emoji:"😤",sets:3,reps:15}]},
  {id:"w3",name:"LEG DAY",icon:"🦵",color:"#7B2FBE",exercises:[{exerciseId:"squat",name:"Squat",emoji:"🏋️",sets:5,reps:5},{exerciseId:"rdl",name:"Stacco Rumeno",emoji:"🔃",sets:3,reps:10},{exerciseId:"leg_press",name:"Leg Press",emoji:"🦿",sets:3,reps:12},{exerciseId:"hip_thrust",name:"Hip Thrust",emoji:"🍑",sets:3,reps:12},{exerciseId:"calf_raise",name:"Calf Raise",emoji:"🦶",sets:4,reps:20}]},
]

// ─── STYLES ───────────────────────────────────────────────────────────────────
const S = `
@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800;900&family=Barlow:wght@400;500;600&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
:root{--or:#FF6B00;--or2:#CC5500;--bg:#0A0A0A;--bg1:#111;--bg2:#1A1A1A;--bg3:#222;--bd:rgba(255,255,255,0.08);--tx:#F0F0F0;--tx2:#888;--tx3:#555;--gr:#00C853;--rd:#FF3B3B;--bl:#00B4D8;}
body{background:var(--bg);color:var(--tx);font-family:'Barlow',sans-serif;overflow-x:hidden;}
.app{display:flex;flex-direction:column;min-height:100vh;max-width:480px;margin:0 auto;}
.nav{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:480px;background:rgba(10,10,10,0.96);backdrop-filter:blur(20px);border-top:1px solid var(--bd);z-index:100;display:flex;}
.nb{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 0 14px;cursor:pointer;color:var(--tx3);transition:all .2s;background:none;border:none;font-family:'Barlow',sans-serif;font-size:10px;font-weight:600;letter-spacing:.5px;text-transform:uppercase;}
.nb.on{color:var(--or);}
.nb.on svg{filter:drop-shadow(0 0 8px var(--or));}
.pg{padding:60px 16px 160px;animation:fu .3s ease;}
@keyframes fu{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:translateY(0);}}
.pt{font-family:'Barlow Condensed',sans-serif;font-size:42px;font-weight:900;text-transform:uppercase;letter-spacing:-1px;line-height:1;margin-bottom:4px;}
.pt span{color:var(--or);}
.ps{color:var(--tx2);font-size:14px;margin-bottom:24px;}
.card{background:var(--bg1);border:1px solid var(--bd);border-radius:16px;padding:16px;margin-bottom:12px;transition:all .2s;cursor:pointer;}
.card:hover{border-color:rgba(255,107,0,.3);}
.ct{font-family:'Barlow Condensed',sans-serif;font-size:22px;font-weight:800;text-transform:uppercase;}
.cm{font-size:12px;color:var(--tx2);margin-top:2px;}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;padding:12px 20px;border-radius:10px;font-family:'Barlow Condensed',sans-serif;font-size:16px;font-weight:700;text-transform:uppercase;letter-spacing:1px;cursor:pointer;border:none;transition:all .2s;}
.bp{background:var(--or);color:#fff;box-shadow:0 4px 20px rgba(255,107,0,.2);}
.bp:hover{background:var(--or2);}
.bs{background:var(--bg2);color:var(--tx);border:1px solid var(--bd);}
.bg_{background:transparent;color:var(--tx2);border:1px solid var(--bd);}
.bd2{background:rgba(255,59,59,.15);color:var(--rd);border:1px solid rgba(255,59,59,.3);}
.bw{width:100%;}
.sm{padding:8px 14px;font-size:13px;}
.inp{background:var(--bg2);border:1px solid var(--bd);border-radius:10px;padding:12px 14px;color:var(--tx);font-family:'Barlow',sans-serif;font-size:15px;width:100%;outline:none;transition:border .2s;}
.inp:focus{border-color:var(--or);}
.inp::placeholder{color:var(--tx3);}
.lbl{font-size:12px;color:var(--tx2);text-transform:uppercase;letter-spacing:1px;font-weight:600;margin-bottom:6px;display:block;}
.sg{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px;}
.sb{background:var(--bg1);border:1px solid var(--bd);border-radius:14px;padding:16px;}
.sv{font-family:'Barlow Condensed',sans-serif;font-size:36px;font-weight:900;color:var(--or);line-height:1;}
.sl{font-size:11px;color:var(--tx2);text-transform:uppercase;letter-spacing:.5px;margin-top:4px;}
.badge{display:inline-flex;align-items:center;gap:4px;background:var(--bg2);border:1px solid var(--bd);border-radius:6px;padding:3px 8px;font-size:11px;color:var(--tx2);}
.chip{padding:6px 14px;border-radius:20px;font-size:13px;font-weight:600;cursor:pointer;border:1px solid var(--bd);background:var(--bg2);color:var(--tx2);transition:all .2s;white-space:nowrap;}
.chip.on{background:var(--or);color:#fff;border-color:var(--or);}
.stit{font-family:'Barlow Condensed',sans-serif;font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:2px;color:var(--tx2);margin-bottom:12px;margin-top:24px;}
.ov{position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:200;display:flex;align-items:flex-end;justify-content:center;}
.mo{background:var(--bg1);border-radius:24px 24px 0 0;width:100%;max-width:480px;max-height:90vh;overflow-y:auto;padding:20px 20px 40px;animation:su .3s ease;}
@keyframes su{from{transform:translateY(100%);}to{transform:translateY(0);}}
.mh{width:40px;height:4px;background:var(--bg3);border-radius:2px;margin:0 auto 20px;}
.pb{height:6px;background:var(--bg3);border-radius:3px;overflow:hidden;}
.pf{height:100%;background:var(--or);border-radius:3px;transition:width .3s;}
.cs{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none;}
.cs::-webkit-scrollbar{display:none;}
.ec{background:var(--bg1);border:1px solid var(--bd);border-radius:16px;padding:16px;margin-bottom:10px;cursor:pointer;transition:all .2s;}
.ec:hover{border-color:rgba(255,107,0,.4);}
.db{font-size:10px;padding:2px 8px;border-radius:10px;font-weight:700;text-transform:uppercase;}
.dP{background:rgba(0,200,83,.15);color:var(--gr);}
.dI{background:rgba(255,107,0,.15);color:var(--or);}
.dA{background:rgba(255,59,59,.15);color:var(--rd);}
.er{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--bd);}
.mbc{display:flex;align-items:flex-end;gap:4px;height:60px;}
.mbb{flex:1;border-radius:4px 4px 0 0;min-height:4px;}
.toast{position:fixed;top:20px;left:50%;transform:translateX(-50%);background:var(--gr);color:#fff;padding:10px 20px;border-radius:10px;font-weight:700;font-size:13px;z-index:999;animation:ta 2.5s ease forwards;white-space:nowrap;}
@keyframes ta{0%{opacity:0;transform:translateX(-50%) translateY(-10px);}15%{opacity:1;transform:translateX(-50%) translateY(0);}80%{opacity:1;}100%{opacity:0;}}
.pch{padding:8px 16px;border-radius:20px;background:var(--bg2);border:1px solid var(--bd);font-size:14px;font-weight:600;cursor:pointer;color:var(--tx);font-family:'Barlow',sans-serif;}
.sw_{position:relative;margin-bottom:12px;}
.sw_ span{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--tx3);pointer-events:none;display:flex;}
.sw_ input{padding-left:40px;}
.exsel{display:flex;align-items:center;gap:12px;padding:12px;border-radius:12px;margin-bottom:8px;cursor:pointer;}
.set-num{width:26px;height:26px;border-radius:50%;background:var(--bg3);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:var(--tx2);flex-shrink:0;}
.set-num.done{background:var(--gr);color:#fff;}
.set-inp{background:var(--bg3);border:1px solid var(--bd);border-radius:8px;padding:8px 6px;color:var(--tx);font-size:16px;font-weight:700;text-align:center;outline:none;width:100%;}
.set-inp:focus{border-color:var(--or);}
.sticky-bar{position:fixed;bottom:72px;left:50%;transform:translateX(-50%);width:100%;max-width:480px;padding:10px 16px;background:rgba(10,10,10,.95);backdrop-filter:blur(16px);border-top:1px solid var(--bd);z-index:80;}
.sess-banner{background:rgba(255,107,0,.1);border:1px solid rgba(255,107,0,.3);border-radius:12px;padding:12px 14px;margin-bottom:12px;display:flex;align-items:center;gap:12px;cursor:pointer;}
.bw-entry{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--bd);}
.io{display:flex;align-items:center;gap:14px;padding:16px;background:var(--bg2);border:1px solid var(--bd);border-radius:14px;cursor:pointer;transition:all .2s;margin-bottom:10px;}
.io:hover{border-color:var(--or);}
.ii{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.ai-pulse{animation:ap 1.5s ease-in-out infinite;}
@keyframes ap{0%,100%{opacity:1;}50%{opacity:.4;}}
.mt_{background:var(--bg3);border-radius:6px;padding:4px 10px;font-size:12px;color:var(--tx2);}
`

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 20 }) => {
  const d = {
    home:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/></svg>,
    dumbbell:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="2" y="9" width="4" height="6" rx="1"/><rect x="18" y="9" width="4" height="6" rx="1"/><rect x="6" y="11" width="12" height="2"/><rect x="6" y="8" width="3" height="8" rx="1"/><rect x="15" y="8" width="3" height="8" rx="1"/></svg>,
    timer:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="12,7 12,12 15,12"/></svg>,
    chart:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
    book:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
    plus:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    check:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20,6 9,17 4,12"/></svg>,
    x:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    arrow:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="9,18 15,12 9,6"/></svg>,
    back:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="15,18 9,12 15,6"/></svg>,
    play:<svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24"><polygon points="5,3 19,12 5,21"/></svg>,
    pause:<svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>,
    refresh:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="23,4 23,10 17,10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>,
    trash:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14H6L5,6"/><path d="M10,11v6M14,11v6"/><path d="M9,6V4h6v2"/></svg>,
    upload:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="16,16 12,12 8,16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>,
    search:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    trophy:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16M9 22v-3M15 22v-3M12 17a7 7 0 0 1-7-7V4h14v6a7 7 0 0 1-7 7z"/></svg>,
    fire:<svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24"><path d="M12 2c0 0-5 4-5 9a5 5 0 0 0 10 0c0-5-5-9-5-9z"/></svg>,
    scale:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 3v18M3 9l9-6 9 6M5 21h14"/><circle cx="12" cy="12" r="3"/></svg>,
    stop:<svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>,
    edit:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    ai:<svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 8v4l3 3"/><circle cx="18" cy="5" r="3" fill="currentColor"/></svg>,
  }
  return d[name] || null
}

const Toast = ({ msg, onDone }) => {
  useEffect(() => { const t = setTimeout(onDone, 2500); return () => clearTimeout(t) }, [])
  return <div className="toast">{msg}</div>
}

const Stepper = ({ value, onChange, min = 1, label, color = "var(--or)" }) => (
  <div style={{ textAlign:"center" }}>
    {label && <div style={{ fontSize:10,color:"var(--tx3)",textTransform:"uppercase",letterSpacing:1,marginBottom:4 }}>{label}</div>}
    <div style={{ display:"flex",alignItems:"center",background:"var(--bg3)",borderRadius:8,border:"1px solid var(--bd)",overflow:"hidden" }}>
      <button onClick={() => onChange(Math.max(min,value-1))} style={{ width:32,height:36,background:"none",border:"none",cursor:"pointer",color:"var(--tx2)",fontSize:20 }}>−</button>
      <div style={{ flex:1,textAlign:"center",fontFamily:"Barlow Condensed",fontSize:18,fontWeight:900,color }}>{value}</div>
      <button onClick={() => onChange(value+1)} style={{ width:32,height:36,background:"none",border:"none",cursor:"pointer",color:"var(--tx2)",fontSize:20 }}>+</button>
    </div>
  </div>
)

// ─── REST TIMER WIDGET ────────────────────────────────────────────────────────
const RestTimerWidget = ({ onDismiss }) => {
  const PRESETS = [30,60,90,120,180]
  const [total,setTotal] = useState(90)
  const [rem,setRem] = useState(90)
  const [run,setRun] = useState(true)
  const ref = useRef()
  const restart = s => { clearInterval(ref.current); setTotal(s); setRem(s); setRun(true) }
  useEffect(() => {
    if (run) { ref.current = setInterval(() => setRem(r => { if(r<=1){clearInterval(ref.current);setRun(false);return 0} return r-1 }),1000) }
    else clearInterval(ref.current)
    return () => clearInterval(ref.current)
  },[run])
  const mm=String(Math.floor(rem/60)).padStart(2,"0"),ss=String(rem%60).padStart(2,"0")
  const pct=total?(rem/total)*100:0,done=rem===0,circ=2*Math.PI*21
  return (
    <div style={{ background:done?"rgba(0,200,83,.1)":"rgba(10,10,10,.96)",backdropFilter:"blur(12px)",border:`1px solid ${done?"rgba(0,200,83,.4)":"rgba(255,107,0,.3)"}`,borderRadius:14,padding:"10px 12px 8px",marginBottom:12 }}>
      <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:8 }}>
        <div style={{ position:"relative",flexShrink:0 }}>
          <svg width="46" height="46" style={{ transform:"rotate(-90deg)" }}>
            <circle cx="23" cy="23" r="21" fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="5"/>
            <circle cx="23" cy="23" r="21" fill="none" stroke={done?"var(--gr)":"var(--or)"} strokeWidth="5" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ*(1-pct/100)} style={{ transition:"stroke-dashoffset 1s linear" }}/>
          </svg>
          <div style={{ position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Barlow Condensed",fontSize:11,fontWeight:900,color:done?"var(--gr)":"var(--or)" }}>{done?"GO!":mm+":"+ss}</div>
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontFamily:"Barlow Condensed",fontSize:13,fontWeight:800,textTransform:"uppercase",color:done?"var(--gr)":"var(--tx)" }}>{done?"💪 Riprendi!":"⏱ Pausa tra le serie"}</div>
          <div style={{ height:3,background:"rgba(255,255,255,.06)",borderRadius:2,marginTop:4,overflow:"hidden" }}>
            <div style={{ height:"100%",borderRadius:2,background:done?"var(--gr)":"var(--or)",width:pct+"%",transition:"width 1s linear" }}/>
          </div>
        </div>
        <div style={{ display:"flex",gap:4 }}>
          <button onClick={() => setRun(r=>!r)} style={{ width:28,height:28,borderRadius:7,background:"var(--bg2)",border:"1px solid var(--bd)",cursor:"pointer",color:"var(--tx2)",display:"flex",alignItems:"center",justifyContent:"center" }}><Icon name={run?"pause":"play"} size={11}/></button>
          <button onClick={onDismiss} style={{ width:28,height:28,borderRadius:7,background:"var(--bg2)",border:"1px solid var(--bd)",cursor:"pointer",color:"var(--tx3)",display:"flex",alignItems:"center",justifyContent:"center" }}><Icon name="x" size={11}/></button>
        </div>
      </div>
      <div style={{ display:"flex",gap:5 }}>
        {PRESETS.map(s => <button key={s} onClick={() => restart(s)} style={{ flex:1,padding:"4px 0",borderRadius:6,border:"1px solid var(--bd)",background:total===s?"var(--or)":"var(--bg2)",color:total===s?"#fff":"var(--tx3)",fontSize:10,fontWeight:700,cursor:"pointer" }}>{s<60?`${s}s`:`${s/60}m`}</button>)}
      </div>
    </div>
  )
}

// ─── ONBOARDING ───────────────────────────────────────────────────────────────
const OnboardingPage = ({ onComplete }) => {
  const [step,setStep] = useState(0)
  const [name,setName] = useState("")
  const [emoji,setEmoji] = useState("💪")
  const [goal,setGoal] = useState("")
  const [level,setLevel] = useState("")
  const [showEmoji,setShowEmoji] = useState(false)

  const EMOJIS=["💪","🏋️","🔥","⚡","🦁","🐺","🦅","🏆","👊","🧠","🎯","⚔️","🌟","🚀","🐉"]
  const GOALS=[{id:"Forza",emoji:"🏋️",desc:"Sollevare di più"},{id:"Ipertrofia",emoji:"💪",desc:"Costruire muscolo"},{id:"Dimagrimento",emoji:"🔥",desc:"Perdere peso"},{id:"Resistenza",emoji:"🏃",desc:"Cardio e forma fisica"},{id:"Atletismo",emoji:"⚡",desc:"Potenza ed esplosività"},{id:"Salute",emoji:"❤️",desc:"Stare bene a lungo"}]
  const LEVELS=[{id:"Principiante",emoji:"🌱",desc:"Meno di 1 anno",color:"#00C853"},{id:"Intermedio",emoji:"⚡",desc:"1–3 anni",color:"#FF6B00"},{id:"Avanzato",emoji:"🏆",desc:"Più di 3 anni",color:"#FF3B3B"}]

  const finish = (skip=false) => {
    const profile = { name:skip?"Atleta":(name.trim()||"Atleta"), emoji:skip?"💪":emoji, goal:skip?"Forza":(goal||"Forza"), level:skip?"Intermedio":(level||"Intermedio"), since:"" }
    storage.set("gym_profile", profile)
    onComplete(profile)
  }

  const OB = `
    .ob{min-height:100vh;background:#0A0A0A;display:flex;flex-direction:column;max-width:480px;margin:0 auto;position:relative;overflow:hidden;}
    .ob-glow{position:absolute;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle,rgba(255,107,0,.12) 0%,transparent 70%);pointer-events:none;top:-60px;right:-60px;}
    .ob-hdr{display:flex;align-items:center;justify-content:space-between;padding:52px 24px 0;position:relative;z-index:1;}
    .ob-dots{display:flex;gap:6px;}
    .ob-dot{height:4px;border-radius:2px;background:rgba(255,255,255,.1);transition:all .4s;}
    .ob-dot.a{background:#FF6B00;}
    .ob-dot.d{background:rgba(255,107,0,.4);}
    .ob-skip{background:none;border:none;color:rgba(255,255,255,.3);font-family:'Barlow',sans-serif;font-size:13px;cursor:pointer;padding:4px 8px;}
    .ob-body{flex:1;padding:28px 24px 0;position:relative;z-index:1;animation:ob-in .3s ease;}
    @keyframes ob-in{from{opacity:0;transform:translateX(20px);}to{opacity:1;transform:translateX(0);}}
    .ob-tag{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:2px;color:#FF6B00;margin-bottom:8px;}
    .ob-h{font-family:'Barlow Condensed',sans-serif;font-size:36px;font-weight:900;text-transform:uppercase;letter-spacing:-1px;line-height:1.05;color:#F0F0F0;margin-bottom:6px;}
    .ob-h span{color:#FF6B00;}
    .ob-sub{font-size:14px;color:#888;margin-bottom:24px;line-height:1.5;}
    .ob-name-wrap{display:flex;align-items:center;gap:12px;margin-bottom:16px;}
    .ob-av{width:60px;height:60px;border-radius:16px;background:rgba(255,107,0,.12);border:2px solid rgba(255,107,0,.3);font-size:28px;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all .2s;}
    .ob-av:hover{transform:scale(1.05);}
    .ob-ni{flex:1;background:#1A1A1A;border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:14px 16px;color:#F0F0F0;font-family:'Barlow Condensed',sans-serif;font-size:22px;font-weight:800;text-transform:uppercase;outline:none;transition:border .2s;width:100%;}
    .ob-ni:focus{border-color:#FF6B00;}
    .ob-ni::placeholder{color:#333;}
    .ob-eg{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:8px;}
    .ob-ei{aspect-ratio:1;border-radius:12px;background:#1A1A1A;border:2px solid transparent;font-size:22px;cursor:pointer;transition:all .15s;display:flex;align-items:center;justify-content:center;}
    .ob-ei.s{background:rgba(255,107,0,.15);border-color:#FF6B00;transform:scale(1.08);}
    .ob-gg{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
    .ob-gc{background:#111;border:2px solid rgba(255,255,255,.06);border-radius:16px;padding:14px;cursor:pointer;transition:all .2s;}
    .ob-gc:hover{border-color:rgba(255,107,0,.3);}
    .ob-gc.s{border-color:#FF6B00;background:rgba(255,107,0,.08);}
    .ob-ge{font-size:24px;margin-bottom:6px;}
    .ob-gl{font-family:'Barlow Condensed',sans-serif;font-size:15px;font-weight:800;text-transform:uppercase;color:#F0F0F0;}
    .ob-gd{font-size:11px;color:#666;}
    .ob-gc.s .ob-gl{color:#FF6B00;}
    .ob-ll{display:flex;flex-direction:column;gap:10px;}
    .ob-lc{background:#111;border:2px solid rgba(255,255,255,.06);border-radius:14px;padding:16px 18px;cursor:pointer;transition:all .2s;display:flex;align-items:center;gap:14px;}
    .ob-lc:hover{background:#161616;}
    .ob-le{font-size:26px;flex-shrink:0;}
    .ob-ln{font-family:'Barlow Condensed',sans-serif;font-size:18px;font-weight:900;text-transform:uppercase;color:#F0F0F0;}
    .ob-ld{font-size:12px;color:#666;}
    .ob-lk{margin-left:auto;width:24px;height:24px;border-radius:50%;border:2px solid rgba(255,255,255,.1);transition:all .2s;flex-shrink:0;display:flex;align-items:center;justify-content:center;}
    .ob-lc.s .ob-lk{background:#FF6B00;border-color:#FF6B00;}
    .ob-wel{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px 24px;text-align:center;animation:ob-pop .5s cubic-bezier(.34,1.56,.64,1);}
    @keyframes ob-pop{from{opacity:0;transform:scale(.85);}to{opacity:1;transform:scale(1);}}
    .ob-wa{width:96px;height:96px;border-radius:26px;background:rgba(255,107,0,.15);border:2px solid rgba(255,107,0,.4);font-size:48px;display:flex;align-items:center;justify-content:center;margin-bottom:20px;box-shadow:0 0 48px rgba(255,107,0,.2);}
    .ob-wn{font-family:'Barlow Condensed',sans-serif;font-size:38px;font-weight:900;text-transform:uppercase;letter-spacing:-1px;color:#F0F0F0;margin-bottom:6px;}
    .ob-ws{font-size:14px;color:#888;margin-bottom:28px;line-height:1.6;}
    .ob-pills{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-bottom:32px;}
    .ob-pill{background:rgba(255,107,0,.1);border:1px solid rgba(255,107,0,.25);border-radius:20px;padding:6px 16px;font-size:13px;font-weight:700;color:#FF6B00;text-transform:uppercase;}
    .ob-footer{padding:16px 24px 40px;position:relative;z-index:1;}
    .ob-btn{width:100%;padding:16px;border:none;border-radius:14px;background:#FF6B00;color:#fff;font-family:'Barlow Condensed',sans-serif;font-size:18px;font-weight:800;text-transform:uppercase;letter-spacing:1.5px;cursor:pointer;transition:all .2s;box-shadow:0 6px 24px rgba(255,107,0,.3);}
    .ob-btn:disabled{opacity:.4;cursor:not-allowed;}
    .ob-btn:hover:not(:disabled){background:#CC5500;}
  `

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800;900&family=Barlow:wght@400;500;600&display=swap');*{box-sizing:border-box;margin:0;padding:0;}body{background:#0A0A0A;}${OB}`}</style>
      <div className="ob">
        <div className="ob-glow"/>
        {step<3&&(
          <div className="ob-hdr">
            <div className="ob-dots">
              {[0,1,2].map(i=><div key={i} className={`ob-dot ${i===step?"a":i<step?"d":""}`} style={{width:i===step?24:8}}/>)}
            </div>
            <button className="ob-skip" onClick={()=>finish(true)}>Salta</button>
          </div>
        )}

        {step===0&&(
          <div className="ob-body" key="s0">
            <div className="ob-tag">Passo 1 di 3</div>
            <div className="ob-h">Come ti<br/><span>chiami?</span></div>
            <div className="ob-sub">Scegli il tuo nome e un avatar.</div>
            <div className="ob-name-wrap">
              <button className="ob-av" onClick={()=>setShowEmoji(v=>!v)}>{emoji}</button>
              <input className="ob-ni" placeholder="IL TUO NOME" value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&name.trim()&&setStep(1)} autoFocus maxLength={20}/>
            </div>
            {showEmoji&&<div className="ob-eg">{EMOJIS.map(em=><button key={em} className={`ob-ei ${emoji===em?"s":""}`} onClick={()=>{setEmoji(em);setShowEmoji(false)}}>{em}</button>)}</div>}
          </div>
        )}

        {step===1&&(
          <div className="ob-body" key="s1">
            <div className="ob-tag">Passo 2 di 3</div>
            <div className="ob-h">Qual è il tuo<br/><span>obiettivo?</span></div>
            <div className="ob-sub">Lo useremo per personalizzare i tuoi progressi.</div>
            <div className="ob-gg">
              {GOALS.map(g=><div key={g.id} className={`ob-gc ${goal===g.id?"s":""}`} onClick={()=>setGoal(g.id)}>
                <div className="ob-ge">{g.emoji}</div>
                <div className="ob-gl">{g.id}</div>
                <div className="ob-gd">{g.desc}</div>
              </div>)}
            </div>
          </div>
        )}

        {step===2&&(
          <div className="ob-body" key="s2">
            <div className="ob-tag">Passo 3 di 3</div>
            <div className="ob-h">Qual è il tuo<br/><span>livello?</span></div>
            <div className="ob-sub">Sii onesto con te stesso — nessuna risposta sbagliata.</div>
            <div className="ob-ll">
              {LEVELS.map(l=><div key={l.id} className={`ob-lc ${level===l.id?"s":""}`} onClick={()=>setLevel(l.id)} style={level===l.id?{borderColor:l.color}:{}}>
                <span className="ob-le">{l.emoji}</span>
                <div>
                  <div className="ob-ln" style={level===l.id?{color:l.color}:{}}>{l.id}</div>
                  <div className="ob-ld">{l.desc}</div>
                </div>
                <div className="ob-lk" style={level===l.id?{background:l.color,borderColor:l.color}:{}}>
                  {level===l.id&&<svg width="12" height="12" fill="none" stroke="#fff" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20,6 9,17 4,12"/></svg>}
                </div>
              </div>)}
            </div>
          </div>
        )}

        {step===3&&(
          <div className="ob-wel" key="s3">
            <img src="/mascotte.png" alt="IronTrack Mascotte" style={{width:140,height:140,objectFit:"contain",marginBottom:16,filter:"drop-shadow(0 8px 24px rgba(255,107,0,.3))",animation:"ob-pop .6s cubic-bezier(.34,1.56,.64,1)"}}/>
            <div className="ob-wn">{name.trim()?`Ciao, ${name}!`:"Sei pronto!"}</div>
            <div className="ob-ws">Il tuo profilo è configurato.<br/>Le tue schede sono già pronte. 💪</div>
            <div className="ob-pills">
              {goal&&<span className="ob-pill">{GOALS.find(g=>g.id===goal)?.emoji} {goal}</span>}
              {level&&<span className="ob-pill">{LEVELS.find(l=>l.id===level)?.emoji} {level}</span>}
            </div>
          </div>
        )}

        <div className="ob-footer">
          {step===0&&<button className="ob-btn" onClick={()=>setStep(1)} disabled={!name.trim()}>Avanti →</button>}
          {step===1&&<button className="ob-btn" onClick={()=>setStep(2)} disabled={!goal}>Avanti →</button>}
          {step===2&&<button className="ob-btn" onClick={()=>setStep(3)} disabled={!level}>Quasi fatto →</button>}
          {step===3&&<button className="ob-btn" onClick={()=>finish(false)} style={{background:"var(--gr)",boxShadow:"0 6px 24px rgba(0,200,83,.3)"}}>🚀 Inizia ad allenarti</button>}
        </div>
      </div>
    </>
  )
}

// ─── IMPORT PAGE ──────────────────────────────────────────────────────────────
const ImportPage = ({ onSave, toast, onDone }) => {
  const [step,setStep] = useState("choose")
  const [aiExs,setAiExs] = useState([])
  const [manExs,setManExs] = useState([])
  const [wName,setWName] = useState("")
  const [wIcon,setWIcon] = useState("💪")
  const [error,setError] = useState("")
  const [searchQ,setSearchQ] = useState("")
  const [muscleF,setMuscleF] = useState("Tutti")
  const [customName,setCustomName] = useState("")
  const [showCF,setShowCF] = useState(false)
  const [progStep,setProgStep] = useState(0)
  const fileRef = useRef()
  const ICONS=["💪","🔥","⚡","🏋️","🦵","🔗","💥","🎯","🏆","⚔️","🌟","🧠"]
  const PROG=[{icon:"📤",label:"Caricamento…",color:"#6C3AC7"},{icon:"🔍",label:"Lettura contenuto…",color:"#4A90D9"},{icon:"🧠",label:"Analisi AI…",color:"#FF6B00"},{icon:"📋",label:"Estrazione esercizi…",color:"#00C853"}]

  const toB64=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result.split(",")[1]);r.onerror=rej;r.readAsDataURL(f)})
  const matchEx=name=>{const n=name.toLowerCase().trim();return EX.find(e=>e.name.toLowerCase()===n||e.name.toLowerCase().includes(n.split(" ")[0])||n.includes(e.name.toLowerCase().split(" ")[0]))}

  const handleFile=async f=>{
    if(!f)return
    setError("");setProgStep(0);setStep("uploading")
    const ticker=setInterval(()=>setProgStep(p=>p<PROG.length-1?p+1:p),900)
    try{
      const b64=await toB64(f)
      const resp=await fetch("/api/import",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({imageBase64:b64,mimeType:f.type})})
      const data=await resp.json()
      if(!resp.ok||data.error)throw new Error(data.error||"Errore API")
      const jm=(data.text||"").match(/\{[\s\S]*\}/)
      if(!jm)throw new Error("Nessun dato rilevato. Prova con un'immagine più nitida.")
      const parsed=JSON.parse(jm[0])
      setProgStep(3)
      await new Promise(r=>setTimeout(r,600))
      setAiExs((parsed.exercises||[]).map(e=>{const m=matchEx(e.name||"");const reps=parseInt(String(e.reps).match(/\d+/)?.[0])||10;return{name:m?.name||e.name||"Esercizio",sets:Math.max(1,parseInt(e.sets)||3),reps,emoji:m?.emoji||"💪",exerciseId:m?.id||("cx_"+(e.name||"ex").toLowerCase().replace(/[^a-z0-9]+/g,"_").slice(0,30))}}))
      setWName(parsed.name||"Scheda Importata");setStep("result")
    }catch(e){setError("⚠️ "+e.message);setStep("choose")}
    clearInterval(ticker)
  }

  const updAi=(i,f,v)=>setAiExs(p=>p.map((e,j)=>j===i?{...e,[f]:v}:e))
  const remAi=i=>setAiExs(p=>p.filter((_,j)=>j!==i))
  const addAi=()=>setAiExs(p=>[...p,{name:"Nuovo esercizio",sets:3,reps:10,emoji:"💪",exerciseId:"cx_new_"+Date.now()}])

  const save=exercises=>{
    if(!wName.trim()){toast("Inserisci un nome");return}
    if(!exercises.length){toast("Aggiungi almeno un esercizio");return}
    onSave({id:"w"+Date.now(),name:wName.toUpperCase(),icon:wIcon,color:"#FF6B00",exercises})
    toast("Scheda salvata! 🎉");onDone()
  }

  const addLib=ex=>{if(manExs.find(e=>e.exerciseId===ex.id))return;setManExs(p=>[...p,{exerciseId:ex.id,name:ex.name,emoji:ex.emoji,sets:3,reps:10}])}
  const addCust=()=>{if(!customName.trim())return;const id="cx_"+customName.toLowerCase().replace(/[^a-z0-9]+/g,"_")+Date.now();setManExs(p=>[...p,{exerciseId:id,name:customName.trim(),emoji:"💪",sets:3,reps:10}]);setCustomName("");setShowCF(false)}
  const updMan=(i,f,v)=>setManExs(p=>p.map((e,j)=>j===i?{...e,[f]:v}:e))
  const remMan=i=>setManExs(p=>p.filter((_,j)=>j!==i))
  const fLib=EX.filter(e=>(muscleF==="Tutti"||e.muscle===muscleF)&&(!searchQ||e.name.toLowerCase().includes(searchQ.toLowerCase())))
  const dc=d=>d==="Principiante"?"dP":d==="Intermedio"?"dI":"dA"

  const ExRow=({ex,i,upd,rem})=>(
    <div style={{background:"var(--bg2)",borderRadius:12,padding:"10px 12px",marginBottom:8,border:"1px solid var(--bd)"}}>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
        <span style={{fontSize:18}}>{ex.emoji}</span>
        <input value={ex.name} onChange={e=>upd(i,"name",e.target.value)} style={{flex:1,background:"var(--bg3)",border:"1px solid var(--bd)",borderRadius:8,padding:"6px 10px",color:"var(--tx)",fontSize:14,fontWeight:600,outline:"none"}}/>
        <button onClick={()=>rem(i)} style={{width:30,height:30,borderRadius:8,background:"rgba(255,59,59,.15)",border:"none",cursor:"pointer",color:"var(--rd)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Icon name="trash" size={13}/></button>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <Stepper value={ex.sets||1} onChange={v=>upd(i,"sets",v)} label="Serie"/>
        <Stepper value={ex.reps||10} onChange={v=>upd(i,"reps",v)} label="Reps"/>
      </div>
    </div>
  )

  const IPick=()=>(
    <div style={{display:"flex",gap:7,flexWrap:"wrap",marginBottom:16}}>
      {ICONS.map(ic=><button key={ic} onClick={()=>setWIcon(ic)} style={{width:38,height:38,borderRadius:8,background:wIcon===ic?"var(--or)":"var(--bg2)",border:"1px solid "+(wIcon===ic?"var(--or)":"var(--bd)"),fontSize:17,cursor:"pointer"}}>{ic}</button>)}
    </div>
  )

  if(step==="choose")return(
    <div>
      <div style={{fontFamily:"Barlow Condensed",fontSize:26,fontWeight:900,textTransform:"uppercase",marginBottom:4}}>Importa <span style={{color:"var(--or)"}}>Scheda</span></div>
      <div style={{fontSize:13,color:"var(--tx2)",marginBottom:20}}>Carica PDF/foto oppure crea manualmente</div>
      {error&&<div style={{background:"rgba(255,59,59,.1)",border:"1px solid rgba(255,59,59,.3)",borderRadius:10,padding:12,marginBottom:16,fontSize:13,color:"var(--rd)",lineHeight:1.5}}>{error}</div>}
      <div className="io" style={{position:"relative"}} onClick={()=>fileRef.current?.click()}>
        <input ref={fileRef} type="file" accept="image/*,application/pdf" style={{position:"absolute",inset:0,opacity:0,cursor:"pointer",width:"100%",height:"100%"}} onChange={e=>{const f=e.target.files[0];e.target.value="";if(f)handleFile(f)}}/>
        <div className="ii" style={{background:"linear-gradient(135deg,#6C3AC7,#4A90D9)"}}><Icon name="ai" size={22}/></div>
        <div style={{flex:1}}><div style={{fontWeight:700,fontSize:15}}>Importa con AI 🤖</div><div style={{fontSize:12,color:"var(--tx2)",marginTop:2}}>PDF o foto → Gemini estrae esercizi, serie e reps</div></div>
        <Icon name="arrow" size={16}/>
      </div>
      <div className="io" onClick={()=>setStep("manual")}>
        <div className="ii" style={{background:"rgba(255,107,0,.15)"}}><Icon name="dumbbell" size={22}/></div>
        <div style={{flex:1}}><div style={{fontWeight:700,fontSize:15}}>Crea Manualmente</div><div style={{fontSize:12,color:"var(--tx2)",marginTop:2}}>Libreria {EX.length} esercizi + esercizi personalizzati</div></div>
        <Icon name="arrow" size={16}/>
      </div>
    </div>
  )

  if(step==="uploading"){
    const pct=Math.round(((progStep+1)/PROG.length)*100)
    return(
      <div style={{padding:"24px 8px"}}>
        <div style={{textAlign:"center",marginBottom:24}}>
          <div style={{fontSize:48,marginBottom:10}} className="ai-pulse">{PROG[progStep].icon}</div>
          <div style={{fontFamily:"Barlow Condensed",fontSize:24,fontWeight:900,textTransform:"uppercase"}}>Importazione in corso</div>
          <div style={{fontSize:13,color:"var(--tx2)",marginTop:4}}>Non chiudere la finestra</div>
        </div>
        <div style={{marginBottom:20}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}><span style={{fontSize:13,color:"var(--tx2)",fontWeight:600}}>{PROG[progStep].label}</span><span style={{fontFamily:"Barlow Condensed",fontSize:18,fontWeight:900,color:PROG[progStep].color}}>{pct}%</span></div>
          <div style={{height:10,background:"var(--bg3)",borderRadius:99,overflow:"hidden"}}><div style={{height:"100%",borderRadius:99,background:`linear-gradient(90deg,#6C3AC7,${PROG[progStep].color})`,width:pct+"%",transition:"width .8s ease"}}/></div>
        </div>
        {PROG.map((s,i)=>{const done=i<progStep,active=i===progStep;return(
          <div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 14px",borderRadius:12,marginBottom:8,background:active?"rgba(255,107,0,.08)":done?"rgba(0,200,83,.05)":"var(--bg2)",border:`1px solid ${active?"rgba(255,107,0,.35)":done?"rgba(0,200,83,.2)":"var(--bd)"}`,transition:"all .4s"}}>
            <div style={{width:32,height:32,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",background:done?"var(--gr)":active?s.color:"var(--bg3)",fontSize:done?14:18}}>{done?<Icon name="check" size={15}/>:s.icon}</div>
            <div style={{flex:1,fontSize:13,fontWeight:done||active?700:500,color:done?"var(--gr)":active?"var(--tx)":"var(--tx3)"}}>{s.label}</div>
            {active&&<div style={{width:16,height:16,borderRadius:"50%",border:`2px solid ${s.color}`,borderTopColor:"transparent",animation:"spin .7s linear infinite"}}/>}
            {done&&<span style={{color:"var(--gr)",fontSize:13,fontWeight:700}}>✓</span>}
          </div>
        )})}
        <style>{`@keyframes spin{to{transform:rotate(360deg);}}`}</style>
      </div>
    )
  }

  if(step==="result")return(
    <div>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}>
        <button className="btn bg_ sm" onClick={()=>setStep("choose")}><Icon name="back" size={14}/></button>
        <div style={{fontFamily:"Barlow Condensed",fontSize:22,fontWeight:900,textTransform:"uppercase"}}>Rivedi ed Edita ✏️</div>
      </div>
      <div style={{background:aiExs.length?"rgba(0,200,83,.08)":"rgba(255,107,0,.08)",border:`1px solid ${aiExs.length?"rgba(0,200,83,.2)":"rgba(255,107,0,.2)"}`,borderRadius:12,padding:12,marginBottom:16,fontSize:13,color:aiExs.length?"var(--gr)":"var(--or)"}}>
        {aiExs.length?`✅ ${aiExs.length} esercizi rilevati`:"⚠️ Nessun esercizio — aggiungili manualmente"}
      </div>
      <label className="lbl">Nome Scheda</label>
      <input className="inp" value={wName} onChange={e=>setWName(e.target.value)} style={{marginBottom:12}} placeholder="Nome della scheda..."/>
      <label className="lbl">Icona</label><IPick/>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
        <div className="stit" style={{margin:0}}>Esercizi ({aiExs.length})</div>
        <button onClick={addAi} style={{display:"flex",alignItems:"center",gap:4,background:"rgba(255,107,0,.1)",border:"1px solid rgba(255,107,0,.3)",borderRadius:8,padding:"6px 12px",cursor:"pointer",color:"var(--or)",fontSize:12,fontWeight:700}}><Icon name="plus" size={14}/>Aggiungi</button>
      </div>
      {aiExs.map((ex,i)=><ExRow key={i} ex={ex} i={i} upd={updAi} rem={remAi}/>)}
      <div style={{display:"flex",gap:10,marginTop:16}}>
        <button className="btn bg_" style={{flex:1}} onClick={()=>setStep("choose")}>Ricarica</button>
        <button className="btn bp" style={{flex:2}} onClick={()=>save(aiExs)}><Icon name="check" size={16}/>Salva Scheda</button>
      </div>
    </div>
  )

  return(
    <div>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}>
        <button className="btn bg_ sm" onClick={()=>setStep("choose")}><Icon name="back" size={14}/></button>
        <div style={{fontFamily:"Barlow Condensed",fontSize:22,fontWeight:900,textTransform:"uppercase"}}>Crea Scheda</div>
      </div>
      <label className="lbl">Nome Scheda</label>
      <input className="inp" value={wName} onChange={e=>setWName(e.target.value)} style={{marginBottom:12}} placeholder="es. Push Day, Full Body..."/>
      <label className="lbl">Icona</label><IPick/>
      {manExs.length>0&&<div style={{marginBottom:16}}><div style={{fontSize:12,color:"var(--or)",fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:10}}>Aggiunti ({manExs.length})</div>{manExs.map((ex,i)=><ExRow key={i} ex={ex} i={i} upd={updMan} rem={remMan}/>)}</div>}
      {showCF?(
        <div style={{background:"rgba(255,107,0,.06)",border:"1px dashed rgba(255,107,0,.3)",borderRadius:12,padding:14,marginBottom:12}}>
          <div style={{fontSize:11,color:"var(--or)",fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>✏️ Esercizio personalizzato</div>
          <input className="inp" placeholder="Nome esercizio…" value={customName} onChange={e=>setCustomName(e.target.value)} style={{marginBottom:10}} onKeyDown={e=>e.key==="Enter"&&addCust()}/>
          <div style={{display:"flex",gap:8}}><button className="btn bg_ sm" style={{flex:1}} onClick={()=>{setShowCF(false);setCustomName("")}}>Annulla</button><button className="btn bp sm" style={{flex:1}} onClick={addCust}><Icon name="plus" size={14}/>Aggiungi</button></div>
        </div>
      ):(
        <button onClick={()=>setShowCF(true)} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:6,padding:"10px",background:"rgba(255,107,0,.06)",border:"1px dashed rgba(255,107,0,.35)",borderRadius:10,cursor:"pointer",color:"var(--or)",fontSize:13,fontWeight:700,marginBottom:12}}>
          <Icon name="plus" size={15}/>Esercizio Personalizzato
        </button>
      )}
      <div className="stit">Aggiungi dalla Libreria</div>
      <div className="sw_"><span><Icon name="search" size={16}/></span><input className="inp" placeholder="Cerca…" value={searchQ} onChange={e=>setSearchQ(e.target.value)}/></div>
      <div className="cs" style={{marginBottom:12}}>{MUSCLE_GROUPS.map(g=><button key={g} className={`chip ${muscleF===g?"on":""}`} onClick={()=>setMuscleF(g)}>{g}</button>)}</div>
      <div style={{maxHeight:280,overflowY:"auto",paddingRight:4}}>
        {fLib.map(ex=>{
          const al=manExs.find(e=>e.exerciseId===ex.id)
          return<div key={ex.id} className="exsel" onClick={()=>!al&&addLib(ex)} style={{background:al?"rgba(0,200,83,.07)":"var(--bg2)",border:"1px solid "+(al?"rgba(0,200,83,.3)":"var(--bd)"),opacity:al?.7:1,cursor:al?"default":"pointer"}}>
            <span style={{fontSize:20}}>{ex.emoji}</span>
            <div style={{flex:1}}><div style={{fontWeight:600,fontSize:14}}>{ex.name}</div><div style={{fontSize:11,color:"var(--tx2)"}}>{ex.muscle} · {ex.equipment}</div></div>
            <span className={`db ${dc(ex.difficulty)}`}>{ex.difficulty[0]}</span>
            <div style={{width:24,height:24,borderRadius:"50%",background:al?"var(--gr)":"var(--bg3)",border:"1px solid "+(al?"var(--gr)":"var(--bd)"),display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              {al?<Icon name="check" size={12}/>:<Icon name="plus" size={12}/>}
            </div>
          </div>
        })}
      </div>
      <button className="btn bp bw" style={{marginTop:14}} onClick={()=>save(manExs)}><Icon name="check" size={16}/>Crea Scheda ({manExs.length})</button>
    </div>
  )
}

// ─── ACTIVE SESSION ───────────────────────────────────────────────────────────
const ActiveSessionPage = ({ session, setSession, logs, setLogs, toast, goBack }) => {
  const [restOn,setRestOn] = useState(false)
  const [bpm,setBpm] = useState(null)
  const [zone,setZone] = useState(null)
  const [hrStatus,setHrStatus] = useState("disconnesso")
  const [hrConnected,setHrConnected] = useState(false)
  const hrSupported = !!navigator.bluetooth

  useEffect(()=>{
    hrMonitor.onBpm=v=>{setBpm(v);setZone(getZone(v))}
    hrMonitor.onStatus=s=>{setHrStatus(s);setHrConnected(s.startsWith("✅"))}
    return()=>{hrMonitor.onBpm=null;hrMonitor.onStatus=null}
  },[])

  const connectHR=async()=>{
    try{hrMonitor.resetSamples();await hrMonitor.connect();setHrConnected(true)}
    catch(e){const m=e.message||"";if(!m.includes("cancel"))setHrStatus("❌ "+m)}
  }
  const disconnectHR=async()=>{await hrMonitor.disconnect();setBpm(null);setZone(null);setHrConnected(false)}

  const updSet=(eI,sI,f,v)=>setSession(p=>{
    const n=JSON.parse(JSON.stringify(p))
    n.exercises[eI].sets[sI][f]=v
    if(f==="kg"){const num=String(v).match(/[\d.]+/)?.[0]||"";for(let j=sI+1;j<n.exercises[eI].sets.length;j++){if(!n.exercises[eI].sets[j].done)n.exercises[eI].sets[j].kg=num}}
    return n
  })

  const togSet=(eI,sI)=>{
    const wasDone=session.exercises[eI].sets[sI].done
    setSession(p=>{const n=JSON.parse(JSON.stringify(p));n.exercises[eI].sets[sI].done=!wasDone;return n})
    if(!wasDone){setRestOn(true);if(navigator.vibrate)navigator.vibrate(80)}
    else setRestOn(false)
  }

  const completeNext=()=>{
    for(let eI=0;eI<session.exercises.length;eI++){
      const sI=session.exercises[eI].sets.findIndex(s=>!s.done)
      if(sI!==-1){togSet(eI,sI);return}
    }
  }

  const finish=()=>{
    const kg=session.exercises.reduce((a,ex)=>a+ex.sets.reduce((s,set)=>s+(set.done?(parseFloat(set.kg)||0)*(parseInt(set.reps)||0):0),0),0)
    const hrSamples=hrMonitor.getSamples()
    const log={
      id:"l"+Date.now(),date:new Date().toISOString(),
      workoutId:session.workoutId,workoutName:session.workoutName,
      totalKg:Math.round(kg),duration:Math.round((Date.now()-session.startTime)/60000),
      exercises:session.exercises.map(e=>({exerciseId:e.exerciseId,sets:e.sets})),
      hrAvg:hrSamples.length?Math.round(hrSamples.reduce((a,s)=>a+s.bpm,0)/hrSamples.length):null,
      hrMax:hrSamples.length?Math.max(...hrSamples.map(s=>s.bpm)):null,
    }
    if(hrConnected)disconnectHR()
    const newLogs=[log,...logs]
    setLogs(newLogs);storage.set("gym_logs",newLogs)
    storage.remove("gym_active_session")
    setSession(null);toast("Sessione completata! 🔥");goBack()
  }

  const doneSets=session.exercises.reduce((a,e)=>a+e.sets.filter(s=>s.done).length,0)
  const totalSets=session.exercises.reduce((a,e)=>a+e.sets.length,0)
  let nextEx=null,nextSI=null
  for(let eI=0;eI<session.exercises.length;eI++){const sI=session.exercises[eI].sets.findIndex(s=>!s.done);if(sI!==-1){nextEx=session.exercises[eI];nextSI=sI;break}}

  return(
    <div className="pg" style={{paddingBottom:200}}>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}>
        <button className="btn bg_ sm" onClick={()=>{storage.set("gym_active_session",session);goBack()}}><Icon name="back" size={16}/>Pausa</button>
        <div style={{flex:1,fontFamily:"Barlow Condensed",fontSize:20,fontWeight:900,textTransform:"uppercase"}}>{session.workoutName}</div>
        <button className="btn bd2 sm" onClick={finish}><Icon name="stop" size={14}/>Fine</button>
      </div>

      <div style={{marginBottom:14}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:6,fontSize:12,color:"var(--tx2)"}}><span>Progressione</span><span style={{color:"var(--or)",fontWeight:700}}>{doneSets}/{totalSets} serie</span></div>
        <div className="pb"><div className="pf" style={{width:(totalSets?(doneSets/totalSets)*100:0)+"%"}}/></div>
      </div>

      {/* HR Widget */}
      {hrSupported&&(
        <div style={{background:hrConnected?(zone?zone.color+"18":"rgba(0,200,83,.08)"):"var(--bg1)",border:`1px solid ${hrConnected?(zone?.color||"var(--gr)")+"55":"var(--bd)"}`,borderRadius:14,padding:"12px 14px",marginBottom:14,display:"flex",alignItems:"center",gap:12,transition:"all .4s"}}>
          {hrConnected?(
            <>
              <div style={{textAlign:"center",flexShrink:0,minWidth:60}}>
                <div style={{fontFamily:"Barlow Condensed",fontSize:34,fontWeight:900,lineHeight:1,color:zone?.color||"var(--gr)"}}>{bpm??<span style={{fontSize:20}} className="ai-pulse">…</span>}</div>
                <div style={{fontSize:10,color:"var(--tx3)",textTransform:"uppercase",letterSpacing:1}}>BPM</div>
              </div>
              <div style={{flex:1}}>
                <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:5}}>
                  <span style={{fontSize:14}}>{zone?.emoji||"❤️"}</span>
                  <span style={{fontFamily:"Barlow Condensed",fontSize:15,fontWeight:800,textTransform:"uppercase",color:zone?.color||"var(--gr)"}}>{zone?.label||"Rilevamento…"}</span>
                </div>
                <div style={{height:5,borderRadius:3,background:"var(--bg3)",overflow:"hidden",display:"flex"}}>
                  {["#00B4D8","#00C853","#FFC107","#FF6B00","#FF3B3B"].map((c,i)=>(
                    <div key={i} style={{flex:1,background:c,opacity:bpm&&((bpm/190)*100)>=i*20?1:.2,transition:"opacity .3s"}}/>
                  ))}
                </div>
              </div>
              <button onClick={disconnectHR} style={{width:30,height:30,borderRadius:8,background:"rgba(255,59,59,.12)",border:"1px solid rgba(255,59,59,.25)",cursor:"pointer",color:"var(--rd)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Icon name="x" size={12}/></button>
            </>
          ):(
            <>
              <div style={{fontSize:22,flexShrink:0}}>❤️</div>
              <div style={{flex:1}}>
                <div style={{fontFamily:"Barlow Condensed",fontSize:14,fontWeight:800,textTransform:"uppercase",color:"var(--tx2)",marginBottom:2}}>Monitor cardiaco</div>
                <div style={{fontSize:11,color:"var(--tx3)"}}>{hrStatus==="disconnesso"?"Collega fascia o smartwatch BLE":hrStatus}</div>
              </div>
              <button onClick={connectHR} className="btn bp sm" style={{flexShrink:0,padding:"7px 14px",fontSize:12}}>Collega</button>
            </>
          )}
        </div>
      )}

      {restOn&&<RestTimerWidget onDismiss={()=>setRestOn(false)}/>}

      {session.exercises.map((ex,eI)=>(
        <div key={eI} className="card" style={{cursor:"default",marginBottom:14}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
            <span style={{fontSize:22}}>{ex.emoji}</span>
            <div><div className="ct" style={{fontSize:17}}>{ex.name}</div><div className="cm">{ex.sets.length} serie × {ex.reps} rip</div></div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"auto 1fr 1fr auto",gap:"6px 8px",alignItems:"center",marginBottom:4}}>
            <span style={{fontSize:10,color:"var(--tx3)",textTransform:"uppercase"}}>#</span>
            <span style={{fontSize:10,color:"var(--tx3)",textTransform:"uppercase",textAlign:"center"}}>KG</span>
            <span style={{fontSize:10,color:"var(--tx3)",textTransform:"uppercase",textAlign:"center"}}>REPS</span>
            <span style={{fontSize:10,color:"var(--tx3)",textTransform:"uppercase",textAlign:"center"}}>✓</span>
          </div>
          {ex.sets.map((set,sI)=>(
            <div key={sI} style={{display:"grid",gridTemplateColumns:"auto 1fr 1fr auto",gap:"6px 8px",alignItems:"center",marginBottom:6}}>
              <div className={`set-num ${set.done?"done":""}`}>{sI+1}</div>
              <input className="set-inp" inputMode="decimal" placeholder="kg" value={set.kg} onChange={e=>updSet(eI,sI,"kg",e.target.value)} style={{opacity:set.done?.55:1}}/>
              <input className="set-inp" inputMode="decimal" placeholder="reps" value={set.reps} onChange={e=>updSet(eI,sI,"reps",e.target.value)} style={{opacity:set.done?.55:1}}/>
              <button onClick={()=>togSet(eI,sI)} style={{width:36,height:36,borderRadius:"50%",background:set.done?"var(--gr)":"var(--bg3)",border:"none",cursor:"pointer",color:set.done?"#fff":"var(--tx3)",display:"flex",alignItems:"center",justifyContent:"center",transition:"all .2s"}}><Icon name="check" size={14}/></button>
            </div>
          ))}
        </div>
      ))}

      <div className="sticky-bar">
        {nextEx?(
          <div>
            <div style={{fontSize:11,color:"var(--tx2)",marginBottom:8,textAlign:"center"}}>
              Prossima: <span style={{color:"var(--or)",fontWeight:700}}>{nextEx.name}</span> — Serie {nextSI+1}
              {hrConnected&&bpm&&<span style={{marginLeft:8,color:zone?.color||"var(--gr)",fontWeight:700}}>❤️ {bpm}</span>}
            </div>
            <button className="btn bp bw" style={{fontSize:18,padding:"14px"}} onClick={completeNext}><Icon name="check" size={20}/>SERIE COMPLETATA</button>
          </div>
        ):(
          <button className="btn bw" style={{fontSize:18,padding:"14px",background:"var(--gr)",color:"#fff",border:"none",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",gap:8}} onClick={finish}><Icon name="trophy" size={20}/>COMPLETA SESSIONE</button>
        )}
      </div>
    </div>
  )
}

// ─── HOME ─────────────────────────────────────────────────────────────────────
const HomePage = ({ workouts, logs, profile, setProfile, setPage, activeSession, setPage2 }) => {
  const [editOpen,setEditOpen] = useState(false)
  const [draft,setDraft] = useState(profile||{})
  const today=new Date().toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long"})
  const tw=logs.filter(l=>(new Date()-new Date(l.date))/86400000<7).length
  const totalVol=logs.reduce((a,l)=>a+(l.totalKg||0),0)
  const streak=(()=>{let s=0,d=new Date();while(true){const ds=d.toDateString();if(logs.some(l=>new Date(l.date).toDateString()===ds)){s++;d.setDate(d.getDate()-1)}else break}return s})()
  const EMOJIS=["💪","🏋️","🔥","⚡","🦁","🐺","🦅","🏆","👊","🧠","🎯","⚔️","🌟","🚀","🐉"]
  const GOALS=["Forza","Ipertrofia","Dimagrimento","Resistenza","Atletismo","Salute"]
  const LEVELS=["Principiante","Intermedio","Avanzato"]

  const saveProfile=()=>{
    if(!draft.name?.trim())return
    setProfile(draft);storage.set("gym_profile",draft);setEditOpen(false)
  }

  return(
    <div className="pg">
      <div style={{background:"linear-gradient(135deg,#111 0%,rgba(255,107,0,.12) 100%)",border:"1px solid rgba(255,107,0,.25)",borderRadius:20,padding:"20px 18px",marginBottom:16,position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-40,right:-40,width:160,height:160,background:"radial-gradient(circle,rgba(255,107,0,.18) 0%,transparent 70%)",pointerEvents:"none"}}/>
        <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:14}}>
          <div style={{width:64,height:64,borderRadius:20,background:"rgba(255,107,0,.15)",border:"1px solid rgba(255,107,0,.3)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:32,flexShrink:0}}>{profile?.emoji||"💪"}</div>
          <div style={{flex:1}}>
            <div style={{fontSize:11,color:"var(--tx2)",textTransform:"uppercase",letterSpacing:2,marginBottom:2}}>Bentornato</div>
            <div style={{fontFamily:"Barlow Condensed",fontSize:28,fontWeight:900,textTransform:"uppercase",letterSpacing:-0.5,lineHeight:1}}>{profile?.name||"Atleta"}</div>
            <div style={{display:"flex",gap:6,marginTop:6,flexWrap:"wrap"}}>
              <span style={{fontSize:10,background:"rgba(255,107,0,.15)",color:"var(--or)",padding:"2px 8px",borderRadius:10,fontWeight:700,textTransform:"uppercase"}}>{profile?.goal||"Forza"}</span>
              <span style={{fontSize:10,background:"var(--bg2)",color:"var(--tx2)",padding:"2px 8px",borderRadius:10}}>{profile?.level||"Intermedio"}</span>
            </div>
          </div>
          <button onClick={()=>{setDraft(profile||{});setEditOpen(true)}} style={{width:34,height:34,borderRadius:9,background:"rgba(255,255,255,.06)",border:"1px solid var(--bd)",cursor:"pointer",color:"var(--tx2)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Icon name="edit" size={14}/></button>
        </div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{display:"flex",alignItems:"center",gap:6}}><Icon name="fire" size={16}/><span style={{fontSize:13,color:"var(--or)",fontWeight:700}}>{streak} {streak===1?"giorno":"giorni"} streak</span></div>
          <span style={{fontSize:11,color:"var(--tx3)"}}>{today}</span>
        </div>
      </div>

      {activeSession&&(
        <div className="sess-banner" onClick={()=>setPage2("session")}>
          <div style={{fontSize:26}}>🏋️</div>
          <div style={{flex:1}}><div style={{fontFamily:"Barlow Condensed",fontSize:17,fontWeight:900,textTransform:"uppercase",color:"var(--or)"}}>Sessione in corso</div><div style={{fontSize:12,color:"var(--tx2)"}}>{activeSession.workoutName} — tocca per riprendere</div></div>
          <Icon name="arrow" size={16}/>
        </div>
      )}

      <div className="sg">
        <div className="sb"><div className="sv">{logs.length}</div><div className="sl">Sessioni Totali</div></div>
        <div className="sb"><div className="sv">{tw}</div><div className="sl">Questa Settimana</div></div>
        <div className="sb"><div className="sv">{(totalVol/1000).toFixed(1)}t</div><div className="sl">Volume Totale</div></div>
        <div className="sb"><div className="sv">{streak}</div><div className="sl">🔥 Streak</div></div>
      </div>

      <div className="stit">Le mie Schede</div>
      {workouts.length===0&&(
        <div style={{textAlign:"center",padding:"28px 20px",background:"var(--bg1)",borderRadius:16,border:"1px dashed rgba(255,107,0,.3)",marginBottom:16}}>
          <img src="/mascotte.png" alt="mascotte" style={{width:100,height:100,objectFit:"contain",marginBottom:8,filter:"drop-shadow(0 4px 16px rgba(255,107,0,.25))"}}/>
          <div style={{fontFamily:"Barlow Condensed",fontSize:20,fontWeight:900,textTransform:"uppercase",color:"var(--or)",marginBottom:6}}>Inizia ora!</div>
          <div style={{fontSize:14,color:"var(--tx2)",marginBottom:16}}>Crea la tua prima scheda di allenamento</div>
          <button className="btn bp" onClick={()=>setPage("workouts")}><Icon name="plus" size={16}/>Crea Scheda</button>
        </div>
      )}
      {workouts.slice(0,3).map(w=>(
        <div key={w.id} className="card" onClick={()=>setPage("workouts")}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{width:44,height:44,borderRadius:12,background:w.color+"22",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>{w.icon}</div>
            <div style={{flex:1}}><div className="ct">{w.name}</div><div className="cm">{w.exercises?.length||0} esercizi</div></div>
            <Icon name="arrow" size={16}/>
          </div>
        </div>
      ))}
      {workouts.length>3&&<div style={{textAlign:"center",fontSize:13,color:"var(--tx3)",marginBottom:8,cursor:"pointer"}} onClick={()=>setPage("workouts")}>Vedi tutte →</div>}

      {logs.length>0&&<>
        <div className="stit">Ultime Sessioni</div>
        {logs.slice(0,3).map((l,i)=>(
          <div key={i} className="card" style={{cursor:"default"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{fontWeight:700,fontSize:15}}>{l.workoutName}</div>
                <div style={{fontSize:12,color:"var(--tx2)",marginTop:3}}>
                  {new Date(l.date).toLocaleDateString("it-IT")}
                  {l.duration?` · ${l.duration} min`:""}
                  {l.hrAvg?` · ❤️ ${l.hrAvg} bpm`:""}
                </div>
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{fontFamily:"Barlow Condensed",fontSize:20,fontWeight:900,color:"var(--or)"}}>{l.totalKg}kg</div>
                <div style={{fontSize:11,color:"var(--tx3)"}}>volume</div>
              </div>
            </div>
          </div>
        ))}
      </>}

      {/* Edit Profile Modal */}
      {editOpen&&(
        <div className="ov" onClick={e=>e.target===e.currentTarget&&setEditOpen(false)}>
          <div className="mo"><div className="mh"/>
            <div style={{fontFamily:"Barlow Condensed",fontSize:24,fontWeight:900,textTransform:"uppercase",marginBottom:20}}>Profilo <span style={{color:"var(--or)"}}>Atleta</span></div>
            <label className="lbl">Avatar</label>
            <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:16}}>{EMOJIS.map(em=><button key={em} onClick={()=>setDraft(d=>({...d,emoji:em}))} style={{width:42,height:42,borderRadius:10,fontSize:22,cursor:"pointer",background:draft.emoji===em?"var(--or)":"var(--bg2)",border:"1px solid "+(draft.emoji===em?"var(--or)":"var(--bd)")}}>{em}</button>)}</div>
            <label className="lbl">Nome</label>
            <input className="inp" value={draft.name||""} onChange={e=>setDraft(d=>({...d,name:e.target.value}))} style={{marginBottom:14}} placeholder="Il tuo nome…"/>
            <label className="lbl">Obiettivo</label>
            <div style={{display:"flex",gap:7,flexWrap:"wrap",marginBottom:14}}>{GOALS.map(g=><button key={g} onClick={()=>setDraft(d=>({...d,goal:g}))} style={{padding:"7px 14px",borderRadius:20,fontSize:13,fontWeight:600,cursor:"pointer",background:draft.goal===g?"var(--or)":"var(--bg2)",color:draft.goal===g?"#fff":"var(--tx2)",border:"1px solid "+(draft.goal===g?"var(--or)":"var(--bd)")}}>{g}</button>)}</div>
            <label className="lbl">Livello</label>
            <div style={{display:"flex",gap:7,marginBottom:20}}>{LEVELS.map(l=><button key={l} onClick={()=>setDraft(d=>({...d,level:l}))} style={{flex:1,padding:"9px 0",borderRadius:10,fontSize:13,fontWeight:700,cursor:"pointer",background:draft.level===l?(l==="Principiante"?"var(--gr)":l==="Intermedio"?"var(--or)":"var(--rd)"):"var(--bg2)",color:draft.level===l?"#fff":"var(--tx2)",border:"1px solid "+(draft.level===l?"transparent":"var(--bd)")}}>{l}</button>)}</div>
            <div style={{display:"flex",gap:10}}>
              <button className="btn bg_" style={{flex:1}} onClick={()=>setEditOpen(false)}>Annulla</button>
              <button className="btn bp" style={{flex:2}} onClick={saveProfile}><Icon name="check" size={16}/>Salva</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── WORKOUTS ─────────────────────────────────────────────────────────────────
const WorkoutsPage = ({ workouts, setWorkouts, logs, activeSession, setActiveSession, setPage2, toast }) => {
  const [view,setView] = useState("list")
  const [sel,setSel] = useState(null)
  const [showImp,setShowImp] = useState(false)
  const [addingEx,setAddingEx] = useState(false)
  const [sq,setSq] = useState("")
  const [mf,setMf] = useState("Tutti")

  const getPrev=exId=>{for(let i=0;i<logs.length;i++){const l=logs[i];if(l.exercises){const f=l.exercises.find(e=>e.exerciseId===exId);if(f?.sets?.[0]?.kg)return f.sets[0].kg}}return ""}

  const startSession=w=>{
    const sess={workoutId:w.id,workoutName:w.name,startTime:Date.now(),exercises:(w.exercises||[]).map(e=>{const ex=EX.find(x=>x.id===e.exerciseId);const pk=getPrev(e.exerciseId);return{...e,exerciseId:e.exerciseId,name:e.name||ex?.name||"Esercizio",emoji:e.emoji||ex?.emoji||"💪",sets:Array.from({length:e.sets||3},()=>({kg:pk,reps:String(e.reps||10),done:false}))}})}
    setActiveSession(sess);storage.set("gym_active_session",sess);setPage2("session")
  }

  const saveWorkout=w=>{const updated=[...workouts,w];setWorkouts(updated);storage.set("gym_workouts",updated)}
  const delW=id=>{const updated=workouts.filter(w=>w.id!==id);setWorkouts(updated);storage.set("gym_workouts",updated);setView("list");toast("Scheda eliminata")}
  const addEx=exId=>{const ex=EX.find(x=>x.id===exId);const newEx={exerciseId:exId,name:ex?.name,emoji:ex?.emoji||"💪",sets:3,reps:10};const updated=workouts.map(w=>w.id!==sel.id?w:{...w,exercises:[...(w.exercises||[]),newEx]});setWorkouts(updated);storage.set("gym_workouts",updated);setSel(updated.find(w=>w.id===sel.id));setAddingEx(false);toast("Aggiunto!")}
  const dc=d=>d==="Principiante"?"dP":d==="Intermedio"?"dI":"dA"
  const fLib=EX.filter(e=>(mf==="Tutti"||e.muscle===mf)&&(!sq||e.name.toLowerCase().includes(sq.toLowerCase())))

  if(view==="detail"&&sel){
    const w=workouts.find(x=>x.id===sel.id)||sel
    return(
      <div className="pg">
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:20}}>
          <button className="btn bg_ sm" onClick={()=>setView("list")}><Icon name="back" size={16}/></button>
          <div style={{fontFamily:"Barlow Condensed",fontSize:26,fontWeight:900,textTransform:"uppercase",flex:1}}>{w.icon} {w.name}</div>
          <button className="btn bd2 sm" onClick={()=>delW(w.id)}><Icon name="trash" size={14}/></button>
        </div>
        {activeSession?(
          <div style={{background:"rgba(255,107,0,.1)",border:"1px solid rgba(255,107,0,.3)",borderRadius:12,padding:14,marginBottom:16,textAlign:"center"}}>
            <div style={{fontSize:13,color:"var(--or)",fontWeight:700,marginBottom:8}}>Hai già una sessione in corso</div>
            <button className="btn bp bw" onClick={()=>setPage2("session")}><Icon name="play" size={16}/>Riprendi Sessione</button>
          </div>
        ):(
          <button className="btn bp bw" style={{marginBottom:20}} onClick={()=>startSession(w)}><Icon name="play" size={16}/>Inizia Allenamento</button>
        )}
        <div className="stit">Esercizi ({(w.exercises||[]).length})</div>
        {(w.exercises||[]).map((e,i)=>{const ex=EX.find(x=>x.id===e.exerciseId);return(
          <div key={i} className="er">
            <div style={{fontSize:22,width:38,textAlign:"center"}}>{ex?.emoji||e.emoji||"💪"}</div>
            <div style={{flex:1}}><div style={{fontWeight:600,fontSize:15}}>{ex?.name||e.name}</div><div style={{fontSize:12,color:"var(--tx2)",marginTop:2}}>{e.sets} serie × {e.reps} reps</div></div>
          </div>
        )})}
        <button className="btn bs bw" style={{marginTop:16}} onClick={()=>setAddingEx(true)}><Icon name="plus" size={16}/>Aggiungi Esercizio</button>
        {addingEx&&(
          <div className="ov" onClick={e=>e.target===e.currentTarget&&(setAddingEx(false),setSq(""),setMf("Tutti"))}>
            <div className="mo"><div className="mh"/>
              <div style={{fontFamily:"Barlow Condensed",fontSize:22,fontWeight:900,textTransform:"uppercase",marginBottom:12}}>Aggiungi Esercizio</div>
              <div className="sw_"><span><Icon name="search" size={16}/></span><input className="inp" placeholder="Cerca…" value={sq} onChange={e=>setSq(e.target.value)}/></div>
              <div className="cs" style={{marginBottom:12}}>{MUSCLE_GROUPS.map(g=><button key={g} className={`chip ${mf===g?"on":""}`} onClick={()=>setMf(g)}>{g}</button>)}</div>
              <div style={{maxHeight:380,overflowY:"auto"}}>
                {fLib.map(ex=>(
                  <div key={ex.id} className="card" onClick={()=>addEx(ex.id)} style={{padding:"12px 14px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:12}}>
                      <span style={{fontSize:20}}>{ex.emoji}</span>
                      <div style={{flex:1}}><div style={{fontWeight:700,fontSize:14}}>{ex.name}</div><div style={{fontSize:11,color:"var(--tx2)"}}>{ex.muscle} · {ex.equipment}</div></div>
                      <span className={`db ${dc(ex.difficulty)}`}>{ex.difficulty}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  return(
    <div className="pg">
      <div className="pt">Le Mie <span>Schede</span></div>
      <div className="ps">{workouts.length} schede</div>
      {activeSession&&<div className="sess-banner" onClick={()=>setPage2("session")}><div style={{fontSize:24}}>🏋️</div><div style={{flex:1}}><div style={{fontFamily:"Barlow Condensed",fontSize:16,fontWeight:900,textTransform:"uppercase",color:"var(--or)"}}>Sessione in corso: {activeSession.workoutName}</div><div style={{fontSize:12,color:"var(--tx2)"}}>Tocca per riprendere</div></div><Icon name="arrow" size={16}/></div>}
      <button className="btn bp bw" style={{marginBottom:20}} onClick={()=>setShowImp(true)}><Icon name="upload" size={16}/>Importa / Crea Scheda</button>
      {workouts.map(w=>(
        <div key={w.id} className="card" onClick={()=>{setSel(w);setView("detail")}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{width:44,height:44,borderRadius:12,background:w.color+"22",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>{w.icon}</div>
            <div style={{flex:1}}><div className="ct">{w.name}</div><div className="cm">{(w.exercises||[]).length} esercizi</div></div>
            <Icon name="arrow" size={16}/>
          </div>
          <div style={{display:"flex",gap:6,flexWrap:"wrap",marginTop:10}}>
            {(w.exercises||[]).slice(0,4).map((e,i)=>{const ex=EX.find(x=>x.id===e.exerciseId);return<span key={i} className="badge">{ex?.emoji||e.emoji} {ex?.name||e.name}</span>})}
            {(w.exercises||[]).length>4&&<span className="badge">+{(w.exercises||[]).length-4}</span>}
          </div>
        </div>
      ))}
      {showImp&&(
        <div className="ov" onClick={e=>e.target===e.currentTarget&&setShowImp(false)}>
          <div className="mo"><div className="mh"/><ImportPage onSave={saveWorkout} toast={toast} onDone={()=>setShowImp(false)}/></div>
        </div>
      )}
    </div>
  )
}

// ─── TIMER ────────────────────────────────────────────────────────────────────
const TimerPage = () => {
  const [mode,setMode] = useState("rest")
  const tickRef = useRef(null)
  const stopTick = () => { clearInterval(tickRef.current); tickRef.current=null }
  const MODES=[{id:"rest",label:"Pausa",emoji:"⏱",desc:"Recupero tra le serie"},{id:"tabata",label:"Tabata",emoji:"🔥",desc:"20s lavoro / 10s riposo"},{id:"amrap",label:"AMRAP",emoji:"♾️",desc:"Max round nel tempo"},{id:"emom",label:"EMOM",emoji:"🕐",desc:"Ogni minuto al minuto"},{id:"countdown",label:"Countdown",emoji:"⬇️",desc:"Conto alla rovescia"}]
  const Arc=({rem,total,color,size=200,children})=>{const r=(size/2)-10,circ=2*Math.PI*r,pct=total?(rem/total)*100:0;return<div style={{position:"relative"}}><svg width={size} height={size} style={{transform:"rotate(-90deg)"}}><circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--bg2)" strokeWidth="10"/><circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ*(1-pct/100)} style={{transition:"stroke-dashoffset 1s linear,stroke .3s"}}/></svg><div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>{children}</div></div>}
  const Ctrls=({run,onPlay,onPause,onReset,disabled})=><div style={{display:"flex",gap:12}}>{run?<button className="btn bs" style={{width:72,height:48}} onClick={onPause}><Icon name="pause" size={18}/></button>:<button className="btn bp" style={{width:72,height:48}} onClick={onPlay} disabled={disabled}><Icon name="play" size={18}/></button>}<button className="btn bg_" style={{width:72,height:48}} onClick={onReset}><Icon name="refresh" size={16}/></button></div>

  const RestTimer=()=>{const [sec,setSec]=useState(90);const [rem,setRem]=useState(90);const [run,setRun]=useState(false);const [cu,setCu]=useState("");const P=[30,60,90,120,180,240];useEffect(()=>{if(run){tickRef.current=setInterval(()=>setRem(r=>{if(r<=1){stopTick();setRun(false);return 0}return r-1}),1000)}return stopTick},[run]);const sp=s=>{stopTick();setSec(s);setRem(s);setRun(false)};const mm=String(Math.floor(rem/60)).padStart(2,"0"),ss=String(rem%60).padStart(2,"0");return<div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:18}}><Arc rem={rem} total={sec} color={rem===0?"var(--gr)":"var(--or)"} size={210}><div style={{fontFamily:"Barlow Condensed",fontSize:60,fontWeight:900,letterSpacing:-2,color:rem===0?"var(--gr)":"var(--tx)"}}>{mm}:{ss}</div><div style={{fontSize:11,color:"var(--tx2)",textTransform:"uppercase",letterSpacing:2}}>{rem===0?"FATTO!":"riposo"}</div></Arc><Ctrls run={run} onPlay={()=>rem>0&&setRun(true)} onPause={()=>{stopTick();setRun(false)}} onReset={()=>{stopTick();setRun(false);setRem(sec)}} disabled={rem===0}/><div style={{width:"100%"}}><div className="stit" style={{marginTop:0}}>Preselezioni</div><div style={{display:"flex",gap:8,flexWrap:"wrap",justifyContent:"center"}}>{P.map(s=><button key={s} className="pch" onClick={()=>sp(s)} style={sec===s?{background:"var(--or)",color:"#fff",borderColor:"var(--or)"}:{}}>{s<60?`${s}s`:`${Math.floor(s/60)}m${s%60?s%60+"s":""}`}</button>)}</div><div className="stit">Personalizzato</div><div style={{display:"flex",gap:10}}><input className="inp" type="number" placeholder="Secondi…" value={cu} onChange={e=>setCu(e.target.value)}/><button className="btn bp" onClick={()=>cu&&sp(parseInt(cu))}>OK</button></div></div></div>}

  const TabataTimer=()=>{const [wk,setWk]=useState(20);const [rs,setRs]=useState(10);const [rds,setRds]=useState(8);const [round,setRound]=useState(1);const [phase,setPhase]=useState("work");const [rem,setRem]=useState(20);const [run,setRun]=useState(false);const phR=useRef("work");const rdR=useRef(1);useEffect(()=>{phR.current=phase},[phase]);useEffect(()=>{rdR.current=round},[round]);const reset=()=>{stopTick();setRun(false);setRound(1);setPhase("work");phR.current="work";rdR.current=1;setRem(wk)};useEffect(()=>reset(),[wk,rs,rds]);useEffect(()=>{if(run){tickRef.current=setInterval(()=>setRem(r=>{if(r>1)return r-1;if(phR.current==="work"){setPhase("rest");phR.current="rest";return rs}else{if(rdR.current>=rds){stopTick();setRun(false);setPhase("done");return 0}const nx=rdR.current+1;setRound(nx);rdR.current=nx;setPhase("work");phR.current="work";return wk}}),1000)}return stopTick},[run,wk,rs,rds]);const mm=String(Math.floor(rem/60)).padStart(2,"0"),ss=String(rem%60).padStart(2,"0");const col=phase==="work"?"var(--rd)":phase==="rest"?"var(--gr)":"var(--or)";return<div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:14}}><div style={{display:"flex",gap:5,flexWrap:"wrap",justifyContent:"center",maxWidth:260}}>{Array.from({length:rds},(_,i)=><div key={i} style={{width:10,height:10,borderRadius:"50%",background:i<round-1?"var(--gr)":i===round-1?col:"var(--bg3)",transition:"background .3s"}}/>)}</div><div style={{fontFamily:"Barlow Condensed",fontSize:12,fontWeight:700,textTransform:"uppercase",letterSpacing:2,color:"var(--tx2)"}}>Round {phase==="done"?rds:round} / {rds}</div><Arc rem={rem} total={phase==="work"?wk:rs} color={col} size={200}><div style={{fontFamily:"Barlow Condensed",fontSize:54,fontWeight:900,letterSpacing:-2,color:col}}>{mm}:{ss}</div><div style={{fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:2,color:col}}>{phase==="work"?"🔥 LAVORO":phase==="rest"?"😮 RECUPERO":"✅ FINE"}</div></Arc><Ctrls run={run} onPlay={()=>phase!=="done"&&setRun(true)} onPause={()=>{stopTick();setRun(false)}} onReset={reset} disabled={phase==="done"}/><div style={{width:"100%",background:"var(--bg2)",borderRadius:14,padding:14,border:"1px solid var(--bd)"}}><div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>{[["🔥 Lavoro",wk,setWk,5],["😮 Riposo",rs,setRs,5],["🔁 Rounds",rds,setRds,1]].map(([l,v,s,step])=><div key={l} style={{textAlign:"center"}}><div style={{fontSize:10,color:"var(--tx2)",textTransform:"uppercase",letterSpacing:1,marginBottom:4}}>{l}</div><div style={{display:"flex",alignItems:"center",gap:3,justifyContent:"center"}}><button onClick={()=>s(Math.max(step,v-step))} style={{width:24,height:24,borderRadius:"50%",background:"var(--bg3)",border:"none",cursor:"pointer",color:"var(--tx2)",fontSize:16}}>−</button><div style={{fontFamily:"Barlow Condensed",fontSize:20,fontWeight:900,color:"var(--or)",minWidth:34,textAlign:"center"}}>{v}{l!=="🔁 Rounds"?"s":""}</div><button onClick={()=>s(v+step)} style={{width:24,height:24,borderRadius:"50%",background:"var(--bg3)",border:"none",cursor:"pointer",color:"var(--tx2)",fontSize:16}}>+</button></div></div>)}</div></div></div>}

  const AmrapTimer=()=>{const [mins,setMins]=useState(10);const [rem,setRem]=useState(600);const [run,setRun]=useState(false);const [rps,setRps]=useState(0);const tot=mins*60;useEffect(()=>{stopTick();setRun(false);setRem(mins*60);setRps(0)},[mins]);useEffect(()=>{if(run){tickRef.current=setInterval(()=>setRem(r=>{if(r<=1){stopTick();setRun(false);return 0}return r-1}),1000)}return stopTick},[run]);const mm=String(Math.floor(rem/60)).padStart(2,"0"),ss=String(rem%60).padStart(2,"0");return<div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:14}}><div style={{fontFamily:"Barlow Condensed",fontSize:12,fontWeight:700,textTransform:"uppercase",letterSpacing:2,color:"var(--bl)"}}>AS MANY ROUNDS AS POSSIBLE</div><Arc rem={rem} total={tot} color={rem===0?"var(--gr)":"var(--bl)"} size={200}><div style={{fontFamily:"Barlow Condensed",fontSize:54,fontWeight:900,letterSpacing:-2,color:rem===0?"var(--gr)":"var(--tx)"}}>{mm}:{ss}</div><div style={{fontSize:10,color:"var(--tx2)",textTransform:"uppercase",letterSpacing:2}}>{rem===0?"TEMPO!":"rimanente"}</div></Arc><div style={{width:"100%",background:"var(--bg1)",borderRadius:14,padding:16,border:"1px solid var(--bd)",textAlign:"center"}}><div style={{fontSize:11,color:"var(--tx2)",textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>Rounds completati</div><div style={{fontFamily:"Barlow Condensed",fontSize:52,fontWeight:900,color:"var(--bl)",lineHeight:1}}>{rps}</div><div style={{display:"flex",gap:10,marginTop:12,justifyContent:"center"}}><button onClick={()=>setRps(p=>Math.max(0,p-1))} style={{width:42,height:42,borderRadius:10,background:"var(--bg3)",border:"1px solid var(--bd)",cursor:"pointer",color:"var(--tx2)",fontSize:20}}>−</button><button onClick={()=>setRps(p=>p+1)} style={{width:42,height:42,borderRadius:10,background:"var(--bl)",border:"none",cursor:"pointer",color:"#fff",fontSize:20,fontWeight:700}}>+</button></div></div><Ctrls run={run} onPlay={()=>rem>0&&setRun(true)} onPause={()=>{stopTick();setRun(false)}} onReset={()=>{stopTick();setRun(false);setRem(tot);setRps(0)}} disabled={rem===0}/><div style={{width:"100%"}}><div style={{fontSize:11,color:"var(--tx2)",textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>Durata</div><div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{[5,8,10,12,15,20].map(m=><button key={m} className="pch" onClick={()=>setMins(m)} style={mins===m?{background:"var(--bl)",color:"#fff",borderColor:"var(--bl)"}:{}}>{m}min</button>)}</div></div></div>}

  const EmomTimer=()=>{const [mw,setMw]=useState(1);const [mt,setMt]=useState(10);const [curM,setCurM]=useState(1);const [rem,setRem]=useState(60);const [run,setRun]=useState(false);const mR=useRef(1);const ws=mw*60;const reset=()=>{stopTick();setRun(false);setCurM(1);mR.current=1;setRem(ws)};useEffect(()=>reset(),[mw,mt]);useEffect(()=>{if(run){tickRef.current=setInterval(()=>setRem(r=>{if(r>1)return r-1;const nx=mR.current+1;if(nx>mt){stopTick();setRun(false);return 0}mR.current=nx;setCurM(nx);return ws}),1000)}return stopTick},[run,ws,mt]);const done=rem===0&&curM===mt;const mm=String(Math.floor(rem/60)).padStart(2,"0"),ss=String(rem%60).padStart(2,"0");return<div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:14}}><div style={{fontFamily:"Barlow Condensed",fontSize:12,fontWeight:700,textTransform:"uppercase",letterSpacing:2,color:"#9B6FD8"}}>EVERY MINUTE ON THE MINUTE</div><div style={{display:"flex",gap:4,flexWrap:"wrap",justifyContent:"center",maxWidth:280}}>{Array.from({length:mt},(_,i)=><div key={i} style={{width:9,height:9,borderRadius:"50%",background:i<curM-1?"#7B2FBE":i===curM-1?"#7B2FBE":"var(--bg3)",opacity:i<=curM-1?1:.3}}/>)}</div><div style={{fontFamily:"Barlow Condensed",fontSize:12,fontWeight:700,textTransform:"uppercase",letterSpacing:2,color:"var(--tx2)"}}>Minuto {done?mt:curM} / {mt}</div><Arc rem={rem} total={ws} color={done?"var(--gr)":"#7B2FBE"} size={200}><div style={{fontFamily:"Barlow Condensed",fontSize:54,fontWeight:900,letterSpacing:-2,color:done?"var(--gr)":"var(--tx)"}}>{mm}:{ss}</div><div style={{fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:2,color:done?"var(--gr)":"#9B6FD8"}}>{done?"FATTO!":"nel minuto"}</div></Arc><Ctrls run={run} onPlay={()=>!done&&setRun(true)} onPause={()=>{stopTick();setRun(false)}} onReset={reset} disabled={done}/><div style={{width:"100%",background:"var(--bg2)",borderRadius:14,padding:14,border:"1px solid var(--bd)"}}><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>{[["⏱ Lavoro",mw,setMw,1,1],["🔁 Totale",mt,setMt,mw+1,99]].map(([l,v,s,mn])=><div key={l} style={{textAlign:"center"}}><div style={{fontSize:10,color:"var(--tx2)",textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>{l} (min)</div><div style={{display:"flex",alignItems:"center",gap:6,justifyContent:"center"}}><button onClick={()=>s(Math.max(mn,v-1))} style={{width:26,height:26,borderRadius:"50%",background:"var(--bg3)",border:"none",cursor:"pointer",color:"var(--tx2)",fontSize:16}}>−</button><div style={{fontFamily:"Barlow Condensed",fontSize:24,fontWeight:900,color:"#9B6FD8",minWidth:34,textAlign:"center"}}>{v}'</div><button onClick={()=>s(v+1)} style={{width:26,height:26,borderRadius:"50%",background:"var(--bg3)",border:"none",cursor:"pointer",color:"var(--tx2)",fontSize:16}}>+</button></div></div>)}</div></div></div>}

  const CountdownTimer=()=>{const [h,setH]=useState(0);const [m,setM]=useState(5);const [s,setS]=useState(0);const [rem,setRem]=useState(300);const [run,setRun]=useState(false);const tot=h*3600+m*60+s;const apply=()=>{stopTick();setRun(false);setRem(tot)};useEffect(()=>{if(run){tickRef.current=setInterval(()=>setRem(r=>{if(r<=1){stopTick();setRun(false);return 0}return r-1}),1000)}return stopTick},[run]);const hh=String(Math.floor(rem/3600)).padStart(2,"0"),mm=String(Math.floor((rem%3600)/60)).padStart(2,"0"),ss=String(rem%60).padStart(2,"0");return<div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:14}}><Arc rem={rem} total={tot||1} color={rem===0?"var(--gr)":"var(--or)"} size={200}><div style={{fontFamily:"Barlow Condensed",fontSize:rem>=3600?38:52,fontWeight:900,letterSpacing:-2,color:rem===0?"var(--gr)":"var(--tx)"}}>{rem>=3600?`${hh}:${mm}:${ss}`:`${mm}:${ss}`}</div><div style={{fontSize:10,color:"var(--tx2)",textTransform:"uppercase",letterSpacing:2}}>{rem===0?"TERMINATO!":"rimanente"}</div></Arc><Ctrls run={run} onPlay={()=>rem>0&&setRun(true)} onPause={()=>{stopTick();setRun(false)}} onReset={()=>{stopTick();setRun(false);setRem(tot)}} disabled={rem===0}/><div style={{width:"100%",background:"var(--bg2)",borderRadius:14,padding:14,border:"1px solid var(--bd)"}}><div style={{fontSize:11,color:"var(--tx2)",textTransform:"uppercase",letterSpacing:1,marginBottom:10}}>Imposta tempo</div><div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>{[["Ore",h,setH,23],["Min",m,setM,59],["Sec",s,setS,59]].map(([l,v,sv,mx])=><div key={l} style={{textAlign:"center"}}><div style={{fontSize:10,color:"var(--tx3)",textTransform:"uppercase",letterSpacing:1,marginBottom:4}}>{l}</div><input type="number" min="0" max={mx} value={v} onChange={e=>sv(Math.min(mx,Math.max(0,parseInt(e.target.value)||0)))} style={{width:"100%",background:"var(--bg3)",border:"1px solid var(--bd)",borderRadius:8,padding:"8px 4px",color:"var(--or)",fontSize:20,fontWeight:900,textAlign:"center",outline:"none"}}/></div>)}</div><button className="btn bs bw" style={{marginTop:12}} onClick={apply}>Imposta</button></div></div>}

  return(
    <div className="pg">
      <div className="pt">Timer <span>Pro</span></div>
      <div className="ps">Scegli la modalità</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:20}}>
        {MODES.map(mo=><button key={mo.id} onClick={()=>{stopTick();setMode(mo.id)}} style={{display:"flex",alignItems:"center",gap:10,padding:"12px 14px",borderRadius:12,cursor:"pointer",background:mode===mo.id?"rgba(255,107,0,.1)":"var(--bg1)",border:`1px solid ${mode===mo.id?"var(--or)":"var(--bd)"}`,transition:"all .2s",textAlign:"left"}}><span style={{fontSize:20}}>{mo.emoji}</span><div><div style={{fontFamily:"Barlow Condensed",fontSize:15,fontWeight:800,textTransform:"uppercase",color:mode===mo.id?"var(--or)":"var(--tx)"}}>{mo.label}</div><div style={{fontSize:10,color:"var(--tx3)"}}>{mo.desc}</div></div></button>)}
      </div>
      <div style={{background:"var(--bg1)",border:"1px solid var(--bd)",borderRadius:20,padding:"20px 16px"}}>
        {mode==="rest"&&<RestTimer/>}{mode==="tabata"&&<TabataTimer/>}{mode==="amrap"&&<AmrapTimer/>}{mode==="emom"&&<EmomTimer/>}{mode==="countdown"&&<CountdownTimer/>}
      </div>
    </div>
  )
}

// ─── STATS ────────────────────────────────────────────────────────────────────
const StatsPage = ({ logs, workouts }) => {
  const tv=logs.reduce((a,l)=>a+(l.totalKg||0),0),n=logs.length
  const pw=workouts.map(w=>({name:w.name,icon:w.icon,count:logs.filter(l=>l.workoutId===w.id).length})).filter(x=>x.count>0)
  const l7=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));const ds=d.toDateString();return{label:d.toLocaleDateString("it-IT",{weekday:"short"}),vol:logs.filter(l=>new Date(l.date).toDateString()===ds).reduce((a,l)=>a+(l.totalKg||0),0)}})
  const mx=Math.max(...l7.map(d=>d.vol),1)
  const streak=(()=>{let s=0,d=new Date();while(true){const ds=d.toDateString();if(logs.some(l=>new Date(l.date).toDateString()===ds)){s++;d.setDate(d.getDate()-1)}else break}return s})()
  const bx=(()=>{const m={};logs.forEach(l=>(l.exercises||[]).forEach(ex=>{const b=Math.max(...(ex.sets||[]).map(s=>parseFloat(s.kg)||0));if(b>(m[ex.exerciseId]||0))m[ex.exerciseId]=b}));return Object.entries(m).map(([id,kg])=>{const ex=EX.find(x=>x.id===id);return{name:ex?.name||id,emoji:ex?.emoji||"💪",kg}}).sort((a,b)=>b.kg-a.kg).slice(0,5)})()
  return(
    <div className="pg">
      <div className="pt">Le Mie <span>Stats</span></div>
      <div className="ps">Monitora i tuoi progressi</div>
      <div className="sg">
        <div className="sb"><div className="sv">{n}</div><div className="sl">Sessioni totali</div></div>
        <div className="sb"><div className="sv">{streak}</div><div className="sl">🔥 Streak giorni</div></div>
        <div className="sb"><div className="sv">{(tv/1000).toFixed(1)}t</div><div className="sl">Volume totale</div></div>
        <div className="sb"><div className="sv">{n?Math.round(tv/n):0}kg</div><div className="sl">Media sessione</div></div>
      </div>
      <div className="stit">Volume Ultimi 7 Giorni</div>
      <div style={{background:"var(--bg1)",border:"1px solid var(--bd)",borderRadius:14,padding:16,marginBottom:12}}>
        <div className="mbc">{l7.map((d,i)=><div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}><div className="mbb" style={{height:`${(d.vol/mx)*100}%`,background:d.vol>0?"var(--or)":"var(--bg3)"}}/><span style={{fontSize:9,color:"var(--tx3)",textTransform:"uppercase"}}>{d.label}</span></div>)}</div>
      </div>
      {pw.length>0&&<><div className="stit">Per Scheda</div>{pw.map((w,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:"1px solid var(--bd)"}}><span style={{fontSize:20}}>{w.icon}</span><div style={{flex:1}}><div style={{fontWeight:600,fontSize:14,marginBottom:6}}>{w.name}</div><div className="pb"><div className="pf" style={{width:`${(w.count/Math.max(...pw.map(x=>x.count)))*100}%`}}/></div></div><span style={{color:"var(--or)",fontWeight:800,fontFamily:"Barlow Condensed",fontSize:20}}>{w.count}x</span></div>)}</>}
      {bx.length>0&&<><div className="stit">Best Lift</div>{bx.map((e,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:"1px solid var(--bd)"}}><div style={{width:28,textAlign:"center",fontFamily:"Barlow Condensed",fontSize:18,fontWeight:900,color:["#FFD700","#C0C0C0","#CD7F32","var(--tx2)","var(--tx3)"][i]}}>{i+1}</div><span style={{fontSize:18}}>{e.emoji}</span><div style={{flex:1,fontWeight:600,fontSize:14}}>{e.name}</div><span style={{color:"var(--or)",fontWeight:900,fontFamily:"Barlow Condensed",fontSize:22}}>{e.kg}kg</span></div>)}</>}
      {!n&&<div style={{textAlign:"center",color:"var(--tx3)",padding:"40px 20px"}}><img src="/mascotte.png" alt="mascotte" style={{width:90,height:90,objectFit:"contain",marginBottom:12,opacity:.7}}/><div style={{marginBottom:6,color:"var(--tx2)",fontWeight:600}}>Nessuna sessione ancora</div><div style={{fontSize:13}}>Completa il tuo primo allenamento!</div></div>}
    </div>
  )
}

// ─── BODY WEIGHT ──────────────────────────────────────────────────────────────
const BodyPage = () => {
  const [entries,setEntries]=useState(()=>storage.get("gym_body",[]))
  const [weight,setWeight]=useState("")
  const [height,setHeight]=useState(()=>storage.get("gym_height",""))
  const [editH,setEditH]=useState(false)
  const [hVal,setHVal]=useState("")

  const addEntry=()=>{
    if(!weight||isNaN(parseFloat(weight)))return
    const e={id:"b"+Date.now(),date:new Date().toISOString(),kg:parseFloat(weight)}
    const n=[...entries,e];setEntries(n);storage.set("gym_body",n);setWeight("")
  }
  const removeEntry=id=>{const n=entries.filter(e=>e.id!==id);setEntries(n);storage.set("gym_body",n)}
  const saveHeight=()=>{if(hVal&&!isNaN(parseFloat(hVal))){const h=parseFloat(hVal);setHeight(h);storage.set("gym_height",h)}setEditH(false)}

  const last=entries.length>0?entries[entries.length-1]:null
  const first=entries.length>0?entries[0]:null
  const diff=last&&first&&entries.length>1?+(last.kg-first.kg).toFixed(1):null
  const bmi=last&&height?+(last.kg/((height/100)**2)).toFixed(1):null
  const bmiLabel=bmi?bmi<18.5?"Sottopeso":bmi<25?"Normopeso":bmi<30?"Sovrappeso":"Obesità":"—"
  const bmiColor=bmi?bmi<18.5?"var(--bl)":bmi<25?"var(--gr)":bmi<30?"var(--or)":"var(--rd)":"var(--tx2)"
  const chartData=entries.slice(-10)
  const minW=chartData.length?Math.min(...chartData.map(e=>e.kg))-2:50
  const maxW=chartData.length?Math.max(...chartData.map(e=>e.kg))+2:100
  const range=maxW-minW||1,H=120,WB=100/chartData.length

  return(
    <div className="pg">
      <div className="pt">Peso <span>Corporeo</span></div>
      <div className="ps">Traccia la tua composizione</div>
      <div className="sg">
        <div className="sb"><div className="sv">{last?last.kg+"kg":"—"}</div><div className="sl">Peso attuale</div></div>
        <div className="sb"><div className="sv" style={{color:diff===null?"var(--tx2)":diff<=0?"var(--gr)":"var(--rd)"}}>{diff===null?"—":(diff>0?"+":"")+diff+"kg"}</div><div className="sl">Variazione</div></div>
        <div className="sb"><div className="sv" style={{color:bmiColor}}>{bmi||"—"}</div><div className="sl">BMI · {bmiLabel}</div></div>
        <div className="sb" onClick={()=>{setHVal(height||"");setEditH(true)}} style={{cursor:"pointer"}}><div className="sv">{height?height+"cm":"—"}</div><div className="sl">Altezza (↑ modifica)</div></div>
      </div>
      {editH&&<div className="ov" onClick={e=>e.target===e.currentTarget&&setEditH(false)}><div className="mo"><div className="mh"/><div style={{fontFamily:"Barlow Condensed",fontSize:22,fontWeight:900,textTransform:"uppercase",marginBottom:16}}>Inserisci Altezza</div><input className="inp" type="number" placeholder="es. 175" value={hVal} onChange={e=>setHVal(e.target.value)} inputMode="decimal" style={{marginBottom:16}}/><button className="btn bp bw" onClick={saveHeight}><Icon name="check" size={16}/>Salva</button></div></div>}
      {chartData.length>1&&<div style={{background:"var(--bg1)",border:"1px solid var(--bd)",borderRadius:14,padding:16,marginBottom:16}}><div style={{fontSize:12,color:"var(--tx2)",marginBottom:12,fontWeight:600}}>Andamento peso</div><svg width="100%" height={H} viewBox={`0 0 100 ${H}`} preserveAspectRatio="none"><defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--or)" stopOpacity="0.3"/><stop offset="100%" stopColor="var(--or)" stopOpacity="0"/></linearGradient></defs><path d={[...chartData.map((e,i)=>`${i===0?"M":"L"}${i*WB+WB/2},${H-((e.kg-minW)/range)*H}`),`L${(chartData.length-1)*WB+WB/2},${H}`,`L${WB/2},${H}`,"Z"].join(" ")} fill="url(#wg)"/><path d={chartData.map((e,i)=>`${i===0?"M":"L"}${i*WB+WB/2},${H-((e.kg-minW)/range)*H}`).join(" ")} fill="none" stroke="var(--or)" strokeWidth="1.5"/>{chartData.map((e,i)=><circle key={i} cx={i*WB+WB/2} cy={H-((e.kg-minW)/range)*H} r="1.5" fill="var(--or)"/>)}</svg><div style={{display:"flex",justifyContent:"space-between",marginTop:4}}><span style={{fontSize:10,color:"var(--tx3)"}}>{new Date(chartData[0].date).toLocaleDateString("it-IT",{day:"numeric",month:"short"})}</span><span style={{fontSize:10,color:"var(--tx3)"}}>{new Date(chartData[chartData.length-1].date).toLocaleDateString("it-IT",{day:"numeric",month:"short"})}</span></div></div>}
      <div className="stit">Aggiungi Misurazione</div>
      <div style={{display:"flex",gap:10,marginBottom:20}}><input className="inp" type="number" inputMode="decimal" placeholder="Peso in kg (es. 75.5)" value={weight} onChange={e=>setWeight(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addEntry()}/><button className="btn bp" onClick={addEntry}><Icon name="plus" size={18}/></button></div>
      {entries.length>0&&<><div className="stit">Storico</div>{[...entries].reverse().slice(0,20).map((e,i)=><div key={i} className="bw-entry"><div style={{flex:1}}><div style={{fontWeight:700,fontSize:15}}>{e.kg} kg</div><div style={{fontSize:12,color:"var(--tx2)"}}>{new Date(e.date).toLocaleDateString("it-IT",{weekday:"short",day:"numeric",month:"long"})}</div></div><button onClick={()=>removeEntry(e.id)} style={{width:28,height:28,borderRadius:8,background:"rgba(255,59,59,.15)",border:"none",cursor:"pointer",color:"var(--rd)",display:"flex",alignItems:"center",justifyContent:"center"}}><Icon name="trash" size={13}/></button></div>)}</>}
      {!entries.length&&<div style={{textAlign:"center",color:"var(--tx3)",padding:"40px 20px"}}><div style={{fontSize:36,marginBottom:10}}>⚖️</div><div>Nessuna misurazione ancora.</div></div>}
    </div>
  )
}

// ─── LIBRARY ─────────────────────────────────────────────────────────────────
const LibraryPage = () => {
  const [fil,setFil]=useState("Tutti");const [search,setSearch]=useState("");const [sel,setSel]=useState(null)
  const filtered=EX.filter(e=>(fil==="Tutti"||e.muscle===fil)&&(!search||e.name.toLowerCase().includes(search.toLowerCase())))
  const dc=d=>d==="Principiante"?"dP":d==="Intermedio"?"dI":"dA"
  if(sel)return(
    <div className="pg">
      <button className="btn bg_ sm" style={{marginBottom:20}} onClick={()=>setSel(null)}><Icon name="back" size={16}/>Indietro</button>
      <div style={{fontSize:52,marginBottom:8}}>{sel.emoji}</div>
      <div style={{fontFamily:"Barlow Condensed",fontSize:34,fontWeight:900,textTransform:"uppercase"}}>{sel.name}</div>
      <div style={{display:"flex",gap:8,margin:"12px 0 20px",flexWrap:"wrap"}}><span className="badge">{sel.muscle}</span><span className="badge">{sel.equipment}</span><span className={`db ${dc(sel.difficulty)}`}>{sel.difficulty}</span></div>
      <p style={{fontSize:14,color:"var(--tx2)",lineHeight:1.7,marginBottom:20}}>{sel.description}</p>
      <div className="stit">Muscoli</div>
      <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:20}}>{sel.muscles.map((m,i)=><span key={i} className="mt_">{m}</span>)}</div>
      <div className="stit">Esecuzione</div>
      {sel.steps.map((s,i)=><div key={i} style={{display:"flex",gap:12,marginBottom:12}}><div style={{width:24,height:24,borderRadius:"50%",background:"var(--or)",color:"#fff",fontSize:11,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{i+1}</div><div style={{fontSize:14,lineHeight:1.6}}>{s}</div></div>)}
      <div style={{background:"rgba(255,107,0,.08)",border:"1px solid rgba(255,107,0,.2)",borderRadius:14,padding:16,marginTop:20}}><div style={{color:"var(--or)",fontWeight:700,marginBottom:8,fontSize:13,textTransform:"uppercase",letterSpacing:1}}>💡 Consiglio</div><p style={{fontSize:14,lineHeight:1.6}}>{sel.tips}</p></div>
    </div>
  )
  return(
    <div className="pg">
      <div className="pt">Guida <span>Esercizi</span></div>
      <div className="ps">{EX.length} esercizi · {filtered.length} mostrati</div>
      <div className="sw_"><span><Icon name="search" size={16}/></span><input className="inp" placeholder="Cerca esercizio…" value={search} onChange={e=>setSearch(e.target.value)}/></div>
      <div className="cs" style={{marginBottom:16}}>{MUSCLE_GROUPS.map(g=><button key={g} className={`chip ${fil===g?"on":""}`} onClick={()=>setFil(g)}>{g}</button>)}</div>
      {filtered.map(ex=>(
        <div key={ex.id} className="ec" onClick={()=>setSel(ex)}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:6}}><div style={{fontSize:28}}>{ex.emoji}</div><span className={`db ${dc(ex.difficulty)}`}>{ex.difficulty}</span></div>
          <div style={{fontFamily:"Barlow Condensed",fontSize:18,fontWeight:800,textTransform:"uppercase"}}>{ex.name}</div>
          <div style={{display:"flex",gap:6,marginTop:6}}><span className="badge">{ex.muscle}</span><span className="badge">{ex.equipment}</span></div>
          <p style={{fontSize:13,color:"var(--tx2)",marginTop:8,lineHeight:1.5}}>{ex.description.slice(0,90)}…</p>
        </div>
      ))}
    </div>
  )
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [profile,setProfile] = useState(()=>storage.get("gym_profile",null))
  const [workouts,setWorkouts] = useState(()=>storage.get("gym_workouts",DEFAULT_WORKOUTS))
  const [logs,setLogs] = useState(()=>storage.get("gym_logs",[]))
  const [activeSession,setActiveSession] = useState(()=>storage.get("gym_active_session",null))
  const [page,setPage] = useState("home")
  const [showSession,setShowSession] = useState(false)
  const [toastMsg,setToastMsg] = useState(null)
  const toast = msg => setToastMsg(msg)

  const setPage2 = p => { if(p==="session")setShowSession(true); else{setShowSession(false);setPage(p)} }

  useEffect(()=>{
    if(activeSession)storage.set("gym_active_session",activeSession)
    else storage.remove("gym_active_session")
  },[activeSession])

  const NAV=[
    {id:"home",    label:"Home",     icon:"home"},
    {id:"workouts",label:"Schede",   icon:"dumbbell"},
    {id:"timer",   label:"Timer",    icon:"timer"},
    {id:"stats",   label:"Stats",    icon:"chart"},
    {id:"body",    label:"Peso",     icon:"scale"},
    {id:"library", label:"Esercizi", icon:"book"},
  ]

  // Onboarding al primo accesso
  if(!profile) return <OnboardingPage onComplete={p=>{setProfile(p);storage.set("gym_profile",p)}}/>

  return(
    <><style>{S}</style>
    <div className="app">
      {toastMsg&&<Toast msg={toastMsg} onDone={()=>setToastMsg(null)}/>}

      {showSession&&activeSession?(
        <ActiveSessionPage session={activeSession} setSession={setActiveSession} logs={logs} setLogs={setLogs} toast={toast} goBack={()=>setShowSession(false)}/>
      ):(
        <>
          {page==="home"    &&<HomePage workouts={workouts} logs={logs} profile={profile} setProfile={setProfile} setPage={setPage} activeSession={activeSession} setPage2={setPage2}/>}
          {page==="workouts"&&<WorkoutsPage workouts={workouts} setWorkouts={setWorkouts} logs={logs} activeSession={activeSession} setActiveSession={setActiveSession} setPage2={setPage2} toast={toast}/>}
          {page==="timer"   &&<TimerPage/>}
          {page==="stats"   &&<StatsPage logs={logs} workouts={workouts}/>}
          {page==="body"    &&<BodyPage/>}
          {page==="library" &&<LibraryPage/>}
          {activeSession&&!showSession&&(
            <div onClick={()=>setShowSession(true)} style={{position:"fixed",bottom:80,left:"50%",transform:"translateX(-50%)",background:"var(--or)",color:"#fff",borderRadius:20,padding:"6px 16px",fontSize:12,fontWeight:700,cursor:"pointer",zIndex:90,display:"flex",alignItems:"center",gap:6,boxShadow:"0 4px 16px rgba(255,107,0,.4)",whiteSpace:"nowrap"}}>
              🏋️ Sessione in corso — tocca per riprendere
            </div>
          )}
        </>
      )}

      {!showSession&&(
        <nav className="nav">
          {NAV.map(n=><button key={n.id} className={`nb ${page===n.id?"on":""}`} onClick={()=>setPage(n.id)}><Icon name={n.icon} size={20}/>{n.label}</button>)}
        </nav>
      )}
    </div></>
  )
}
