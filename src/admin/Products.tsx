import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import { useToast } from "../lib/store";
import { Modal, type Product } from "../components/shared";
import { Icon } from "../lib/Icon";
import { Check, Field, ImageField, confirmDelete, Pager2 } from "./common";

type Unit = { id:number; name:string };
type Category = { id:number; name:string };
type ProductForm = { id?:number; images:string[]; name_ar:string; name_en:string; description:string; category_id:number|null; unit_id:number|null; price:number|string; sale_price:number|null|string; stock:number|string; active:boolean; featured:boolean; best_seller:boolean };
const blank = ():ProductForm => ({name_ar:"",name_en:"",description:"",category_id:null,unit_id:null,price:0,sale_price:null,stock:0,active:true,featured:false,best_seller:false,images:[]});
export default function ProductsPage(){
 const toast=useToast(); const [items,setItems]=useState<Product[]|null>(null); const [cats,setCats]=useState<Category[]>([]); const [units,setUnits]=useState<Unit[]>([]);
 const [page,setPage]=useState(1); const [q,setQ]=useState(""); const [total,setTotal]=useState(0); const [pages,setPages]=useState(1);
 const [edit,setEdit]=useState<ProductForm|null>(null); const [err,setErr]=useState(""); const [busy,setBusy]=useState(false);
 const load=useCallback(()=>{api<any>("/api/admin/products?page="+page+"&limit=20&q="+encodeURIComponent(q)).then(d=>{setItems(d.items);setTotal(d.total);setPages(d.pages||1)}).catch(e=>toast(e.message));},[page,q,toast]);
 useEffect(()=>{load();api<any>("/api/admin/categories").then(d=>setCats(d.items)).catch(()=>{});api<any>("/api/admin/units").then(d=>setUnits(d.items)).catch(()=>{});},[load]);
 const open=async(p?:Product)=>{setErr("");if(!p){setEdit({...blank()});return;}try{const d=await api<any>("/api/admin/products/"+p.id);setEdit({...d,images:d.images||[]});}catch(e:any){toast(e.message)}};
 const save=async(e:React.FormEvent)=>{e.preventDefault();if(!edit)return;setErr("");setBusy(true);
 const body={name_ar:edit.name_ar,name_en:edit.name_en||"",description:edit.description||"",category_id:edit.category_id||null,unit_id:edit.unit_id||null,price:Number(edit.price),sale_price:edit.sale_price===null||edit.sale_price===""?null:Number(edit.sale_price),stock:Number(edit.stock),active:!!edit.active,featured:!!edit.featured,best_seller:!!edit.best_seller,images:edit.images};
 try{await api(edit.id?"/api/admin/products/"+edit.id:"/api/admin/products",{method:edit.id?"PUT":"POST",body});toast("تم حفظ المنتج");setEdit(null);load();}catch(e:any){setErr(e.message)}finally{setBusy(false)}};
 const del=async(p:Product)=>{if(!confirmDelete("المنتج «"+p.name_ar+"»"))return;try{await api("/api/admin/products/"+p.id,{method:"DELETE"});toast("تم حذف المنتج");load()}catch(e:any){toast(e.message)}};
 const patch=(k:keyof ProductForm,v:any)=>setEdit(old=>old?{...old,[k]:v}:old);
 return <><div className="page-head"><h2>المنتجات <span className="hint num">({total})</span></h2><button className="btn btn-gold" onClick={()=>open()}><Icon name="plus" size={18}/> إضافة منتج</button></div>
 <div className="toolbar"><input placeholder="ابحث باسم المنتج..." value={q} onChange={e=>{setQ(e.target.value);setPage(1)}} /></div>
 {!items?<div className="spinner"/>:<div className="tbl-wrap"><table className="tbl"><thead><tr><th>المنتج</th><th>السعر</th><th>المخزون</th><th>الحالة</th><th>مميز</th><th></th></tr></thead><tbody>
 {items.map(p=><tr key={p.id}><td><div className="row-actions"><span className="thumb">{p.image?<img src={p.image} alt=""/>:p.name_ar.charAt(0)}</span><span>{p.name_ar}<small className="hint" style={{display:"block"}}>{p.category_name||"بدون قسم"}</small></span></div></td>
 <td className="num">{p.final_price} <small>ج.م</small>{p.sale_price!==null&&p.sale_price!==undefined&&p.sale_price<p.price?<small className="hint" style={{display:"block"}}>بدلاً من {p.price}</small>:null}</td><td className="num">{p.stock} {p.unit||""}</td>
 <td><span className={"badge "+(p.active?"b-live":"b-inactive")}>{p.active?"نشط":"مخفي"}</span></td><td>{p.featured?"نعم":"—"}</td>
 <td><div className="row-actions"><button className="btn btn-outline btn-sm" onClick={()=>open(p)}><Icon name="edit" size={15}/> تعديل</button><button className="btn btn-outline btn-sm" onClick={()=>del(p)}><Icon name="trash" size={15}/></button></div></td></tr>)}
 {!items.length&&<tr><td colSpan={6} style={{textAlign:"center",padding:30}}>لا توجد منتجات بعد.</td></tr>}</tbody></table></div>}
 <Pager2 page={page} pages={pages} onChange={setPage}/>
 {edit&&<Modal title={edit.id?"تعديل المنتج":"إضافة منتج جديد"} onClose={()=>setEdit(null)} wide><form onSubmit={save}>
 {err&&<div className="err">{err}</div>}<div className="grid2">
 <Field label="اسم المنتج بالعربية *"><input required value={edit.name_ar} onChange={e=>patch("name_ar",e.target.value)}/></Field>
 <Field label="الاسم بالإنجليزية"><input dir="ltr" value={edit.name_en||""} onChange={e=>patch("name_en",e.target.value)}/></Field>
 <Field label="القسم"><select value={edit.category_id||""} onChange={e=>patch("category_id",e.target.value?Number(e.target.value):null)}><option value="">بدون قسم</option>{cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
 <Field label="وحدة البيع"><select value={edit.unit_id||""} onChange={e=>patch("unit_id",e.target.value?Number(e.target.value):null)}><option value="">اختر الوحدة</option>{units.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></Field>
 <Field label="السعر الأساسي *"><input type="number" min="0" step="0.01" required value={edit.price??0} onChange={e=>patch("price",e.target.value)}/></Field>
 <Field label="سعر العرض (اختياري)"><input type="number" min="0" step="0.01" value={edit.sale_price??""} onChange={e=>patch("sale_price",e.target.value===""?null:e.target.value)}/></Field>
 <Field label="المخزون *"><input type="number" min="0" step="0.01" required value={edit.stock??0} onChange={e=>patch("stock",e.target.value)}/></Field>
 </div><Field label="وصف المنتج"><textarea value={edit.description||""} onChange={e=>patch("description",e.target.value)}/></Field>
 <div className="grid2">{(edit.images||[]).map((u,i)=><div key={i}><ImageField label={"صورة "+(i+1)} value={u} onChange={v=>patch("images",(edit.images||[]).map((x,j)=>i===j?v:x).filter(Boolean))}/></div>)}
 <ImageField label="إضافة صورة" value={null} onChange={u=>u&&patch("images",[...(edit.images||[]),u])}/></div>
 <Check label="نشط ويظهر في المتجر" checked={!!edit.active} onChange={v=>patch("active",v)}/><Check label="منتج مميز" checked={!!edit.featured} onChange={v=>patch("featured",v)}/><Check label="الأكثر مبيعاً" checked={!!edit.best_seller} onChange={v=>patch("best_seller",v)}/>
 <div className="modal-foot"><button className="btn btn-gold" disabled={busy}>{busy?"جارٍ الحفظ...":"حفظ المنتج"}</button><button type="button" className="btn btn-outline" onClick={()=>setEdit(null)}>إلغاء</button></div>
 </form></Modal>}</>;
}
