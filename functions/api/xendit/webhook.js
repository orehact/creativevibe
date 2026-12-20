export async function onRequestPost({request,env}){
if(!env.XENDIT_SECRET_KEY?.startsWith("xnd_development_")||!env.XENDIT_WEBHOOK_TOKEN)return new Response("Not configured",{status:503});
const token=request.headers.get("x-callback-token")||"";
const a=new TextEncoder().encode(token),b=new TextEncoder().encode(env.XENDIT_WEBHOOK_TOKEN);
if(a.length!==b.length||!crypto.subtle.timingSafeEqual(a,b))return new Response("Unauthorized",{status:401});
let data;try{data=await request.json()}catch{return new Response("Invalid JSON",{status:400})}
if(!data||typeof data.external_id!=="string"||!data.external_id.startsWith("cv-test-"))return new Response("Ignored",{status:200});
// Test delivery acknowledgement only. No order is marked paid without persistent reconciliation.
return Response.json({received:true,testOnly:true});
}