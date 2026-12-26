// Startet den offiziellen Firebase-Datenbank-Emulator mit den Gruppen-Regeln aus firebase/gruppen-regeln.json.
// scores/tables/sync sind hier nur nachgebaut (die echten Regeln stehen in der Firebase-Konsole). Braucht Java.
const fs=require('fs'),os=require('os'),path=require('path'),{spawn,execFileSync}=require('child_process');
const JAR=process.env.FB_JAR||path.join(os.tmpdir(),'firebase-database-emulator.jar'),URL_='https://storage.googleapis.com/firebase-preview-drop/emulator/firebase-database-emulator-v4.11.2.jar';
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),now=()=>Math.floor(Date.now()/1000);
const token=uid=>b64({alg:'none',typ:'JWT'})+'.'+b64({sub:uid,user_id:uid,uid,iat:now(),exp:now()+3600,auth_time:now(),aud:'demo',iss:'https://securetoken.google.com/demo',firebase:{sign_in_provider:'anonymous',identities:{}}})+'.';
async function start(port=9017,groups=true){
  if(!fs.existsSync(JAR))execFileSync('curl',['-sfo',JAR,URL_]);
  const p=spawn('java',['-jar',JAR,'--host','127.0.0.1','--port',String(port)],{stdio:'ignore'}),base='http://127.0.0.1:'+port,q='ns=demo';
  for(let i=0;;i++){try{await fetch(base+'/.json?'+q);break;}catch(e){if(i>100)throw e;await new Promise(r=>setTimeout(r,200));}}
  const g=groups?JSON.parse(fs.readFileSync(path.join(__dirname,'..','firebase','gruppen-regeln.json'),'utf8')):{};
  const own={'.write':'auth != null && auth.uid === $uid'};
  const rules={rules:{scores:{'.read':true,$uid:own},sync:{$c:{'.read':'auth != null','.write':'auth != null'}},...g}};
  const r=await fetch(base+'/.settings/rules.json?'+q,{method:'PUT',headers:{Authorization:'Bearer owner'},body:JSON.stringify(rules)});
  if(!r.ok)throw new Error('Regeln abgelehnt: '+await r.text());
  const req=async(uid,m,p2,body)=>{const r=await fetch(`${base}${p2}.json?${q}${uid?'&auth='+token(uid):''}`,{method:m,body:body===undefined?undefined:JSON.stringify(body)});return{ok:r.ok,s:r.status,j:await r.json().catch(()=>null)};};
  const dump=async()=>(await(await fetch(base+'/.json?'+q,{headers:{Authorization:'Bearer owner'}})).json())||{};
  return{base,q,req,dump,token,stop:()=>p.kill()};}
module.exports={start,token};
