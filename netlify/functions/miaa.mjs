const page='https://www.miaa.net/power-rankings';
const headers={'Access-Control-Allow-Origin':'*','Cache-Control':'no-store'};
function allowed(u){return u.protocol==='https:' && /(^|\.)miaa\.net$/i.test(u.hostname)&&!u.username&&!u.password&&!u.port;}
export default async (req)=>{
 if(req.method==='OPTIONS')return new Response(null,{headers:{...headers,'Access-Control-Allow-Methods':'GET, OPTIONS'}});
 if(req.method!=='GET')return new Response('GET only',{status:405,headers});
 try{const q=new URL(req.url);const api=q.searchParams.get('api')==='rankings';let u=new URL(api?'https://www.miaa.net/api/power-rankings?sport=Basketball':q.searchParams.get('pdf')||page);const gender=q.searchParams.get('gender');if(api&&gender){if(!['Boys','Girls'].includes(gender))throw Error('Invalid gender');u.searchParams.set('gender',gender);}const pdf=q.searchParams.has('pdf');if(!allowed(u)||(pdf&&!/\.pdf$/i.test(u.pathname)))throw Error('Only official MIAA PDF URLs are supported');
 let r;for(let i=0;i<5;i++){if(!allowed(u))throw Error('Redirect outside MIAA domain');r=await fetch(u,{redirect:'manual',signal:AbortSignal.timeout(8000),headers:{'User-Agent':'ClarkTournamentRankings/1.0'}});if(r.status>=300&&r.status<400){u=new URL(r.headers.get('location'),u);continue;}break;}
 if(!r?.ok)throw Error('MIAA HTTP '+r?.status);const type=r.headers.get('content-type')||'';if(pdf&&!/pdf|octet-stream/i.test(type))throw Error('Source did not return a PDF');const bytes=await r.arrayBuffer();if(bytes.byteLength>4_000_000)throw Error('Response exceeds service size limit; use manual upload');return new Response(bytes,{headers:{...headers,'Content-Type':api?'application/json':pdf?'application/pdf':'text/plain; charset=utf-8','X-Source-URL':u.href}});
 }catch(e){return new Response(e.message,{status:502,headers});}
};
