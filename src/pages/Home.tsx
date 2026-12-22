import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";

type HeroBanner = { id:number; image_url:string|null; mobile_image_url:string|null; published:number };
type Category = { id:number; name:string; image_url:string|null };

function usableImageUrl(value:string|null|undefined){
  if(!value)return null;
  if(value.startsWith("data:image/webp;base64,iVBORw0KGgo"))return value.replace("data:image/webp;base64,","data:image/png;base64,");
  return value;
}

export default function HomePage(){
  const [banner,setBanner]=useState<HeroBanner|null>(null);
  const [categories,setCategories]=useState<Category[]>([]);
  const [loaded,setLoaded]=useState(false);
  useEffect(()=>{
    api<{hero:HeroBanner[];categories:Category[]}>("/api/public/home")
      .then(data=>{
        setBanner((data.hero||[]).find(item=>item.published&&(item.image_url||item.mobile_image_url))||null);
        setCategories((data.categories||[]));
      })
      .catch(()=>{setBanner(null);setCategories([]);})
      .finally(()=>setLoaded(true));
  },[]);
  const desktopImage=usableImageUrl(banner?.image_url);
  const mobileImage=usableImageUrl(banner?.mobile_image_url);
  const mainImage=desktopImage||mobileImage;
  return (
    <div>
      <section style={{width:"100%",background:"#f5f1e8",display:"grid",placeItems:"center",overflow:"hidden"}}>
        {mainImage?(
          <picture style={{display:"block",width:"100%"}}>
            {desktopImage&&mobileImage&&<source media="(max-width: 700px)" srcSet={mobileImage}/>}
            <img src={mainImage} alt="الفنار — شركة توزيع شيبسي" style={{display:"block",width:"100%",height:"auto",maxHeight:"min(86vh,864px)",objectFit:"contain",margin:"0 auto"}}/>
          </picture>
        ):(
          <div style={{textAlign:"center",padding:32,color:"#182b45"}}>
            <div style={{fontSize:"clamp(42px,8vw,88px)",fontWeight:900}}>الفنار</div>
            <div style={{fontSize:"clamp(18px,3vw,28px)",fontWeight:700}}>شركة توزيع شيبسي</div>
            {loaded&&<p style={{marginTop:16,color:"#6b7280"}}>ارفع صورة الواجهة من لوحة التحكم ← تصميم الموقع.</p>}
          </div>
        )}
      </section>
      <section className="section white" aria-labelledby="home-categories">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="sec-title" id="home-categories">تصفح الأقسام</h2>
            <Link className="link-more" to="/products">عرض كل المنتجات</Link>
          </div>
          {categories.length?(
            <div className="cat-grid">
              {categories.map(category=>(
                <Link className="cat-card" key={category.id} to={`/products?category=${category.id}`}>
                  <div className="cat-img">
                    {category.image_url?<img src={category.image_url} alt={category.name} loading="lazy"/>:<span>{category.name.slice(0,1)}</span>}
                  </div>
                  <div className="cat-name">{category.name}</div>
                </Link>
              ))}
            </div>
          ):(
            <div className="empty-card">
              <h3>الأقسام هتظهر هنا</h3>
              <p>أضف الأقسام وفعّلها من لوحة التحكم، وهتظهر تلقائيًا تحت صورة الواجهة.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
