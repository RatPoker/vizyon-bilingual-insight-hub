import {describe,it,expect,vi} from 'vitest';
import {diagnosticResult,diagnosticExplanation,quizMessage,answerSummary} from '@/lib/diagnostic';
import {contactSchema} from '@/lib/contact-schema';
import {issueProof,verifyProof,intakeHash,MIN_FORM_AGE_MS,MAX_FORM_AGE_MS} from '@/lib/contact-security.server';
import {processContact} from '@/lib/contact-intake';
import {whatsappUrl,SITE_URL} from '@/data/business';
import {localeHead} from '@/data/copy';
const valid={name:'Test Contact',business_name:'Test Company',email:'test@example.com',whatsapp:'',service:'Automation' as const,message:'Business enquiry test',language:'en' as const,consent:true as const,trap:''};
describe('Diagnostic V1.1',()=>{
 it('recommends management for hosting and maintenance',()=>expect(diagnosticResult([[2],[8],[0],[5],[1],[1]]).category).toBe(2));
 it('combines multiple needs without dropping answers',()=>{const result=diagnosticResult([[0],[0,2,4],[1],[2],[2],[1]]);expect(result.category).toBe(1);expect(result.needs).toEqual([0,2,4]);});
 it('flags incomplete answers',()=>expect(diagnosticResult([]).incomplete).toBe(true));
 it('ignores out-of-range and malformed indices',()=>expect(diagnosticResult([[999],[-1,NaN],[],[],[],[]]).needs).toEqual([]));
 it('flags contradictory uncertainty and specific needs',()=>expect(diagnosticResult([[0],[0,7],[0],[1],[1],[1]]).contradictory).toBe(true));
 it('flags a tied recommendation',()=>expect(diagnosticResult([]).tied).toBe(true));
 it('uses website status, not only needs',()=>expect(diagnosticResult([[6],[7],[1],[5],[5],[1]]).category).toBe(0));
 it('keeps a small budget from excluding custom needs',()=>expect(diagnosticResult([[5],[6],[0],[3],[0],[0]]).category).toBe(3));
 it('exposes urgency and investment context',()=>{const result=diagnosticResult([[0],[0],[1],[0],[2],[0]]);expect(result.urgency).toBe(0);expect(result.budget).toBe(2);});
 it('explains contradictory answers and human review',()=>expect(diagnosticExplanation('pt-BR',[[0],[0,7],[0],[1],[1],[1]]).join(' ')).toContain('avaliação humana'));
 it('includes recommendation and introduction in localized message',()=>{const msg=quizMessage('pt-BR',[[0],[8],[0],[5],[1],[1]],'Gestão Digital','Sou Ana');expect(msg).toContain('Recomendação inicial: Gestão Digital');expect(msg).toContain('Sou Ana');expect(msg).toContain('Manutenção, hospedagem e acompanhamento');});
 it('labels incomplete summaries without undefined values',()=>expect(answerSummary('en',[])).toContain('Not answered'));
});
describe('Contact rules V1.1',()=>{
 it('normalizes names and email',()=>{const parsed=contactSchema.parse({...valid,name:'  Ａna\u200B Silva  ',email:' TEST@EXAMPLE.COM '});expect(parsed.name).toBe('Ana Silva');expect(parsed.email).toBe('test@example.com');});
 for(const [field,max] of [['name',100],['business_name',150],['email',254],['whatsapp',30],['message',5000],['trap',200]] as const){it(`rejects excess characters in ${field}`,()=>expect(contactSchema.safeParse({...valid,[field]:'x'.repeat(max+1)}).success).toBe(false));}
 it('does not store without consent',()=>expect(contactSchema.safeParse({...valid,consent:false}).success).toBe(false));
 it('rejects an unknown service',()=>expect(contactSchema.safeParse({...valid,service:'Anything'}).success).toBe(false));
 it('handles storage failure without notifying',async()=>{const notify=vi.fn();expect(await processContact(valid,{save:async()=>{throw Error('internal credentials');},notify})).toEqual({ok:false,code:'unavailable'});expect(notify).not.toHaveBeenCalled();});
 it('does not email duplicate enquiries',async()=>{const notify=vi.fn();expect(await processContact(valid,{save:async()=>({ok:true,duplicate:true}),notify})).toEqual({ok:true,duplicate:true});expect(notify).not.toHaveBeenCalled();});
 it('keeps the stored enquiry successful when notification fails',async()=>{vi.spyOn(console,'error').mockImplementation(()=>{});expect(await processContact(valid,{save:async()=>({ok:true,id:'test'}),notify:async()=>{throw Error('send failed');}})).toEqual({ok:true});vi.restoreAllMocks();});
 it('does not notify a limited request',async()=>{const notify=vi.fn();expect(await processContact(valid,{save:async()=>({ok:false,code:'rate_limited'}),notify})).toEqual({ok:false,code:'rate_limited'});expect(notify).not.toHaveBeenCalled();});
});
describe('Signed form proofs',()=>{
 const key='test-only-key';const now=1798070400000;
 it('rejects instant submission',()=>expect(verifyProof(issueProof(key,now),key,now)).toBeNull());
 it('accepts the signed proof after minimum age',()=>expect(verifyProof(issueProof(key,now),key,now+MIN_FORM_AGE_MS)).not.toBeNull());
 it('rejects expired proofs',()=>expect(verifyProof(issueProof(key,now),key,now+MAX_FORM_AGE_MS+1)).toBeNull());
 it('rejects forged timestamps or signatures',()=>expect(verifyProof(issueProof(key,now).replace(String(now),String(now-5000)),key,now)).toBeNull());
 it('does not store raw origins',()=>{const hash=intakeHash('127.0.0.1',key);expect(hash).toMatch(/^[a-f0-9]{64}$/);expect(hash).not.toContain('127.0.0.1');});
});
describe('WhatsApp and metadata',()=>{
 for(const number of ['','123','0000000000','+5548992236101','a5548992236101','1234567890123456'])it(`rejects invalid number ${number}`,()=>expect(whatsappUrl('hello',number)).toBeNull());
 it('limits oversized messages',()=>expect(new URL(whatsappUrl('x'.repeat(6000))!).searchParams.get('text')).toHaveLength(5000));
 it('sets absolute canonical and alternate URLs',()=>{const head=localeHead('en','/image.png');expect(head.links.every(link=>link.href.startsWith(SITE_URL))).toBe(true);expect(head.meta.find(m=>m.property==='og:image')?.content).toBe(SITE_URL+'/image.png');});
});
