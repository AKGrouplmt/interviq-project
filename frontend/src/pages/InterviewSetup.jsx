import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, BrainCircuit, BriefcaseBusiness, CheckCircle2, CloudUpload, FileText, X, Sparkles, Code2, MessagesSquare, Layers3, LoaderCircle, ShieldCheck } from "lucide-react";
import AppLayout from "../components/AppLayout";
import { analyzeResume, generateInterviewQuestion } from "../services/api";

const roles = ["Python Developer","Java Developer","React Developer","Full Stack Developer","Data Analyst","Software Engineer","Other"];

export default function InterviewSetup() {
  const navigate = useNavigate();
  const location = useLocation();
  const fileRef = useRef(null);
  const [role,setRole] = useState("Python Developer");
  const [customRole,setCustomRole] = useState("");
  const [experience,setExperience] = useState("Fresher");
  const [difficulty,setDifficulty] = useState("Medium");
  const [interviewType,setInterviewType] = useState(location.state?.interviewType || "Technical");
  const [resume,setResume] = useState(null);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");
  const [dragging,setDragging] = useState(false);

  const chooseFile = (file) => {
    setError("");
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload your resume as a PDF file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Your PDF must be smaller than 5 MB.");
      return;
    }
    setResume(file);
  };

  const start = async (event) => {
    event.preventDefault();
    setError("");
    const selectedRole = role === "Other" ? customRole.trim() : role;
    if (!selectedRole) { setError("Please enter your target job role."); return; }
    setLoading(true);
    try {
      let resumeProfile = null;
      if (resume) {
        resumeProfile = await analyzeResume(resume);
      }
      const result = await generateInterviewQuestion({
        role: selectedRole,
        difficulty,
        previous_questions: [],
        interview_type: interviewType,
        experience,
        resume_profile: resumeProfile?.resume_profile || resumeProfile?.summary || null,
      });
      if (!result?.question) throw new Error("The backend did not return an interview question.");
      navigate("/interview",{state:{role:selectedRole,experience,difficulty,interviewType,question:result.question,resumeName:resume?.name || null,resumeProfile}});
    } catch (err) {
      setError(err.message || "Unable to start your interview. Please try again.");
    } finally { setLoading(false); }
  };

  return <AppLayout title="Interview setup" subtitle="A few details help us shape a practice session around you.">
    <button onClick={() => navigate("/")} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#5143a0]"><ArrowLeft size={16}/> Back to overview</button>
    <div className="mb-7 max-w-3xl"><div className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1.5 text-[11px] font-bold tracking-[.14em] text-[#5143a0]"><Sparkles size={13}/> PERSONALIZED PRACTICE</div><h2 className="mt-3 font-['Manrope'] text-3xl font-extrabold tracking-tight text-[#20233a] sm:text-4xl">Let’s prepare you for the role.</h2><p className="mt-2 text-sm leading-6 text-slate-500">Set your preferences and optionally add your resume for a more relevant practice session.</p></div>
    <form onSubmit={start} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
      <div className="space-y-5">
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(27,31,59,.04)] sm:p-7">
          <div className="mb-6 flex items-center gap-3"><span className="rounded-xl bg-violet-100 p-2.5 text-[#5143a0]"><BriefcaseBusiness size={20}/></span><div><h3 className="font-['Manrope'] font-extrabold">Professional details</h3><p className="text-xs text-slate-500">What opportunity are you preparing for?</p></div></div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-semibold text-slate-700">Target job role<select value={role} onChange={e=>setRole(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100">{roles.map(r=><option key={r}>{r}</option>)}</select></label>
            <label className="text-sm font-semibold text-slate-700">Experience level<select value={experience} onChange={e=>setExperience(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100">{["Fresher","0-2 Years","2-5 Years","5+ Years"].map(x=><option key={x}>{x}</option>)}</select></label>
          </div>
          {role==="Other" && <label className="mt-5 block text-sm font-semibold text-slate-700">Enter your job role<input value={customRole} onChange={e=>setCustomRole(e.target.value)} placeholder="e.g. Machine Learning Engineer" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-normal outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"/></label>}
        </section>
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(27,31,59,.04)] sm:p-7">
          <div className="mb-5 flex items-center gap-3"><span className="rounded-xl bg-sky-100 p-2.5 text-sky-700"><BrainCircuit size={20}/></span><div><h3 className="font-['Manrope'] font-extrabold">Interview preferences</h3><p className="text-xs text-slate-500">Choose your practice style.</p></div></div>
          <p className="mb-2 text-sm font-semibold text-slate-700">Difficulty</p><div className="grid grid-cols-3 gap-2">{["Easy","Medium","Hard"].map((x,i)=><button type="button" key={x} onClick={()=>setDifficulty(x)} className={`rounded-xl border px-3 py-3 text-left transition ${difficulty===x?"border-[#6658bd] bg-violet-50 ring-2 ring-violet-100":"border-slate-200 hover:border-violet-200"}`}><strong className="block text-sm">{x}</strong><span className="mt-1 block text-[11px] text-slate-500">{["Beginner","Intermediate","Advanced"][i]}</span></button>)}</div>
          <p className="mb-2 mt-6 text-sm font-semibold text-slate-700">Interview format</p><div className="grid gap-2 sm:grid-cols-3">{[{id:"Technical",desc:"Coding and concepts",Icon:Code2},{id:"HR",desc:"Behavioral skills",Icon:MessagesSquare},{id:"Mixed",desc:"A bit of everything",Icon:Layers3}].map(({id,desc,Icon})=><button type="button" key={id} onClick={()=>setInterviewType(id)} className={`rounded-xl border p-3 text-left transition ${interviewType===id?"border-[#6658bd] bg-violet-50 ring-2 ring-violet-100":"border-slate-200 hover:border-violet-200"}`}><Icon size={19} className={interviewType===id?"text-[#5143a0]":"text-slate-400"}/><strong className="mt-2 block text-sm">{id}</strong><span className="mt-1 block text-[11px] text-slate-500">{desc}</span></button>)}</div>
        </section>
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(27,31,59,.04)] sm:p-7">
          <div className="mb-5 flex items-center gap-3"><span className="rounded-xl bg-emerald-100 p-2.5 text-emerald-700"><FileText size={20}/></span><div><h3 className="font-['Manrope'] font-extrabold">Add your resume <span className="ml-1 text-xs font-medium text-slate-400">Optional</span></h3><p className="text-xs text-slate-500">Help INTERVIQ understand your skills and experience.</p></div></div>
          <input ref={fileRef} type="file" accept=".pdf,application/pdf" className="hidden" onChange={e=>chooseFile(e.target.files?.[0])}/>
          {!resume ? <button type="button" onClick={()=>fileRef.current?.click()} onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);chooseFile(e.dataTransfer.files?.[0])}} className={`flex w-full flex-col items-center rounded-2xl border-2 border-dashed px-5 py-9 text-center transition ${dragging?"border-violet-500 bg-violet-50":"border-slate-200 bg-slate-50/70 hover:border-violet-300 hover:bg-violet-50/50"}`}><span className="rounded-2xl bg-white p-3 text-[#5143a0] shadow-sm"><CloudUpload size={25}/></span><strong className="mt-3 text-sm text-slate-700">Drop your resume here or browse</strong><span className="mt-1 text-xs text-slate-400">PDF format · Maximum file size 5 MB</span></button> : <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4"><span className="rounded-lg bg-white p-2 text-emerald-700"><FileText size={21}/></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-700">{resume.name}</p><p className="text-xs text-slate-500">{(resume.size/1024/1024).toFixed(2)} MB · Ready to upload</p></div><CheckCircle2 className="shrink-0 text-emerald-600" size={19}/><button type="button" aria-label="Remove resume" onClick={()=>{setResume(null);if(fileRef.current)fileRef.current.value="";}} className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-rose-600"><X size={17}/></button></div>}
          <div className="mt-3 flex items-start gap-2 text-[11px] leading-5 text-slate-400"><ShieldCheck size={14} className="mt-0.5 shrink-0"/>Your resume is used to personalize this practice session. Upload only a document you are comfortable sharing with your application.</div>
        </section>
        {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
        <button disabled={loading} type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5143a0] to-[#7768d8] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:translate-y-0">{loading?<><LoaderCircle size={18} className="animate-spin"/>{resume?"Analyzing resume and preparing interview...":"Preparing your interview..."}</>:<>Start interview <ArrowRight size={18}/></>}</button>
      </div>
      <aside className="rounded-2xl bg-[#202344] p-6 text-white shadow-xl shadow-indigo-100 xl:sticky xl:top-8"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-violet-200"><Sparkles size={25}/></div><p className="mt-5 text-[10px] font-bold tracking-[.2em] text-violet-200">YOUR AI INTERVIEW COACH</p><h3 className="mt-2 font-['Manrope'] text-2xl font-extrabold">Practice with a purpose.</h3><p className="mt-3 text-sm leading-6 text-indigo-100/70">Your session is shaped around the role, experience and preferences you choose.</p><div className="mt-7 space-y-5">{[{title:"Role-focused questions",desc:"Practice topics relevant to your target role."},{title:"Resume-aware practice",desc:"Use your resume to make questions more relevant."},{title:"Build interview confidence",desc:"Get comfortable explaining your skills."}].map(x=><div key={x.title} className="flex gap-3"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-violet-300"/><div><strong className="text-sm">{x.title}</strong><p className="mt-1 text-xs leading-5 text-indigo-100/60">{x.desc}</p></div></div>)}</div></aside>
    </form>
  </AppLayout>;
}
