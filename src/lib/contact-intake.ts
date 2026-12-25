import type {ContactInput,IntakeResult} from './contact-schema';
export interface IntakeDependencies {save:()=>Promise<IntakeResult>;notify:(id:string)=>Promise<void>}
// A saved enquiry remains successful even if the notification cannot be delivered.
export async function processContact(_data:ContactInput,deps:IntakeDependencies):Promise<IntakeResult>{
 let result:IntakeResult;try{result=await deps.save();}catch{return {ok:false,code:'unavailable'};}
 if(!result.ok||result.duplicate||!result.id)return result;
 try{await deps.notify(result.id);}catch{console.error('Contact notification unavailable; enquiry retained.');}
 return {ok:true};
}
