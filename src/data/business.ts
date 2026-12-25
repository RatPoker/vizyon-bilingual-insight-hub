// Current published site. Replace SITE_URL only when VIZYON confirms its custom domain.
export const WHATSAPP_NUMBER = '5548992236101';
export const CONTACT_EMAIL = 'vizyonsc@gmail.com';
export const SITE_URL = 'https://vizyon-bilingual-insight-hub.lovable.app';
export const plans = [
 { name: ['Essencial', 'Essential'], setup: 697, monthly: 149, features: [['Landing page profissional','Design responsivo','Integração com WhatsApp','Formulários de contato','Configuração básica de SEO','Hospedagem e manutenção conforme plano'],['Professional landing page','Responsive design','WhatsApp integration','Contact forms','Basic SEO setup','Hosting and maintenance per agreement']] },
 { name: ['Profissional', 'Professional'], setup: 1297, monthly: 249, features: [['Website institucional','Estrutura de múltiplas páginas','Design personalizado','Integrações comerciais','Configuração de SEO','Hospedagem e manutenção','Suporte e pequenas alterações conforme escopo'],['Business website','Multi-page structure','Custom design','Business integrations','SEO setup','Hosting and maintenance','Support and minor changes within scope']] },
 { name: ['Completo', 'Complete'], setup: 2000, monthly: 399, features: [['Website personalizado','Recursos e integrações adicionais','Possibilidades de automação','Estrutura preparada para expansão','Hospedagem e manutenção','Suporte próximo','Melhorias contínuas conforme plano'],['Custom website','Additional features and integrations','Automation possibilities','A foundation for expansion','Hosting and maintenance','Dedicated support','Ongoing improvements per agreement']] },
];
export function whatsappUrl(message: string, number = WHATSAPP_NUMBER) { return /^[1-9]\d{9,14}$/.test(number) ? `https://wa.me/${number}?text=${encodeURIComponent(message.slice(0,5000))}` : null; }

export function siteUrl(path:string){return SITE_URL?new URL(path,SITE_URL).href:null;}
