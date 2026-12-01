import React,{useRef,useState} from 'react';
import {publicRequest,captchaEnabled,siteKey} from './public-api.js';
import {Turnstile} from './Turnstile.jsx';
import {integrationCopy} from './integration-copy.js';
export function ContactSubmit({lang,data,subject,onSuccess,onEdit,onNew}) {
  const c=integrationCopy[lang],lock=useRef(false);
  const [busy,setBusy]=useState(false),[success,setSuccess]=useState(false),[error,setError]=useState(''),[token,setToken]=useState(''),[reset,setReset]=useState(0);
  async function send(){
    if(lock.current||success)return;
    if(captchaEnabled&&!token){setError(c.captcha);return}
    lock.current=true;setBusy(true);setError('');
    const body={name:data.name.trim(),email:data.email.trim(),subject,message:[data.company.trim(),data.message.trim()].filter(Boolean).join('\n\n'),...(data.phone?.trim()?{phone:data.phone.trim()}:{}),...(captchaEnabled?{captchaToken:token}:{})};
    try {await publicRequest('/contact',{body});setSuccess(true);onSuccess()}
    catch(error){setError(error.status===429?c.rate:c.error)}
    finally{lock.current=false;setBusy(false);setToken('');setReset(value=>value+1)}
  }
  if(success)return <div><p className="contact-send-status" role="status">{c.contactReceived}</p><button className="button gold" onClick={onNew}>{c.back}</button></div>;
  return <div aria-busy={busy}><Turnstile action="contact" onToken={setToken} reset={reset} lang={lang} c={c}/><div className="review-actions"><button className="button gold" disabled={busy||(captchaEnabled&&(!siteKey||!token))} onClick={send}>{busy?c.sending:c.contactSend}</button><button className="text-link" disabled={busy} onClick={onEdit}>{c.back}</button></div>{error&&<p className="contact-send-status" role="alert">{error}</p>}</div>;
}
