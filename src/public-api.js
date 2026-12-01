export const API_URL = (import.meta.env.VITE_API_URL || 'https://api.akeem-group.com/api').replace(/\/+$/, '');
const root = `${API_URL}/public/websites/akeem-group`;
export const captchaEnabled = import.meta.env.VITE_CAPTCHA_ENABLED !== 'false';
export const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';
export const isJobId = value => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value || '');
export async function publicRequest(path, {body, signal} = {}) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort, {once:true});
  if (signal?.aborted) controller.abort();
  const timeout = setTimeout(abort, 20000);
  try {
    const response = await fetch(root + path, {
      method: body ? 'POST' : 'GET', signal: controller.signal,
      ...(body ? {body: body instanceof FormData ? body : JSON.stringify(body),
        ...(body instanceof FormData ? {} : {headers: {'Content-Type':'application/json'}})} : {}),
    });
    if (!response.ok) throw Object.assign(new Error('API request failed'), {status:response.status});
    if (body && response.status !== 201) throw new Error('Unexpected submission response');
    return response.status === 204 ? null : await response.json();
  } finally {clearTimeout(timeout);signal?.removeEventListener('abort', abort);}
}
export function validCV(file) {
  if (!file || !file.size || file.size > 5 * 1024 * 1024) return false;
  const extension = file.name.split('.').pop().toLowerCase();
  const mime = {pdf:'application/pdf',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
  return !!mime[extension] && (!file.type || file.type === mime[extension]);
}
