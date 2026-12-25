import {createFileRoute} from '@tanstack/react-router';
import {Website} from '@/components/vizyon/Website';
import {localeHead} from '@/data/copy';
import vision from '@/assets/vizyon-vision.asset.json';
export const Route=createFileRoute('/en')({staticData:{sitemap:true},head:()=>localeHead('en',vision.url),component:()=> <Website lang="en"/>});
