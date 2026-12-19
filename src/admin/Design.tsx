import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useToast } from '../lib/store';
import { ImageField, Check } from './common';

type Banner = { id:number; kind:'hero'|'promo'; title:string; image_url:string|null; mobile_image_url:string|null; published:number; sort_order:number };
export default function DesignPage(){
  const [banner,setBanner]=useState<Banner|null>(null);
  const [image,setImage]=useState<string|null>(null);
  const [mobileImage,setMobileImage]=useState<string|null>(null);
  const [published,setPublished]=useState(true);
  const [busy,setBusy]=useState(false);
  const toast=useToast();
  const load=()=>api<{items:Banner[]}>('/api/admin/banners').then(({items})=>{
    const current=items.find(x=>x.kind==='hero');
    setBanner(current||null);setImage(current?.image_url||current?.mobile_image_url||null);setMobileImage(current?.image_url?current?.mobile_image_url||null:null);setPublished(current?!!current.published:true);
  });
  useEffect(()=>{load().catch(e=>toast(e.message));},[]);
  const save=async(e:React.FormEvent)=>{
    e.preventDefault();
    if(!image){toast('ارفع صورة الواجهة أولاً');return;}
    setBusy(true);
    try{
      const payload={kind:'hero',title:'الفنار — شركة توزيع شيبسي',title_accent:'',subtitle:'',button_text:'',button_link:'',image_url:image,mobile_image_url:mobileImage,sort_order:0,published:published?1:0};
      if(banner?.id) await api('/api/admin/banners/'+banner.id,{method:'PUT',body:payload});
      else await api('/api/admin/banners',{method:'POST',body:payload});
      await load();toast('تم حفظ صورة الواجهة بنجاح');
    }catch(e:any){toast(e.message)}finally{setBusy(false)}
  };
  const clear=async()=>{
    if(!confirm('سيتم حذف صورة الواجهة الحالية نهائياً. هل تريد المتابعة؟'))return;
    try{await api('/api/admin/banners/hero',{method:'DELETE'});setBanner(null);setImage(null);setMobileImage(null);setPublished(true);toast('تم حذف صورة الواجهة');}
    catch(e:any){toast(e.message)}
  };
  return <div className="mgrid">
    <div className="page-head"><div><h2>صورة الواجهة الرئيسية</h2><p className="hint">ارفع الصورة التي تظهر وحدها في الصفحة الرئيسية. تقدر تغيّرها أو تحذفها في أي وقت.</p></div></div>
    <form className="panel form-grid" onSubmit={save}>
      <h3>إدارة صورة الصفحة الرئيسية</h3>
      <ImageField label="صورة الواجهة الرئيسية" value={image} onChange={setImage}/>
      <ImageField label="صورة مخصصة للموبايل (اختياري)" value={mobileImage} onChange={setMobileImage}/>
      <Check label="إظهار الصورة على الموقع" checked={published} onChange={setPublished}/>
      {image&&<div><p className="hint">معاينة الصورة الحالية</p><img src={image} alt="معاينة الواجهة" style={{display:'block',width:'100%',maxHeight:360,objectFit:'contain',borderRadius:12,background:'#f4f4f4'}}/></div>}
      <div className="row-actions">
        <button className="btn btn-gold" disabled={busy}>{busy?'جارٍ الحفظ...':'حفظ صورة الواجهة'}</button>
        <button type="button" className="btn btn-outline" onClick={clear}>حذف الصورة الحالية</button>
      </div>
    </form>
  </div>;
}
