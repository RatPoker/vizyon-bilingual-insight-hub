import { createServerFn } from '@tanstack/react-start';
import { contactSchema } from './contact-schema';
export const submitContact=createServerFn({method:'POST'}).inputValidator(contactSchema).handler(async({data})=>{
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const id=crypto.randomUUID();
 const {error}=await supabaseAdmin.from('contact_submissions').insert({id,...data});
 if(error) return {ok:false};
 if(!data.trap){
 const {notifyOwner}=await import('@lovable.dev/email-js');
 const result=await notifyOwner({subject:'VIZYON — New business enquiry',text:`Name: ${data.name}\nBusiness: ${data.business_name}\nEmail: ${data.email}\nWhatsApp: ${data.whatsapp}\nService: ${data.service}\n\n${data.message}`,replyTo:data.email},{apiKey:process.env['LOVABLE_API_KEY'],idempotencyKey:`contact-${id}`});
 console.log('owner notification',JSON.stringify(result));
 }
 return {ok:true};
});
