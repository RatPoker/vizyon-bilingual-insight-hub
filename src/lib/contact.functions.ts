import { createServerFn } from '@tanstack/react-start';
import {getRequestIP,setResponseHeader} from '@tanstack/react-start/server';
import {contactRequestSchema,type IntakeResult} from './contact-schema';
export const getContactProof=createServerFn({method:'GET'}).handler(async()=>{
 setResponseHeader('Cache-Control','no-store');
 const key=process.env['LOVABLE_API_KEY'];if(!key)return {proof:''};
 const {issueProof}=await import('./contact-security.server');return {proof:issueProof(key)};
});
export const submitContact=createServerFn({method:'POST'}).inputValidator(contactRequestSchema).handler(async({data}):Promise<IntakeResult>=>{
 setResponseHeader('Cache-Control','no-store');
 const key=process.env['LOVABLE_API_KEY'];if(!key)return {ok:false,code:'unavailable'};
 const {verifyProof,intakeHash}=await import('./contact-security.server');
 const requestId=verifyProof(data.proof,key);if(!requestId)return {ok:false,code:'verification'};
 // Do not trust browser-provided forwarded headers. Unknown origins share a conservative bucket.
 const origin=getRequestIP()??'unknown-origin';
 const {proof,...contact}=data;
 const fingerprint=intakeHash(JSON.stringify([contact.email,contact.name,contact.business_name,contact.whatsapp,contact.service,contact.message,contact.language]),key);
 const {processContact}=await import('./contact-intake');
 return processContact(contact,{
 save:async()=>{const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data:result,error}=await supabaseAdmin.rpc('accept_contact',{p_origin:intakeHash(origin,key),p_fingerprint:fingerprint,p_request_id:requestId,p_contact:contact});
 if(error)return {ok:false,code:'unavailable'};
 if(!result||typeof result!=='object'||Array.isArray(result))return {ok:false,code:'unavailable'};
 return {ok:result['ok']===true,...(typeof result['code']==='string'?{code:result['code']}:{}),...(result['duplicate']===true?{duplicate:true}:{}),...(typeof result['id']==='string'?{id:result['id']}:{}),...(typeof result['retryAfter']==='number'?{retryAfter:result['retryAfter']}: {})};},
 notify:async(id)=>{const {notifyOwner}=await import('@lovable.dev/email-js');await notifyOwner({subject:'VIZYON — New business enquiry',text:`Name: ${contact.name}\nBusiness: ${contact.business_name}\nEmail: ${contact.email}\nWhatsApp: ${contact.whatsapp}\nService: ${contact.service}\n\n${contact.message}`,replyTo:contact.email},{apiKey:key,idempotencyKey:`contact-${id}`});}
 });
});
