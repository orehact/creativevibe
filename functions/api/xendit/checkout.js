const prices={starter:5999,business:9999,orders:14999};
export async function onRequestPost({request,env}){
const json=(v,status=200)=>Response.json(v,{status,headers:{"Cache-Control":"no-store"}});
if(!env.XENDIT_SECRET_KEY?.startsWith("xnd_development_"))return json({error:"Test key not configured"},503);
if(request.headers.get("origin")!==new URL(request.url).origin)return json({error:"Invalid origin"},403);
let body;try{body=await request.json()}catch{return json({error:"Invalid request"},400)}
if(!body||!Object.hasOwn(prices,body.package))return json({error:"Invalid package"},400);
const origin=new URL(request.url).origin;
const reference="cv-test-"+crypto.randomUUID();
try{const res=await fetch("https://api.xendit.co/v2/invoices",{method:"POST",headers:{Authorization:"Basic "+btoa(env.XENDIT_SECRET_KEY+":"),"Content-Type":"application/json"},body:JSON.stringify({external_id:reference,amount:prices[body.package],currency:"PHP",description:"TEST ONLY Creative Vibe "+body.package,invoice_duration:1800,success_redirect_url:origin+"/pay.html?test=returned",failure_redirect_url:origin+"/pay.html?test=cancelled"})});
if(!res.ok)return json({error:"Xendit rejected test checkout",providerStatus:res.status},502);
const data=await res.json();const url=new URL(data.invoice_url);if(url.protocol!=="https:"||!(url.hostname==="xendit.co"||url.hostname.endsWith(".xendit.co")))return json({error:"Unexpected checkout URL"},502);
return json({url:url.href,reference});
}catch{return json({error:"Unable to create test checkout"},502)}
}