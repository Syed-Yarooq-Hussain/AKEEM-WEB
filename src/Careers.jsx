import React,{useEffect,useRef,useState} from 'react';
import {publicRequest,isJobId,validCV,captchaEnabled,siteKey} from './public-api.js';
import {integrationCopy} from './integration-copy.js';
import {Turnstile} from './Turnstile.jsx';
import './careers.css';

export function ApplicationForm({jobId,lang}) {
  const c=integrationCopy[lang],lock=useRef(false);
  const [busy,setBusy]=useState(false),[feedback,setFeedback]=useState(''),[success,setSuccess]=useState(false),[token,setToken]=useState(''),[reset,setReset]=useState(0),[closed,setClosed]=useState(false);
  async function submit(event) {
    event.preventDefault();if(lock.current)return;
    const form=event.currentTarget, values=new FormData(form);
    if(!validCV(values.get('cv'))){setFeedback(c.fileError);return}
    if(captchaEnabled&&!token){setFeedback(c.captcha);return}
    for(const field of ['applicantName','email','phone','coverLetter']) {
      const value=values.get(field).trim();
      if(!value&&['applicantName','email'].includes(field)){setFeedback(c.error);return}
      if(value)values.set(field,value);else values.delete(field);
    }
    if(captchaEnabled)values.set('captchaToken',token);
    lock.current=true;setBusy(true);setFeedback('');setSuccess(false);
    try {await publicRequest(`/jobs/${jobId}/apply`,{body:values});form.reset();setSuccess(true);setFeedback(c.received)}
    catch(error){if([404,410].includes(error.status))setClosed(true);setFeedback([404,410].includes(error.status)?c.missing:error.status===429?c.rate:c.error)}
    finally{lock.current=false;setBusy(false);setToken('');setReset(value=>value+1)}
  }
  return <section className="application contact"><h2>{c.apply}</h2><form onSubmit={submit} aria-busy={busy}>
    <fieldset disabled={busy||closed||success}>
      <label>{c.name}<input name="applicantName" required maxLength={120} autoComplete="name"/></label>
      <label>{c.email}<input name="email" type="email" required maxLength={254} autoComplete="email"/></label>
      <label>{c.phone}<input name="phone" type="tel" maxLength={40} autoComplete="tel"/></label>
      <label>{c.letter}<textarea name="coverLetter" maxLength={10000} rows={5}/></label>
      <label>{c.cv}<input name="cv" type="file" required accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={event=>{event.target.setCustomValidity(validCV(event.target.files[0])?'':c.fileError);setFeedback('')}}/></label>
      <p className="application-privacy">{c.privacy}</p>
      <Turnstile action="apply" onToken={setToken} reset={reset} lang={lang} c={c}/>
      <button className="button gold" disabled={busy||closed||success||(captchaEnabled&&(!siteKey||!token))}>{busy?c.sending:c.send}</button>
    </fieldset>
    {feedback&&<p role={success?'status':'alert'}>{feedback}</p>}
  </form></section>;
}

export function Careers({lang}) {
  const c=integrationCopy[lang], parts=window.location.pathname.replace(/\/+$/,'').split('/'),jobId=parts[2];
  const [page,setPage]=useState(()=>Math.max(1,Math.min(100000,Number.parseInt(new URLSearchParams(location.search).get('page'),10)||1)));
  const [state,setState]=useState({loading:true}),[attempt,setAttempt]=useState(0);
  useEffect(()=>{
    document.title=`${c.careers} · Akeem Group Ltd`;
    const controller=new AbortController();let active=true;setState({loading:true});
    if((jobId&&!isJobId(jobId))||parts.length>3){setState({missing:true});return()=>controller.abort()}
    publicRequest(jobId?`/jobs/${jobId}`:`/jobs?page=${page}&limit=20`,{signal:controller.signal}).then(result=>{
      if(!active)return;
      if(jobId){
        if(!isJobId(result?.id)||result.id!==jobId||typeof result.title!=='string')throw new Error('Invalid job response');
        if(result.status!=='Published'||(result.expiresAt&&new Date(result.expiresAt)<=new Date()))setState({missing:true});
        else setState({job:result});
      }else{
        if(!Array.isArray(result?.data)||!Number.isInteger(result.total)||!Number.isInteger(result.limit)||result.limit<1||result.data.some(job=>!isJobId(job.id)||typeof job.title!=='string'))throw new Error('Invalid jobs response');
        setState({listing:result});
      }
    }).catch(error=>{if(active)setState([404,410].includes(error.status)?{missing:true}:{error:true})});
    return()=>{active=false;controller.abort()};
  },[jobId,page,attempt,lang]);
  function changePage(value){setPage(value);const url=new URL(location.href);url.searchParams.set('page',value);history.replaceState(null,'',url);window.scrollTo({top:0,behavior:'instant'})}
  const job=state.job;
  return <main id="main" className="careers-page"><section className="careers-heading"><div className="container"><p className="section-label">AKEEM GROUP LTD</p><h1>{c.careers}</h1><p>{c.intro}</p></div></section><div className="container careers-content">
    {jobId&&<a className="text-link" href="/careers">{c.back} · {c.careers}</a>}
    {state.loading&&<p role="status">{c.loading}</p>}
    {state.missing&&<p role="status">{c.missing}</p>}
    {state.error&&<div role="alert"><p>{c.error}</p><button className="button gold" onClick={()=>setAttempt(value=>value+1)}>{c.retry}</button></div>}
    {state.listing&&<>{state.listing.data.length===0?<p role="status">{c.empty}</p>:<div className="jobs-grid">{state.listing.data.map(item=><article className="job-card" key={item.id}><p className="section-label">{item.department}</p><h2>{item.title}</h2><p>{[item.location,item.employmentType].filter(Boolean).join(' · ')}</p><a className="text-link" href={`/careers/${item.id}`}>{c.details}</a></article>)}</div>}
    {(state.listing.total>state.listing.limit||page>1)&&<div className="jobs-pagination"><button className="button gold" disabled={page===1} onClick={()=>changePage(page-1)}>{c.back}</button><span>{page} / {Math.max(1,Math.ceil(state.listing.total/state.listing.limit))}</span><button className="button gold" disabled={page*state.listing.limit>=state.listing.total} onClick={()=>changePage(page+1)}>{c.next}</button></div>}</>}
    {job&&<><article className="job-detail"><p className="section-label">{job.department}</p><h2>{job.title}</h2><p>{[job.location,job.employmentType].filter(Boolean).join(' · ')}</p><p className="job-description">{job.description}</p>{job.requirements&&<><h3>{c.requirements}</h3><p className="job-description">{job.requirements}</p></>}{job.salaryRange&&<p>{c.salary}: {job.salaryRange}</p>}</article><ApplicationForm key={job.id} jobId={job.id} lang={lang}/></>}
  </div></main>;
}
