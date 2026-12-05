/* =====================================================================
   BiteDecide — i18n (English / Bahasa Melayu)
   Single source of truth for every UI string in both languages.
   ===================================================================== */

export const I18N = {
  // header / tabs
  brandSub:        { en:"Calm Kitchen Planner", bm:"Perancang Dapur Tenang" },
  personaGroup:    { en:"Persona mode", bm:"Mod persona" },
  studentMode:     { en:"🎓 Student", bm:"🎓 Pelajar" },
  homeMode:        { en:"🍳 Home Dinner", bm:"🍳 Makan Malam" },
  tabDecide:       { en:"Decide", bm:"Putuskan" },
  tabPool:         { en:"Pantry & Pool", bm:"Pantri & Senarai" },
  tabHistory:      { en:"History & Sync", bm:"Sejarah & Segerak" },

  // sync banner
  syncAsk:         { en:"📲 This link carries shared BiteDecide data. Apply it to this device?", bm:"📲 Pautan ini membawa data BiteDecide yang dikongsi. Gunakan pada peranti ini?" },
  applyLink:       { en:"Apply Link Data", bm:"Gunakan Data Pautan" },
  dismissLink:     { en:"Dismiss", bm:"Ketepikan" },

  // CTA bar
  ctaStudent:      { en:"✨ Decide for me", bm:"✨ Putuskan untuk saya" },
  ctaHome:         { en:"🔥 Find Dinner", bm:"🔥 Cari Makan Malam" },
  ctaBracket:      { en:"⚔️ 1v1", bm:"⚔️ 1v1" },
  matchReady:      { en:"ready", bm:"sedia" },
  matchEmpty:      { en:"⚠️ Empty pool — clear a filter or two", bm:"⚠️ Senarai kosong — longgarkan satu dua penapis" },

  // student funnel
  studentTitle:    { en:"✨ What & Where to Eat", bm:"✨ Apa & Ke Mana Makan" },
  studentSub:      { en:"Settle it in 15 seconds. Pick an entry mode, then tap at most 3 filters.", bm:"Selesaikan dalam 15 saat. Pilih mod, kemudian ketik paling banyak 3 penapis." },
  entryWhat:       { en:"🍳 Decide What", bm:"🍳 Putuskan Apa" },
  entryWhere:      { en:"📍 Decide Where", bm:"📍 Putuskan Ke Mana" },
  entryBoth:       { en:"🎲 Decide Both", bm:"🎲 Kedua-duanya" },
  fEffort:         { en:"Effort", bm:"Kesungguhan" },
  fBudget:         { en:"Budget", bm:"Bajet" },
  fVibe:           { en:"Vibe", bm:"Suasana" },
  eNoCook:         { en:"🥣 No-Cook", bm:"🥣 Tanpa Masak" },
  eDormPrep:       { en:"🍳 15-Min Dorm", bm:"🍳 15 Minit Asrama" },
  eWalkOut:        { en:"🚶 Walk Out", bm:"🚶 Keluar Berjalan" },
  eDelivery:       { en:"🛵 Delivery", bm:"🛵 Penghantaran" },
  vSpicy:          { en:"🌶️ Spicy", bm:"🌶️ Pedas" },
  vSoupy:          { en:"🍜 Soupy", bm:"🍜 Berkuah" },
  vLight:          { en:"🥗 Light", bm:"🥗 Ringan" },
  vHeavy:          { en:"🍛 Heavy", bm:"🍛 Berat" },
  locTitle:        { en:"📍 Location", bm:"📍 Lokasi" },
  locSub:          { en:"Use GPS or jump to a saved campus pin. Places are scored by walk distance.", bm:"Guna GPS atau pilih pin kampus tersimpan. Tempat dinilai mengikut jarak berjalan." },
  useGps:          { en:"🛰️ Use My GPS", bm:"🛰️ Guna GPS Saya" },
  pinLabel:        { en:"Campus pin", bm:"Pin kampus" },
  radiusLabel:     { en:"Search radius", bm:"Jejari carian" },
  r500:            { en:"500 m (quick hop)", bm:"500 m (lompat pantas)" },
  r1000:           { en:"1 km (10-min walk)", bm:"1 km (jalan 10 minit)" },
  r2500:           { en:"2.5 km (proper stroll)", bm:"2.5 km (bersantai)" },
  poolCount:       { en:"in the pool", bm:"dalam senarai" },
  candidate:       { en:"candidate", bm:"pilihan" },
  candidates:      { en:"candidates", bm:"pilihan" },

  // home funnel
  fridgeTitle:     { en:"🧺 Fridge Check-In", bm:"🧺 Semak Peti Sejuk" },
  fridgeSub:       { en:"Tap what you have. Flag wilting greens or thawed meat with 🔥 — recipes that use them get boosted.", bm:"Ketik apa yang ada. Tanda sayur layu atau daging cair dengan 🔥 — resipi yang menggunakannya akan dipertingkat." },
  catProteins:     { en:"Proteins", bm:"Protein" },
  catVeggies:      { en:"Veggies & Pantry Staples", bm:"Sayur & Stok Pantri" },
  fridgePick:      { en:"Add an ingredient…", bm:"Tambah bahan…" },
  inFridge:        { en:"In the fridge", bm:"Dalam peti sejuk" },
  fridgeEmpty:     { en:"Fridge is empty — add ingredients above.", bm:"Peti sejuk kosong — tambah bahan di atas." },
  useSoonTitle:    { en:"1-Ingredient-Away Recipes", bm:"Resipi Kurang 1 Bahan" },
  useSoonDesc:     { en:"Include dinners missing at most 1 item, with a grocery text to share.", bm:"Sertakan makan malam yang kurang paling banyak 1 bahan, dengan teks beli-belah untuk dikongsi." },
  useSoonSw:       { en:"Allow 1-ingredient-away recipes", bm:"Benarkan resipi kurang 1 bahan" },
  funnelTitle:     { en:"🍳 Kitchen & Family Funnel", bm:"🍳 Penapis Dapur & Keluarga" },
  funnelSub:       { en:"Three taps, then let the planner do the thinking.", bm:"Tiga ketikan, biar perancang yang berfikir." },
  fMethod:         { en:"Time & Method", bm:"Masa & Kaedah" },
  fTaste:          { en:"Household Taste", bm:"Selera Keluarga" },
  fFormat:         { en:"Meal Format", bm:"Format Hidangan" },
  mExpress:        { en:"⚡ 15-Min Express", bm:"⚡ Pantas 15 Minit" },
  mWeeknight:      { en:"🌙 30-Min Weeknight", bm:"🌙 30 Minit Malam" },
  mOnePot:         { en:"🍲 One-Pot / Air Fryer", bm:"🍲 Satu Periuk / Air Fryer" },
  mWeekend:        { en:"🕐 Weekend Project", bm:"🕐 Projek Hujung Minggu" },
  tMild:           { en:"🧒 Kid-Friendly / Mild", bm:"🧒 Sesuai Kanak-Kanak / Lembut" },
  tSpicy:          { en:"🌶️ Spicy", bm:"🌶️ Pedas" },
  tLight:          { en:"🥗 Light & Healthy", bm:"🥗 Ringan & Sihat" },
  tHearty:         { en:"🤤 Hearty Comfort", bm:"🤤 Kenyang Selesa" },
  fmtSingle:       { en:"🍚 Single-Dish Meal", bm:"🍚 Hidangan Tunggal" },
  fmtSet:          { en:"🥢 Balanced Dinner Set", bm:"🥢 Set Makan Seimbang" },
  dinnerIdeas:     { en:"dinner ideas in the pool", bm:"idea makan malam dalam senarai" },

  // result card
  tonightPick:     { en:"✨ Tonight's Pick", bm:"✨ Pilihan Malam Ini" },
  tonightDinner:   { en:"🍲 Tonight's Dinner", bm:"🍲 Makan Malam Ini" },
  budgetPill:      { en:"budget", bm:"bajet" },
  allInPantry:     { en:"✅ All in pantry", bm:"✅ Semua di pantri" },
  allInFridge:     { en:"✅ All in fridge", bm:"✅ Semua di peti sejuk" },
  usesUseSoon:     { en:"🔥 Uses", bm:"🔥 Guna" },
  missing:         { en:"· missing", bm:"· tiada" },
  openInMaps:      { en:"🗺️ Open in Google Maps", bm:"🗺️ Buka di Google Maps" },
  onCd:            { en:"⏳ On cooldown — recently logged (score −60)", bm:"⏳ Dalam tempoh sejok — baru direkod (mata −60)" },
  groceryAway:     { en:"🛒 One ingredient away:", bm:"🛒 Kurang satu bahan:" },
  shareGrocery:    { en:"📋 Share Grocery Text", bm:"📋 Kongsi Teks Beli-Belah" },
  pairedSide:      { en:"🥢 Paired Side", bm:"🥢 Sampingan Berpasangan" },
  inFridge:        { en:"✅ in fridge", bm:"✅ di peti sejuk" },
  logEaten:        { en:"✅ Log as Eaten", bm:"✅ Rekod sebagai Dimakan" },
  logDinner:       { en:"🍲 Log Dinner (apply cooldowns)", bm:"🍲 Rekod Makan Malam (guna tempoh sejok)" },
  vetoReroll:      { en:"🚫 Veto & Re-roll", bm:"🚫 Veto & Pilih Semula" },
  differentPick:   { en:"↺ Different Pick", bm:"↺ Pilihan Lain" },
  vetoAsk:         { en:"Why veto it?", bm:"Kenapa veto?" },
  vFar:            { en:"📍 Too far / missing items", bm:"📍 Terlalu jauh / bahan tiada" },
  vPricey:         { en:"💰 Too pricey / too much prep", bm:"💰 Terlalu mahal / terlalu banyak kerja" },
  vVibe:           { en:"🌀 Wrong vibe / not in the mood", bm:"🌀 Suasana salah / tak ada mood" },

  // bracket
  bracketTitle:    { en:"⚔️ Pass-the-Phone Bracket", bm:"⚔️ Bracket Hantar Telefon" },
  bracketLeft:     { en:"left", bm:"tinggal" },
  bracketSub:      { en:"Hand the phone over — tap tonight's favorite.", bm:"Hantar telefon — ketik kegemangan malam ini." },
  tapAdvance:      { en:"TAP TO ADVANCE →", bm:"KETIK UNTUK MARA →" },
  bye:             { en:"— bye —", bm:"— lepas —" },
  champion:        { en:"🏆 Champion decided!", bm:"🏆 Juara diputuskan!" },

  // pool tab
  pantryTitle:     { en:"🧺 Student Pantry", bm:"🧺 Pantri Pelajar" },
  pantrySub:       { en:"What's in your dorm stash? Recipes score higher when everything's on hand.", bm:"Apa ada dalam simpanan asrama? Resipi mendapat mata lebih tinggi bila semua ada." },
  addPlaceholder:  { en:"Add e.g. Canned Tuna", bm:"Tambah cth. Tin Tuna" },
  addBtn:          { en:"Add", bm:"Tambah" },
  poolTitle:       { en:"🎓 My Dishes & Places", bm:"🎓 Hidangan & Tempat Saya" },
  poolSub:         { en:"Your personal pool: dorm recipes and favorite campus spots.", bm:"Senarai peribadi: resipi asrama dan tempat kegemaran kampus." },
  addDishPlace:    { en:"➕ Add dish or place", bm:"➕ Tambah hidangan atau tempat" },
  recipeTitle:     { en:"🍳 My Recipe Book", bm:"🍳 Buku Resipi Saya" },
  recipeSub:       { en:"Mains drive the protein rotation; sides pair into balanced dinner sets.", bm:"Hidangan utama memacu putaran protein; sampingan berpasangan jadi set seimbang." },
  addRecipe:       { en:"➕ Add recipe", bm:"➕ Tambah resipi" },
  main:            { en:"main", bm:"utama" },
  side:            { en:"side", bm:"sampingan" },
  editBtn:         { en:"Edit", bm:"Sunting" },
  deleteBtn:       { en:"Delete", bm:"Padam" },
  cdRecipe:        { en:"❄️ recipe", bm:"❄️ resipi" },
  cdHours:         { en:"h cooldown", bm:"j sejok" },
  editing:         { en:"✏️ Editing", bm:"✏️ Menyunting" },
  mainRole:        { en:"🍛 Main", bm:"🍛 Utama" },
  sideRole:        { en:"🥬 Side", bm:"🥬 Sampingan" },

  // forms
  fName:           { en:"Name", bm:"Nama" },
  fType:           { en:"Type", bm:"Jenis" },
  fDish:           { en:"🍳 Dish (cook/make)", bm:"🍳 Hidangan (masak)" },
  fPlace:          { en:"📍 Place (eat out)", bm:"📍 Tempat (makan luar)" },
  fBudget:         { en:"Budget", bm:"Bajet" },
  fEffortL:        { en:"Effort", bm:"Kesungguhan" },
  fVibeL:          { en:"Vibe", bm:"Suasana" },
  fBestTime:       { en:"Best time", bm:"Masa terbaik" },
  fAnyTime:        { en:"Any time", bm:"Bila-bila masa" },
  fBreakfast:      { en:"Breakfast", bm:"Sarapan" },
  fLunch:          { en:"Lunch", bm:"Makan tengah hari" },
  fDinner:         { en:"Dinner", bm:"Makan malam" },
  fCoords:         { en:"Place lat,lng (optional)", bm:"Lat,lng tempat (pilihan)" },
  fIngredients:    { en:"Ingredients (comma separated)", bm:"Bahan (asing dengan koma)" },
  fTip:            { en:"Tip / description", bm:"Tip / penerangan" },
  fSteps:          { en:"Steps", bm:"Langkah" },
  fRole:           { en:"Role", bm:"Peranan" },
  fProtein:        { en:"Protein", bm:"Protein" },
  fMethodL:        { en:"Method", bm:"Kaedah" },
  fDuration:       { en:"Duration (mins)", bm:"Tempoh (minit)" },
  fTasteL:         { en:"Taste", bm:"Selera" },
  addToPool:       { en:"Add to pool", bm:"Tambah ke senarai" },
  saveChanges:     { en:"Save changes", bm:"Simpan perubahan" },

  // history tab
  logTitle:        { en:"🔄 Meal & Dinner Log", bm:"🔄 Rekod Makan & Makan Malam" },
  logSub:          { en:"Every logged meal powers the anti-boredom cooldowns.", bm:"Setiap rekod memacu tempoh sejok anti-bosan." },
  nothingLogged:   { en:"Nothing logged yet. Decide something delicious first ✨", bm:"Belum ada rekod. Putuskan sesuatu yang sedap dahulu ✨" },
  studentLbl:      { en:"Student", bm:"Pelajar" },
  homeLbl:         { en:"Home Dinner", bm:"Makan Malam" },
  proteinLbl:      { en:"protein:", bm:"protein:" },
  removeBtn:       { en:"Remove", bm:"Buang" },
  cdTitle:         { en:"❄️ Active Cooldowns", bm:"❄️ Tempoh Sejok Aktif" },
  cdSub:           { en:"Automatically refreshed as time passes.", bm:"Dikemas kini secara automatik masa berlalu." },
  noCd:            { en:"No cooldowns — everything is fair game tonight.", bm:"Tiada sejok — semuanya bebas malam ini." },
  cdRecipeFull:    { en:"recipe cooldown ·", bm:"sejok resipi ·" },
  cdLeft:          { en:"h left (−60)", bm:"j tinggal (−60)" },
  cdProteinFull:   { en:"protein rotation ·", bm:"putaran protein ·" },
  cdProteinLeft:   { en:"h left (−45)", bm:"j tinggal (−45)" },
  cdRecencyFull:   { en:"recency cooldown ·", bm:"sejok kebaruan ·" },
  syncTitle:       { en:"🔗 Zero-Backend Sync", bm:"🔗 Segerak Tanpa Pelayan" },
  syncSub:         { en:"Move your setup between devices with a link or a JSON file. Nothing touches a server.", bm:"Alih tetapan anda antara peranti dengan pautan atau fail JSON. Tiada data ke pelayan." },
  genLink:         { en:"🔗 Copy Share Link", bm:"🔗 Salin Pautan Kongsi" },
  exportJson:      { en:"⬇️ Export .json", bm:"⬇️ Eksport .json" },
  importFile:      { en:"⬆️ Import file", bm:"⬆️ Import fail" },
  pasteJson:       { en:"📋 Paste JSON backup", bm:"📋 Tampal sandaran JSON" },
  pastePlaceholder:{ en:"Paste your JSON backup here", bm:"Tampar sandaran JSON di sini" },
  restorePaste:    { en:"Restore from paste", bm:"Pulihkan dari tampalan" },
  dangerTitle:     { en:"🧹 Danger Zone", bm:"🧹 Zon Bahaya" },
  dangerSub:       { en:"Reset everything back to the seed data.", bm:"Set semula semuanya ke data asal." },
  resetAll:        { en:"Reset all data", bm:"Set semula semua data" },

  // footer
  footerText:      { en:"BiteDecide · 100% client-side · your data never leaves this device ·", bm:"BiteDecide · 100% di pelayar · data anda tidak keluar dari peranti ini ·" },
  osmCredit:       { en:"place data © OpenStreetMap", bm:"data tempat © OpenStreetMap" },

  // toasts
  toastNoMatch:    { en:"No matches — loosen a filter 🙈", bm:"Tiada padanan — longgarkan penapis 🙈" },
  toastNoMatchHome:{ en:"No matches — check filters or add to the fridge 🧺", bm:"Tiada padanan — semak penapis atau tambah ke peti sejuk 🧺" },
  toastLoggedS:    { en:"✅ Logged — 72h cooldown applied", bm:"✅ Direkod — sejok 72j digunakan" },
  toastLoggedH:    { en:"🍲 Dinner logged — cooldowns applied, fridge updated", bm:"🍲 Makan malam direkod — sejok digunakan, peti sejuk dikemas kini" },
  toastGroceryOk:  { en:"📋 Grocery text copied — send it to someone!", bm:"📋 Teks beli-belah disalin — hantarkan kepada seseorang!" },
  toastGroceryFail:{ en:"Copy failed — here it is:", bm:"Salinan gagal — ini dia:" },
  toastLinkOk:     { en:"🔗 Share link copied — open it on your phone", bm:"🔗 Pautan kongsi disalin — buka di telefon anda" },
  toastLinkApplied:{ en:"📲 Link data applied to this device", bm:"📲 Data pautan digunakan pada peranti ini" },
  toastExport:     { en:"⬇️ Backup downloaded", bm:"⬇️ Sandaran dimuat turun" },
  toastRestored:   { en:"✅ Restored from", bm:"✅ Dipulihkan dari" },
  toastBadJson:    { en:"⚠️ That doesn't look like a BiteDecide backup", bm:"⚠️ Ini bukan sandaran BiteDecide" },
  toastRemoved:    { en:"Removed from pool", bm:"Dibuang dari senarai" },
  toastRecipeDel:  { en:"Recipe deleted", bm:"Resipi dipadam" },
  toastSaved:      { en:"✏️ Saved", bm:"✏️ Disimpan" },
  toastAdded:      { en:"➕ Added to pool", bm:"➕ Ditambah ke senarai" },
  toastRecipeSaved:{ en:"✏️ Recipe saved", bm:"✏️ Resipi disimpan" },
  toastRecipeAdded:{ en:"➕ Recipe added", bm:"➕ Resipi ditambah" },
  toastReset:      { en:"♻️ Reset complete", bm:"♻️ Set semula selesai" },
  toastBracketOne: { en:"Only one candidate — here it is ✨", bm:"Hanya satu pilihan — ini dia ✨" },
  toastNoCand:     { en:"No candidates to bracket — loosen a filter", bm:"Tiada calon untuk bracket — longgarkan penapis" },
  toastStorage:    { en:"⚠️ Could not save to localStorage", bm:"⚠️ Tidak dapat simpan ke localStorage" },

  // loc status
  stFinding:       { en:"Finding you…", bm:"Mencari lokasi anda…" },
  stGpsActive:     { en:"🛰️ GPS active", bm:"🛰️ GPS aktif" },
  stUsingPin:      { en:"📍 Using pin:", bm:"📍 Guna pin:" },
  stGpsDenied:     { en:"⚠️ Permission denied — using campus pin", bm:"⚠️ Kebenaran ditolak — guna pin kampus" },
  stGpsUnavail:    { en:"⚠️ GPS unavailable — using campus pin", bm:"⚠️ GPS tiada — guna pin kampus" },
  stGpsNotSup:     { en:"⚠️ GPS not supported — using campus pin", bm:"⚠️ GPS tidak disokong — guna pin kampus" },
  stDiscovering:   { en:"🛰️ GPS locked — discovering nearby food…", bm:"🛰️ GPS diperoleh — mencari makanan berdekatan…" },
  stOverpassDown:  { en:"⚠️ Overpass unreachable — showing cached & saved spots", bm:"⚠️ Overpass tidak dapat dihubungi — papar tempat cache & tersimpan" },
  stCached:        { en:"📦 Loaded", bm:"📦 Dimuat" },
  stNearbyCached:  { en:"nearby spots (cached)", bm:"tempat berdekatan (cache)" },
  stFound:         { en:"🌐 Found", bm:"🌐 Ditemui" },
  stNearby:        { en:"nearby spots", bm:"tempat berdekatan" },

  // grocery text (dynamic)
  groceryMsg:      { en:"Hi! Could you pick up {list} on the way home for dinner tonight? 🛒", bm:"Hai! Boleh beli {list} dalam perjalanan pulang untuk makan malam malam ini? 🛒" },
  // misc dynamic
  justNow:         { en:"just now", bm:"baru sahaja" },
  mAgo:            { en:"m ago", bm:"m lalu" },
  hAgo:            { en:"h ago", bm:"j lalu" },
  dAgo:            { en:"d ago", bm:"h lalu" },
  walk:            { en:"walk", bm:"jalan" }
};

/* mutable module-level language state (exported read-only view) */
export const i18nState = {
  lang: (function(){ try{ return localStorage.getItem("bitedecide_lang") || "en"; }catch(e){ return "en"; } })()
};
let lang = i18nState.lang;

export function t(key, vars){
  const e = I18N[key];
  let s = e ? (e[i18nState.lang] || e.en) : key;
  if(vars) Object.keys(vars).forEach(k => { s = s.replace("{" + k + "}", vars[k]); });
  return s;
}

export function setLang(l){
  i18nState.lang = l;
  lang = l;
  try{ localStorage.setItem("bitedecide_lang", l); }catch(e){}
  renderLangChrome();
}

export function renderLangChrome(){
  document.querySelectorAll("#btn-lang-en, #btn-lang-bm").forEach(b =>
    b.setAttribute("aria-pressed", String(b.dataset.lang === i18nState.lang)));
  document.querySelectorAll("[data-i18n]").forEach(el => { el.innerHTML = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-attr]").forEach(el => {
    el.dataset.i18nAttr.split(",").forEach(pair => {
      const [attr, key] = pair.split(":");
      el.setAttribute(attr, t(key));
    });
  });
}
