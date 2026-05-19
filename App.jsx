import { useState, useReducer, useEffect, useRef } from "react";

/* ─── SEED DATA ─────────────────────────────────────────────────────────── */
const SEED = [
  { id:"TPD-001", productName:"Madang Lagoon Snorkeling Safari", category:"Marine & Water-Based", location:"Madang Lagoon", district:"Madang", status:"Operational", developmentStage:"Mature", description:"Guided snorkeling tours through Madang's world-renowned coral gardens and WWII wreck sites in crystal-clear tropical waters.", operator:"Madang Resort Hotel", contact:"+675 422 2655", capacity:30, priceMin:250, priceMax:400, infrastructure:"High", accessibility:"Road + Boat", seasonality:"Year-round", communityBenefit:"High", jobs:12, targetMarket:"International, Domestic", tags:"Marine, Diving, WWII Heritage" },
  { id:"TPD-002", productName:"Kalam Cultural Village Experience", category:"Cultural & Heritage", location:"Simbai, Kalam Region", district:"Simbai", status:"Under Development", developmentStage:"Development", description:"Immersive multi-day village stay with Kalam bird ethnography, traditional knowledge sharing, and clan ceremonies.", operator:"Kalam Community Council", contact:"+675 471 1022", capacity:10, priceMin:600, priceMax:900, infrastructure:"Low", accessibility:"Air + Trek", seasonality:"Apr–Oct", communityBenefit:"Very High", jobs:20, targetMarket:"International, Research", tags:"Culture, Birdwatching, Homestay, Remote" },
  { id:"TPD-003", productName:"Astrolabe Bay Game Fishing", category:"Sport & Adventure", location:"Astrolabe Bay", district:"Madang", status:"Operational", developmentStage:"Mature", description:"Deep-sea big game fishing charters targeting marlin, tuna, and wahoo in pristine Pacific waters.", operator:"PNG Gamefish Charters", contact:"+675 422 1888", capacity:8, priceMin:1500, priceMax:2500, infrastructure:"Medium", accessibility:"Road + Boat", seasonality:"Year-round", communityBenefit:"Medium", jobs:6, targetMarket:"International, High-End", tags:"Fishing, Marine, Sport, Luxury" },
  { id:"TPD-004", productName:"Bilbil Pottery Village Tour", category:"Arts & Craft", location:"Bilbil Village", district:"Madang", status:"Operational", developmentStage:"Growth", description:"Half-day visit to the Bilbil pottery community, one of PNG's oldest living craft traditions. Includes hands-on clay demonstration.", operator:"Bilbil Village Cooperative", contact:"+675 422 4411", capacity:40, priceMin:40, priceMax:80, infrastructure:"Medium", accessibility:"Road + Short Walk", seasonality:"Year-round", communityBenefit:"Very High", jobs:18, targetMarket:"Domestic, Cruise, International", tags:"Arts, Craft, Culture, Community, Pottery" },
  { id:"TPD-005", productName:"Karkar Island Volcano Trek", category:"Adventure & Trekking", location:"Karkar Island", district:"Karkar-Sausi", status:"Dormant", developmentStage:"Requires Revival", description:"Summit trek to one of PNG's active volcanoes with panoramic views of the Bismarck Sea.", operator:"Karkar Island LLG", contact:"+675 471 9900", capacity:12, priceMin:300, priceMax:500, infrastructure:"Low", accessibility:"Boat + Trek", seasonality:"May–Oct", communityBenefit:"High", jobs:8, targetMarket:"Adventure, Scientific", tags:"Volcano, Trekking, Adventure, Remote" },
  { id:"TPD-006", productName:"Madang Town Historic Walk", category:"Cultural & Heritage", location:"Madang Town", district:"Madang", status:"Operational", developmentStage:"Growth", description:"2-hour guided walk through German colonial buildings, WWII monuments, Coastwatcher memorials, and vibrant local markets.", operator:"Madang Visitors Bureau", contact:"+675 422 3302", capacity:25, priceMin:50, priceMax:120, infrastructure:"High", accessibility:"Walk", seasonality:"Year-round", communityBenefit:"Medium", jobs:4, targetMarket:"Domestic, Cruise, International", tags:"History, Culture, Walking, WWII Heritage" },
];

const CATEGORIES = ["Marine & Water-Based","Cultural & Heritage","Adventure & Trekking","Sport & Adventure","Arts & Craft","Eco-Tourism","MICE & Events"];
const STATUSES   = ["Operational","Under Development","Planning","Dormant","Suspended"];
const STAGES     = ["Concept","Development","Growth","Mature","Requires Revival"];
const INFRA      = ["High","Medium","Low"];
const BENEFIT    = ["Very High","High","Medium","Low"];

const STATUS_CLR = { Operational:"#22c55e","Under Development":"#f59e0b",Planning:"#3b82f6",Dormant:"#ef4444",Suspended:"#6b7280" };
const STAGE_CLR  = { Mature:"#22c55e",Growth:"#14b8a6",Development:"#f59e0b",Concept:"#a855f7","Requires Revival":"#ef4444" };

