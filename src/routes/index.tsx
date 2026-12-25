import {createFileRoute} from '@tanstack/react-router';
import {Website} from '@/components/vizyon/Website';
import {localeHead} from '@/data/copy';
import vision from '@/assets/vizyon-vision.asset.json';
export const Route=createFileRoute('/')({staticData:{sitemap:false},head:()=>localeHead('pt-BR',vision.url),component:()=> <Website lang="pt-BR" detect/>});
