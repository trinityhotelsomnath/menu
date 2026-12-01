/* ===========================================================================
 * v1.6 – APPROX CALORIES (dish naam se) + FORMAT FIX
 * - Ingredients na likhe hon to bhi naya item add karte hi "≈ X–Y kcal" apne aap.
 * - Ingredients likhe hon to v1.4 wala exact calculation hi chalega (AUTO).
 * - Public menu (Restaurant + In-Room) me har value "N kcal" / "N–N kcal" format me.
 * - fixAllCalories(): editor se ek baar chalayein – khaali / bahut galat values
 *   theek karta hai, pehle "Calories_Backup" sheet me purani values save karta hai.
 * Values = standard Indian restaurant serving (1 plate / 1 piece jahan likha ho).
 * ========================================================================= */

var CAL_RULES = [
  // ---- Beverages ----
  [/bottled water|mineral water|^water/, 0, 0],
  [/aerated|soft drink|cola|soda/, 140, 160],
  [/mojito/, 120, 150],
  [/\blime\b|nimbu|shikanji/, 60, 90],
  [/chaas|chhach|buttermilk/, 40, 60],
  [/lassi/, 220, 280],
  [/cold coffee/, 220, 260],
  [/milk ?shake|shake/, 280, 350],
  [/bournvita|horlicks|boost/, 180, 210],
  [/haldi|turmeric milk|hot milk|^milk/, 140, 160],
  [/coffee/, 80, 110],
  [/\btea\b.*cookie/, 150, 200],
  [/\btea\b|\bchai\b/, 70, 90],
  [/juice/, 110, 140],
  // ---- Breakfast / light ----
  [/corn ?flakes|choco ?flakes|cereal|muesli/, 220, 260],
  [/cut fruit|fruit platter|seasonal fruit|fruit bowl/, 80, 120],
  [/bread.*butter|butter toast|toast/, 250, 300],
  [/puri|poori/, 550, 650],
  [/plain paratha.*sabzi|paratha.*sabzi|paratha.*sabji/, 420, 480],
  [/aloo paratha|gobi paratha|methi paratha|paneer paratha|mooli paratha/, 300, 360],
  [/lachha|laccha/, 250, 300],
  [/paratha/, 250, 300],
  [/upma|poha/, 250, 300],
  [/idli 65/, 300, 340],
  [/idli/, 180, 230],
  [/vada|wada/, 280, 330],
  [/rava dosa/, 280, 330],
  [/masala dosa|ghee.*dosa|podi.*dosa|mysore/, 330, 400],
  [/dosa/, 250, 330],
  [/uttapam|uthappam/, 260, 320],
  [/khaman|dhokla/, 180, 220],
  [/bhaji|bhajiya|pakoda|pakora/, 300, 350],
  [/thepla/, 250, 300],
  // ---- Desserts ----
  [/brownie/, 450, 550],
  [/ice ?cream|kulfi/, 130, 170],
  [/gulab jamun/, 300, 350],
  [/rasgulla|ras ?malai|rasmalai/, 220, 280],
  [/halwa|sheera|shira/, 350, 420],
  [/kheer|payasam|basundi/, 250, 300],
  // ---- Accompaniments / salads / soups ----
  [/papad nu|papad ki/, 180, 230],
  [/fried papad/, 60, 80],
  [/masala papad/, 50, 70],
  [/papad/, 30, 40],
  [/tikhari/, 150, 200],
  [/raita|curd|dahi$/, 100, 140],
  [/green salad|kachumber/, 50, 80],
  [/salad|chaat|peanut/, 150, 200],
  [/clear soup/, 50, 70],
  [/cream of|mushroom.*(soup|sorba|shorba)/, 130, 170],
  [/soup|shorba|sorba/, 90, 140],
  // ---- Continental ----
  [/pizza/, 650, 800],
  [/burger/, 400, 500],
  [/grilled cheese|cheese.*sandwich|paneer sandwich|club sandwich/, 350, 420],
  [/sandwich/, 250, 320],
  [/alfredo|white sauce|cheese pasta/, 550, 650],
  [/pasta|penne|spaghetti|macaroni|arrabbiata/, 450, 550],
  [/fries|french fries/, 350, 420],
  // ---- Rice ----
  [/steam(ed)? rice|plain rice/, 250, 300],
  [/jeera rice|ghee rice/, 330, 380],
  [/biryani|biriyani/, 450, 550],
  [/fried rice/, 400, 480],
  [/pulao|palak rice/, 350, 420],
  [/khichdi.*kadhi|kadhi.*khichdi/, 420, 480],
  [/khichdi/, 300, 350],
  // ---- Breads ----
  [/cheese.*naan|cheese garlic/, 350, 400],
  [/kashmiri naan|stuffed naan|kulcha/, 300, 350],
  [/butter naan|garlic naan/, 300, 330],
  [/naan/, 260, 300],
  [/missi roti/, 140, 160],
  [/tandoori roti.*butter|butter.*tandoori roti/, 140, 160],
  [/tandoori roti/, 110, 130],
  [/phulka.*butter|roti.*butter|butter roti/, 100, 120],
  [/phulka|chapati|\broti\b/, 70, 90],
  [/bajra|bhakri|rotla/, 120, 150],
  // ---- Indo-Chinese / starters ----
  [/noodle|chow ?mein|hakka/, 400, 480],
  [/manchurian.*gravy/, 300, 360],
  [/thai.*curry/, 300, 380],
  [/manchurian|65|chilli|chili|crispy|dragon|kung pao|schezwan|szechuan|pepper|honey/, 300, 380],
  [/spring roll/, 300, 350],
  [/tikka|kebab|kabab|seekh|tikki|cutlet/, 250, 320],
  // ---- Dal ----
  [/dal makhani|makhani dal/, 300, 350],
  [/dal|daal|kadhi/, 180, 230],
  // ---- Main course ----
  [/kaju|cashew/, 400, 480],
  [/malai kofta|kofta/, 400, 450],
  [/bhurji|keema/, 320, 380],
  [/paneer/, 350, 420],
  [/mushroom/, 220, 280],
  [/chole|chana|rajma/, 280, 330],
  [/baingan|ringan|bharta/, 160, 200],
  [/bhindi|okra/, 180, 220],
  [/aloo|bateta|potato/, 220, 270],
  [/shaak|sabzi|sabji|undhiyu|sev tameta|ganthiya|papad nu/, 200, 260],
  [/methi|palak|matar|corn/, 250, 300],
  [/handi|kolhapuri|jalfrezi|hyderabadi|diwani|lababdar|navratan|kadai|kadhai|\bveg\b|vegetable|\bmix/, 260, 320]
];

