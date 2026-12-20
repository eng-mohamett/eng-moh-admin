"use client";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  LayoutDashboard, UserRound, FolderKanban, Wrench, Mail, Users,
  BriefcaseBusiness, FileText, Settings, LogOut, Plus, Search,
  RefreshCw, Trash2, Pencil, X, Check, Menu, Bell, Moon, ChevronRight,
  CalendarDays, CircleDollarSign, TrendingUp, Clock3, ArrowUpRight,
  Receipt, CreditCard, PanelLeftClose, PanelLeftOpen
} from "lucide-react";

type Row = Record<string, any>;
const sections = [
  {id:"overview",label:"Dashboard",icon:LayoutDashboard,group:"Workspace"},
  {id:"clients",label:"Clients",icon:Users,group:"Workspace"},
  {id:"work_projects",label:"Projects",icon:FolderKanban,group:"Workspace"},
  {id:"documents",label:"Documents",icon:FileText,group:"Workspace"},
  {id:"reports",label:"Reports",icon:TrendingUp,group:"Workspace"},
  {id:"site_profile",label:"Profile",icon:UserRound,group:"Portfolio"},
  {id:"projects",label:"Portfolio projects",icon:BriefcaseBusiness,group:"Portfolio"},
  {id:"skills",label:"Skills",icon:Wrench,group:"Portfolio"},
  {id:"contact_messages",label:"Messages",icon:Mail,group:"Portfolio"},
  {id:"admin_settings",label:"Settings",icon:Settings,group:"Manage"}
] as const;
const fields:Record<string,{key:string,label:string,type?:string}[]> = {
  site_profile:[{key:"full_name",label:"Full name"},{key:"headline",label:"Headline"},{key:"bio",label:"Bio",type:"textarea"},{key:"avatar_url",label:"Avatar URL"},{key:"email",label:"Email"},{key:"location",label:"Location"}],
  projects:[{key:"title",label:"Title"},{key:"description",label:"Description",type:"textarea"},{key:"image_url",label:"Image URL"},{key:"project_url",label:"Project URL"},{key:"category",label:"Category"},{key:"sort_order",label:"Sort order",type:"number"},{key:"is_published",label:"Published",type:"boolean"}],
  skills:[{key:"name",label:"Skill name"},{key:"category",label:"Category"},{key:"sort_order",label:"Sort order",type:"number"}],
  clients:[{key:"name",label:"Name"},{key:"company",label:"Company"},{key:"email",label:"Email"},{key:"phone",label:"Phone"},{key:"address",label:"Address"},{key:"notes",label:"Notes",type:"textarea"}],
  work_projects:[{key:"name",label:"Project name"},{key:"service_type",label:"Service type"},{key:"status",label:"Status"},{key:"start_date",label:"Start date",type:"date"},{key:"deadline",label:"Deadline",type:"date"},{key:"notes",label:"Notes",type:"textarea"}],
  documents:[{key:"document_number",label:"Document number"},{key:"type",label:"Type"},{key:"client_id",label:"Client ID"},{key:"project_id",label:"Project ID"},{key:"status",label:"Status"},{key:"issue_date",label:"Issue date",type:"date"},{key:"due_date",label:"Due date",type:"date"},{key:"currency",label:"Currency"},{key:"total",label:"Total",type:"number"},{key:"notes",label:"Notes",type:"textarea"}],
  skills_unused:[],
  admin_settings:[{key:"business_name",label:"Business name"},{key:"business_email",label:"Business email"},{key:"business_phone",label:"Business phone"},{key:"business_address",label:"Business address"},{key:"currency",label:"Currency"},{key:"logo_url",label:"Logo URL"}]
};
const titles:Record<string,string>={site_profile:"Profile details",projects:"Portfolio projects",skills:"Skills",contact_messages:"Contact messages",clients:"Clients",work_projects:"Projects",documents:"Documents",admin_settings:"Business settings"};
const money=(n:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"QAR",maximumFractionDigits:2}).format(n||0);
const shortDate=(v:string)=>v?new Date(v).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):"—";
export default function Dashboard({email}:{email:string}) {
 const supabase=useMemo(()=>createClient(),[]);
 const [section,setSection]=useState("overview"),[rows,setRows]=useState<Row[]>([]),[counts,setCounts]=useState<Record<string,number>>({});
 const [loading,setLoading]=useState(false),[search,setSearch]=useState(""),[globalSearch,setGlobalSearch]=useState("");
 const [modal,setModal]=useState<Row|null|false>(false),[draft,setDraft]=useState<Row>({}),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 const [mobileOpen,setMobileOpen]=useState(false),[collapsed,setCollapsed]=useState(false);
 const config=fields[section],isSingle=section==="site_profile"||section==="admin_settings";
 async function load(){
  setLoading(true);setMessage("");
  if(section==="overview"||section==="reports"){
   const tables=["projects","skills","contact_messages","clients","work_projects","documents","payments"];
   const entries=await Promise.all(tables.map(async t=>{const {count}=await supabase.from(t).select("*",{count:"exact",head:true});return [t,count??0] as const;}));
   setCounts(Object.fromEntries(entries));setRows([]);setLoading(false);return;
  }
  const orderField=section==="site_profile"||section==="admin_settings"?"id":section==="projects"||section==="skills"?"sort_order":"created_at";
  const query=supabase.from(section).select("*").order(orderField,{ascending:section==="projects"||section==="skills",nullsFirst:false}).limit(200);
  const {data,error}=await query;if(error){setMessage(error.message);setRows([]);}else setRows(data??[]);setLoading(false);
 }
 useEffect(()=>{void load();},[section]);
 const filtered=rows.filter(r=>JSON.stringify(r).toLowerCase().includes(search.toLowerCase()));
 function openNew(){setDraft(Object.fromEntries((config??[]).map(f=>[f.key,f.type==="boolean"?true:""])));setModal(null);}
 function openEdit(row:Row){setDraft({...row});setModal(row);}
 async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");let payload={...draft};for(const k of ["id","created_at","updated_at"])delete payload[k];let result;
  if(isSingle&&modal)result=await supabase.from(section).update(payload).eq("id",modal.id).select();
  else if(isSingle&&rows[0])result=await supabase.from(section).update(payload).eq("id",rows[0].id).select();
  else if(modal)result=await supabase.from(section).update(payload).eq("id",modal.id).select();
  else result=await supabase.from(section).insert(payload).select();
  if(result.error)setMessage(result.error.message);else{setModal(false);await load();setMessage("Changes saved successfully.");}setBusy(false);
 }
 async function remove(row:Row){if(!confirm("Delete this record? This cannot be undone."))return;const {error}=await supabase.from(section).delete().eq("id",row.id);setMessage(error?.message??"Record deleted.");await load();}
 async function markRead(row:Row){const {error}=await supabase.from("contact_messages").update({is_read:!row.is_read}).eq("id",row.id);if(error)setMessage(error.message);else await load();}
 async function signOut(){await supabase.auth.signOut();location.href="/login";}
 const active=sections.find(s=>s.id===section);
 const nav=(compact=false)=><>{["Workspace","Portfolio","Manage"].map(group=><div className="nav-group" key={group}><div className="nav-label">{group}</div>{sections.filter(s=>s.group===group).map(s=><button key={s.id} title={compact?s.label:undefined} className={"nav-link "+(section===s.id?"active":"")} onClick={()=>{setSection(s.id);setSearch("");setMessage("");setMobileOpen(false);}}><s.icon size={18}/><span>{s.label}</span>{section===s.id&&<i/>}</button>)}</div>)}</>;
 return <div className="app-shell">
  {mobileOpen&&<button className="mobile-scrim" aria-label="Close menu" onClick={()=>setMobileOpen(false)}/>}
  <aside className={"sidebar "+(mobileOpen?"sidebar-open":"")+(collapsed?" sidebar-collapsed":"")}>
   <div className="brand-row"><div className="brand-mark">E</div><div className="brand-copy"><b>EngMoh</b><small>STUDIO WORKSPACE</small></div><button className="icon-btn collapse-btn" onClick={()=>setCollapsed(!collapsed)} title="Collapse sidebar">{collapsed?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}</button><button className="icon-btn mobile-close" onClick={()=>setMobileOpen(false)}><X size={18}/></button></div>
   <nav className="side-nav">{nav(collapsed)}</nav>
   <div className="sidebar-bottom"><div className="user-avatar">{email.slice(0,1).toUpperCase()}</div><div className="user-copy"><b>{email.split("@")[0]}</b><small>Administrator</small></div><button className="icon-btn logout-btn" onClick={signOut} title="Sign out"><LogOut size={17}/></button></div>
  </aside>
  <main className="main-area">
   <header className="topbar"><div className="topbar-left"><button className="icon-btn mobile-menu" onClick={()=>setMobileOpen(true)}><Menu size={20}/></button><div><div className="breadcrumb">Workspace <ChevronRight size={13}/> <span>{active?.label??"Dashboard"}</span></div><h1>{active?.label??"Dashboard"}</h1></div></div><div className="topbar-actions"><div className="global-search"><Search size={16}/><input placeholder="Search..." value={globalSearch} onChange={e=>setGlobalSearch(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){setSearch(globalSearch);if(section==="overview")setSection("clients");}}}/><kbd>⌘ K</kbd></div><button className="icon-btn" title="Appearance"><Moon size={18}/></button><button className="icon-btn notification-btn" title="Notifications"><Bell size={18}/><i/></button><div className="top-avatar">{email.slice(0,1).toUpperCase()}</div></div></header>
   <div className="page-content">
    {message&&<div className={"notice "+(message.includes("success")||message.includes("deleted")?"":"notice-error")}><span>{message}</span><button onClick={()=>setMessage("")}><X size={15}/></button></div>}
    {section==="overview"?<><div className="welcome-row"><div><p className="page-kicker">YOUR WORKSPACE AT A GLANCE</p><h2>Good to see you again.</h2><p className="muted">Here’s what’s happening across your business today.</p></div><div className="quick-actions"><button className="btn btn-primary" onClick={()=>{setSection("clients");setDraft(Object.fromEntries(fields.clients.map(f=>[f.key,""])));setModal(null);}}><Plus size={16}/> New client</button><button className="btn" onClick={()=>{setSection("work_projects");setDraft(Object.fromEntries(fields.work_projects.map(f=>[f.key,""])));setModal(null);}}><Plus size={16}/> New project</button><button className="btn" onClick={()=>{setSection("documents");setDraft(Object.fromEntries(fields.documents.map(f=>[f.key,""])));setModal(null);}}><Plus size={16}/> New document</button></div></div>
     <div className="stats-grid">{[{id:"work_projects",label:"Active projects",icon:FolderKanban,sub:"Across your workspace"},{id:"clients",label:"Total clients",icon:Users,sub:"Client relationships"},{id:"documents",label:"Documents",icon:Receipt,sub:"Quotes, invoices & receipts"},{id:"contact_messages",label:"New messages",icon:Mail,sub:"Portfolio enquiries"}].map((s,i)=><div className="stat-card" key={s.id}><div className="stat-top"><span>{s.label}</span><span className="stat-icon"><s.icon size={18}/></span></div><strong>{counts[s.id]??"—"}</strong><small>{s.sub}</small></div>)}</div>
     <div className="dashboard-grid"><section className="content-card"><div className="card-heading"><div><h3>Recent projects</h3><p>Latest client work and progress</p></div><button className="text-link" onClick={()=>setSection("work_projects")}>View all <ArrowUpRight size={15}/></button></div><div className="simple-list">{loading?<div className="empty-state">Loading…</div>:<RecentProjects supabase={supabase}/>}</div></section>
      <section className="content-card"><div className="card-heading"><div><h3>Workspace overview</h3><p>Your connected services</p></div><span className="live-dot">Live</span></div><div className="service-row"><div className="service-icon"><Check size={17}/></div><div><b>Supabase database</b><small>Authentication and records</small></div><span className="status-text">Connected</span></div><div className="service-row"><div className="service-icon"><Check size={17}/></div><div><b>Admin access</b><small>Protected by row-level security</small></div><span className="status-text">Enabled</span></div><div className="workspace-note"><div className="note-icon"><CalendarDays size={18}/></div><div><b>Keep your work organised</b><p>Manage clients, track delivery and keep documents in one place.</p></div></div></section></div>
     <div className="bottom-grid"><section className="content-card"><div className="card-heading"><div><h3>Portfolio content</h3><p>Manage what visitors see on your website</p></div></div><div className="portfolio-links"><button onClick={()=>setSection("site_profile")}><UserRound/><span><b>Profile</b><small>Personal details and bio</small></span><ChevronRight/></button><button onClick={()=>setSection("projects")}><BriefcaseBusiness/><span><b>Projects</b><small>Published portfolio work</small></span><ChevronRight/></button><button onClick={()=>setSection("skills")}><Wrench/><span><b>Skills</b><small>Services and capabilities</small></span><ChevronRight/></button><button onClick={()=>setSection("contact_messages")}><Mail/><span><b>Messages</b><small>Website enquiries</small></span><ChevronRight/></button></div></section><section className="content-card"><div className="card-heading"><div><h3>Quick summary</h3><p>Records stored in Supabase</p></div></div><div className="summary-lines"><div><span>Portfolio projects</span><b>{counts.projects??0}</b></div><div><span>Skills listed</span><b>{counts.skills??0}</b></div><div><span>Work projects</span><b>{counts.work_projects??0}</b></div><div><span>Payments recorded</span><b>{counts.payments??0}</b></div></div></section></div>
    </>:section==="reports"?<Reports supabase={supabase} counts={counts}/>:<section className="content-card data-card"><div className="data-toolbar"><div><p className="page-kicker">WORKSPACE MANAGEMENT</p><h2>{titles[section]??section}</h2><p className="muted">Manage and organise your {titles[section]?.toLowerCase()??"records"}.</p></div>{section!=="contact_messages"&&<button className="btn btn-primary" onClick={()=>{if(isSingle&&rows[0])openEdit(rows[0]);else openNew();}}><Plus size={16}/>{isSingle?"Edit details":section==="documents"?"Create document":"Add "+(section==="work_projects"?"project":section==="clients"?"client":"new")}</button>}</div>
     <div className="table-tools"><div className="table-search"><Search size={16}/><input placeholder={"Search "+(titles[section]??"records").toLowerCase()+"..."} value={search} onChange={e=>setSearch(e.target.value)}/></div><button className="btn btn-light" onClick={()=>void load()}><RefreshCw size={15}/> Refresh</button></div>
     {loading?<div className="empty-state">Loading records…</div>:section==="contact_messages"?<div className="table-scroll"><table><thead><tr><th>CONTACT</th><th>SUBJECT</th><th>MESSAGE</th><th>RECEIVED</th><th>STATUS</th><th/></tr></thead><tbody>{filtered.map(r=><tr key={r.id}><td><div className="person-cell"><div className="person-avatar">{String(r.name??"?").slice(0,1).toUpperCase()}</div><div><b>{r.name}</b><small>{r.email}</small></div></div></td><td>{r.subject||"—"}</td><td className="message-cell">{r.message}</td><td>{shortDate(r.created_at)}</td><td><span className={"status-pill "+(r.is_read?"status-neutral":"status-blue")}>{r.is_read?"Read":"New"}</span></td><td><button className="icon-btn row-action" onClick={()=>void markRead(r)} title={r.is_read?"Mark new":"Mark read"}><Check size={16}/></button></td></tr>)}</tbody></table>{!filtered.length&&<div className="empty-state">No messages found.</div>}</div>:<div className="table-scroll"><table><thead><tr>{(config??[]).slice(0,5).map(f=><th key={f.key}>{f.label.toUpperCase()}</th>)}<th>ACTIONS</th></tr></thead><tbody>{filtered.map(r=><tr key={r.id}>{(config??[]).slice(0,5).map(f=><td key={f.key}>{f.type==="boolean"?<span className={"status-pill "+(r[f.key]?"status-green":"status-neutral")}>{r[f.key]?"Published":"Draft"}</span>:f.type==="date"?shortDate(r[f.key]):String(r[f.key]??"—").slice(0,90)}</td>)}<td><div className="row-actions"><button className="icon-btn row-action" onClick={()=>openEdit(r)} title="Edit"><Pencil size={15}/></button>{!isSingle&&<button className="icon-btn row-action delete-action" onClick={()=>void remove(r)} title="Delete"><Trash2 size={15}/></button>}</div></td></tr>)}</tbody></table>{!filtered.length&&<div className="empty-state">{isSingle?"No details found. Add your information to get started.":"No records found. Add your first record."}</div>}</div>}</section>}
    <footer className="page-footer">© {new Date().getFullYear()} EngMoh Studio <span>·</span> Secure workspace</footer>
   </div>
  </main>
  {modal!==false&&<div className="modal-backdrop" onClick={()=>setModal(false)}><form className="modal-card" onSubmit={save} onClick={e=>e.stopPropagation()}><div className="modal-heading"><div><p className="page-kicker">WORKSPACE RECORD</p><h2>{modal?"Edit":"Add"} {titles[section]}</h2></div><button type="button" className="icon-btn" onClick={()=>setModal(false)}><X size={18}/></button></div><div className="form-grid">{(config??[]).map(f=><div className={"field "+(f.type==="textarea"?"field-full":"")} key={f.key}><label>{f.label}</label>{f.type==="boolean"?<select className="form-input" value={String(!!draft[f.key])} onChange={e=>setDraft({...draft,[f.key]:e.target.value==="true"})}><option value="true">Yes</option><option value="false">No</option></select>:f.type==="textarea"?<textarea className="form-input" rows={4} value={draft[f.key]??""} onChange={e=>setDraft({...draft,[f.key]:e.target.value})}/>:<input className="form-input" type={f.type??"text"} value={draft[f.key]??""} onChange={e=>setDraft({...draft,[f.key]:f.type==="number"?(e.target.value===""?null:Number(e.target.value)):e.target.value})}/>}</div>)}</div><div className="modal-actions"><button type="button" className="btn btn-light" onClick={()=>setModal(false)}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy?"Saving…":<><Check size={16}/> Save changes</>}</button></div></form></div>}
 </div>;
}
function RecentProjects({supabase}:{supabase:any}){
 const [items,setItems]=useState<Row[]>([]);
 useEffect(()=>{let live=true;(async()=>{const {data}=await supabase.from("work_projects").select("id,name,status,deadline,service_type").order("created_at",{ascending:false}).limit(5);if(live)setItems(data??[]);})();return()=>{live=false;};},[supabase]);
 if(!items.length)return <div className="empty-state">Your latest projects will appear here.</div>;
 return <>{items.map(p=><div className="recent-row" key={p.id}><div className="project-symbol"><FolderKanban size={17}/></div><div className="recent-copy"><b>{p.name}</b><small>{p.service_type||"Project"} · Due {shortDate(p.deadline)}</small></div><span className={"status-pill "+(p.status==="Done"?"status-green":p.status==="In review"?"status-amber":"status-blue")}>{p.status||"Planning"}</span></div>)}</>;
}
function Reports({supabase,counts}:{supabase:any,counts:Record<string,number>}){
 const [docs,setDocs]=useState<Row[]>([]),[payments,setPayments]=useState<Row[]>([]);
 useEffect(()=>{let live=true;(async()=>{const [d,p]=await Promise.all([supabase.from("documents").select("id,type,status,total,currency,issue_date"),supabase.from("payments").select("id,amount,paid_at")]);if(live){setDocs(d.data??[]);setPayments(p.data??[]);}})();return()=>{live=false;};},[supabase]);
 const invoiced=docs.filter(d=>d.type==="Invoice").reduce((s,d)=>s+Number(d.total||0),0),received=payments.reduce((s,p)=>s+Number(p.amount||0),0),outstanding=Math.max(0,invoiced-received);
 const metrics=[{label:"Total clients",value:counts.clients??0,icon:Users},{label:"Total projects",value:counts.work_projects??0,icon:FolderKanban},{label:"Revenue received",value:money(received),icon:TrendingUp},{label:"Invoiced",value:money(invoiced),icon:Receipt}];
 return <><div className="welcome-row"><div><p className="page-kicker">BUSINESS PERFORMANCE</p><h2>Reports & insights</h2><p className="muted">A clear view of your client work and finances.</p></div></div><div className="stats-grid report-stats">{metrics.map(m=><div className="stat-card" key={m.label}><div className="stat-top"><span>{m.label}</span><span className="stat-icon"><m.icon size={18}/></span></div><strong className={typeof m.value==="string"?"money-stat":""}>{m.value}</strong></div>)}</div><div className="dashboard-grid"><section className="content-card"><div className="card-heading"><div><h3>Financial summary</h3><p>Based on documents and recorded payments</p></div></div><div className="finance-summary"><div><span>Invoiced total</span><b>{money(invoiced)}</b></div><div><span>Received payments</span><b className="green-text">{money(received)}</b></div><div><span>Outstanding balance</span><b className="red-text">{money(outstanding)}</b></div></div><p className="report-footnote">Figures are calculated from your current Supabase records.</p></section><section className="content-card"><div className="card-heading"><div><h3>Document status</h3><p>Current document breakdown</p></div></div><div className="summary-lines">{["Quote","Invoice","Receipt"].map(t=><div key={t}><span>{t}s</span><b>{docs.filter(d=>d.type===t).length}</b></div>)}</div></section></div><section className="content-card report-table"><div className="card-heading"><div><h3>Recent payments</h3><p>Latest recorded transactions</p></div></div><div className="table-scroll"><table><thead><tr><th>PAYMENT DATE</th><th>AMOUNT</th><th>REFERENCE</th></tr></thead><tbody>{payments.slice().sort((a,b)=>String(b.paid_at).localeCompare(String(a.paid_at))).slice(0,8).map(p=><tr key={p.id}><td>{shortDate(p.paid_at)}</td><td className="amount-cell">{money(Number(p.amount))}</td><td>Payment record</td></tr>)}</tbody></table>{!payments.length&&<div className="empty-state">Payments will appear here when recorded.</div>}</div></section></>;
}
