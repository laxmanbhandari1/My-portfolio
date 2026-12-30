import {profile, projects, skills, posts} from './data.js';

const work = projects.filter(p=>!p.placeholder);
export const facts = {name:profile.name,about:profile.about,city:profile.location,email:profile.email,github:profile.github,skills,
  projects:work.map(({title,description,tech})=>({title,description,tech})),articles:posts.map(p=>p.title)};
const normal = s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const aliases = {byaparhub:/byapar|byaparhub|byapaar|vyapar|marketplace|directory|diaspora/,cyberdefend:/cyber|runner|game|leaderboard/,society:/society|subidha|community platform|accessib/};
function match(s){return work.find(p=>s.includes(normal(p.title))||aliases[p.id]?.test(s))}
export function answer(question,history=[]){
 const q=normal(question), reply=(text,label,href,choices)=>({text,label,href,choices});
 const contact=(intro='You can reach Laxman directly.')=>reply(intro+' '+profile.email,'Go to contact','#contact');
 if(/\b(hire|hiring|available|availability|budget|rates?|pricing|cost|freelance|salary|quote|book|collaborate)\b/.test(q))return contact('For availability and pricing, ask Laxman directly. Include your timeline and project scope.');
 if(/\b(contact|email|mail|phone|reach|message|get in touch)\b/.test(q))return contact();
 if(/linkedin|resume|\bcv\b/.test(q))return contact('Ask Laxman for a current link or CV.');
 if(/algo ?flow/.test(q))return reply('AlgoFlow is listed with details still to come.','Work','#work');
 if(/blog|articles?|writing|journal/.test(q))return reply(posts.slice(0,3).map(p=>'• '+p.title).join('\n'),'Open journal','#blog');
 if(/\b(compare|both|difference)\b/.test(q))return reply(work.map(p=>p.title+' — '+p.tagline).join('\n'),'See work','#work');
 const prior=history.slice().reverse().find(m=>m.role==='user'&&match(normal(m.text)));
 const p=match(q)||(/\b(it|its|that|this|more|stack|used|demo|link|built|repo|first|second|third|one)\b/.test(q)&&
 (q.includes('first')?work[0]:q.includes('second')?work[1]:q.includes('third')?work[2]:prior&&match(normal(prior.text))));
 if(p){
 const code=/github|repo|source/.test(q);
 const stack=/stack|tech|built with|used|language|framework/.test(q);
 const url=code?p.githubLink:p.liveLink;
 const valid=/^https:\/\//.test(url);
 return reply(p.title+' — '+(stack?p.tech.join(', '):p.description.replace('I built','Laxman built')),valid?(code?'Open GitHub':'View live project'):'See work',valid?url:'#work',['What stack did it use?','Show its GitHub','Contact']);
 }
 if(/git ?hub|repository/.test(q))return reply('Explore Laxman’s public repositories on GitHub.','Open GitHub',profile.github);
 if(/skill|tech|stack|language|framework|tools|react|python|supabase|javascript|database/.test(q))return reply(skills.join(' · '),'Explore skills','#skills');
 if(/projects?|work|portfolio|experience|built|showcase/.test(q))return reply(work.map(p=>p.title+' — '+p.tagline).join('\n'),'See selected work','#work',work.map(p=>p.title));
 if(/where|based|location|nepal|london|kathmandu/.test(q))return reply('Laxman is based in London. His journey started in Kathmandu, Nepal.','Read his story','#about');
 if(/who|about|background|introduce|story|what does|tell me about/.test(q))return reply('Laxman Bhandari is a software developer in London. He builds full-stack web apps and game backends, with a focus on accessibility.','More about Laxman','#about');
 if(/^(hi|hey|hello|namaste|help|thanks|thank you)\b/.test(q))return reply('Namaste! What would you like to know about Laxman?');
 return reply('I don’t have that detail in the portfolio. Try a project name, ask about skills, or contact Laxman directly.','Contact Laxman','#contact');
}
