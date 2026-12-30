import {projects} from '../lib/data';
import shop from './byaparhub';
import game from './cyberdefend';
import access from './society';
export const chapters=[shop,game,access].map(a=>{
 const project=projects.find(p=>p.id===a.id);
 return {...a,project,path:'/blog/'+a.slug,art:'/journal/'+a.id+'.webp',minutes:Math.ceil(a.body.split(/\s+/).length/210),
 blocks:a.body.trim().split('\n').filter(s=>s.trim()).map(s=>s.startsWith('# ')?['h3',s.slice(2)]:s.startsWith('> ')?['aside',s.slice(2)]:s.startsWith('    ')?['code',s.trim()]:['p',s])};
});