const EMPTY = { productName:"",category:CATEGORIES[0],location:"",district:"",status:STATUSES[0],developmentStage:STAGES[0],description:"",operator:"",contact:"",capacity:"",priceMin:"",priceMax:"",infrastructure:INFRA[0],accessibility:"",seasonality:"",communityBenefit:BENEFIT[0],jobs:"",targetMarket:"",tags:"" };

function nextId(records){ const nums=records.map(r=>parseInt(r.id.replace("TPD-",""))).filter(Boolean); return `TPD-${String((nums.length?Math.max(...nums):0)+1).padStart(3,"0")}`; }
function reducer(state,action){ switch(action.type){ case"ADD": return [...state,{...action.payload,id:nextId(state)}]; case"UPDATE": return state.map(r=>r.id===action.payload.id?action.payload:r); case"DELETE": return state.filter(r=>r.id!==action.id); default: return state; } }

/* ─── RESPONSIVE HOOK ───────────────────────────────────────────────────── */
function useBreakpoint(){
  const [w,setW]=useState(typeof window!=="undefined"?window.innerWidth:1200);
  useEffect(()=>{ const h=()=>setW(window.innerWidth); window.addEventListener("resize",h); return()=>window.removeEventListener("resize",h); },[]);
  return { isMobile:w<640, isTablet:w>=640&&w<1024, isDesktop:w>=1024, width:w };
}

/* ─── DESIGN TOKENS ─────────────────────────────────────────────────────── */
const C = {
  bg:"#0a1628", surface:"#111f35", surfaceHigh:"#172540",
  border:"#1e3350", borderLight:"#243d60",
  gold:"#d4a843", goldLight:"#e8c56a", goldDim:"rgba(212,168,67,0.15)",
  text:"#e8dfd0", textMuted:"#7a92a8", textFaint:"#4a6070",
  green:"#22c55e", red:"#ef4444", blue:"#3b82f6", amber:"#f59e0b",
};
const FF = { display:"'Playfair Display', Georgia, serif", body:"'Source Serif 4', Georgia, serif", mono:"'JetBrains Mono', monospace" };

/* ─── ATOMS ─────────────────────────────────────────────────────────────── */
function Badge({label,colorMap,small}){
  const c=colorMap[label]||"#6b7280";
  return <span style={{background:c+"20",color:c,border:`1px solid ${c}40`,borderRadius:20,padding:small?"1px 8px":"2px 10px",fontSize:small?10:11,fontWeight:700,fontFamily:FF.body,whiteSpace:"nowrap"}}>{label}</span>;
}
function Tag({label}){
  return <span style={{background:C.goldDim,color:C.gold,border:`1px solid ${C.gold}40`,borderRadius:20,padding:"1px 9px",fontSize:10,fontFamily:FF.body,display:"inline-block",margin:"2px"}}>{label}</span>;
}
function Field({label,value,onChange,type="text",as="input",options=[],placeholder=""}){
  const base={width:"100%",background:C.surfaceHigh,border:`1px solid ${C.borderLight}`,borderRadius:8,padding:"10px 13px",color:C.text,fontSize:13,fontFamily:FF.body,outline:"none",boxSizing:"border-box"};
  return(
    <div style={{marginBottom:14}}>
      <div style={{fontSize:10,color:C.textMuted,textTransform:"uppercase",letterSpacing:1.2,marginBottom:5,fontFamily:FF.body}}>{label}</div>
      {as==="select"
        ? <select value={value} onChange={onChange} style={{...base,cursor:"pointer"}}>{options.map(o=><option key={o} style={{background:C.surface}}>{o}</option>)}</select>
        : as==="textarea"
        ? <textarea value={value} onChange={onChange} rows={3} placeholder={placeholder} style={{...base,resize:"vertical"}}/>
        : <input type={type} value={value} onChange={onChange} placeholder={placeholder} style={base}/>
      }
    </div>
  );
}
function Btn({children,onClick,variant="primary",full,small,disabled}){
  const v={
    primary:{background:`linear-gradient(135deg,${C.gold},${C.goldLight})`,color:"#0a1628",border:"none"},
    ghost:{background:"transparent",color:C.textMuted,border:`1px solid ${C.border}`},
    danger:{background:"transparent",color:C.red,border:`1px solid ${C.red}40`},
    success:{background:"linear-gradient(135deg,#16a34a,#22c55e)",color:"#fff",border:"none"},
    muted:{background:C.surfaceHigh,color:C.text,border:`1px solid ${C.borderLight}`},
  };
  return(
    <button onClick={onClick} disabled={disabled}
      style={{...v[variant],borderRadius:9,padding:small?"7px 14px":"10px 22px",fontSize:small?12:13,fontWeight:700,fontFamily:FF.body,cursor:disabled?"not-allowed":"pointer",opacity:disabled?0.5:1,width:full?"100%":"auto",transition:"opacity 0.15s,transform 0.1s",whiteSpace:"nowrap"}}>
      {children}
    </button>
  );
}

