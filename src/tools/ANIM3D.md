# Den nye figur (3D): sådan beskrives en øvelse

Bokseprogram viser en animation for hver øvelse. Den nye figur er et 3D-skelet set skråt forfra. Du beskriver IKKE vinkler, men HVOR tingene er i rummet:
hvor hoften er, hvordan kroppen vender, og hvor fødder og hænder er. Knæ og albuer regnes ud, så fødder og hænder står præcis, hvor du siger.
Målet er, at animationen viser øvelsen 1:1 med navn og beskrivelse: rigtig stilling, rigtig bevægelse, rigtigt udstyr det rigtige sted, makker når der er en.

Motoren: /home/user/src/anim3d.js. Værktøj til at tegne og kontrollere: `node /home/user/src/tools/render3d.js specs.json ark.png ["navn1|navn2"]`.

## Rummet
Enheder er meter. x er til siden (plus = mod højre på skærmen set fra kameraet "f"), y er op (gulvet er y = 0), z er mod beskueren.
Figuren er 1,75 m: hoften står i y ≈ 0,86, skuldrene i ≈ 1,36, hovedet ≈ 1,53. Ben: lår 0,44 + skinneben 0,43 (fod til hofte højst 0,87). Foden er 0,17 m fra ankel til tå (plus hæl). Arm: overarm 0,30 + underarm 0,27 (hånd til skulder højst 0,57). Hoftebredde 0,17, skulderbredde 0,23.
Er et mål længere væk end benet eller armen kan nå, strækkes lemmet mod målet, og rapporten skriver "UDEN FOR RÆKKEVIDDE". Ret så målet.

## Spec (JSON)
```
{ "cam": "f", "p": "db", "lift": 0.08, "scene": [...], "partner": {...},
  "s": [ [stilling, sekunder], [stilling, sekunder], ... ],
  "c": "kort dansk billedtekst (højst 80 tegn)" }
```
`s` afspilles i rækkefølge og i loop: sidste stilling glider tilbage til den første. Figuren glider blødt mellem stillingerne (en stilling, der står to gange i træk, er et hold).
En fod, der flytter sig langs gulvet, løftes automatisk i en bue (`lift`, standard 0,08 m; sæt 0 for at slå det fra, fx ved glidende fødder på slidere).

### Stilling (alle felter valgfri)
- `base`: grundstilling, som felterne lægges oven på (liste nedenfor). Flyttes `p` eller `yaw`, følger grundstillingens fødder og hænder med.
- `p`: [x, y, z] hoftens midte. Stående 0,86. Dyb squat ≈ 0,46. Liggende ≈ 0,10. Planke ≈ 0,42.
- `yaw`: kroppens drejning om lodret i grader. 0 = vender mod beskueren, 90 = vender mod højre, 180 = ryggen til, -90 = mod venstre. Brug 35 for bokseposition (venstre fod forrest).
- `tyaw`: overkroppens ekstra drejning i forhold til hoften (rotation i slag, russian twists).
- `lean`: foroverbøjning i grader. 90 = overkroppen vandret med hovedet fremad (planke, armbøjning, alle fire), -90 = på ryggen med hovedet bagud. Hoften er omdrejningspunktet.
- `sway`: hældning til siden (sideplanke ≈ 78, sidebøjning ≈ 25).
- `head`: nik i grader (plus = hagen mod brystet).
- `fr`, `fl`: højre og venstre fod (ankel) [x, y, z]. y = 0 på gulvet (0,04 hvis foden ligger fladt), skamlens højde oppe på en skammel.
- `hr`, `hl`: højre og venstre hånd [x, y, z]. Hænder i gulvet: y = 0.
- `hR`, `hL`: hænderne i forhold til hoften i stedet (følger med, når hoften flytter sig, fx hængende arme i et step-up).
- `fyr`, `fyl`: fodens drejning om skinnebenet i grader (tæerne ud/ind), fx 30 udad i sumo squat.
- `ar`, `al`: ankelvinkel i grader (plus = tæerne op mod skinnebenet, minus = tæerne ned). Foden sidder ellers vinkelret på skinnebenet og peger den vej, knæet bøjer; står foden på gulvet eller ligger kroppen på maven, vippes tæerne automatisk op, så de rører gulvet.
- Hænder tegnes som en kort håndform, der fortsætter underarmen; står hånden i gulvet, ligger den fladt med fingrene fremad.
- `k`: knæenes bøjeretning: `"fwd"` (standard, fremad), `"out"` (udad, sumo/frøhop/squat med knæene ud), `"in"`.
- `rope`: sjippetovets vinkel (0 = under fødderne, 180 = over hovedet, 360 = en hel omgang). Brug `"e": "lin"` på stillingerne, så tovet drejer jævnt. Tovet drejer altid fremad, også fra 360 tilbage til 0 i loopet, så sæt vinklen til 0, 180, 360 (eller 720 ved to omgange) og lad sidste stilling være 360·n.
- `e`: `"lin"` giver jævn (lineær) overgang fra denne stilling til den næste i stedet for blød opbremsning. Brug den til løb, sjip og roterende bevægelser.

