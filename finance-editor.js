(()=>{
'use strict';
const byId=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const cfg=window.CLUB_CONTROL_CONFIG||{};
const status=byId('financeStatus'),app=byId('financeApp');
// Reuse the Player application's explicit theme setting, not only the OS preference.
// The standalone editor shares its origin/storage with the Player PWA.
const systemDark=window.matchMedia?.('(prefers-color-scheme: dark)');
function currentPlayerTheme_(){
 try{
  const saved=localStorage.getItem('cc-theme-mode')||localStorage.getItem('cc-theme')||'system';
  return ['light','dark','system'].includes(saved)?saved:'system';
 }catch(_){return 'system'}
}
function syncPlayerTheme_(){
 const preference=currentPlayerTheme_();
 const dark=preference==='dark'||(preference==='system'&&systemDark?.matches===true);
 document.body.classList.toggle('dark',dark);
 document.documentElement.style.colorScheme=dark?'dark':'light';
}
syncPlayerTheme_();
window.addEventListener('storage',e=>{if(!e.key||e.key==='cc-theme-mode'||e.key==='cc-theme')syncPlayerTheme_()});
window.addEventListener('focus',syncPlayerTheme_);
window.addEventListener('pageshow',syncPlayerTheme_);
systemDark?.addEventListener?.('change',()=>{if(currentPlayerTheme_()==='system')syncPlayerTheme_()});
const fail=message=>{status.className='notice error';status.textContent=message;app.hidden=true;};
const ok=message=>{status.className='notice success';status.textContent=message;};
const showBusy=message=>{status.className='notice';status.textContent=message;};
const FEE_TYPES=[['permission_fee','Eng.'],['beac_pass','B'],['coach_fee','E']];
const FEE_NAMES={permission_fee:'Versenyengedély',beac_pass:'Bérlet / tagdíj',coach_fee:'Edzői díj'};
const state={client:null,teams:[],season:'2026/27',matrices:[],editor:null,loading:false,importing:false};
const monthsFor=(season)=>{
  const y=Number(String(season).slice(0,4));if(!Number.isInteger(y)||y<2000||y>2100)return [];
  return [...Array.from({length:4},(_,i)=>y+'-'+String(i+9).padStart(2,'0')),
          ...Array.from({length:6},(_,i)=>String(y+1)+'-'+String(i+1).padStart(2,'0'))];
};
const monthLabel=month=>{
  if(!month)return '';
  const [y,m]=month.split('-').map(Number);
  return new Intl.DateTimeFormat('hu-HU',{month:'short',year:'2-digit',timeZone:'UTC'}).format(new Date(Date.UTC(y,m-1,1)));
};
async function rpc(name,args={}){
 const {data,error}=await state.client.rpc(name,args);
 if(error)throw new Error(error.message||'Hozzáférési hiba');
 return data;
}
function cellData(matrix,player,feeType,period){
 const pid=String(player.playerId),key=String(period||'');
 const override=(matrix.meta||[]).find(m=>String(m.playerId)===pid&&m.feeType===feeType&&String(m.periodKey||'')===key);
 const original=(matrix.fees||[]).find(m=>String(m.playerId)===pid&&m.feeType===feeType&&String(m.periodKey||'')===key);
 if(override?.overrideActive)return {...original,...override,source:'manual'};
 if(original)return {...override,...original};
 return override||{};
}
function feeButton(teamId,player,type,month,data){
 const status=String(data.status||'').toLowerCase();
 const classes=['paid','due','waived','prior_paid'];
 const kind=classes.includes(status)?status:'empty';
 const tag=FEE_TYPES.find(x=>x[0]===type)?.[1]||'?';
 const symbol=status==='paid'||status==='prior_paid'?'✓':status==='due'?'○':status==='waived'?'–':'·';
 const tooltip=FEE_NAMES[type]+' – '+(month||'versenyengedély')+' · '+(status||'Nincs adat');
 return '<button class="fee '+kind+'" type="button" title="'+esc(tooltip)+'"'
 + ' data-team="'+esc(teamId)+'" data-player="'+esc(player.playerId)+'" data-fee="'+esc(type)+'" data-month="'+esc(month)+'">'
 + '<strong>'+esc(tag)+'</strong><span>'+symbol+'</span></button>';
}
function render(){
 const filter=byId('financeTeam').value||'all';
 const search=byId('financeSearch').value.trim().toLocaleLowerCase('hu-HU');
 const month=byId('financeMonth').value;
 const allMonths=monthsFor(state.season),shownMonths=month?[month]:allMonths;
 const matrices=state.matrices.filter(x=>filter==='all'||x.teamId===filter);
 byId('financeTables').innerHTML=matrices.map(matrix=>{
   const team=state.teams.find(t=>t.teamId===matrix.teamId);
   const players=(matrix.players||[]).filter(p=>(p.name+' '+(p.email||'')).toLocaleLowerCase('hu-HU').includes(search));
   const th='<th class="player">Játékos</th><th title="Versenyengedély">Eng.</th>'
      +shownMonths.map(m=>'<th>'+esc(monthLabel(m))+'<br><small>B · E</small></th>').join('');
   const rows=players.map(p=>{
     const license=feeButton(matrix.teamId,p,'permission_fee','',cellData(matrix,p,'permission_fee',''));
     const monthly=shownMonths.map(m=>'<td><div class="pair">'
        +feeButton(matrix.teamId,p,'beac_pass',m,cellData(matrix,p,'beac_pass',m))
        +feeButton(matrix.teamId,p,'coach_fee',m,cellData(matrix,p,'coach_fee',m))
        +'</div></td>').join('');
     return '<tr><th class="player">'+esc(p.name)+'<small>'+esc(p.email||'')+'</small></th><td>'+license+'</td>'+monthly+'</tr>';
   }).join('');
   return '<section class="team-card"><h2>'+esc(team?.teamName||'Csapat')+' · '+players.length+' játékos</h2>'
    +'<div class="table-scroll"><table><thead><tr>'+th+'</tr></thead><tbody>'
    +(rows||'<tr><td colspan="'+(shownMonths.length+2)+'">Nincs megjeleníthető játékos.</td></tr>')
    +'</tbody></table></div></section>';
 }).join('')||'<section class="team-card"><h2>Nincs hozzáférhető csapat.</h2></section>';
}
async function reload(){
 if(state.loading)return;
 state.loading=true;byId('financeReload').disabled=true;showBusy('Pénzügyi adatok betöltése…');
 try{
   const chosen=byId('financeTeam').value||'all';
   const teams=state.teams.filter(x=>chosen==='all'||x.teamId===chosen);
   const results=await Promise.all(teams.map(async team=>{
      const data=await rpc('cc_player_finance_editor_matrix_v1',{p_team_id:team.teamId,p_season:state.season});
      if(!data?.ok||!Array.isArray(data.players)||!Array.isArray(data.meta)||!Array.isArray(data.fees))throw new Error('Hiányos pénzügyi adat');
      return {...data,teamId:team.teamId};
   }));
   state.matrices=results;render();status.textContent='';status.className='notice';return true;
 }catch(e){status.className='notice error';status.textContent=e.message||'Nem sikerült betölteni a pénzügyi adatokat.';return false;}finally{state.loading=false;byId('financeReload').disabled=false}
}
function openEditor(btn){
 const teamId=btn.dataset.team,playerId=btn.dataset.player,feeType=btn.dataset.fee,period=btn.dataset.month||'';
 const matrix=state.matrices.find(m=>m.teamId===teamId);
 const player=matrix?.players?.find(p=>String(p.playerId)===playerId);
 if(!matrix||!player||!state.teams.some(t=>t.teamId===teamId))return;
 const value=cellData(matrix,player,feeType,period);
 state.editor={teamId,playerId,feeType,period};
 const form=byId('financeEditForm');
 byId('financeEditTitle').textContent=FEE_NAMES[feeType]||'Díj';
 byId('financeEditSubtitle').textContent=player.name+' · '+(period||'Versenyengedély');
 form.elements.status.value=value.status||'due';
 form.elements.paymentMethod.value=value.paymentMethod||'';
 form.elements.amountHuf.value=value.amountHuf??'';
 form.elements.paidAt.value=value.paidAt?String(value.paidAt).slice(0,10):'';
 form.elements.paidTo.value=value.paidTo||'';
 form.elements.note.value=value.note||'';
 form.elements.overrideActive.checked=value.overrideActive!==false;
 byId('financeEditDialog').showModal();
}
async function save(e){
 e.preventDefault();
 const sel=state.editor;if(!sel)return;
 const form=byId('financeEditForm'),button=byId('financeSave');button.disabled=true;
 try{
   const d=form.elements.paidAt.value;
   await rpc('cc_player_finance_editor_save_v1',{
    p_team_id:sel.teamId,p_player_id:sel.playerId,p_fee_type:sel.feeType,
    p_period_key:sel.period,p_season:state.season,p_status:form.elements.status.value,
    p_payment_method:form.elements.paymentMethod.value,
    p_amount_huf:form.elements.amountHuf.value===''?null:Number(form.elements.amountHuf.value),
    p_paid_at:d?new Date(d+'T12:00:00').toISOString():null,
    p_paid_to:form.elements.paidTo.value,p_note:form.elements.note.value,
    p_override_active:form.elements.overrideActive.checked
   });
   byId('financeEditDialog').close();state.editor=null;
   if(await reload())ok('Befizetés mentve és naplózva.');
   else{status.className='notice error';status.textContent='Befizetés mentve, de a táblázat újraolvasása sikertelen.';}
 }catch(err){showBusy('Mentés sikertelen: '+(err.message||'Ismeretlen hiba'));}
 finally{button.disabled=false}
}
async function boot(){
 try{
  if(cfg.DATA_BACKEND!=='supabase'||!cfg.SUPABASE_URL||!cfg.SUPABASE_PUBLISHABLE_KEY||!window.supabase?.createClient)
    throw Error('A Player adatkapcsolata nem érhető el.');
  state.client=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_PUBLISHABLE_KEY,
   {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  const {data:{session}}=await state.client.auth.getSession();
  if(!session)throw Error('Előbb jelentkezz be a Player alkalmazásban, majd nyisd meg újra a táblázatot.');
  const access=await rpc('cc_player_finance_editor_access_v1');
  if(!Array.isArray(access)||!access.length)throw Error('Ehhez a fiókhoz nincs pénzügyi szerkesztési jogosultság.');
  state.teams=access;state.season=access[0].season||'2026/27';
  const selector=byId('financeTeam');
  selector.innerHTML=(access.length>1?'<option value="all">Összes engedélyezett csapat</option>':'')
    +access.map(x=>'<option value="'+esc(x.teamId)+'">'+esc(x.teamName)+'</option>').join('');
  byId('financeTeamField').hidden=access.length<=1;
  byId('financeMonth').innerHTML='<option value="">Minden hónap</option>'
    +monthsFor(state.season).map(m=>'<option value="'+m+'">'+esc(monthLabel(m))+'</option>').join('');
  app.hidden=false;await reload();
 }catch(e){fail(e.message||'Hozzáférés megtagadva.')}
}
byId('financeClose').addEventListener('click',()=>{
 // This is script-opened from the Player with noopener. Close the popup to reveal Player.
 // Directly opened tabs cannot be script-closed; send those to the Player profile.
 window.close();
 window.setTimeout(()=>{if(!window.closed)window.location.assign('./?ccView=profile')},120);
});
function syncFilterReset(){
 const chosen=byId('financeTeam').value||'all';
 const active=!!(byId('financeSearch').value.trim()||byId('financeMonth').value||(state.teams.length>1&&chosen!=='all'));
 byId('financeFilterReset').hidden=!active;
 byId('financeFilterToggle').classList.toggle('has-active-filter',active);
}
async function refreshCompetitionPasses(){
 if(state.loading||state.importing||!state.teams.length)return;
 state.importing=true;
 const button=byId('financeReload');button.disabled=true;
 showBusy('BEAC versenyzői bérletek egyeztetése…');
 try{
  const chosen=byId('financeTeam').value||'all';
  const allowed=state.teams.filter(x=>chosen==='all'||x.teamId===chosen);
  // One request per explicitly authorized team. Server-side grants are mandatory.
  if(!allowed.length)throw Error('Nincs engedélyezett csapat.');
  const result=[];
  for(const team of allowed){
   const data=await rpc('cc_player_finance_editor_refresh_passes_v1',{p_team_id:team.teamId,p_season:state.season});
   if(!data?.ok)throw Error('A bérletfrissítés nem erősíthető meg.');
   result.push(data);
  }
  if(await reload())ok('Versenyzői BEAC-bérletek egyeztetve · '+result.reduce((a,r)=>a+Number(r.updated||0)+Number(r.inserted||0),0)+' módosítás.');
  else{status.className='notice error';status.textContent='BEAC-bérletek egyeztetve, de az adatok újbóli betöltése nem sikerült.';}
 }catch(e){status.className='notice error';status.textContent='A BEAC-import nem futott le: '+(e.message||'Ismeretlen hiba');}
 finally{state.importing=false;button.disabled=false}
}
byId('financeReload').addEventListener('click',refreshCompetitionPasses);
byId('financeFilterToggle').addEventListener('click',()=>{
 const panel=byId('financeFilters');panel.hidden=!panel.hidden;
 const button=byId('financeFilterToggle');
 button.setAttribute('aria-expanded',String(!panel.hidden));
 button.classList.toggle('filter-open',!panel.hidden);
});
byId('financeFilterReset').addEventListener('click',()=>{
 byId('financeSearch').value='';byId('financeMonth').value='';
 if(state.teams.length>1){byId('financeTeam').value='all';void reload();}
 else render();
 syncFilterReset();
});
byId('financeTeam').addEventListener('change',()=>{syncFilterReset();void reload()});
byId('financeSearch').addEventListener('input',()=>{syncFilterReset();render()});
byId('financeMonth').addEventListener('change',()=>{syncFilterReset();render()});
byId('financeTables').addEventListener('click',e=>{const b=e.target.closest('button[data-fee]');if(b)openEditor(b)});
byId('financeCancel').addEventListener('click',()=>byId('financeEditDialog').close());
byId('financeEditForm').addEventListener('submit',save);
void boot();
})();
