// Prüft die Datenbank-Regeln der Gruppen gegen den Emulator: node tests/regeln.cjs
const {start}=require('./emulator.cjs');
(async()=>{const e=await start(9018);let n=0,f=0;const ok=(t,c,x)=>{n++;if(!c){f++;console.log('FEHLER',t,x===undefined?'':JSON.stringify(x));}};
  const yes=async(t,...a)=>{const r=await e.req(...a);ok(t,r.ok,r);return r;},no=async(t,...a)=>{const r=await e.req(...a);ok(t+' (muss verboten sein)',r.s===401||r.s===403,r);};
  try{const G='/groups/ABCDE23456',L='/groups/ABC234',me=n=>({n,t:1,c:{1:[80,2],2:[60,1]},r:{24:[10,0]},k:{50:[400,3]}});
  await no('Eintrag ohne gegründete Gruppe','anna','PUT',G+'/m/anna',me('Anna'));
  await no('Gründen ohne Anmeldung',null,'PUT',G+'/i',{n:'7b',o:'anna'});
  await no('Gründen für andere','ben','PUT',G+'/i',{n:'7b',o:'anna'});
  await no('Name zu lang','anna','PUT',G+'/i',{n:'x'.repeat(31),o:'anna'});
  await no('falscher Code','anna','PUT','/groups/abc/i',{n:'7b',o:'anna'});
  await yes('Gründen','anna','PUT',G+'/i',{n:'FOSBOS Stadtpark Nürnberg',o:'anna'});
  await yes('eigener Eintrag','anna','PUT',G+'/m/anna',me('Anna'));
  await no('Umbenennen durch andere','ben','PUT',G+'/i',{n:'Quatsch',o:'ben'});
  await no('Lesen ohne Beitritt','ben','GET',G);await no('nur den Namen lesen','ben','GET',G+'/i');await no('nur Einträge lesen','ben','GET',G+'/m');
  await no('Lesen ohne Anmeldung',null,'GET',G);await no('alle Gruppen auflisten','anna','GET','/groups');await no('alles lesen','anna','GET','/');
  await no('fremder Eintrag','ben','PUT',G+'/m/anna',me('Böse'));await no('fremden Eintrag löschen','ben','DELETE',G+'/m/anna');
  await no('Gründer löscht fremden Eintrag','anna','PUT',G+'/m/ben',me('Ben'));await no('ganze Gruppe löschen','anna','DELETE',G);
  await yes('Beitreten','ben','PUT',G+'/m/ben',me('Ben'));const r=await yes('Lesen nach Beitritt','ben','GET',G);ok('beide da',r.j&&Object.keys(r.j.m).length===2);
  await no('Punkte zu hoch','ben','PUT',G+'/m/ben',{n:'Ben',t:1,c:{1:[9999,2]}});await no('fremde Felder','ben','PUT',G+'/m/ben',{n:'Ben',t:1,x:'viel Text'});await no('Eintrag ohne Name','ben','PUT',G+'/m/ben',{t:1});
  await yes('Umbenennen durch Gründer','anna','PUT',G+'/i',{n:'12a',o:'anna'});
  await yes('Verlassen löscht','ben','DELETE',G+'/m/ben');await no('Lesen nach dem Verlassen','ben','GET',G);
  await yes('letzter geht','anna','DELETE',G+'/m/anna');await yes('Gruppe aufräumen','anna','DELETE',G+'/i');
  ok('nichts übrig',!(await e.dump()).groups,await e.dump());
  await yes('alter Code mit 6 Zeichen','jan','PUT',L+'/i',{n:'Freunde',o:'jan'});await yes('Eintrag im alten Code','jan','PUT',L+'/m/jan',me('Jan'));
  await yes('allgemeine Liste ist öffentlich',null,'GET','/scores');}finally{e.stop();}
  console.log(`${n-f} von ${n} Prüfungen bestanden`);process.exit(f?1:0);})();