Højre og venstre: `fr`/`hr` er figurens HØJRE side, som set fra kameraet "f" er på skærmens højre side, når figuren vender mod beskueren.

### Grundstillinger (`base`)
| base | hvad | p | fødder | hænder |
|---|---|---|---|---|
| stand | stående, armene ned | [0, .86, 0] | ±0,11 | ±0,20, y .80 |
| wide | stående, bred | [0, .86, 0] | ±0,26 | |
| guard | bokseposition, yaw 35, hænderne ved hagen | [0, .83, 0] | højre bag, venstre foran | y 1,22–1,28 |
| squat | dyb squat, lean 22, armene frem | [0, .46, -.16] | ±0,18 | frem, y .95 |
| halfsquat | halv squat, lean 15 | [0, .66, -.10] | ±0,16 | frem, y 1,0 |
| lunge | udfald, højre fod frem (z .42), venstre tilbage (z -.46) | [0, .56, -.05] | | langs siden |
| plank | høj planke på hænderne, lean 82, hovedet mod beskueren (+z) | [0, .42, 0] | z -.75, y .04 | z .42, y 0 |
| plankelbow | planke på albuerne, lean 84 | [0, .36, 0] | z -.74 | z .62, y 0 |
| pushdown | bunden af en armbøjning, lean 88 | [0, .22, 0] | z -.80 | z .30, y 0 |
| quad | på alle fire (hænder og knæ), lean 86 | [0, .48, 0] | z -.52 | z .48, y 0 |
| lieback | på ryggen, strakte ben (fødderne mod +z), hovedet mod -z | [0, .10, 0] | z .86, y .05 | langs siden |
| liebent | på ryggen med bøjede knæ (fødderne i gulvet ved z .46) | [0, .10, 0] | z .46 | langs siden |
| lieprone | på maven, hovedet mod +z, fødderne mod -z | [0, .10, 0] | z -.84 | ved skuldrene |
| sit | siddende med strakte ben mod +z, lean -10 | [0, .10, 0] | z .80 | ved hoften |
| sitbent | siddende, lænet lidt tilbage, bøjede knæ (russian twist) | [0, .10, 0] | z .40 | foran brystet |
| kneel | knæstående, oprejst | [0, .46, 0] | knæ i gulvet, fødder z -.43 | langs siden |
| sideplank | sideplanke på højre albue, kroppen langs x, sway 78 | [0, .30, 0] | x -.80 | højre i gulvet, venstre op |
| bent | foroverbøjet med let bøjede knæ (roning, good morning), lean 65 | [0, .78, -.10] | ±0,14 | hængende frem |
| crab | krabbe: bagdelen oppe, hænderne bag, fødderne foran, lean -48 | [0, .20, 0] | z .42 | z -.50, y 0 |

Hovedet vender altid i overkroppens retning. I `plank`, `quad`, `lieprone` kigger figuren mod +z (mod beskueren i "f"; mod venstre i "s"). I `lieback`/`sit` ligger hovedet mod -z.

