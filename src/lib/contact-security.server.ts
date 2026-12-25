import {createHmac,timingSafeEqual} from 'node:crypto';
export const MIN_FORM_AGE_MS=2000;
export const MAX_FORM_AGE_MS=2*60*60*1000;
function sign(value:string,key:string){return createHmac('sha256',key).update(value).digest('hex');}
export function issueProof(key:string,now=Date.now()){const payload=`${now}.${crypto.randomUUID()}`;return `${payload}.${sign(payload,key)}`;}
export function verifyProof(proof:string,key:string,now=Date.now()):string|null {
 const [stamp,id,signature,...extra]=proof.split('.');
 if(extra.length||!stamp||!id||!signature||!/^\d{13}$/.test(stamp)||!/^[a-f0-9-]{36}$/.test(id)||!/^[a-f0-9]{64}$/.test(signature))return null;
 const age=now-Number(stamp);if(age<MIN_FORM_AGE_MS||age>MAX_FORM_AGE_MS)return null;
 const expected=sign(`${stamp}.${id}`,key);
 return timingSafeEqual(Buffer.from(signature),Buffer.from(expected))?id:null;
}
export function intakeHash(value:string,key:string){return sign(value,key);}
