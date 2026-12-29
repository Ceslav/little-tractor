# Traktoriuko pasaulis 2.0

Išskleiskite visą ZIP archyvą ir naršyklėje atidarykite `index.html`. Žaiskite horizontaliai. Visi failai vietiniai, interneto, serverio ir kompiliavimo nereikia.

**Žaisti → Dar daugiau → Slėnis.** Atvežkite penkias lentas, sudėkite jas ant tilto ir pervažiuokite jį. Prikabinkite lyną ir ištraukite automobilį iš purvo. Sukelkite vištytes į priekabą, suskaičiuokite jas ir nuvežkite namo. Kai žaidimas paklaus, kiek yra vištyčių, ekrano skaitytuvu galėsite jas suskaičiuoti po vieną. Remontuodami traktorių uždėkite ratą, palieskite keturis varžtus ir įpilkite alyvos. Važiuodami laikykite nuspaudę žalią pedalą. Kitu pirštu galite įjungti žibintus ar paspausti signalą.

Slėnyje lentą, kablį, vištytę, ratą ar alyvos indą galite tempti arba paliesti ir tada paliesti rankyte pažymėtą vietą. Dar kartą palietę tą patį daiktą atšauksite pasirinkimą.

**Lipdukai.** Žemėlapyje palieskite žvaigždžių skaitiklį. Už kiekvieną skirtingą užbaigtą darbą gaunate lipduką. Atlikus darbą daugiau nei 99 kartus, žemėlapyje rodoma „×99+“, o tikslų skaičių rasite tėvų lange. Albume galima pasirinkti ir dar neatliktą darbą. Tvenkinys atsiveria po 20 žvaigždučių. Surinkus 3, 6, 10 ir 15 lipdukų medaliai atrakina violetinę spalvą, naujus ratlankius, vėliavėlę ir turkio spalvą garaže. Pelnyti medaliai albume pažymėti varnele. Įskaitomi ankstesni išsaugoti darbai. Kad išliktų vietinės versijos pažanga, prieš naujindami pasidarykite kopiją ir žaidimą atidarykite tuo pačiu keliu toje pačioje naršyklėje.

**Ūkis ir orai.** Žemėlapyje matyti atliktų darbų rezultatai. Paros metas nustatomas pagal įrenginio laikrodį įėjus į sceną, o orai keičiasi pagal užbaigtų darbų skaičių. Žiemos užduotyje sninga ir girdėti vėjas. Tėvų lange išjungus „Paros metas ir orų efektai“, išjungiami ir orų garsai. Lipdukų albume orų efektų ir jų garsų nėra. Lietaus ir naktinių vabzdžių garsumą valdo „Aplinka“. Įjungus sumažintą judesį įrenginyje, dekoracijos nejuda, o važiuojant pakelės medžiai ir krūmai neslenka.

Atidarant žaidimą internetu pirmiausia prašoma naujo pradinio puslapio. Jei ryšio nėra arba atsakymas užtrunka ilgiau nei 3 sekundes, naudojama išsaugota kopija. Naujinant pakartotinai naudojami nepasikeitę failai. Tėvų lange „Tikrinti naujinimus“ patikrina `release.json` ir parodo būseną. Įdiegtas naujinimas pritaikomas uždarius nustatymus meniu arba žemėlapyje.

Grįžus į meniu arba žemėlapį žaidimas patikrina, ar yra naujinimų. Įprastu atkūrimo režimu ankstesnė melodija groja, kol pradeda groti kita. Klaidingas atsakymas pažymimas kryželiu ir įvardijamas ekrano skaitytuvui.

`python3 tools/release.py` pagal failų turinį atnaujina HTML nuorodas, PWA failų sąrašą ir jo versiją `sw.js`. PWA kiekvieną failą parsisiunčia su atskira `?v=` žyma.

