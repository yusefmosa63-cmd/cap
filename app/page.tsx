"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft, ArrowUpLeft, BriefcaseBusiness, CheckCircle2, Clock3,
  GraduationCap, Languages, MapPin, Menu, Search, ShieldCheck,
  Star, Wrench, Code2, Calculator, Building2, X
} from "lucide-react";

type Language = "ar" | "en";

const copy = {
  ar: {
    nav: ["الرئيسية", "الخدمات", "الوظائف", "التدريب", "عن مهارة"],
    login: "تسجيل الدخول", join: "انضم إلينا", eyebrow: "مهارتك تستحق فرصة",
    headline: "المهارة الحقيقية\nتستحق فرصة حقيقية.",
    sub: "منصة واحدة تجمع العملاء بالمحترفين، وتفتح أبواب العمل والتدريب لكل صاحب طموح.",
    find: "ابحث عن خدمة أو تخصص...", search: "ابحث الآن",
    trusted: "مساحة واحدة للخدمات والوظائف والتعلم",
    services: "استكشف الخدمات", servicesSub: "اعثر على متخصص مناسب لاحتياجك",
    all: "عرض كل التخصصات", jobs: "فرص عمل مختارة", jobsSub: "فرص جديدة لأصحاب المهارات",
    training: "ابدأ رحلتك المهنية", trainingSub: "اتعلم مهارة مطلوبة، قيّم مستواك، واستعد لسوق العمل.",
    trainingBtn: "اكتشف مسارات التدريب", how: "كيف تعمل مهارة؟",
    steps: ["حدد احتياجك أو هدفك", "تواصل مع الشخص المناسب", "ابدأ العمل أو رحلة التعلم"],
    cta: "فرصتك القادمة تبدأ من هنا", ctaSub: "سجّل اهتمامك وكن جزءًا من مجتمع مهارة.",
    footer: "منصة تربط المهارات بالفرص."
  },
  en: {
    nav: ["Home", "Services", "Jobs", "Academy", "About"],
    login: "Log in", join: "Join us", eyebrow: "Your skills deserve an opportunity",
    headline: "Real skills deserve\nreal opportunities.",
    sub: "One platform connecting clients with professionals while opening doors to jobs and practical learning.",
    find: "Search for a service or skill...", search: "Search",
    trusted: "One place for services, jobs and learning",
    services: "Explore services", servicesSub: "Find the right professional for your needs",
    all: "Explore all categories", jobs: "Featured opportunities", jobsSub: "New opportunities for skilled people",
    training: "Build your career path", trainingSub: "Learn an in-demand skill, validate your abilities and get ready for work.",
    trainingBtn: "Explore learning paths", how: "How MAHARA works",
    steps: ["Choose a service or goal", "Connect with the right person", "Start working or learning"],
    cta: "Your next opportunity starts here", ctaSub: "Register your interest and become part of MAHARA.",
    footer: "Connecting skills with opportunities."
  }
};

const categories = [
  { icon: Wrench, ar: "كهرباء وسباكة", en: "Electrical & Plumbing", descAr: "صيانة وتركيبات منزلية", descEn: "Home repair and installation", color: "blue" },
  { icon: Code2, ar: "برمجة وتقنية", en: "Programming & IT", descAr: "مواقع وتطبيقات ودعم فني", descEn: "Web, apps and technical support", color: "purple" },
  { icon: Calculator, ar: "محاسبة وتجارة", en: "Accounting & Business", descAr: "خدمات مالية وإدارية", descEn: "Finance and business services", color: "green" },
  { icon: Building2, ar: "صيانة وميكانيكا", en: "Maintenance & Mechanics", descAr: "إصلاح وفحص وصيانة", descEn: "Repair, inspection and maintenance", color: "orange" }
];

const opportunities = [
  { type: "تقنية", title: "مطور واجهات ويب", company: "فرصة لدى شركة تقنية", location: "عن بُعد / مصر", mode: "Remote" },
  { type: "حرف ومهن", title: "فني صيانة مبتدئ", company: "فرصة تدريب وتوظيف", location: "السويس، مصر", mode: "On-site" },
  { type: "إدارة", title: "مساعد محاسب", company: "شركة خدمات تجارية", location: "حسب الاتفاق", mode: "Full-time" }
];

