# Præcise animationer for hver øvelse

Hver øvelse i Bokseprogram har en animation: en streg-figur (SVG). Mathias vil have, at animationen viser PRÆCIS den øvelse, der står i navn og beskrivelse:
rigtig startstilling, rigtig bevægelse, rigtig rækkefølge og antal, rigtigt udstyr (håndvægte, bold, stang, skammel, væg, kegle) det rigtige sted,
og en makker, hvis øvelsen laves med makker. "Vist som …"-tilnærmelser skal erstattes af præcise animationer.

## Sådan er en animation beskrevet (JSON)
{ "s": [ ...punkter... ], "p": rekvisit eller liste af rekvisitter, "scene": [ ...ting i rummet... ], "partner": {...}, "c": "kort dansk billedtekst" }

### Punkter i "s" (afspilles i rækkefølge og i loop)
1. Klods: ["navn", antal, tempo, side]: en færdig bevægelse fra moves.txt (samme mappe). tempo "slow" | "n" | "fast"; side "" | "R" | "L".
   Brug klodser, når de passer PRÆCIST.
2. Egen stilling: [{vinkler}, sekunder, {"a": anker, "v": "s" | "f", "g": true/false}]. Figuren glider blødt fra én stilling til den næste.
   Første stilling bør være udgangsstillingen, og den sidste glider tilbage til den første, når animationen starter forfra.

### Vinkler i en stilling (grader). Udeladte vinkler er stående med armene ned.
Fra siden ("v": "s") vender figuren mod HØJRE. "Nær" side er tættest på dig (tegnes mørk), "fjern" side bag kroppen (tegnes grå).
- t: overkroppen målt fra lodret op. 0 = oprejst, 90 = vandret med hovedet fremad (højre), -90 = liggende på ryggen med hovedet bagud (venstre).
- aNu, aNf: nær arm: overarm og underarm målt fra LODRET NED. 0 = hænger ned, 90 = peger fremad vandret, 180 = lige op, -90 = peger bagud vandret.
  Vinklerne er ABSOLUTTE (ikke i forhold til overarmen). Fx albuen bøjet 90° med hånden op: aNu 0, aNf 180.
- aFu, aFf: fjern arm på samme måde.
- lNt, lNs: nær ben: lår og skinneben målt fra lodret ned, plus = fremad. Stående: 0, 0. Lår vandret frem, skinneben lodret (knæ 90°): lNt 90, lNs 0.
  Knæ i gulvet bag dig i udfald: lNt -20, lNs -90 (skinnebenet ligger vandret bagud).
- lFt, lFs: fjern ben.
- air: løft over gulvet i px (hop, eller stå OPPE PÅ en skammel: air = skamlens højde).
- dx: forskydning til siden i px (bruges til at flytte figuren, fx skridt).
Forfra ("v": "f"): plus er UDAD fra kroppens midte for både nær (figurens højre side på skærmen) og fjern arm/ben; t er læn mod højre.
Kropsmål: overkrop 46, overarm 24, underarm 22, lår 30, skinneben 30, hoved radius 9 (+4 hals). Gulvet er y = 0.
Figuren sættes altid ned, så dens LAVESTE punkt rører gulvet (+ air). Brug air, når figuren står på en skammel.

### Anker ("a") = det, der står stille på gulvet mellem stillingerne
"feet" (nær fod), "ffoot" (fjern fod), "hands" (hænderne), "nhand" (nær hånd), "hip", "mid" (midt mellem fødderne), "none" (hoften står stille, dx flytter).
Vælg ankeret, så fødder/hænder i gulvet ikke glider.

### Rekvisitter "p" (i hænderne)
"db" (håndvægt i hver hånd), "dbn" (én håndvægt i den nære hånd), "ballfeet" (bold mellem fødderne), "dbfeet" (vægt mellem fødderne), "db1" (én vægt/kettlebell holdt med begge hænder), "ball" (medicinbold i hænderne), "bar" (power bar/stang i hænderne),
"plet" (plethandsker), "rope" (sjippetov), "slide" (slidere under fødderne). Liste tilladt, fx ["db","slide"]. Klodsernes egen rekvisit gælder kun, hvis p mangler.
Handsker (boksehandsker) tegnes, når en stilling har "g": true eller klodsen er et slag.

