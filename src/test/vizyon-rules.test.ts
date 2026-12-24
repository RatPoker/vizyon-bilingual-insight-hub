import {describe,it,expect} from 'vitest';
import {recommendation,answerSummary} from '@/lib/diagnostic';
import {whatsappUrl,plans} from '@/data/business';
import {contactSchema} from '@/lib/contact-schema';
describe('VIZYON business rules',()=>{
 it('recommends custom solutions for custom systems',()=>expect(recommendation([[],[6],[],[],[],[]])).toBe(3));
 it('recommends automation for repetitive work',()=>expect(recommendation([[],[2],[],[],[],[]])).toBe(1));
 it('recommends digital presence for a new website',()=>expect(recommendation([[],[0],[],[0],[],[]])).toBe(0));
 it('retains multiple needs in the WhatsApp summary',()=>{const summary=answerSummary('pt-BR',[[0],[0,2],[1],[0],[0],[0]]);expect(summary).toContain('Criar um site, Automatizar tarefas');expect(summary).toContain('Comércio e varejo');});
 it('does not create a WhatsApp link without a valid number',()=>expect(whatsappUrl('Hello','')).toBeNull());
 it('encodes answers and uses the official number',()=>{expect(whatsappUrl('A & B')).toBe('https://wa.me/5548992236101?text=A%20%26%20B');});
 it('keeps approved starting prices',()=>expect(plans.map(p=>[p.setup,p.monthly])).toEqual([[697,149],[1297,249],[2000,399]]));
 const valid={name:'Test Contact',business_name:'Test Company',email:'test@example.com',whatsapp:'',service:'Automation',message:'Business enquiry test',language:'en',consent:true,trap:''};
 it('requires consent before storing an enquiry',()=>expect(contactSchema.safeParse({...valid,consent:false}).success).toBe(false));
 it('rejects invalid email addresses',()=>expect(contactSchema.safeParse({...valid,email:'not-email'}).success).toBe(false));
 it('accepts a valid enquiry',()=>expect(contactSchema.safeParse(valid).success).toBe(true));
});
