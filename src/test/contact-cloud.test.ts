import {describe,it,expect} from 'vitest';
import {createClient} from '@supabase/supabase-js';
import {randomUUID,createHash} from 'node:crypto';
const enabled=process.env['VIZYON_CLOUD_TESTS']==='1';
describe.skipIf(!enabled)('Live Cloud contact protection',()=>{
 const client=()=>createClient(process.env['SUPABASE_URL']!,process.env['SUPABASE_SERVICE_ROLE_KEY']!,{auth:{persistSession:false,autoRefreshToken:false}});
 const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
 it('allows five attempts and blocks the sixth across separate requests',async()=>{
 const c=client();const origin=hash(randomUUID());
 for(let n=0;n<6;n++){const {data,error}=await c.rpc('accept_contact',{p_origin:origin,p_fingerprint:hash(randomUUID()),p_request_id:randomUUID(),p_contact:{trap:'qa-bot'}});expect(error).toBeNull();expect(data['code']).toBe(n<5?'verification':'rate_limited');}
 });
 it('deduplicates simultaneous identical requests and preserves a single row',async()=>{
 const c=client();const origin=hash(randomUUID());const fingerprint=hash(randomUUID());const request=randomUUID();const contact={name:'V11 Cloud QA',business_name:'Verification Only',email:'vizyon-cloud-qa@example.com',whatsapp:'',service:'Automation',message:'V1.1 live protection test, please disregard.',language:'en',consent:true,trap:''};
 const args={p_origin:origin,p_fingerprint:fingerprint,p_request_id:request,p_contact:contact};
 const results=await Promise.all([c.rpc('accept_contact',args),c.rpc('accept_contact',args)]);results.forEach(r=>{expect(r.error).toBeNull();expect(r.data['ok']).toBe(true);});expect(results.filter(r=>r.data['duplicate']===true)).toHaveLength(1);
 const {data,error}=await c.from('contact_submissions').select('id').eq('request_id',request);expect(error).toBeNull();expect(data).toHaveLength(1);
 });
 it('denies public reads and writes',async()=>{
 const c=createClient(process.env['SUPABASE_URL']!,process.env['SUPABASE_PUBLISHABLE_KEY']!,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);headers.delete('Authorization');headers.set('apikey',process.env['SUPABASE_PUBLISHABLE_KEY']!);return fetch(input,{...init,headers});}}});
 expect((await c.from('contact_submissions').select('id')).error).not.toBeNull();expect((await c.rpc('accept_contact',{p_origin:hash('public'),p_fingerprint:hash('public'),p_request_id:randomUUID(),p_contact:{}})).error).not.toBeNull();
 });
});
