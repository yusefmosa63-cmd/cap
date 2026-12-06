"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { getSupabase } from "../lib/supabase";
import type { User } from "@supabase/supabase-js";

type Profile = { id: string; full_name: string; role: "customer"|"professional"|"learner"|"company"|"admin"; city: string; is_verified: boolean };
type Job = { id: string; title: string; category: string; description: string; city: string; work_mode: string };
type Course = { id: string; title: string; category: string; description: string; provider_name: string; duration: string };

export default function Home() {
  const supabase = getSupabase();
  const [user,setUser] = useState<User|null>(null);
  const [profile,setProfile] = useState<Profile|null>(null);
  const [jobs,setJobs] = useState<Job[]>([]);
  const [courses,setCourses] = useState<Course[]>([]);
  const [mode,setMode] = useState<"login"|"signup">("signup");
  const [role,setRole] = useState<"customer"|"professional"|"learner">("customer");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [name,setName] = useState("");
  const [city,setCity] = useState("السويس");
  const [service,setService] = useState("كهرباء وسباكة");
  const [details,setDetails] = useState("");
  const [notice,setNotice] = useState("");
  const [busy,setBusy] = useState(false);
  const [tab,setTab] = useState<"services"|"jobs"|"academy"|"account">("services");

  const loadData = useCallback(async (currentUser: User|null) => {
    if (!supabase || !currentUser) { setProfile(null); setJobs([]); setCourses([]); return; }
    const [p,j,c] = await Promise.all([
      supabase.from("profiles").select("id,full_name,role,city,is_verified").eq("id",currentUser.id).maybeSingle(),
      supabase.from("job_posts").select("id,title,category,description,city,work_mode").eq("status","published").order("created_at",{ascending:false}),
      supabase.from("courses").select("id,title,category,description,provider_name,duration").eq("is_published",true).order("created_at",{ascending:false})
    ]);
    if (p.error) setNotice("تعذر تحميل الملف الشخصي: " + p.error.message);
    else setProfile(p.data as Profile|null);
    if (j.error) setNotice("تعذر تحميل الوظائف. راجع إعدادات Data API في Supabase: " + j.error.message);
    else setJobs((j.data || []) as Job[]);
    if (c.error) setNotice("تعذر تحميل الدورات. راجع إعدادات Data API في Supabase: " + c.error.message);
    else setCourses((c.data || []) as Course[]);
  },[supabase]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({data}) => {
      setUser(data.session?.user ?? null);
      if (data.session?.user) void loadData(data.session.user);
    });
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) window.setTimeout(() => void loadData(nextUser),0);
      else { setProfile(null); setJobs([]); setCourses([]); }
    });
    return () => subscription.unsubscribe();
  },[supabase,loadData]);

  async function authSubmit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true); setNotice("");
    try {
      if (mode === "signup") {
        if (role === "professional" && !window.confirm("تأكيد: التسجيل كمحترف متاح للبالغين 18 سنة فأكثر فقط، ولا يتم قبول طلبات العمل قبل مراجعة الهوية والمؤهلات والتحقق الإداري. هل ينطبق ذلك عليك؟")) return;
        const {data,error} = await supabase.auth.signUp({email,password,options:{data:{full_name:name,city,role}}});
        if (error) throw error;
        if (data.session) setNotice("تم إنشاء الحساب وتسجيل الدخول بنجاح.");
        else setNotice("تم إرسال رابط تأكيد إلى بريدك الإلكتروني. افتح الرسالة لتفعيل الحساب ثم سجّل الدخول.");
      } else {
        const {error} = await supabase.auth.signInWithPassword({email,password});
        if (error) throw error;
        setNotice("تم تسجيل الدخول.");
      }
    } catch(err) { setNotice(err instanceof Error ? err.message : "حدث خطأ غير متوقع."); }
    finally { setBusy(false); }
  }

  async function createRequest(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase || !user || !profile) { setNotice("سجّل الدخول أولاً لطلب خدمة."); return; }
    if (!details.trim()) { setNotice("اكتب تفاصيل الخدمة المطلوبة."); return; }
    setBusy(true);
    const {error} = await supabase.from("service_requests").insert({requester_id:user.id,service_type:service,details:details.trim(),city:profile.city || city});
    setBusy(false);
    if (error) setNotice("لم يتم إرسال الطلب: " + error.message);
    else { setDetails(""); setNotice("تم إرسال طلبك وحفظه في قاعدة البيانات."); }
  }

  async function apply(jobId:string) {
    if (!supabase || !user) { setNotice("سجّل الدخول أولاً للتقديم على الوظيفة."); setTab("account"); return; }
    const {error} = await supabase.from("job_applications").insert({job_id:jobId,applicant_id:user.id});
    setNotice(error ? "تعذر إرسال التقديم: " + error.message : "تم إرسال طلب التقديم بنجاح.");
  }

  async function enroll(courseId:string) {
    if (!supabase || !user) { setNotice("سجّل الدخول أولاً للتسجيل في التدريب."); setTab("account"); return; }
    const {error} = await supabase.from("course_enrollments").insert({course_id:courseId,learner_id:user.id});
    setNotice(error ? "تعذر التسجيل: " + error.message : "تم تسجيل اهتمامك بالمسار التدريبي.");
  }

  async function signOut() {
    if (!supabase) return;
    const {error} = await supabase.auth.signOut();
    setNotice(error ? error.message : "تم تسجيل الخروج.");
  }

  if (!supabase) return <main className="app-shell" dir="rtl"><header className="app-header"><a className="app-brand" href="#">م <span>MAHARA</span></a></header><section className="app-panel"><h1>مهارة — فرصتك تبدأ بمهارتك</h1><p>الواجهة جاهزة، لكن ربط قاعدة البيانات لم يكتمل بعد.</p><p>أضف في Vercel متغيري البيئة NEXT_PUBLIC_SUPABASE_URL و NEXT_PUBLIC_SUPABASE_ANON_KEY ثم أعد النشر.</p></section></main>;

  return <main className="app-shell" dir="rtl">
    <header className="app-header"><a className="app-brand" href="#">م <span>MAHARA</span></a><nav><button onClick={()=>setTab("services")}>الخدمات</button><button onClick={()=>setTab("jobs")}>الوظائف</button><button onClick={()=>setTab("academy")}>التدريب</button><button onClick={()=>setTab("account")}>حسابي</button></nav><span className="app-user">{profile?.full_name || user?.email || "أهلاً بك"}</span></header>
    <section className="app-hero"><div><span className="app-kicker">MAHARA • SKILLS & OPPORTUNITIES</span><h1>المهارة الحقيقية<br/>تستحق فرصة حقيقية.</h1><p>اطلب خدمة، اكتشف فرص العمل، وابدأ رحلة تعلّم مهارة جديدة.</p></div><div className="app-hero-card"><b>منظومة مهارة</b><span>الخدمات • الوظائف • التدريب</span><strong>كل مهارة لها فرصة</strong></div></section>
    {notice && <div className="app-notice" role="status">{notice}<button onClick={()=>setNotice("")}>إغلاق</button></div>}
    <section className="app-content">
      {tab==="services" && <div className="app-columns"><div className="app-panel"><h2>اطلب خدمة</h2><p>اكتب احتياجك وحدد المدينة. لا تكتب عنوان منزلك التفصيلي هنا.</p><form onSubmit={createRequest} className="app-form"><label>نوع الخدمة<select value={service} onChange={e=>setService(e.target.value)}><option>كهرباء وسباكة</option><option>صيانة وميكانيكا</option><option>برمجة وتقنية</option><option>محاسبة وتجارة</option><option>أعمال أخرى</option></select></label><label>المدينة<input value={profile?.city || city} onChange={e=>setCity(e.target.value)} /></label><label>تفاصيل الطلب<textarea value={details} onChange={e=>setDetails(e.target.value)} rows={4} placeholder="اشرح الخدمة المطلوبة..." /></label><button className="app-primary" disabled={busy || !user}>{busy?"جارٍ الإرسال...":"إرسال طلب الخدمة"}</button>{!user && <small>يجب تسجيل الدخول قبل إرسال الطلب.</small>}</form></div><div className="app-panel"><h2>كيف تحافظ على سلامتك؟</h2><ul><li>لا تنشر عنوان منزلك أو بياناتك الخاصة.</li><li>التعامل الميداني يكون مع متخصصين بالغين تم التحقق منهم.</li><li>اطلب مساعدة ولي أمرك قبل أي مقابلة أو ترتيب خارج الإنترنت إذا كنت دون 18 سنة.</li><li>لا تدفع أموالاً خارج القنوات الرسمية للمنصة.</li></ul></div></div>}
      {tab==="jobs" && <div><div className="app-section-title"><h2>فرص العمل المنشورة</h2><button onClick={()=>void loadData(user)}>تحديث القائمة</button></div>{jobs.length===0?<div className="app-panel">لا توجد وظائف منشورة حالياً. ستظهر هنا الوظائف التي تضيفها الجهات المعتمدة.</div>:<div className="app-grid">{jobs.map(job=><article className="app-panel" key={job.id}><span className="app-tag">{job.category || "فرصة عمل"}</span><h3>{job.title}</h3><p>{job.description}</p><small>{job.city} • {job.work_mode}</small><button className="app-primary" onClick={()=>void apply(job.id)}>التقديم على الوظيفة</button></article>)}</div>}</div>}
      {tab==="academy" && <div><h2>مسارات التدريب</h2>{courses.length===0?<div className="app-panel">لا توجد دورات منشورة حالياً. سيتم عرض المسارات بعد اعتمادها وإضافتها من الإدارة.</div>:<div className="app-grid">{courses.map(course=><article className="app-panel" key={course.id}><span className="app-tag">{course.category}</span><h3>{course.title}</h3><p>{course.description}</p><small>{course.provider_name} • {course.duration}</small><button className="app-primary" onClick={()=>void enroll(course.id)}>سجّل اهتمامك</button></article>)}</div>}</div>}
      {tab==="account" && <div className="app-columns"><div className="app-panel"><h2>{user?"حسابك":"تسجيل الدخول أو إنشاء حساب"}</h2>{user?<><p>مرحباً {profile?.full_name || user.email}</p><p>نوع الحساب: {profile?.role || "جارٍ التحميل"}</p><p>المدينة: {profile?.city || "غير محددة"}</p><p>حالة التحقق: {profile?.is_verified?"تم التحقق":"لم يتم التحقق بعد"}</p><button className="app-primary" onClick={()=>void signOut()}>تسجيل الخروج</button></>:<form onSubmit={authSubmit} className="app-form"><div className="app-switch"><button type="button" className={mode==="signup"?"selected":""} onClick={()=>setMode("signup")}>إنشاء حساب</button><button type="button" className={mode==="login"?"selected":""} onClick={()=>setMode("login")}>تسجيل الدخول</button></div>{mode==="signup" && <><label>الاسم الكامل<input required value={name} onChange={e=>setName(e.target.value)} /></label><label>نوع الحساب<select value={role} onChange={e=>setRole(e.target.value as typeof role)}><option value="customer">عميل</option><option value="professional">متخصص بالغ (18+)</option><option value="learner">متعلم</option></select></label><label>المدينة<input required value={city} onChange={e=>setCity(e.target.value)} /></label></>}<label>البريد الإلكتروني<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} /></label><label>كلمة المرور<input required type="password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} /></label><button className="app-primary" disabled={busy}>{busy?"جارٍ التنفيذ...":mode==="signup"?"إنشاء الحساب":"تسجيل الدخول"}</button></form>}</div><div className="app-panel"><h2>معلومات مهمة</h2><p>الحسابات والطلبات تُحفظ في قاعدة بيانات مهارة عند اكتمال إعداد الربط.</p><p>حسابات الشركات والإدارة لا تُمنح من التسجيل العام؛ تعتمدها إدارة المنصة بعد المراجعة.</p><p>لا تشارك كلمة المرور أو رموز التأكيد مع أي شخص.</p></div></div>}
    </section>
    <footer className="app-footer">© 2026 MAHARA — منصة تربط المهارات بالفرص.</footer>
  </main>;
}