/* ─── FORM ───────────────────────────────────────────────────────────────── */
function ProductForm({initial,onSave,onCancel,isMobile}){
  const [f,setF]=useState(initial||EMPTY);
  const set=k=>e=>setF(p=>({...p,[k]:e.target.value}));
  const valid=f.productName.trim()&&f.location.trim()&&f.operator.trim();
  const col=isMobile?"1fr":"1fr 1fr";

  return(
    <div style={{background:C.surface,borderRadius:isMobile?0:16,border:`1px solid ${C.gold}50`,padding:isMobile?"20px 16px":"32px",maxWidth:780,margin:"0 auto",maxHeight:isMobile?"100vh":"85vh",overflowY:"auto"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
        <div style={{fontFamily:FF.display,fontSize:isMobile?18:22,fontWeight:700,color:C.text}}>{initial?"✏️  Edit Product":"➕  New Tourism Product"}</div>
        <button onClick={onCancel} style={{background:"transparent",border:`1px solid ${C.border}`,color:C.textMuted,borderRadius:"50%",width:32,height:32,cursor:"pointer",fontSize:15}}>✕</button>
      </div>

      <div style={{display:"grid",gridTemplateColumns:col,gap:"0 20px"}}>
        <div style={{gridColumn:"1/-1"}}><Field label="Product Name *" value={f.productName} onChange={set("productName")} placeholder="e.g. Madang Lagoon Snorkeling Safari"/></div>
        <Field label="Category" value={f.category} onChange={set("category")} as="select" options={CATEGORIES}/>
        <Field label="Development Stage" value={f.developmentStage} onChange={set("developmentStage")} as="select" options={STAGES}/>
        <Field label="Location *" value={f.location} onChange={set("location")} placeholder="e.g. Astrolabe Bay"/>
        <Field label="District" value={f.district} onChange={set("district")} placeholder="e.g. Madang"/>
        <div style={{gridColumn:"1/-1"}}><Field label="Description" value={f.description} onChange={set("description")} as="textarea" placeholder="Brief description of this tourism product…"/></div>
        <Field label="Operator / Organisation *" value={f.operator} onChange={set("operator")} placeholder="e.g. Madang Resort Hotel"/>
        <Field label="Contact" value={f.contact} onChange={set("contact")} placeholder="+675 …"/>
        <Field label="Status" value={f.status} onChange={set("status")} as="select" options={STATUSES}/>
        <Field label="Seasonality" value={f.seasonality} onChange={set("seasonality")} placeholder="e.g. Year-round / May–Oct"/>
        <Field label="Capacity (persons)" value={f.capacity} onChange={set("capacity")} type="number" placeholder="20"/>
        <Field label="Jobs Created" value={f.jobs} onChange={set("jobs")} type="number" placeholder="8"/>
        <Field label="Price Min (PGK)" value={f.priceMin} onChange={set("priceMin")} type="number" placeholder="100"/>
        <Field label="Price Max (PGK)" value={f.priceMax} onChange={set("priceMax")} type="number" placeholder="500"/>
        <Field label="Infrastructure" value={f.infrastructure} onChange={set("infrastructure")} as="select" options={INFRA}/>
        <Field label="Community Benefit" value={f.communityBenefit} onChange={set("communityBenefit")} as="select" options={BENEFIT}/>
        <div style={{gridColumn:"1/-1"}}><Field label="Accessibility" value={f.accessibility} onChange={set("accessibility")} placeholder="e.g. Road + Boat"/></div>
        <Field label="Target Market (comma-separated)" value={f.targetMarket} onChange={set("targetMarket")} placeholder="International, Domestic"/>
        <Field label="Tags (comma-separated)" value={f.tags} onChange={set("tags")} placeholder="Diving, Marine, WWII Heritage"/>
      </div>

      {!valid&&<div style={{color:C.red,fontSize:12,marginBottom:12,fontFamily:FF.body}}>* Product Name, Location and Operator are required.</div>}
      <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:8,flexWrap:"wrap"}}>
        <Btn variant="ghost" onClick={onCancel}>Cancel</Btn>
        <Btn variant="success" onClick={()=>valid&&onSave(f)} disabled={!valid}>💾  Save Product</Btn>
      </div>
    </div>
  );
}