### Ting i rummet "scene" (x i px, ankeret er x = 0, plus er fremad/højre)
{"t":"stool","x":0,"w":44,"h":30} skammel (h = højde; standard 30), {"t":"wall","x":-40} væg, {"t":"ball","x":30,"r":10} medicinbold på gulvet, {"t":"cone","x":40} kegle.

### Makker "partner"
{"x": 75, "s": [...punkter...], "p": "plet"} tegnes lysere og spejlet, så den vender mod figuren, x px foran. Dens stillinger skrives som om den vendte mod højre.
Står makkeren BAG figuren og vender samme vej, så brug negativ x og "face": "same".
Brug den til plet-arbejde (makkeren holder pletterne), makker der holder fødderne/benene, makkerstræk osv.
Pletholder-stilling: {"aNu": 40, "aNf": 120, "aFu": 40, "aFf": 120, "lNt": 12, "lNs": 6, "lFt": -12, "lFs": -12}.


## NYT: flere muligheder (brug dem!)
- Visning OVENFRA: "v": "o" (på ryggen) eller "op" (på maven) i en egen stilling. Vinklerne skrives som FORFRA (plus = udad til siderne), men figuren tegnes liggende på ryggen
  på en måtte set ovenfra med hovedet til venstre. Brug den til øvelser på gulvet, hvor arme eller ben går UD TIL SIDERNE:
  vinduesviskere, spred og saml benene, sneengle, sidebenløft liggende på ryggen, "dirty dogs" set ovenfra osv. Brug anker "hip".
  Eksempel på vinduesviskere: /tmp/claude-0/-home-user/4002076a-8370-5667-b78c-af1ac293d143/scratchpad/an/top.json
- Nakke: "nk" i en stilling bøjer hovedet i forhold til overkroppen (grader, plus = mod brystet/fremad). Fx skulderstand, hovedet hviler i gulvet.
- Makker bag figuren, der vender samme vej: "partner": {"x": -60, "face": "same", "s": [...]}.
- Flere rekvisitter: "dbn" (én håndvægt kun i den nære hånd, fx etarms roning), "ballfeet" (bold mellem fødderne), "ballknees" (bold mellem knæene),
  "dbfeet" (vægt mellem fødderne), "slidehands" (slidere under hænderne). Kan kombineres i en liste, fx ["dbn","slide"].
- Planke og armbøjningsklodserne er rettet, så hænder og tæer står på gulvet.

## Værktøj: tegn og tjek
node node src/tools/render-anim.js dine-specs.json ark.png ["navn1|navn2"]
Skriver ark.png (8 billeder pr. øvelse) og en rapport med højde h og x for fødder, hænder, hofte og hoved i hver egen stilling.
Se ALTID på billedet med Read-værktøjet, og ret, til bevægelsen ligner beskrivelsen. Tjek i rapporten, at fx en fod på en skammel har h ≈ skamlens højde,
at hænder i gulvet har h ≈ 0, og at intet svæver. Eksempel på en færdig præcis animation: /tmp/claude-0/-home-user/4002076a-8370-5667-b78c-af1ac293d143/scratchpad/an/test1.json.
Se også klodsernes vinkler i /home/user/src/anim.js (MOVES) som inspiration til stillinger (fx SQ, PLK, BENT, LIE, GUARD).

## Regler
- Følg navn og beskrivelse præcist: startstilling, bevægelse, antal og rækkefølge, udstyr og hvor det er (i hænderne, under fødderne, på gulvet, skammel).
- Lange tal (fx "40 lige slag") vises med 4-6 gentagelser; skriv det rigtige tal i c. Hold animationen på 2-10 sek.
- c: kort dansk billedtekst (højst 80 tegn), der beskriver det, der VISES. Ingen "vist som". Almindelig skrivemåde.
- Kan noget ikke ses med en streg-figur (greb, fingre, håndledsdrej, nakkebevægelse), så vis resten præcist og nævn detaljen kort i c.
- null kun for ting, der ikke er en kropsbevægelse (fx "Hurtigt tempo", "Fangeleg").
- Skriv selv på dansk og med egne ord.

## Output
Ét JSON-objekt { "øvelsens navn præcis som i input": spec | null, ... } for ALLE øvelser i din input-fil, skrevet til den sti, du har fået.
Tjek til sidst med python, at filen er gyldig JSON, og at alle navne er med. Svar kun med antal øvelser, hvor mange der fik egne stillinger, og 3 eksempler.