export default function Home() {
  const [lang, setLang] = useState<Language>("ar");
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const t = copy[lang];
  const isAr = lang === "ar";

  const filtered = useMemo(() => categories.filter(c =>
    `${c.ar} ${c.en} ${c.descAr} ${c.descEn}`.toLowerCase().includes(query.toLowerCase())
  ), [query]);

  function handleSearch() {
    setNotice(query.trim()
      ? (isAr ? `تم تجهيز البحث عن: ${query}. سيتم ربط النتائج بقاعدة البيانات في المرحلة التالية.` : `Search prepared for: ${query}. Live results will be connected in the next phase.`)
      : (isAr ? "اكتب الخدمة أو التخصص الذي تبحث عنه أولاً." : "Enter a service or skill to search."));
  }

  return (
    <main dir={isAr ? "rtl" : "ltr"}>
      <header className="site-header">
        <div className="nav-wrap container">
          <a className="brand" href="#home" aria-label="MAHARA home">
            <span className="brand-mark">م</span>
            <span><b>MAHARA</b><small>{isAr ? "مهارة" : "SKILLS & OPPORTUNITIES"}</small></span>
          </a>
          <nav className={`main-nav ${mobileOpen ? "open" : ""}`}>
            {t.nav.map((item, i) => <a key={item} href={["#home", "#services", "#jobs", "#academy", "#about"][i]} onClick={() => setMobileOpen(false)}>{item}</a>)}
          </nav>
          <div className="nav-actions">
            <button className="language-btn" onClick={() => setLang(isAr ? "en" : "ar")}><Languages size={17}/>{isAr ? "EN" : "عربي"}</button>
            <button className="login-btn" onClick={() => setNotice(isAr ? "سيتم تفعيل تسجيل الدخول في المرحلة التالية." : "Sign-in will be enabled in the next phase.")}>{t.login}</button>
            <button className="join-btn" onClick={() => setNotice(isAr ? "سيتم فتح التسجيل عند تجهيز نظام الحسابات." : "Registration will open when accounts are ready.")}>{t.join}<ArrowUpLeft size={16}/></button>
            <button className="menu-btn" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X/> : <Menu/>}</button>
          </div>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-glow glow-one"/><div className="hero-glow glow-two"/>
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot"/>{t.eyebrow}</div>
            <h1>{t.headline}</h1>
            <p className="hero-sub">{t.sub}</p>
            <div className="search-panel">
              <Search size={20}/>
              <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSearch()} placeholder={t.find}/>
              <button onClick={handleSearch}>{t.search}<ArrowLeft size={17}/></button>
            </div>
            {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Close"><X size={14}/></button></div>}
            <div className="hero-note"><ShieldCheck size={17}/>{t.trusted}</div>
          </div>
          <div className="hero-visual">
            <div className="visual-card main-visual-card">
              <div className="visual-top"><span className="live-dot"/> MAHARA NETWORK <span className="visual-menu">•••</span></div>
              <div className="visual-title">{isAr ? "فرصتك تبدأ بمهارتك" : "Your skills. Your next step."}</div>
              <div className="visual-stats">
                <div><b>04</b><span>{isAr ? "مجالات رئيسية" : "Key fields"}</span></div>
                <div><b>03</b><span>{isAr ? "مسارات للانطلاق" : "Ways to grow"}</span></div>
                <div><b>02</b><span>{isAr ? "لغتان" : "Languages"}</span></div>
              </div>
              <div className="visual-progress"><span/></div>
              <div className="visual-foot"><span><CheckCircle2 size={15}/> {isAr ? "منظومة فرص متكاملة" : "An opportunity ecosystem"}</span><span>01 / 04</span></div>
            </div>
            <div className="float-card float-top"><span className="float-icon blue"><BriefcaseBusiness size={19}/></span><span><b>{isAr ? "فرص عمل" : "Job opportunities"}</b><small>{isAr ? "اكتشف فرصتك التالية" : "Find your next role"}</small></span><ArrowUpLeft size={16}/></div>
            <div className="float-card float-bottom"><span className="float-icon green"><GraduationCap size={20}/></span><span><b>{isAr ? "تعلّم وتطوّر" : "Learn & grow"}</b><small>{isAr ? "مهارات مطلوبة في السوق" : "In-demand skills"}</small></span><Star size={16} className="gold-star"/></div>
            <div className="visual-orbit orbit-one"/><div className="visual-orbit orbit-two"/>
          </div>
        </div>
        <div className="container hero-bottom"><span/><p>{isAr ? "المهارات موجودة. إحنا بنوصلها بالفرص." : "Skills are everywhere. We connect them to opportunity."}</p><span/></div>
      </section>

      <section className="section container" id="services">
        <div className="section-heading"><div><span className="section-kicker">01 / {isAr ? "الخدمات" : "SERVICES"}</span><h2>{t.services}</h2><p>{t.servicesSub}</p></div><a href="#services">{t.all}<ArrowLeft size={16}/></a></div>
        <div className="category-grid">
          {(query ? filtered : categories).map((c) => {
            const Icon = c.icon;
            return <button className="category-card" key={c.en} onClick={() => setNotice(isAr ? `اخترت تخصص: ${c.ar}. سيتم فتح نتائج المتخصصين بعد توصيل قاعدة البيانات.` : `Selected: ${c.en}. Professional listings will be connected next.`)}>
              <span className={`category-icon ${c.color}`}><Icon size={24}/></span>
              <span className="category-title">{isAr ? c.ar : c.en}</span>
              <span className="category-desc">{isAr ? c.descAr : c.descEn}</span>
              <span className="card-arrow"><ArrowUpLeft size={17}/></span>
            </button>;
          })}
          {query && filtered.length === 0 && <div className="empty-state">{isAr ? "لا توجد تخصصات مطابقة في التصنيفات التجريبية." : "No matching demo categories found."}</div>}
        </div>
      </section>

      <section className="jobs-section" id="jobs">
        <div className="container">
          <div className="section-heading"><div><span className="section-kicker">02 / {isAr ? "الوظائف" : "CAREER OPPORTUNITIES"}</span><h2>{t.jobs}</h2><p>{t.jobsSub}</p></div><a href="#jobs">{isAr ? "كل الوظائف" : "All jobs"}<ArrowLeft size={16}/></a></div>
          <div className="jobs-grid">
            {opportunities.map((job, i) => <article className="job-card" key={job.title}>
              <div className="job-card-top"><span className={`job-symbol job-${i}`}><BriefcaseBusiness size={20}/></span><span className="job-type">{job.type}</span></div>
              <h3>{job.title}</h3><p>{job.company}</p>
              <div className="job-meta"><span><MapPin size={15}/>{job.location}</span><span><Clock3 size={15}/>{job.mode}</span></div>
              <button onClick={() => setNotice(isAr ? "التقديم على الوظائف سيتم تفعيله بعد إنشاء الحسابات ونظام الطلبات." : "Job applications will be enabled with accounts and applications.")}>{isAr ? "تفاصيل الفرصة" : "View opportunity"}<ArrowLeft size={16}/></button>
            </article>)}
          </div>
          <p className="demo-disclaimer"><ShieldCheck size={15}/>{isAr ? "هذه فرص توضيحية للتصميم وليست إعلانات توظيف فعلية." : "These are illustrative demo listings, not live job vacancies."}</p>
        </div>
      </section>

      <section className="academy-section container" id="academy">
        <div className="academy-copy"><span className="section-kicker">03 / MAHARA ACADEMY</span><h2>{t.training}</h2><p>{t.trainingSub}</p><button className="primary-button" onClick={() => setNotice(isAr ? "سيتم إضافة مسارات التدريب والشركاء في المرحلة الرابعة." : "Training paths and partners will be added in phase four.")}>{t.trainingBtn}<ArrowLeft size={17}/></button></div>
        <div className="academy-steps">{t.steps.map((step, i) => <div className="academy-step" key={step}><span>0{i+1}</span><b>{step}</b><CheckCircle2 size={19}/></div>)}</div>
      </section>

      <section className="how-section" id="about"><div className="container"><span className="section-kicker">04 / THE MAHARA WAY</span><h2>{t.how}</h2><div className="how-grid">{t.steps.map((step, i) => <div className="how-item" key={step}><span>0{i+1}</span><h3>{step}</h3><div className="how-line"/></div>)}</div></div></section>

      <section className="cta-section container"><div><span className="section-kicker">YOUR NEXT STEP</span><h2>{t.cta}</h2><p>{t.ctaSub}</p></div><button onClick={() => setNotice(isAr ? "سيتم تفعيل التسجيل في مرحلة بناء الحسابات." : "Registration will be enabled in the accounts phase.")}>{t.join}<ArrowLeft size={18}/></button></section>
      <footer className="footer"><div className="container footer-inner"><a className="brand footer-brand" href="#home"><span className="brand-mark">م</span><span><b>MAHARA</b><small>SKILLS & OPPORTUNITIES</small></span></a><p>{t.footer}</p><span>© 2026 MAHARA. All rights reserved.</span></div></footer>
    </main>
  );
}
