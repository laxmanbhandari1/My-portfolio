import {notFound} from 'next/navigation';
import {chapters} from '@/journal';
import {Blog} from '@/components/Blog';
import {Nav} from '@/components/Nav';
import {ChatWidget} from '@/components/ChatWidget';
const base='https://www.laxmanbhandari.com';
export function generateStaticParams(){return chapters.map(({slug})=>({slug}))}
function find(slug){const a=chapters.find(item=>item.slug===slug);if(!a)notFound();return a}
export function generateMetadata({params}){
 const a=find(params.slug);
 return {title:a.title+' | Laxman Bhandari',description:a.intro,alternates:{canonical:base+a.path},keywords:a.project.tech,openGraph:{type:'article',title:a.title,description:a.intro,url:base+a.path,images:[base+a.art]}};
}
export default function Article({params}){
 const a=find(params.slug);
 const data={'@context':'https://schema.org','@type':'BlogPosting',headline:a.title,description:a.intro,image:base+a.art,url:base+a.path,author:{'@type':'Person',name:'Laxman Bhandari',url:base}};
 return <><Nav article/><main><Blog slug={a.slug}/></main><ChatWidget/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,'\\u003c')}}/></>
}
