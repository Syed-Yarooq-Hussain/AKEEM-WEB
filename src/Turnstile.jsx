import React, {useEffect, useRef, useState} from 'react';
import {captchaEnabled,siteKey} from './public-api.js';
let loading;
function load() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!loading) loading = new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async=true;
    script.onload=()=>resolve(window.turnstile);
    script.onerror=()=>{script.remove();loading=null;reject(new Error('CAPTCHA unavailable'));};
    document.head.appendChild(script);
  });
  return loading;
}
export function Turnstile({action,onToken,reset,lang,c}) {
  const ref=useRef(null),callback=useRef(onToken); callback.current=onToken;
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    callback.current(''); setFailed(false);
    if (!captchaEnabled || !siteKey) return;
    let active=true,widget,api;
    const timeout=setTimeout(()=>{if(active)setFailed(true)},15000);
    load().then(value=>{if(!active)return;api=value;clearTimeout(timeout);widget=api.render(ref.current,{
      sitekey:siteKey, action,language:lang,theme:'dark',size:'flexible',
      callback:token=>{setFailed(false);callback.current(token)},
      'expired-callback':()=>callback.current(''),
      'error-callback':()=>{callback.current('');setFailed(true)},
    })}).catch(()=>{if(active)setFailed(true)});
    return()=>{active=false;clearTimeout(timeout);if(widget!==undefined)api.remove(widget)};
  },[action,reset,lang]);
  if (!captchaEnabled)return null;
  return <div className="captcha-wrap"><div ref={ref}/>{(!siteKey||failed)&&<p role="alert">{c.captchaError}</p>}</div>;
}
