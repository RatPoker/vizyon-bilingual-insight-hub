import { z } from 'zod';
// Normalize Unicode and strip non-printing controls, without interpreting input as HTML.
export function normalizeContactText(value:string) { return value.normalize('NFKC').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g,'').trim(); }
const text=(min:number,max:number)=>z.string().max(max*2).transform(normalizeContactText).pipe(z.string().min(min).max(max));
export const contactSchema=z.object({name:text(2,100),business_name:text(2,150),email:text(3,254).transform(s=>s.toLowerCase()).pipe(z.email()),whatsapp:text(0,30).pipe(z.string().regex(/^[+\d\s()-]*$/)),service:z.enum(['Digital Presence','Automation','Digital Management','Custom Solutions']),message:text(10,5000),language:z.enum(['pt-BR','en']),consent:z.literal(true),trap:text(0,200)});
export const contactRequestSchema=contactSchema.extend({proof:z.string().min(1).max(300)});
export type ContactInput=z.infer<typeof contactSchema>;
export type IntakeResult={ok:boolean;code?:string;duplicate?:boolean;id?:string;retryAfter?:number};
