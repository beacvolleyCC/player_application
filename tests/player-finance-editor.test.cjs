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