### Kamera (`cam`)
`f` skråt forfra fra venstre (standard, godt til det meste), `fr` skråt forfra fra højre, `ff` lige forfra, `s` fra siden (planke, armbøjning, udfald, liggende øvelser, hvor profilen siger mest), `sr` fra den anden side, `t` skråt ovenfra (øvelser på gulvet, hvor arme eller ben går ud til siderne: vinduesviskere, sneengle, dirty dogs), `tt` lige ovenfra.
Vælg det kamera, der viser bevægelsen tydeligst. Rammen tilpasses automatisk hele forløbet.

### Rekvisitter (`p`, én eller en liste)
`db` håndvægt i hver hånd, `dbr`/`dbl` kun i højre/venstre hånd, `db1` én vægt holdt med begge hænder (tegnes mellem hænderne), `kb` kettlebell/én vægt under hænderne, `bar` power bar/stang mellem hænderne (sæt hænderne ca. 0,5 m fra hinanden), `ball` medicinbold i hænderne (mellem dem), `ballfeet` bold mellem fødderne, `ballknees` bold mellem knæene, `dbshins` håndvægt lagt på skinnebenene (mellem anklerne), `gloves` boksehandsker, `plet` plethandsker (bruges på makkeren), `rope` sjippetov (kræver `rope`-vinkel i stillingerne), `slide` slidere under fødderne, `slidehands` slidere under hænderne.
Hold hænderne, hvor udstyret er: en power bar på skuldrene = hænderne ved skuldrene, bredt. En medicinbold ved brystet = hænderne ved brystet tæt sammen.

### Ting i rummet (`scene`)
`{"t":"stool","x":0,"z":0.45,"h":0.32,"w":0.5,"d":0.35}` skammel (h = højde; en fod oppe på den har ankel y = h, og tæerne holdes automatisk oven på skamlen). Det samme gælder en bold i scenen (ankel y ≈ 0,24). `{"t":"wall","x":-0.22}` væg i et plan ved x. `{"t":"cone","x":1,"z":0}` kegle. `{"t":"ball","x":0.3,"z":0.2}` medicinbold på gulvet. `{"t":"bag","x":0,"z":0.7}` sandsæk, der hænger ned. `{"t":"barfloor","x":0,"z":0}` power bar, der ligger på gulvet langs z (at hoppe over).

### Makker (`partner`)
`"partner": { "p": "plet", "s": [[stilling, sek.], ...] }` tegnes som en lysere figur med egne stillinger (samme format). Placer den med `p` og `yaw`, typisk over for figuren: `{"base":"guard","p":[0,0.83,1.3],"yaw":180}` for en pletholder (yaw 180 = vender mod figuren, hænderne frem mod den). Makkeren skal være der, når øvelsen laves med makker (pletholder, holder fødderne, makkerstræk, skub, træk).

## Fremgangsmåde
1. Læs navn og beskrivelse. Afgør: udgangsstilling, bevægelsens faser, udstyr og hvor det er, makker, kamera.
2. Skriv stillingerne. Start fra en `base`, og flyt kun det, der skal flyttes. Antal: 1 gentagelse pr. side, 2–4 i alt; løb/sjip 2–4 skridt. Hold hele animationen på 1–6 sek.
3. Tegn med `render3d.js`, SE på arket (Read-værktøjet), og læs rapporten: ingen "UNDER GULVET", ingen "UDEN FOR RÆKKEVIDDE", fødder h = 0 når de står på gulvet, hænder h = 0 når de er i gulvet, fod h = skamlens højde på en skammel.
4. Ret, og tegn igen, til det er rigtigt. Sammenlign billedet med beskrivelsen punkt for punkt.
5. Billedtekst `c`: kort og dansk om det, der vises. Ingen engelsk, ingen "vist som".

