'use strict';
const fs=require('node:fs');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const popup=fs.readFileSync('finance-editor.html','utf8');
const entry=fs.readFileSync('finance-editor-entry.js','utf8');
const app=fs.readFileSync('finance-editor.js','utf8');
const sw=fs.readFileSync('sw.js','utf8');
test('Profile finance entry is initially hidden, and opened in a separate window',()=>{
 assert.match(html,/id="profileFinanceEditorEntry"[^>]+hidden/);
 assert.match(html,/id="openPlayerFinanceEditor"/);
 assert.match(entry,/cc_player_finance_editor_access_v1/);
 assert.match(entry,/window\.open\('\.\/finance-editor\.html'/);
 assert.match(entry,/item\.hidden=true/);
});
test('Standalone editor verifies Supabase session and grant on every table read and save',()=>{
 assert.match(app,/auth\.getSession\(\)/);
 assert.match(app,/cc_player_finance_editor_access_v1/);
 assert.match(app,/cc_player_finance_editor_matrix_v1/);
 assert.match(app,/cc_player_finance_editor_save_v1/);
 assert.match(app,/p_team_id:sel\.teamId/);
 assert.match(app,/p_player_id:sel\.playerId/);
 assert.doesNotMatch(app,/service_role|sb_secret_|manager_module_permissions|auth\.admin/i);
 assert.doesNotMatch(popup,/service_role|sb_secret_/i);
});
test('Manager-compatible fee columns, editable status and scoped team filter exist',()=>{
 for(const t of ['permission_fee','beac_pass','coach_fee','paid','due','waived','prior_paid'])assert(app.includes(t));
 assert.match(popup,/id="financeTeam"/);
 assert.match(popup,/id="financeMonth"/);
 assert.match(popup,/id="financeEditForm"/);
 assert.match(popup,/name="overrideActive"/);
 assert.match(app,/state\.teams\.filter/);
});
test('PWA caches and checks the new standalone editor assets',()=>{
 for(const t of ['finance-editor.html','finance-editor.js','finance-editor.css','finance-editor-entry.js'])assert(sw.includes("'./"+t+"'"));
 assert.match(html,/finance-editor-entry\.js/);
 assert.match(popup,/Content-Security-Policy/);
});

test('Finance button appears only inside payment-method disclosure with no extra explanatory text',()=>{
 const playerApp=fs.readFileSync('app.js','utf8');
 assert.match(playerApp,/paymentInfo\.prepend\(financeEntry\)/);
 assert.match(html,/id="profileFinanceEditorEntry"[^>]+hidden/);
 assert.doesNotMatch(html,/A hozzáféréssel engedélyezett csapatok közös befizetési táblázata/);
 assert.match(html,/id="openPlayerFinanceEditor">Pénzügyi táblázat<\/button>/);
});
test('Collapsible filters support reset, search and hide single-team selector',()=>{
 assert.match(popup,/id="financeFilterToggle"/);
 assert.match(popup,/id="financeFilterReset"/);
 assert.match(popup,/id="financeSearch"/);
 assert.match(app,/financeTeamField'\)\.hidden=access\.length<=1/);
 assert.match(app,/financeFilterToggle'\)\.addEventListener/);
 assert.match(app,/function syncFilterReset\(/);
});
test('Refresh calls server-side scoped BEAC competition-pass RPC, not generic Manager reconcile',()=>{
 assert.match(app,/async function refreshCompetitionPasses\(/);
 assert.match(app,/cc_player_finance_editor_refresh_passes_v1/);
 assert.match(app,/p_team_id:team\.teamId/);
 assert.doesNotMatch(app,/cc_manager_finance_reconcile_beac_v1/);
 assert.doesNotMatch(app,/ok\('Adatok betöltve/);
});
