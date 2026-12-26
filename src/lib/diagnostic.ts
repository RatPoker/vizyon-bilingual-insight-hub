import type { Language } from '@/data/copy';
export const questions = {
 'pt-BR': [
 ['Qual é o segmento da sua empresa?', ['Comércio e varejo','Alimentação e restaurantes','Serviços profissionais','Beleza e estética','Saúde e bem-estar','Indústria','Outro']],
 ['O que você precisa melhorar?', ['Criar um site','Melhorar meu site atual','Automatizar tarefas','Melhorar o atendimento','Criar um chatbot','Integrar ferramentas','Desenvolver um sistema personalizado','Ainda não sei','Manutenção, hospedagem e acompanhamento']],
 ['Sua empresa já possui um site?', ['Sim','Não','Tenho, mas precisa melhorar']],
 ['Qual é seu principal objetivo?', ['Atrair mais clientes','Melhorar minha presença digital','Economizar tempo','Organizar processos','Melhorar o atendimento','Modernizar minha empresa']],
 ['Qual é o investimento inicial que você considera possível?', ['Até R$ 700','R$ 700 a R$ 1.500','R$ 1.500 a R$ 3.000','R$ 3.000 a R$ 5.000','Acima de R$ 5.000','Ainda não defini']],
 ['Quando pretende começar?', ['O quanto antes','Nas próximas semanas','Nos próximos meses','Apenas pesquisando']]
 ],
 en: [
 ['What is your business sector?', ['Retail and commerce','Food and restaurants','Professional services','Beauty and aesthetics','Health and wellness','Industry','Other']],
 ['What would you like to improve?', ['Create a website','Improve my existing website','Automate tasks','Improve customer service','Create a chatbot','Integrate tools','Develop a custom system','I am not sure yet','Maintenance, hosting, and ongoing support']],
 ['Does your business already have a website?', ['Yes','No','Yes, but it needs improvement']],
 ['What is your main goal?', ['Attract more customers','Improve my digital presence','Save time','Organize processes','Improve customer service','Modernize my business']],
 ['How would you describe your initial investment?', ['A focused starter project','A broader digital presence','A comprehensive solution','A larger transformation project','A fully bespoke project','Not decided yet']],
 ['When would you like to start?', ['As soon as possible','In the next few weeks','In the next few months','Just exploring']]
 ]
} as const;
export interface DiagnosticResult {category:number;scores:number[];tied:boolean;contradictory:boolean;incomplete:boolean;urgency:number;budget:number;needs:number[]}
export function diagnosticResult(answers:number[][]):DiagnosticResult {
 const valid=questions['pt-BR'].map((q,i)=>[...new Set((answers[i]??[]).filter(n=>Number.isInteger(n)&&n>=0&&n<q[1].length))]);
 const scores=[0,0,0,0];const add=(category:number,points:number)=>{scores[category]=(scores[category]??0)+points;};
 const sector=valid[0]?.[0];if(sector!==undefined){if([0,1,3].includes(sector))add(0,.5);else if([2,4].includes(sector))add(2,.5);else if(sector===5)add(3,.5);}
 const needs=valid[1]??[];for(const need of needs){if(need<=1)add(0,5);if([2,3,4,5].includes(need))add(1,5);if(need===6)add(3,7);if(need===8)add(2,7);}
 const website=valid[2]?.[0];if(website===1||website===2)add(0,2);if(website===0)add(2,1);
 const goal=valid[3]?.[0];if(goal===0||goal===1)add(0,2);if([2,4].includes(goal??-1))add(1,2);if(goal===3){add(1,1);add(3,1);}if(goal===5){add(2,1);add(3,1);}
 const budget=valid[4]?.[0]??5;if(budget===0)add(0,.25);else if(budget>=3&&budget<5)add(3,.25);
 const urgency=valid[5]?.[0]??3;if(urgency===0){if(website===1)add(0,.25);else add(2,.25);}if(valid[5]?.length&&(urgency===2||urgency===3))add(3,.25);
 const max=Math.max(...scores);const winners=scores.map((value,i)=>value===max?i:-1).filter(i=>i>=0);
 return {category:winners[0]??0,scores,tied:winners.length>1,contradictory:(needs.includes(7)&&needs.length>1)||(website===1&&needs.includes(1)),incomplete:valid.some(a=>a.length===0),urgency,budget,needs};
}
export function recommendation(answers:number[][]):number{return diagnosticResult(answers).category;}
export function answerSummary(lang:Language,answers:number[][]){return questions[lang].map((q,i)=>`${q[0]}\n${(answers[i]??[]).map(n=>q[1][n]??'').filter(Boolean).join(', ')||(lang==='en'?'Not answered':'Não respondido')}`).join('\n\n');}
export function diagnosticExplanation(lang:Language,answers:number[][]){const result=diagnosticResult(answers);const en=lang==='en';const reasons:string[]=[];
 const labels=questions[lang][1][1];if(result.needs.length)reasons.push(`${en?'Identified needs':'Necessidades identificadas'}: ${result.needs.map(n=>labels[n]??'').join(', ')}.`);
 const website=answers[2]?.[0];if(website===1||website===2)reasons.push(en?'A missing website or an existing site that needs improvement favors digital presence.':'A ausência de site ou a necessidade de reformulação favorece Presença Digital.');
 const goal=answers[3]?.[0];if(goal!==undefined)reasons.push(`${en?'Your main goal':'Seu objetivo principal'}: ${questions[lang][3][1][goal]??''}.`);
 reasons.push(en?(result.urgency===0?'An urgent start calls for a focused first phase.':'The timeline will be confirmed together during discovery.'):(result.urgency===0?'Um início urgente pede uma primeira etapa focada.':'O cronograma será confirmado em conjunto no diagnóstico.'));
 reasons.push(en?'Your investment guides the scope of a tailored proposal; it does not exclude your business.':'O investimento orienta o escopo de uma proposta personalizada; não exclui sua empresa.');
 if(result.tied||result.contradictory||result.incomplete)reasons.push(en?'Incomplete, conflicting, or equally weighted answers require human review. This recommendation is preliminary.':'Respostas incompletas, contraditórias ou com pontuação equivalente exigem avaliação humana. Esta recomendação é preliminar.');
 return reasons;
}
export function quizMessage(lang:Language,answers:number[][],categoryName:string,introduction=''){return `${lang==='en'?'Hello VIZYON! I would like to discuss my business diagnostic.':'Olá, VIZYON! Gostaria de conversar sobre o diagnóstico da minha empresa.'}${introduction?'\n'+introduction.slice(0,300):''}\n\n${lang==='en'?'Initial recommendation':'Recomendação inicial'}: ${categoryName}\n\n${answerSummary(lang,answers)}\n\n${lang==='en'?'Final scope and price require a tailored proposal.':'Escopo e preço final dependem de proposta personalizada.'}`;}