## Eksempler, der er kontrolleret
Squat: `{"cam":"f","s":[[{"base":"stand"},0.5],[{"base":"squat"},0.6],[{"base":"stand"},0.5]],"c":"Squat"}`
Armbøjning: `{"cam":"s","s":[[{"base":"plank"},0.5],[{"base":"pushdown"},0.6],[{"base":"plank"},0.5]],"c":"Armbøjning"}`
Mavebøjning: `{"cam":"s","s":[[{"base":"liebent","hr":[0.12,0.26,-0.02],"hl":[-0.12,0.26,-0.02]},0.5],[{"base":"liebent","lean":-55,"hr":[0.12,0.52,0],"hl":[-0.12,0.52,0]},0.5],[{"base":"liebent","hr":[0.12,0.26,-0.02],"hl":[-0.12,0.26,-0.02]},0.5]],"c":"Mavebøjning: skuldrene løftes fra gulvet"}`
Sjip: `{"cam":"f","p":"rope","lift":0,"s":[[{"base":"stand","hr":[0.34,0.86,0.12],"hl":[-0.34,0.86,0.12],"rope":0,"e":"lin"},0.12],[{"base":"stand","p":[0,0.94,0],"fr":[0.11,0.08,0],"fl":[-0.11,0.08,0],"hr":[0.34,0.88,0.12],"hl":[-0.34,0.88,0.12],"rope":180,"e":"lin"},0.12],[{"base":"stand","hr":[0.34,0.86,0.12],"hl":[-0.34,0.86,0.12],"rope":360,"e":"lin"},0.12]],"c":"Sjip"}`
Skulderpres: `{"cam":"f","p":"db","s":[[{"base":"stand","hr":[0.30,1.25,0.08],"hl":[-0.30,1.25,0.08]},0.5],[{"base":"stand","hr":[0.22,1.70,0.02],"hl":[-0.22,1.70,0.02]},0.5],[{"base":"stand","hr":[0.30,1.25,0.08],"hl":[-0.30,1.25,0.08]},0.5]],"c":"Skulderpres med håndvægte"}`
Jab-cross på plet: `{"cam":"f","p":"gloves","s":[[{"base":"guard"},0.3],[{"base":"guard","hl":[0,1.30,0.60],"tyaw":-20},0.2],[{"base":"guard"},0.3],[{"base":"guard","hr":[0.05,1.30,0.60],"tyaw":35},0.2]],"partner":{"p":"plet","s":[[{"base":"guard","p":[0,0.83,1.3],"yaw":180,"hr":[-0.12,1.28,0.75],"hl":[0.12,1.28,0.75]},1]]},"c":"Jab og cross mod makkerens pletter"}`
Step-up: `{"cam":"f","scene":[{"t":"stool","x":0,"z":0.45,"h":0.32,"w":0.5,"d":0.35}],"s":[[{"base":"stand","p":[0,0.86,-0.1],"hR":[0.2,-0.06,0.04],"hL":[-0.2,-0.06,0.04]},0.4],[{"base":"stand","p":[0,0.86,-0.05],"fr":[0.11,0.32,0.45],"fl":[-0.11,0,-0.1],"hR":[0.2,-0.06,0.04],"hL":[-0.2,-0.06,0.04]},0.4],[{"base":"stand","p":[0,1.18,0.45],"fr":[0.11,0.32,0.45],"fl":[-0.11,0.32,0.45],"hR":[0.2,-0.06,0.04],"hL":[-0.2,-0.06,0.04]},0.5],[{"base":"stand","p":[0,0.86,-0.05],"fr":[0.11,0.32,0.45],"fl":[-0.11,0,-0.1],"hR":[0.2,-0.06,0.04],"hL":[-0.2,-0.06,0.04]},0.4]],"c":"Step-up på skammel"}`
Mountain climbers: `{"cam":"s","lift":0.1,"s":[[{"base":"plank","fl":[-0.08,0.14,-0.25]},0.2],[{"base":"plank","fr":[0.08,0.14,-0.25]},0.2]],"c":"Mountain climbers: skiftevis knæ ind under brystet"}`

## Tjekliste før du siger "færdig"
- Udgangsstilling rigtig (stående, liggende på ryg/mave, planke, siddende, knæstående, på skammel).
- Bevægelsen er den rigtige og hele vejen (ned OG op, begge sider hvis øvelsen skifter side).
- Udstyr med og det rigtige sted. Makker med, hvis `mak` eller beskrivelsen siger det.
- Fødder og hænder rører gulvet, hvor de skal (rapporten), intet under gulvet, intet uden for rækkevidde.
- Kameraet viser bevægelsen (sidelæns bevægelser og krydsende ben: `f`; profilbevægelser: `s`; ud til siderne på gulvet: `t`).
- Billedtekst på dansk.
