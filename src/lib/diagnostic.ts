import type { Language } from '@/data/copy';
export const questions = {
 'pt-BR': [
 ['Qual é o segmento da sua empresa?', ['Comércio e varejo','Alimentação e restaurantes','Serviços profissionais','Beleza e estética','Saúde e bem-estar','Indústria','Outro']],
 ['O que você precisa melhorar?', ['Criar um site','Melhorar meu site atual','Automatizar tarefas','Melhorar o atendimento','Criar um chatbot','Integrar ferramentas','Desenvolver um sistema personalizado','Ainda não sei']],
 ['Sua empresa já possui um site?', ['Sim','Não','Tenho, mas precisa melhorar']],
 ['Qual é seu principal objetivo?', ['Atrair mais clientes','Melhorar minha presença digital','Economizar tempo','Organizar processos','Melhorar o atendimento','Modernizar minha empresa']],
 ['Qual é o investimento inicial que você considera possível?', ['Até R$ 700','R$ 700 a R$ 1.500','R$ 1.500 a R$ 3.000','R$ 3.000 a R$ 5.000','Acima de R$ 5.000','Ainda não defini']],
 ['Quando pretende começar?', ['O quanto antes','Nas próximas semanas','Nos próximos meses','Apenas pesquisando']]
 ],
 en: [
 ['What is your business sector?', ['Retail and commerce','Food and restaurants','Professional services','Beauty and aesthetics','Health and wellness','Industry','Other']],
 ['What would you like to improve?', ['Create a website','Improve my existing website','Automate tasks','Improve customer service','Create a chatbot','Integrate tools','Develop a custom system','I am not sure yet']],
 ['Does your business already have a website?', ['Yes','No','Yes, but it needs improvement']],
 ['What is your main goal?', ['Attract more customers','Improve my digital presence','Save time','Organize processes','Improve customer service','Modernize my business']],
 ['How would you describe your initial investment?', ['A focused starter project','A broader digital presence','A comprehensive solution','A larger transformation project','A fully bespoke project','Not decided yet']],
 ['When would you like to start?', ['As soon as possible','In the next few weeks','In the next few months','Just exploring']]
 ]
} as const;
export function recommendation(answers: number[][]): number { const needs=answers[1]??[]; if(needs.includes(6))return 3; if(needs.some(n=>[2,3,4,5].includes(n)) || [2,3,4].includes(answers[3]?.[0]??-1))return 1; return 0; }
export function answerSummary(lang: Language, answers:number[][]) { return questions[lang].map((q,i)=>`${q[0]}\n${(answers[i]??[]).map(n=>q[1][n]??'').join(', ')}`).join('\n\n'); }
