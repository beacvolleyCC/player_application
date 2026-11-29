# Player – aktuális handover, 2026-11-29 · Pénzügyi táblázat

## Funkció és navigáció
Profil → Díjak és fizetések alatt jogosult fióknál megjelenő lenyitható „Pénzügyi táblázat szerkesztése”, külön ablak (`finance-editor.html`). A nem jogosultak ezt egyáltalán nem látják. Ez UX, nem jogosultsági kapu: az adatbázis minden olvasásnál és írásnál külön ellenőrzi a Supabase Auth UID + engedélyezett csapat UUID párt.

## Adatok
A Managerrel közös `cc_player_fee_meta_v2382` és `player_fees` adatok; csapatszűrő, játékoskereső, hónap, Versenyengedély, Bérlet (B) és Edzői díj (E). Szerkeszthető státusz, összeg, fizetési mód/dátum, címzett, megjegyzés, kézi zárolás. `cc_player_finance_editor_access_v1`, `cc_player_finance_editor_matrix_v1`, `cc_player_finance_editor_save_v1` szerveroldali SQL RPC-k, naplózás a Manager pénzügyi auditjára.

## Kiadás
Branch: `feature/player-finance-editor-20261129`, PR #39. Manager API/Settings: `beacvolleyCC/club-control-manager` PR #107. Az adatbázis migráció a LIVE-on is kész, 2026-11-29: egyetlen LIVE fiók (BEAC Férfi „Teszt játékos”) engedélyezve mind a 3 aktív csapatra; mások 0 grantot kaptak. A valós munkamenet belépési E2E még ellenőrizendő. Player QA: 5/5 workflow SUCCESS az `997765eca042514285e6194fc53b684ab9c0e3a4` commiton; PWA és cache `20261129-finance-editor-v1`.

## Visszaállítás
A Player frontend visszaállítása eltávolítja a gombot és új ablakot; Manager Settingsben a grant azonnal visszavonható, sürgős letiltásra a Manager repó `sql/rollback_player_finance_editor_v1.sql` új RPC EXECUTE jogainak visszavonása használható. A már rögzített pénzügyi adatok és audit soha nem törlődnek.
