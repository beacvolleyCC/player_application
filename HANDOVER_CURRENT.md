## 2026-12-01 – Player OTP e-mail adatvédelmi javítás (LIVE)

- **Merged:** [PR #42](https://github.com/beacvolleyCC/player_application/pull/42), `7693a75903124d977dda205e07c83c77f02b6aa9`.
- Sign-in no longer invokes anonymous `cc_player_email_eligible_v1` before sending an OTP (previously exposed e-mail membership); existing `signInWithOtp`, `verifyOtp`, new Auth account enrollment and protected bootstrap remain.
- LIVE Supabase compatibility function `cc_player_email_eligible_v1` updated to syntax-only response with SECURITY INVOKER, so cached older Player PWA still works without leaking whether an e-mail is registered. Central source SQL versioned in Manager repo under `sql/20261201_live_player_eligibility_no_enumeration.sql`.
- `app.js`, `index.html`, `sw.js` coordinated PWA cache token `20261201-player-login-privacy-v1`. New structural regression test `tests/player-login-email-privacy-20261201.test.cjs`; app/SW JavaScript syntax and invariant checks passed.
- GitHub Pages deployment `46650151107` SUCCESS and four existing relevant QA workflows SUCCESS at merge commit; logged-in human E2E is pending.
- Read-only LIVE aggregate showed 4 active players without matching Auth e-mails. `shouldCreateUser:true` deliberately retained to avoid blocking their first login; server-side Player membership/RLS checks remain mandatory.
- Next: confirm valid first-time and returning OTP flow, unauthorized e-mail gets no Player data, failed login rate limits, iPhone PWA refresh, and later invite-only Auth onboarding plus passkey design after stable custom domain is chosen. Repository remains PUBLIC pending hosting/security transition.

# CLUB CONTROL PLAYER — AKTUÁLIS KÖZÖS HANDOVER · 2026-11-30

**Közös hitelesített státusz:** [Manager/Player 2026-11-30 projekt-handover](https://github.com/beacvolleyCC/club-control-manager/blob/main/docs/handover/HANDOVER_20261130_PROJECT_STATUS.md). A régebbi `TEST/draft` bejegyzések történeti állapotok, az alábbiak a frissebb LIVE kiadásokon alapulnak.

- **Player LIVE:** pénzügyi UI [PR #40](https://github.com/beacvolleyCC/player_application/pull/40) és téma/szűrő/ikon/`×` [PR #41](https://github.com/beacvolleyCC/player_application/pull/41) összevonva. [LIVE Pages #46321402837](https://github.com/beacvolleyCC/player_application/actions/runs/46321402837) SUCCESS. PWA cache token `20261130-finance-theme-v1`.
- **Manager LIVE:** [PR #108](https://github.com/beacvolleyCC/club-control-manager/pull/108) szerveroldali, csapatszűkített BEAC frissítés és közös adminjogok; [PR #109](https://github.com/beacvolleyCC/club-control-manager/pull/109) 16/16 teljes-admin `mass.guests` javítás; [Pages #46390169616](https://github.com/beacvolleyCC/club-control-manager/actions/runs/46390169616) SUCCESS.
- **Pénzügy:** Player Profil → Díjak és fizetési módok első gomb és külön táblázat, világos/sötét téma, kereső a forgó háromszög alatt, sárga frissítésikon, jogosultság szerinti csapatszűrés, auditált pénzügyi mentés. A BEAC bérletfrissítés **csak a már importált** `mass_passes` forrással egyeztet, nem tölti le a külső munkafüzetet.
- **Még nincs igazolva:** bejelentkezett LIVE Player (különösen iOS) pénzügyi és témaváltási E2E, pozitív/negatív team-grant, audit és Managerrel egyezés; a teljes vendég-PIN/Player RSVP továbbra is fejlesztési kör (Player [PR #38](https://github.com/beacvolleyCC/player_application/pull/38) draft). V2 többnyelvű Player nem LIVE.
- **Következő lépések:** (1) jogosult/nem jogosult Player pénzügyi UI/mentés és mobil QA; (2) vendég RSVPs és Manager névsor-egyezés; (3) közös TEST kiadási folyamat és V2 lokalizációs integráció. Rollback a PR #41/#40 érintett részének revertje és Pages újbóli kiadása, szerver- és auditadatok megőrzése.

---

# LIVE kiadás – Player pénzügyi UI finomítás · 2026-11-30

**ÉLESÍTVE.** [PR #41](https://github.com/beacvolleyCC/player_application/pull/41) squash-merge commit: `ddbdf592fe44f53dd1bb458caa6858289fe51104`. [GitHub Pages build/deploy #46321314342](https://github.com/beacvolleyCC/player_application/actions/runs/46321314342): **SUCCESS**. Manager és Supabase pénzügyi funkció nem változott ebben a körben.

**UI:** A Playerből megnyíló `finance-editor.html` a Player helyi `cc-theme-mode` (fallback: `cc-theme`, végül system) beállítását használja; automatikus frissítés témaváltásnál/storage/focus/pageshow. A pénzügyi sorok, fejlécek, e-mail szövegek, formok és szerkesztési ablak világos/sötét kontrasztos palettát kaptak. A keresés a nyitható szűrők közé került. Szűrőgomb: Player-rel egyező körvonalas/aktív kitöltött háromszög, nyitott állapotban 180 fokkal elfordul, a szűrőtörlés a panelben van. Mellette 42×42-es sárga, környilas BEAC-versenyzői frissítésikon, az eredeti csapatszűkített RPC változatlan. Jobb felül ×: scriptből nyitott ablak bezárása vagy közvetlen linknél vissza a Player profilra.

**QA:** [Finance editor QA #46321228836](https://github.com/beacvolleyCC/player_application/actions/runs/46321228836): SUCCESS (szintaxis és statikus regression); további 4 PR workflow és 4 LIVE `main` workflow SUCCESS. LIVE Pages deployment SUCCESS. Nincs új SQL, pénzügyi adatírás vagy grant változás. **Nyitott:** valódi bejelentkezett asztali/iOS felületi ellenőrzés a világos/sötét téma, szűrőnyitás, ikonok és × navigáció tekintetében.

**Rollback:** PR #41 revert → Pages rebuild. A korábbi bérletfrissítő RPC és pénzügyi adatbázis nem igényel visszaállítást. PWA cache token: `20261130-finance-theme-v1`.

---

# CLUB CONTROL PLAYER – PÉNZÜGYI UI HANDOVER · 2026-11-30

**Fejlesztési ág:** `fix/player-finance-theme-filter-toolbar-20261130`; [Player PR #41](https://github.com/beacvolleyCC/player_application/pull/41).

**Kérés és változások:** A Playerből külön megnyíló `finance-editor.html` táblázat megjelenése a Player tényleges `cc-theme-mode` → `cc-theme` → system preferenciát követi, nem pusztán az operációs rendszer `prefers-color-scheme` beállítását. Módváltásnál storage/focus/pageshow eseményre frissül. Világos és sötét háttér, kártyák, fejlécek, űrlapok, játékosnevek és e-mail címek harmonizált, kontrasztos színekkel.

**Kezelősáv:** csak 42×42-es Player-stílusú nyit/zár szűrőháromszög (alapesetben körvonal, aktív szűréskor kitöltött, nyitáskor 180° forgatás) és közvetlenül mellette sárga, körbeforduló nyíl ikon a meglévő BEAC versenyzői frissítésre. A játékoskeresés a lenyitható szűrőpanelben van, együtt a csapat/hónap választóval. A szűrőtörlés a panel láblécében jelenik meg aktív szűréskor. Az önálló ablak felső `×` visszalépés: script-opened ablakot bezárja; közvetlen URL-ként megnyitva `./?ccView=profile` útvonalra tér vissza.

**Scope:** kizárólag frontend `finance-editor.html/.css/.js`, Player PWA cache token `20261130-finance-theme-v1`, és UI regression tesztek. **NINCS** Supabase-migráció, Manager-módosítás vagy pénzügyi adatátírás. Megmarad a `cc_player_finance_editor_refresh_passes_v1` csapatszűkített RPC és a mentési auditrendszer.

**QA:** [Scoped Player finance editor QA](https://github.com/beacvolleyCC/player_application/actions/runs/46321228836) PASS (JS szintaxis + Node regressziós tesztek); további 4 Player PR workflow PASS. Negatív auth/UI és mobilon megnyitott tényleges pénzügyi tábla vizuális E2E még nincs igazolva; fontos ellenőrizni iPhone sötét/világos átállás, lenyitás, ikonok és e-mail kontraszt állapotát.

**Kiadás:** PR #41 ellenőrzés után LIVE `main` + GitHub Pages; a kiadás kimenetelét külön státuszban rögzíteni kell. Korábbi handover-beli 2026-11-29 LIVE pénzügyi alapmodul megmarad.

---

# Player – AKTUÁLIS LIVE pénzügyi handover (2026-11-29)

## LIVE kiadás – 2026-11-29
**Player PR #40 LIVE main:** `7c739ae78884c8070a723cd53e4de2f7299550bd`, [Pages deployment sikeres](https://github.com/beacvolleyCC/player_application/actions/runs/46289826105). **Manager PR #108 LIVE main:** `80e80368fc29fe8a23e0400dd97297bb13635ae5`, [Pages deployment sikeres](https://github.com/beacvolleyCC/club-control-manager/actions/runs/46289810925). LIVE Supabase migráció `cc_live_player_finance_competition_pass_refresh_v1_20261129` sikeres; az új Player frissítő RPC csak jogosult csapatra és versenyzői bérletre dolgozik.

- A Profil → Díjak és fizetési módok lenyitott rész első eleme a jogosultságfüggő „Pénzügyi táblázat” gomb; nincs külön magyarázó szöveg.
- Nyitható szűrők, szűrőtörlés, kompakt mátrix; egy csapatnál nincs választó, többnél választható csapat/összes.
- Frissítés a már importált BEAC-versenyzői bérletek egyeztetése, nem külső munkafüzet letöltése.
- Backend SQL telepítés előtt és után változatlan: 246 pénzügyi sor, 2773 audit, 3 grant, 447 forrásbérlet. A tényleges Frissítés gombot a telepítés során nem futtattuk.
- Manager/Player PR regresszió **10/10 + 5/5 sikeres**, LIVE negatív jogosultsági teszt PASS. **Belépett mobil/böngészős E2E továbbra is nyitott.**
- A korábbi „TEST/draft” bejegyzések történeti állapotok, ezt a LIVE bejegyzést nem írják felül.

---

# Player – aktuális handover, 2026-11-29 · Pénzügyi felület finomítás (TEST)

**Fejlesztési ág:** `fix/finance-ui-permissions-import-20261129`, [Player PR #40](https://github.com/beacvolleyCC/player_application/pull/40), Manager [PR #108](https://github.com/beacvolleyCC/club-control-manager/pull/108). Mindkettő draft, LIVE main **változatlan az előző pénzügyi kiadás óta**.

**Player:** Profil → Díjak és fizetési módok lenyitott panelben jogosult fióknál az első elem „Pénzügyi táblázat” gomb, magyarázó szöveg nélkül. Külön ablakban kisebb, jobban olvasható díjcellák és nevek, állandó kereső, nyitható szűrők, szűrőtörlés. Egyetlen engedélyezett csapat esetén nincs csapatválasztó, több esetén külön csapat/összes. A `Frissítés` a Manager repó TEST-ben telepített, csapatjogosultság-ellenőrzött `cc_player_finance_editor_refresh_passes_v1` függvényen egyezteti a meglévő BEAC versenyzői importadatot. Más díjat nem írhat. A külső munkafüzetet nem tölti le, csak a `mass_passes` már importált rekordokat használja.

**QA:** 2026-11-29, commit `0d64a395`, 5/5 Player Actions PASS; Manager CI 10/10 PASS; TEST SQL szerepkörös és rollbackes egyeztetési próba PASS. PWA cache token `20261129-finance-ui-v2`.

**Nyitott:** hitelesített TEST UI mobil/böngésző E2E; az új RPC **LIVE-ban nincs telepítve**, ezért a PR main merge előtt célzott LIVE SQL telepítés, jóváhagyás, új CI és QA szükséges. A TEST PIN-es bejelentkezési blokk ettől független. Visszaállítás PR revert + jogvisszavonás, pénzügyi auditadatot nem törlünk.

---

# Player – aktuális handover, 2026-11-29 · Pénzügyi táblázat

## Funkció és navigáció
Profil → Díjak és fizetések alatt jogosult fióknál megjelenő lenyitható „Pénzügyi táblázat szerkesztése”, külön ablak (`finance-editor.html`). A nem jogosultak ezt egyáltalán nem látják. Ez UX, nem jogosultsági kapu: az adatbázis minden olvasásnál és írásnál külön ellenőrzi a Supabase Auth UID + engedélyezett csapat UUID párt.

## Adatok
A Managerrel közös `cc_player_fee_meta_v2382` és `player_fees` adatok; csapatszűrő, játékoskereső, hónap, Versenyengedély, Bérlet (B) és Edzői díj (E). Szerkeszthető státusz, összeg, fizetési mód/dátum, címzett, megjegyzés, kézi zárolás. `cc_player_finance_editor_access_v1`, `cc_player_finance_editor_matrix_v1`, `cc_player_finance_editor_save_v1` szerveroldali SQL RPC-k, naplózás a Manager pénzügyi auditjára.

## Kiadás
Branch: `feature/player-finance-editor-20261129`, PR #39. Manager API/Settings: `beacvolleyCC/club-control-manager` PR #107. Az adatbázis migráció a LIVE-on is kész, 2026-11-29: egyetlen LIVE fiók (BEAC Férfi „Teszt játékos”) engedélyezve mind a 3 aktív csapatra; mások 0 grantot kaptak. A valós munkamenet belépési E2E még ellenőrizendő. Player QA: 5/5 workflow SUCCESS az `997765eca042514285e6194fc53b684ab9c0e3a4` commiton; PWA és cache `20261129-finance-editor-v1`.

## Visszaállítás
A Player frontend visszaállítása eltávolítja a gombot és új ablakot; Manager Settingsben a grant azonnal visszavonható, sürgős letiltásra a Manager repó `sql/rollback_player_finance_editor_v1.sql` új RPC EXECUTE jogainak visszavonása használható. A már rögzített pénzügyi adatok és audit soha nem törlődnek.