/* ─── DETAIL SHEET ───────────────────────────────────────────────────────── */
function DetailSheet({p,onEdit,onDelete,onClose,isMobile}){
  const tags=(p.tags||"").split(",").map(t=>t.trim()).filter(Boolean);
  return(
    <div style={{background:C.surface,height:"100%",overflowY:"auto",padding:isMobile?"20px 16px":"32px"}}>
      {/* Header */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
        <div>
          <div style={{fontSize:10,color:C.gold,letterSpacing:2,textTransform:"uppercase",marginBottom:4,fontFamily:FF.body}}>{p.id} · {p.category}</div>
          <div style={{fontFamily:FF.display,fontSize:isMobile?18:24,fontWeight:700,color:C.text,lineHeight:1.2}}>{p.productName}</div>
        </div>
        <button onClick={onClose} style={{background:"transparent",border:`1px solid ${C.border}`,color:C.textMuted,borderRadius:"50%",width:34,height:34,cursor:"pointer",fontSize:16,flexShrink:0,marginLeft:12}}>✕</button>
      </div>

      <div style={{display:"flex",gap:6,marginBottom:18,flexWrap:"wrap"}}>
        <Badge label={p.status} colorMap={STATUS_CLR}/>
        <Badge label={p.developmentStage} colorMap={STAGE_CLR}/>
      </div>

      <p style={{fontFamily:FF.body,fontSize:14,color:C.textMuted,lineHeight:1.75,marginBottom:24}}>{p.description}</p>

      {/* Stats grid */}
      <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr 1fr":"1fr 1fr 1fr",gap:10,marginBottom:20}}>
        {[["📍 Location",p.location],["🗺 District",p.district],["🏢 Operator",p.operator],["📞 Contact",p.contact],["👥 Capacity",p.capacity?`${p.capacity} persons`:"—"],["🚗 Accessibility",p.accessibility||"—"],["📅 Seasonality",p.seasonality||"—"],["🌿 Community Benefit",p.communityBenefit],["🔧 Infrastructure",p.infrastructure]].map(([label,val])=>(
          <div key={label} style={{background:C.surfaceHigh,border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 12px"}}>
            <div style={{fontSize:10,color:C.textFaint,textTransform:"uppercase",letterSpacing:1,marginBottom:3,fontFamily:FF.body}}>{label}</div>
            <div style={{fontSize:12,color:C.text,fontWeight:600,fontFamily:FF.body}}>{val||"—"}</div>
          </div>
        ))}
      </div>

      {/* Price / Jobs */}
      <div style={{display:"flex",gap:16,marginBottom:20,flexWrap:"wrap"}}>
        <div style={{background:C.goldDim,border:`1px solid ${C.gold}40`,borderRadius:10,padding:"12px 18px",flex:1,minWidth:120}}>
          <div style={{fontSize:10,color:C.textMuted,textTransform:"uppercase",letterSpacing:1,fontFamily:FF.body}}>Price Range</div>
          <div style={{fontFamily:FF.display,fontSize:18,fontWeight:700,color:C.gold,marginTop:4}}>{p.priceMin||p.priceMax?`PGK ${p.priceMin||0}–${p.priceMax||"?"}`:  "—"}</div>
        </div>
        <div style={{background:"rgba(34,197,94,0.1)",border:"1px solid rgba(34,197,94,0.3)",borderRadius:10,padding:"12px 18px",flex:1,minWidth:100}}>
          <div style={{fontSize:10,color:C.textMuted,textTransform:"uppercase",letterSpacing:1,fontFamily:FF.body}}>Jobs Created</div>
          <div style={{fontFamily:FF.display,fontSize:22,fontWeight:700,color:C.green,marginTop:4}}>{p.jobs||"—"}</div>
        </div>
        <div style={{background:C.surfaceHigh,border:`1px solid ${C.borderLight}`,borderRadius:10,padding:"12px 18px",flex:2,minWidth:140}}>
          <div style={{fontSize:10,color:C.textMuted,textTransform:"uppercase",letterSpacing:1,fontFamily:FF.body}}>Target Market</div>
          <div style={{fontFamily:FF.body,fontSize:13,color:C.text,marginTop:4}}>{p.targetMarket||"—"}</div>
        </div>
      </div>

      {tags.length>0&&<div style={{marginBottom:20}}>{tags.map(t=><Tag key={t} label={t}/>)}</div>}

      {/* Actions */}
      <div style={{display:"flex",gap:10,paddingTop:16,borderTop:`1px solid ${C.border}`,flexWrap:"wrap"}}>
        <Btn variant="danger" small onClick={()=>{if(window.confirm(`Delete "${p.productName}"?`))onDelete(p.id);}}>🗑 Delete</Btn>
        <Btn variant="primary" small onClick={()=>onEdit(p)}>✏️ Edit Product</Btn>
      </div>
    </div>
  );
}

/* ─── MAIN APP ───────────────────────────────────────────────────────────── */
export default function App(){
  const {isMobile,isTablet,isDesktop,width}=useBreakpoint();
  const [records,dispatch]=useReducer(reducer,SEED);
  const [search,setSearch]=useState("");
  const [catFilter,setCatFilter]=useState("All");
  const [statusFilter,setStatusFilter]=useState("All");
  const [viewMode,setViewMode]=useState("grid");
  const [modal,setModal]=useState(null);
  const [editing,setEditing]=useState(null);
  const [detail,setDetail]=useState(null);
  const [navOpen,setNavOpen]=useState(false);
  const searchRef=useRef();

  // On mobile default to list view
  useEffect(()=>{ if(isMobile) setViewMode("list"); },[isMobile]);

  const filtered=records.filter(p=>{
    const q=search.toLowerCase();
    const mQ=!q||[p.productName,p.tags,p.location,p.district,p.category].some(v=>(v||"").toLowerCase().includes(q));
    const mC=catFilter==="All"||p.category===catFilter;
    const mS=statusFilter==="All"||p.status===statusFilter;
    return mQ&&mC&&mS;
  });

  const totalJobs=records.reduce((a,p)=>a+(parseInt(p.jobs)||0),0);
  const operational=records.filter(p=>p.status==="Operational").length;

  function handleSave(data){ dispatch({type:modal==="add"?"ADD":"UPDATE",payload:data}); setModal(null);setEditing(null);setDetail(null); }
  function handleEdit(p){ setEditing(p);setModal("edit");setDetail(null); }
  function handleDelete(id){ dispatch({type:"DELETE",id});setDetail(null); }
  function openAdd(){ setEditing(null);setModal("add");setDetail(null); }

  /* ── MOBILE BOTTOM NAV ── */
  const MobileNav=()=>(
    <div style={{position:"fixed",bottom:0,left:0,right:0,background:C.surface,borderTop:`1px solid ${C.border}`,display:"flex",zIndex:50,paddingBottom:"env(safe-area-inset-bottom)"}}>
      {[["🏠","Home",()=>{setDetail(null);setModal(null);}],["🔍","Search",()=>{setDetail(null);setModal(null);setTimeout(()=>searchRef.current?.focus(),100);}],["➕","Add",openAdd],["📋","List",()=>setViewMode(viewMode==="list"?"grid":"grid")],].map(([icon,label,action])=>(
        <button key={label} onClick={action}
          style={{flex:1,background:"transparent",border:"none",color:C.textMuted,padding:"10px 4px 6px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
          <span style={{fontSize:20}}>{icon}</span>
          <span style={{fontSize:9,fontFamily:FF.body,letterSpacing:0.5}}>{label}</span>
        </button>
      ))}
    </div>
  );

  /* ── SIDEBAR (desktop) ── */
  const Sidebar=()=>(
    <div style={{width:220,flexShrink:0,background:C.surface,borderRight:`1px solid ${C.border}`,display:"flex",flexDirection:"column",height:"100vh",position:"sticky",top:0}}>
      <div style={{padding:"24px 16px 16px",borderBottom:`1px solid ${C.border}`}}>
        <div style={{fontFamily:FF.display,fontSize:15,fontWeight:700,color:C.gold,lineHeight:1.2}}>Madang Tourism</div>
        <div style={{fontFamily:FF.body,fontSize:10,color:C.textFaint,marginTop:2,textTransform:"uppercase",letterSpacing:1}}>Product Register</div>
      </div>

      {/* Stats */}
      <div style={{padding:"14px 16px",borderBottom:`1px solid ${C.border}`,display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
        {[["Total",records.length,C.gold],["Live",operational,C.green],["Jobs",totalJobs,C.blue],["Filtered",filtered.length,C.textMuted]].map(([l,v,c])=>(
          <div key={l} style={{background:C.surfaceHigh,borderRadius:8,padding:"8px 10px"}}>
            <div style={{fontFamily:FF.display,fontSize:18,fontWeight:700,color:c}}>{v}</div>
            <div style={{fontFamily:FF.body,fontSize:9,color:C.textFaint,textTransform:"uppercase",letterSpacing:1}}>{l}</div>
          </div>
        ))}
      </div>

      {/* Nav */}
      <div style={{padding:"14px 10px",flex:1,overflowY:"auto"}}>
        <div style={{fontSize:9,color:C.textFaint,textTransform:"uppercase",letterSpacing:1.5,padding:"4px 6px",marginBottom:6,fontFamily:FF.body}}>Category</div>
        {["All",...CATEGORIES].map(c=>(
          <button key={c} onClick={()=>setCatFilter(c)}
            style={{width:"100%",background:catFilter===c?C.goldDim:"transparent",border:"none",borderLeft:catFilter===c?`2px solid ${C.gold}`:"2px solid transparent",color:catFilter===c?C.gold:C.textMuted,padding:"7px 10px",cursor:"pointer",textAlign:"left",fontSize:12,fontFamily:FF.body,borderRadius:"0 6px 6px 0",marginBottom:2}}>
            {c}
          </button>
        ))}
        <div style={{fontSize:9,color:C.textFaint,textTransform:"uppercase",letterSpacing:1.5,padding:"12px 6px 6px",fontFamily:FF.body}}>Status</div>
        {["All",...STATUSES].map(s=>(
          <button key={s} onClick={()=>setStatusFilter(s)}
            style={{width:"100%",background:statusFilter===s?C.goldDim:"transparent",border:"none",borderLeft:statusFilter===s?`2px solid ${C.gold}`:"2px solid transparent",color:statusFilter===s?C.gold:C.textMuted,padding:"7px 10px",cursor:"pointer",textAlign:"left",fontSize:12,fontFamily:FF.body,borderRadius:"0 6px 6px 0",marginBottom:2}}>
            {s}
          </button>
        ))}
      </div>

      <div style={{padding:"12px 10px",borderTop:`1px solid ${C.border}`}}>
        <Btn variant="primary" full onClick={openAdd}>➕ Add Product</Btn>
      </div>
    </div>
  );

  /* ── CARD ── */
  function Card({p}){
    return(
      <div onClick={()=>setDetail(p)}
        style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:12,padding:isMobile?"14px":"18px",cursor:"pointer",transition:"border-color 0.2s,transform 0.15s",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,${STATUS_CLR[p.status]||C.border},transparent)`,opacity:0.7}}/>
        <div style={{fontSize:9,color:C.textFaint,letterSpacing:1,textTransform:"uppercase",marginBottom:4,fontFamily:FF.body}}>{p.id} · {p.district}</div>
        <div style={{fontFamily:FF.display,fontSize:isMobile?14:16,fontWeight:700,color:C.text,marginBottom:8,lineHeight:1.3}}>{p.productName}</div>
        <div style={{display:"flex",gap:5,marginBottom:10,flexWrap:"wrap"}}>
          <Badge label={p.status} colorMap={STATUS_CLR} small/>
          <Badge label={p.developmentStage} colorMap={STAGE_CLR} small/>
        </div>
        <div style={{fontFamily:FF.body,fontSize:12,color:C.textMuted,lineHeight:1.6,marginBottom:10}}>{(p.description||"").slice(0,80)}{(p.description||"").length>80?"…":""}</div>
        <div style={{display:"flex",justifyContent:"space-between",borderTop:`1px solid ${C.border}`,paddingTop:10}}>
          <div style={{fontFamily:FF.body,fontSize:11,color:C.textMuted}}>📍 {p.location}</div>
          <div style={{fontFamily:FF.body,fontSize:11,color:C.green}}>👥 {p.jobs||0} jobs</div>
        </div>
      </div>
    );
  }

  /* ── LIST ITEM (mobile-optimised) ── */
  function ListItem({p}){
    return(
      <div onClick={()=>setDetail(p)}
        style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"14px 16px",cursor:"pointer",display:"flex",gap:12,alignItems:"flex-start",active:{background:C.surfaceHigh}}}>
        <div style={{width:4,borderRadius:4,background:STATUS_CLR[p.status]||C.border,alignSelf:"stretch",flexShrink:0}}/>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontFamily:FF.display,fontSize:14,fontWeight:700,color:C.text,marginBottom:4,lineHeight:1.3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.productName}</div>
          <div style={{display:"flex",gap:6,marginBottom:6,flexWrap:"wrap"}}>
            <Badge label={p.status} colorMap={STATUS_CLR} small/>
            <span style={{fontFamily:FF.body,fontSize:11,color:C.textMuted}}>📍 {p.location}</span>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontFamily:FF.body,fontSize:11,color:C.textFaint}}>{p.category}</span>
            <span style={{fontFamily:FF.body,fontSize:11,color:p.priceMin?C.gold:C.textFaint}}>{p.priceMin?`PGK ${p.priceMin}+`:""}</span>
          </div>
        </div>
        <div style={{color:C.textFaint,fontSize:16,flexShrink:0}}>›</div>
      </div>
    );
  }

  /* ── TABLE (desktop) ── */
  function TableView(){
    return(
      <div style={{overflowX:"auto"}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontFamily:FF.body,fontSize:13}}>
          <thead>
            <tr>{["ID","Product Name","Category","District","Status","Stage","Price (PGK)","Jobs",""].map(h=>(
              <th key={h} style={{background:C.bg,color:C.gold,textTransform:"uppercase",letterSpacing:1,fontSize:10,padding:"10px 14px",textAlign:"left",borderBottom:`2px solid ${C.border}`,whiteSpace:"nowrap"}}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {filtered.map((p,i)=>(
              <tr key={p.id} onClick={()=>setDetail(p)} style={{background:i%2===0?C.surface:C.surfaceHigh,cursor:"pointer"}}>
                <td style={{padding:"10px 14px",color:C.textFaint}}>{p.id}</td>
                <td style={{padding:"10px 14px",fontFamily:FF.display,color:C.text,fontWeight:700,maxWidth:200}}>{p.productName}</td>
                <td style={{padding:"10px 14px",color:C.textMuted,whiteSpace:"nowrap"}}>{p.category}</td>
                <td style={{padding:"10px 14px",color:C.textMuted}}>{p.district}</td>
                <td style={{padding:"10px 14px"}}><Badge label={p.status} colorMap={STATUS_CLR} small/></td>
                <td style={{padding:"10px 14px"}}><Badge label={p.developmentStage} colorMap={STAGE_CLR} small/></td>
                <td style={{padding:"10px 14px",color:C.gold,whiteSpace:"nowrap"}}>{p.priceMin&&p.priceMax?`${p.priceMin}–${p.priceMax}`:p.priceMin||"—"}</td>
                <td style={{padding:"10px 14px",color:C.green,textAlign:"center"}}>{p.jobs||0}</td>
                <td style={{padding:"10px 14px"}} onClick={e=>e.stopPropagation()}>
                  <div style={{display:"flex",gap:6}}>
                    <Btn small variant="muted" onClick={()=>handleEdit(p)}>✏️</Btn>
                    <Btn small variant="danger" onClick={()=>{if(window.confirm(`Delete "${p.productName}"?`))handleDelete(p.id);}}>🗑</Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  /* ── LAYOUT ── */
  const showDetail=detail&&!modal;
  const showForm=!!modal;

  // Mobile: full-screen overlays
  if(isMobile){
    return(
      <div style={{background:C.bg,minHeight:"100vh",color:C.text,paddingBottom:60}}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Source+Serif+4:wght@300;400;600&display=swap'); *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;} input,textarea,select{font-family:inherit!important;} select option{background:#111f35;}`}</style>

        {/* Mobile Header */}
        {!showDetail&&!showForm&&(
          <div style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"14px 16px 10px",position:"sticky",top:0,zIndex:30}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
              <div>
                <div style={{fontFamily:FF.display,fontSize:16,fontWeight:700,color:C.gold}}>Madang Tourism</div>
                <div style={{fontFamily:FF.body,fontSize:10,color:C.textFaint}}>Product Development Register</div>
              </div>
              <div style={{display:"flex",gap:6}}>
                <div style={{background:C.surfaceHigh,borderRadius:6,padding:"4px 8px",textAlign:"center"}}>
                  <div style={{fontFamily:FF.display,fontSize:14,fontWeight:700,color:C.gold}}>{records.length}</div>
                  <div style={{fontFamily:FF.body,fontSize:8,color:C.textFaint}}>Total</div>
                </div>
                <div style={{background:C.surfaceHigh,borderRadius:6,padding:"4px 8px",textAlign:"center"}}>
                  <div style={{fontFamily:FF.display,fontSize:14,fontWeight:700,color:C.green}}>{operational}</div>
                  <div style={{fontFamily:FF.body,fontSize:8,color:C.textFaint}}>Live</div>
                </div>
              </div>
            </div>
            <input ref={searchRef} type="text" value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍  Search products…"
              style={{width:"100%",background:C.surfaceHigh,border:`1px solid ${C.borderLight}`,borderRadius:8,padding:"9px 13px",color:C.text,fontSize:14,fontFamily:FF.body,outline:"none"}}/>
            {/* Filter chips */}
            <div style={{display:"flex",gap:6,overflowX:"auto",marginTop:10,paddingBottom:2}}>
              {["All",...STATUSES].map(s=>(
                <button key={s} onClick={()=>setStatusFilter(s)}
                  style={{background:statusFilter===s?C.gold:C.surfaceHigh,color:statusFilter===s?"#0a1628":C.textMuted,border:"none",borderRadius:20,padding:"4px 12px",fontSize:11,fontFamily:FF.body,cursor:"pointer",whiteSpace:"nowrap",fontWeight:statusFilter===s?700:400}}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Form overlay */}
        {showForm&&(
          <div style={{position:"fixed",inset:0,zIndex:100,overflowY:"auto",background:C.bg}}>
            <ProductForm initial={modal==="edit"?editing:null} onSave={handleSave} onCancel={()=>{setModal(null);setEditing(null);}} isMobile/>
          </div>
        )}

        {/* Detail overlay */}
        {showDetail&&(
          <div style={{position:"fixed",inset:0,zIndex:90,background:C.bg,overflowY:"auto"}}>
            <DetailSheet p={detail} onEdit={handleEdit} onDelete={handleDelete} onClose={()=>setDetail(null)} isMobile/>
          </div>
        )}

        {/* List */}
        {!showDetail&&!showForm&&(
          <div>
            <div style={{padding:"10px 16px",fontFamily:FF.body,fontSize:12,color:C.textFaint}}>{filtered.length} product{filtered.length!==1?"s":""}</div>
            {filtered.map(p=><ListItem key={p.id} p={p}/>)}
            {filtered.length===0&&(
              <div style={{textAlign:"center",padding:"60px 20px",color:C.textFaint,fontFamily:FF.body}}>
                <div style={{fontSize:40,marginBottom:12}}>🌊</div>
                <div>No products found</div>
              </div>
            )}
          </div>
        )}

        <MobileNav/>
      </div>
    );
  }

  // Tablet & Desktop: sidebar layout
  return(
    <div style={{display:"flex",height:"100vh",background:C.bg,color:C.text,overflow:"hidden"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Source+Serif+4:wght@300;400;600&display=swap'); *{box-sizing:border-box;margin:0;padding:0;} ::-webkit-scrollbar{width:5px;} ::-webkit-scrollbar-thumb{background:${C.gold};border-radius:3px;} input,textarea,select{font-family:inherit!important;} select option{background:${C.surface};}`}</style>

      {/* Sidebar */}
      {isDesktop&&<Sidebar/>}

      {/* Main area */}
      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>

        {/* Top bar */}
        <div style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"14px 24px",display:"flex",gap:12,alignItems:"center",flexShrink:0}}>
          {isTablet&&(
            <div style={{fontFamily:FF.display,fontSize:14,fontWeight:700,color:C.gold,marginRight:8,whiteSpace:"nowrap"}}>Madang Tourism</div>
          )}
          <input ref={searchRef} type="text" value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍  Search name, location, tag…"
            style={{background:C.surfaceHigh,border:`1px solid ${C.borderLight}`,borderRadius:8,padding:"8px 14px",color:C.text,fontSize:13,fontFamily:FF.body,outline:"none",flex:1,maxWidth:380}}/>

          {isTablet&&(
            <select value={catFilter} onChange={e=>setCatFilter(e.target.value)}
              style={{background:C.surfaceHigh,border:`1px solid ${C.borderLight}`,borderRadius:8,padding:"8px 12px",color:C.text,fontSize:12,fontFamily:FF.body,outline:"none"}}>
              {["All",...CATEGORIES].map(c=><option key={c}>{c}</option>)}
            </select>
          )}

          <div style={{display:"flex",gap:6,marginLeft:"auto"}}>
            {["grid","list","table"].map(v=>(
              <button key={v} onClick={()=>setViewMode(v)}
                style={{background:viewMode===v?C.gold:C.surfaceHigh,border:`1px solid ${viewMode===v?C.gold:C.borderLight}`,color:viewMode===v?"#0a1628":C.textMuted,borderRadius:7,padding:"7px 12px",fontSize:11,fontFamily:FF.body,cursor:"pointer",fontWeight:viewMode===v?700:400}}>
                {v==="grid"?"⊞":v==="list"?"☰":"≡ Table"}
              </button>
            ))}
          </div>
          {isTablet&&<Btn variant="primary" small onClick={openAdd}>➕ Add</Btn>}
        </div>

        {/* Content */}
        <div style={{flex:1,overflow:"hidden",display:"flex"}}>
          {/* Products panel */}
          <div style={{flex:1,overflowY:"auto",padding:isTablet?"16px":"20px"}}>
            <div style={{fontFamily:FF.body,fontSize:12,color:C.textFaint,marginBottom:14}}>
              Showing <strong style={{color:C.gold}}>{filtered.length}</strong> of {records.length} products
            </div>

            {viewMode==="grid"&&(
              <div style={{display:"grid",gridTemplateColumns:`repeat(auto-fill,minmax(${isTablet?"260px":"280px"},1fr))`,gap:16}}>
                {filtered.map(p=><Card key={p.id} p={p}/>)}
                <div onClick={openAdd} style={{background:"transparent",border:`1px dashed ${C.border}`,borderRadius:12,padding:18,cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:10,minHeight:180,color:C.textFaint,fontFamily:FF.body,fontSize:13}}>
                  <span style={{fontSize:28}}>➕</span>Add New Product
                </div>
              </div>
            )}
            {viewMode==="list"&&(
              <div style={{background:C.surface,borderRadius:12,border:`1px solid ${C.border}`,overflow:"hidden"}}>
                {filtered.map(p=><ListItem key={p.id} p={p}/>)}
              </div>
            )}
            {viewMode==="table"&&<TableView/>}
          </div>

          {/* Detail panel (desktop slide-in) */}
          {showDetail&&isDesktop&&(
            <div style={{width:400,borderLeft:`1px solid ${C.border}`,background:C.surface,overflowY:"auto",flexShrink:0}}>
              <DetailSheet p={detail} onEdit={handleEdit} onDelete={handleDelete} onClose={()=>setDetail(null)}/>
            </div>
          )}
        </div>
      </div>

      {/* Tablet detail modal */}
      {showDetail&&isTablet&&(
        <div onClick={()=>setDetail(null)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",zIndex:80,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
          <div onClick={e=>e.stopPropagation()} style={{background:C.surface,borderRadius:16,width:"100%",maxWidth:600,maxHeight:"90vh",overflowY:"auto",border:`1px solid ${C.gold}50`}}>
            <DetailSheet p={detail} onEdit={handleEdit} onDelete={handleDelete} onClose={()=>setDetail(null)}/>
          </div>
        </div>
      )}

      {/* Form modal */}
      {showForm&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.8)",zIndex:100,overflowY:"auto",padding:"40px 20px",backdropFilter:"blur(4px)"}}>
          <ProductForm initial={modal==="edit"?editing:null} onSave={handleSave} onCancel={()=>{setModal(null);setEditing(null);}}/>
        </div>
      )}
    </div>
  );
}
