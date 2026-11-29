(()=>{
'use strict';
const item=document.getElementById('profileFinanceEditorEntry');
const open=document.getElementById('openPlayerFinanceEditor');
if(!item||!open)return;
let ticket=0;
async function syncAccess(){
 const mine=++ticket;
 item.hidden=true;
 try{
  if(typeof ccSupabase==='undefined'||!ccSupabase)return;
  const {data:{session}}=await ccSupabase.auth.getSession();
  if(!session||mine!==ticket)return;
  const {data,error}=await ccSupabase.rpc('cc_player_finance_editor_access_v1');
  if(mine!==ticket)return;
  item.hidden=!!error||!Array.isArray(data)||data.length===0;
 }catch(_){if(mine===ticket)item.hidden=true;}
}
open.addEventListener('click',()=>{
 // Synchronous popup from a direct click; the destination checks Auth + team-level
 // grants again at the database, and no token / email is placed in the URL.
 window.open('./finance-editor.html','_blank','noopener,noreferrer');
});
document.querySelectorAll('[data-view="profileView"]').forEach(el=>
 el.addEventListener('click',()=>{void syncAccess();}));
if(typeof ccSupabase!=='undefined'&&ccSupabase?.auth?.onAuthStateChange){
 ccSupabase.auth.onAuthStateChange(()=>{item.hidden=true;setTimeout(()=>{void syncAccess()},0)});
}
void syncAccess();
})();
