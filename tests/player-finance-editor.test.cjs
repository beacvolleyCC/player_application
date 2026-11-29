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

test('Finance theme follows Player light/dark/system preference and syncs across tabs',()=>{
 const css=fs.readFileSync('finance-editor.css','utf8');
 assert.match(app,/localStorage\.getItem\('cc-theme-mode'\)/);
 assert.match(app,/localStorage\.getItem\('cc-theme'\)/);
 assert.match(app,/function syncPlayerTheme_\(\)/);
 assert.match(app,/document\.body\.classList\.toggle\('dark',dark\)/);
 assert.match(app,/addEventListener\('storage'/);
 assert.match(app,/addEventListener\('focus',syncPlayerTheme_\)/);
 assert.match(css,/body\.dark\s*\{/);
 assert.match(css,/--bg:#0d0d0c/);
 assert.doesNotMatch(css,/@media\s*\(\s*prefers-color-scheme\s*:\s*dark\s*\)/);
});
test('Toolbar uses the Player triangle, active indicator, yellow refresh icon and expandable search',()=>{
 const css=fs.readFileSync('finance-editor.css','utf8');
 const toolbar=popup.split('<div class="finance-toolbar">')[1].split('<div class="filters"')[0];
 const filterPanel=popup.split('<div class="filters" id="financeFilters" hidden>')[1].split('<div id="financeTables">')[0];
 assert.match(toolbar,/id="financeFilterToggle"[^>]*aria-expanded="false"/);
 assert.match(toolbar,/class="finance-filter-triangle"/);
 assert.match(toolbar,/id="financeReload"[^>]*class="finance-icon-btn finance-refresh-btn"/);
 assert.match(toolbar,/viewBox="0 0 24 24"/);
 assert.doesNotMatch(toolbar,/financeSearch/);
 assert.match(filterPanel,/id="financeSearch"/);
 assert.match(filterPanel,/id="financeFilterReset"/);
 assert.match(css,/finance-filter-btn\[aria-expanded="true"\] .finance-filter-triangle\s*\{\s*transform:rotate\(180deg\)/);
 assert.match(css,/\.finance-refresh-btn\s*\{[^}]*background:var\(--brand\)/s);
 assert.match(app,/classList\.toggle\('has-active-filter',active\)/);
});
test('Both email and player names retain contrast on themed surfaces',()=>{
 const css=fs.readFileSync('finance-editor.css','utf8');
 assert.match(css,/th\.player\s*\{[^}]*background:var\(--panel\);color:var\(--text\)/s);
 assert.match(css,/th\.player small\s*\{[^}]*color:var\(--sub\)/s);
 assert.match(css,/input,select\s*\{[^}]*background:var\(--input\);color:var\(--text\)/s);
});
test('Close icon returns to Player whether popup was script opened or URL opened directly',()=>{
 assert.match(popup,/id="financeClose"[^>]*aria-label="Vissza a Playerhez"/);
 assert.doesNotMatch(popup,/>Bezárás<\/button>/);
 assert.match(app,/byId\('financeClose'\)\.addEventListener\('click'/);
 assert.match(app,/window\.close\(\)/);
 assert.match(app,/\.\/\?ccView=profile/);
});
