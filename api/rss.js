import { XMLParser } from 'fast-xml-parser';
export default async function handler(req, res) {
 try {
 const response=await fetch('https://www.mois.go.kr/gpms/view/jsp/rss/rss.jsp?ctxCd=1012',{signal:AbortSignal.timeout(8000)});
 if(!response.ok) throw Error('RSS upstream error');
 const parsed=new XMLParser({parseTagValue:false}).parse(await response.text());
 const raw=parsed.rss?.channel?.item; if(!raw) throw Error('Invalid feed');
 const items=(Array.isArray(raw)?raw:[raw]).map(x=>({title:String(x.title??''),date:String(x.pubDate??x['dc:date']??''),link:String(x.link??'')})).filter(x=>x.title&&x.link&&x.date).sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0)).slice(0,10);
 res.setHeader('Cache-Control','public, s-maxage=300'); return res.status(200).json(items);
 } catch {return res.status(502).json({error:'RSS unavailable'});}
};