Pradinio ekrano melodija (`assets/menu.mp3`) paleidžiama vos atvėrus puslapį, jei naršyklė leidžia. Jei naršyklė blokuoja automatinį atkūrimą, palieskite traktoriuką arba užrašą „Paliesk traktoriuką“. Nata įjungia ir išjungia viso žaidimo muziką, garsiakalbis valdo visus garsus.

Žemėlapiui, traktoriui, statyboms, sodui, garažui ir žiemai sukurtos šešios originalios melodijos. Kalbant Onai muzika ir aplinkos garsai pritildomi. Tėvų nustatymuose „Foninė muzika“ valdo melodijas, „Aplinka“ – sintetinius paukščių, vištų, karvių ir vėjo garsus. Nustačius „Aplinka“ į nulį, šie garsai išjungiami.

**Balsų perklausa:** atidarykite [balsai.html](balsai.html). Galima palyginti penkis sintetinius balsus įprastu arba 15 % lėtesniu tempu. Tai atskiri bandymai, žaidimo įgarsinimas nepasikeis.

Ona ir Leonas – „Microsoft“ lietuviški sintetiniai balsai. [Reginutė](https://robertasta.github.io/reginute/) – Robertas Tarasevičius, `lt_LT-reginute1-medium`, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Ingutė](https://robertasta.github.io/ingute/) – Robertas & Claude, `lt_LT-ingute-medium`, sukurta „Reginutės“ pagrindu, [NewGenLTU Open RAIL-D 1.0](https://sitti.vdu.lt/newgenltu-openrail-d-license/). Abu „Piper“ balsai naudoja VU ir partnerių [LIEPA garsyno](https://huggingface.co/datasets/meldynamics/liepa-tts) bei Arūno Smaliuko `g2p-lt-lexicon` duomenis (CC BY 4.0). Iš sintetinių frazių parengti MP3 su pauzėmis. Modeliai nepridedami.

**Diegimas ir žaidimas be interneto.** Pasiekę žaidimą per HTTPS arba `localhost`, pirmą kartą palaukite, kol tėvų lange atsiras „Galima žaisti be interneto“. Jei naršyklė leidžia, spauskite „Įdiegti žaidimą“ arba pasirinkite pridėjimą prie pradžios ekrano naršyklės meniu. Išvalius svetainės duomenis reikės vėl atverti su internetu. Skirtinguose įrenginiuose, naršyklėse ir vietinėje versijoje progresas atskiras.

**Tėvų lange** galima įjungti visą ekraną palaikomose naršyklėse ir atskirai nustatyti muzikos, balso ir efektų garsumą. Nustatymai pritaikomi grįžus. Kai kurios mobiliosios naršyklės riboja vietinių MP3 garsumo keitimą. Kiekvienas skaičiaus klausimas su bent dviem pasirinkimais įskaitomas vieną kartą – po pirmo atsakymo arba parodytos pagalbos, net išėjus į žemėlapį. Ankstesnės versijos bendri rezultatai išlieka. Klaviatūra nustatymai atidaromi 1,5 sekundės laikant „Enter“ arba tarpą ant krumpliaračio.

**Žaisti → Mano ūkis.** Tvartas, statybos, sodas, garažas ir javai pasiekiami iškart. Rodyklė „Dar daugiau“ veda į daržą, mišką, vištidę, gaisrinę, kelio tiesimą ir žiemą. Namelio mygtuku grįžtama į žemėlapį, iš jo – į pradžią. Užbaigus darbą „Žaisti“ grąžina į vietų pasirinkimą.

**Statybos.** Nutempkite keturias ekskavatoriaus dalis į vietas. Pakaitomis traukite raudonas svirtis žemyn, laikykite savivarčio pedalą, išpilkite smėlį. Sudėkite pamatus, sienas, langus, duris ir stogą. Namas lieka žemėlapyje, vakare šviečia jo langai.

**Kitos veiklos.** Sode palyginkite kiekius, išrinkite didžiausią obuolį ir rinkite nurodytos spalvos vaisius. Javus pjaukite tempdami kombainą į dešinę. Darže pasėkite, palaistykite ir surinkite morkas. Miške įkelkite ilgiausią rąstą, vištidėje surinkite kiaušinius, gaisrinėje gesinkite liepsnas. Sudėję kelio dalis iš eilės, veskite volą vingiais. Žiemą sukite vairo rankenėlę ir stumkite sniegą rodyklės kryptimi.

**Garažas.** Keiskite spalvą, ratų apdailą ir padargus, prijunkite priekabą, išbandykite variklį, signalą, žibintus, plovyklą ir pasivažinėjimą. Už laisvą žaidimą žvaigždutės neskiriamos. Už misijas gaunate po vieną. Po 1 ir 2 atsiranda nauji traktoriai tvarte, po 3, 5, 10 ir 15 – ekskavatorius, savivartis, kombainas ir gaisrinė garaže. Po 7 atsiranda technikos pasirinkimo juosta, po 20 žuvytės mygtukas žemėlapyje atveria atminties žaidimą.

**Pamaitink karvytes.** Pele ar pirštu nutempkite ratus ir žarnos galą į pažymėtas vietas. Pripilkite degalų, paspauskite raktelį ir laikykite pedalą. Kitu pirštu galima įjungti žibintus ar signalą. Nutempkite tiek šieno rulonų, kiek pažymėta vietų priekaboje. Paleiskite, kai laisvos vietos kontūras taps vientisas ir žalias. Pasirinkite skaičių ir patraukite svirtį žemyn. Plovykloje braukite per dėmes. Klaviatūros alternatyva: „Tab“, „Enter“ arba tarpas. Paspaudus užduoties pavadinimą kartojama balso instrukcija. Po nesėkmingo bandymo ar 6,5 s neveiklos rankytė parodo veiksmą. Kai siūlomi daugiau nei penki atsakymai, skaičiavimui skiriama 10 s iki užuominos.

**Tėvams:** 1,5 s palaikykite krumpliaratį. Nustatykite ribą (1–10) kitai kelionei. Norint iškart žaisti iki 10, pasirinkite 10 ir išjunkite „Sunkinti palaipsniui“. Pereinant iš senesnės versijos automatinio režimo riba 5 išplečiama iki 10, mažesnės ir rankiniu būdu nustatytos ribos lieka. Automatinis režimas pradeda iki 3, po dviejų savarankiškų atsakymų iš eilės ribą padidina vienetu, po klaidos ar užuominos sumažina. Tėvų pasirinkta riba turi pirmenybę. Rulonų kiekis parenkamas atsitiktinai, skaičių klausimą galima išjungti. Statistika skaičiuoja atsakytus klausimus su bent dviem pasirinkimais. Pirma ir antra baigtos kelionės atrakina papildomus traktorius. Nustatymai ir rezultatai saugomi naršyklės `localStorage`; jei saugykla neprieinama, perkrovus puslapį jie išnyksta. Nebaigta kelionė neišsaugoma.

Žaidime kalba sintetinis „Microsoft“ balsas Ona (`lt-LT-OnaNeural`). Ratams, dėmėms ir šienui naudojami atskiri skaičiavimo įrašai su daiktavardžiais. Greitai spaudžiant skaičiai tariami iš eilės. Ankstesnis „Google Translate“ balsas liko tik palyginimui.

`js/art.js`, `js/scenes.js` ir `js/machines.js` piešia SVG, `js/adventures.js` aprašo žemėlapį ir naujas veiklas, `js/game.js` valdo scenas, veiksmus ir garsą. Technikos garsai sintetiniai. „Fredoka“ ir „Nunito“ licencijos yra `assets/` aplanke. Prieš leidžiant pakeistą versiją `python3 tools/release.py` atnaujina `offline-files.js` ir ZIP. Nuo 1.2.2 naujinimai pritaikomi automatiškai meniu arba žemėlapyje, kai uždaryti nustatymai. Misijos metu puslapis neperkraunamas.