var CAL_CAT_DEFAULT = [
  [/beverage|drink/, 100, 150], [/dessert|sweet/, 250, 350], [/soup/, 90, 140],
  [/salad/, 120, 180], [/accompan/, 60, 120], [/starter|snack/, 260, 320],
  [/bread|roti/, 120, 180], [/rice|biryani/, 350, 420], [/breakfast/, 250, 320],
  [/chinese/, 300, 380], [/pizza|pasta|sandwich|continental/, 400, 500],
  [/dal/, 180, 230], [/main|gujarat|jain|.*/, 280, 340]
];

function normDish_(s) {
  return String(s || '').toLowerCase()
    .replace(/[^a-z0-9() ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Dish naam (+category) se approx calories. Hamesha ek result deta hai. */
function estimateCaloriesByName_(name, categoryName) {
  var n = normDish_(name), c = normDish_(categoryName), r = null, i;
  for (i = 0; i < CAL_RULES.length && !r; i++) if (CAL_RULES[i][0].test(n)) r = CAL_RULES[i];
  if (!r) for (i = 0; i < CAL_CAT_DEFAULT.length && !r; i++) if (CAL_CAT_DEFAULT[i][0].test(c)) r = CAL_CAT_DEFAULT[i];
  var lo = r[1], hi = r[2];
  // "(2 pcs)" / "(3 pcs)" jaise portion: rotis/papad per-piece values ko multiply karo
  var pc = /\((\d+)\s*(pcs?|pieces?|slices?)\)/.exec(String(name || '').toLowerCase());
  if (pc && /roti|phulka|papad|chapati|naan|kulcha/.test(n)) { var k = Number(pc[1]) || 1; lo *= k; hi *= k; }
  return { lo: lo, hi: hi, mid: Math.round((lo + hi) / 2), label: lo === hi ? lo + ' kcal' : lo + '–' + hi + ' kcal' };
}

/** Estimate ko menu text me: "≈ 300–350 kcal" (paani jaisi 0 wali cheez: "0 kcal"). */
function estLabel_(e) { return e.mid === 0 ? '0 kcal' : '≈ ' + e.label; }

/** Kisi bhi calorie text ko ek format me: "120" -> "120 kcal", "120-130" -> "120–130 kcal". */
function formatCalories_(v) {
  var s = String(v == null ? '' : v).trim();
  if (!s) return '';
  var m = /^(≈\s*)?(\d+(?:\.\d+)?)\s*(?:[-–—to]+\s*(\d+(?:\.\d+)?))?\s*(k?cal(?:ories)?)?\.?\s*(\(.*\))?$/i.exec(s);
  if (!m) return s;
  var a = Math.round(Number(m[2])), b = m[3] ? Math.round(Number(m[3])) : null;
  return (m[1] ? '≈ ' : '') + (b && b !== a ? a + '–' + b : a) + ' kcal';
}

/** Calories text ka beech ka number (comparison ke liye). */
function calMid_(v) {
  var nums = String(v || '').match(/\d+(?:\.\d+)?/g);
  if (!nums) return null;
  var a = Number(nums[0]), b = nums[1] ? Number(nums[1]) : a;
  return (a + b) / 2;
}

/**
 * Editor se ek baar chalayein (Run ▸ fixAllCalories).
 * - Khaali calories: naam se approx bhar deta hai (status EST).
 * - Galat lagne wali (estimate se 40%+ alag) printed values: approx se badal deta hai.
 * - Ingredients se bani (AUTO) values ko kabhi nahi chhedta.
 * - Sab purani values "Calories_Backup" sheet me pehle save hoti hain.
 */
function fixAllCalories() {
  ensureItemExtraCols_();
  var sh = sheet_(SHEET.ITEMS);
  var vals = sh.getDataRange().getValues();
  var head = vals[0].map(function (h) { return String(h).trim(); });
  var cI = head.indexOf('Calories'), sI = head.indexOf('Calorie_Status'), nI = head.indexOf('Item_Name'),
      catI = head.indexOf('Category_ID'), idI = head.indexOf('Item_ID');
  var cats = {};
  readTable_(SHEET.CATS).rows.forEach(function (c) { cats[c.Category_ID] = c.Category_Name || ''; });
  var backup = [['Item_ID', 'Item_Name', 'Old_Calories', 'Old_Status', 'New_Calories', 'Reason', 'Changed_At']];
  var now = new Date(), changed = 0;
  for (var r = 1; r < vals.length; r++) {
    var name = vals[r][nI]; if (!name) continue;
    var old = String(vals[r][cI] || '').trim(), st = sI >= 0 ? String(vals[r][sI] || '') : '';
    if (st === 'AUTO' && old) continue;
    var est = estimateCaloriesByName_(name, cats[vals[r][catI]]);
    var mid = calMid_(old), reason = '', next = old;
    if (!old || mid === null) { next = estLabel_(est); reason = 'khaali tha'; }
    else if (est.mid > 0 && (mid / est.mid < 0.6 || mid / est.mid > 1.67)) { next = estLabel_(est); reason = 'galat lag raha tha'; }
    else { next = formatCalories_(old); reason = next !== old ? 'format' : ''; }
    if (!reason) continue;
    backup.push([vals[r][idI], name, old, st, next, reason, now]);
    sh.getRange(r + 1, cI + 1).setValue(next);
    if (sI >= 0 && reason !== 'format') sh.getRange(r + 1, sI + 1).setValue('EST');
    changed++;
  }
  if (backup.length > 1) {
    var ss = ss_(), b = ss.getSheetByName('Calories_Backup') || ss.insertSheet('Calories_Backup');
    b.getRange(b.getLastRow() + 1, 1, backup.length, backup[0].length).setValues(backup);
  }
  try { if (typeof clearMenuCache === 'function') clearMenuCache(); } catch (e) {}
  Logger.log('Calories fixed: ' + changed + ' items. Purani values "Calories_Backup" sheet me hain.');
  return changed;
}
