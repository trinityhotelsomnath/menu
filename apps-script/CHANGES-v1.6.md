# v1.6 – Calories fix (1 Dec 2026)

Live Apps Script deployment: **Version 27**, Deployment ID unchanged (link aur QR same).

## Kya theek hua
- **Naya item add karte hi approx calories** (`≈ X–Y kcal`) dish ke naam + category se apne aap.
  Ingredients likhne par pehle jaisa exact calculation (AUTO) hi chalega.
- Admin me Calories field ab editable hai (khud bhi likh sakte hain). Naam/category badalte hi estimate auto-update.
- Restaurant + In-Room dono menu me calories ek format me: `320 kcal`, `120–130 kcal`, `≈ 300–350 kcal`.
- `fixAllCalories()` ek baar chalaya: 137 items theek kiye (khaali / format / bahut galat values).
  Purani values Google Sheet ke **Calories_Backup** tab me save hain.

## Code.gs me badlav
1. `getPublicMenu` → `k: formatCalories_(it.Calories)`
2. `validateItem_` → ingredients se calorie na bane to `estimateCaloriesByName_()` (status `EST`)
3. `actPreviewCalories_` → ingredients khaali hon to naam se estimate
4. File ke end me `CalorieEstimate.gs` wala poora code (is folder me copy)

## AdminScript.html me badlav
- Calories input se `readOnly` hataya, `previewCalories` ko `name` + `categoryId` bheje,
  `EST` status handle, naam/category change par auto-estimate.
