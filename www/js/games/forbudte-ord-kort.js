// Kortene til Forbudte ord: ordet, der skal forklares, og de fem ord, man ikke må sige.
const forbud = t => linjer(t).map(l => { const [ord, f] = l.split(': '); return [ord, ...f.split(', ')]; });
const FORBUD_KORT = {
  ting: { navn: 'Ting', kort: forbud(`
    Paraply: regn, våd, tør, vejr, holde
    Briller: se, øjne, glas, næse, læse
    Lampe: lys, tænde, pære, loft, mørkt
    Saks: klippe, papir, skarp, hår, finger
    Støvsuger: gulv, støv, gøre rent, suge, tæppe
    Køleskab: kold, mad, køkken, mælk, dør
    Vaskemaskine: tøj, vand, ren, sæbe, tromle
    Hammer: søm, slå, værktøj, tømrer, hårdt
    Tandbørste: tænder, mund, børste, tandpasta, morgen
    Spejl: se, sig selv, glas, badeværelse, billede
    Seng: sove, dyne, pude, nat, ligge
    Sofa: sidde, stue, blød, pude, fjernsyn
    Stol: sidde, bord, ben, møbel, ryg
    Ur: tid, klokken, viser, håndled, time
    Vækkeur: vågne, morgen, ringe, sove, snooze
    Nøgle: låse, dør, åbne, lås, metal
    Telefon: ringe, tale, mobil, skærm, sms
    Computer: skærm, tastatur, mus, internet, skrive
    Fjernbetjening: fjernsyn, knapper, kanal, batteri, sofa
    Kamera: billede, foto, tage, linse, knap
    Bog: læse, sider, forfatter, bibliotek, historie
    Avis: nyheder, læse, papir, journalist, hver dag
    Blyant: skrive, tegne, spids, træ, viskelæder
    Viskelæder: blyant, fjerne, fejl, gnide, skrive
    Kuffert: rejse, ferie, pakke, tøj, hjul
    Rygsæk: skole, ryg, bære, taske, vandre
    Pung: penge, kort, mønter, lomme, betale
    Frimærke: brev, post, slikke, kuvert, samle
    Stige: klatre, trin, høj, op, falde
    Spand: vand, hank, gulv, skovl, bære
    Kost: feje, gulv, heks, gøre rent, skaft
    Toiletpapir: rulle, tørre, badeværelse, hvidt, blødt
    Sæbe: vaske, hænder, vand, ren, bobler
    Håndklæde: tør, bad, våd, strand, badeværelse
    Hårtørrer: hår, varm, luft, våd, blæse
    Barberskraber: skæg, mand, skarp, skum, ansigt
    Gaffel: spise, kniv, bestik, stikke, tænder
    Ske: suppe, spise, bestik, gaffel, røre
    Kop: drikke, kaffe, te, hank, varm
    Proptrækker: vin, flaske, åbne, dreje, prop
    Brødrister: brød, varm, hoppe, skive, morgenmad
    Gryde: koge, mad, komfur, låg, vand
    Stearinlys: tænde, ild, hygge, voks, flamme
    Tændstik: ild, tænde, æske, træ, brænde
    Lommelygte: lys, mørk, batteri, hånd, tænde
    Batteri: strøm, oplade, fjernbetjening, tom, energi
    Højtaler: musik, lyd, høj, høre, bas
    Hovedtelefoner: musik, ører, høre, lyd, lytte
    Guitar: spille, strenge, musik, instrument, rock
    Klaver: spille, tangenter, sort, hvid, musik
    Tromme: slå, stikker, musik, rytme, larm
    Violin: bue, strenge, spille, orkester, hage
    Cykel: køre, hjul, pedal, styr, hjelm
    Bil: køre, hjul, motor, vej, benzin
    Bus: køre, chauffør, stoppested, passager, stor
    Tog: skinner, station, køre, dsb, vogn
    Flyvemaskine: flyve, himmel, vinger, pilot, lufthavn
    Helikopter: flyve, propel, lande, pilot, luft
    Båd: vand, sejle, hav, skib, ro
    Ubåd: vand, under, dykke, hav, periskop
    Raket: rum, månen, astronaut, skyde, nytår
    Traktor: mark, landmand, bonde, køre, store hjul
    Motorcykel: køre, to hjul, hjelm, hurtig, rocker
    Skateboard: hjul, stå, trick, rampe, køre
    Trampolin: hoppe, have, net, fjedre, børn
    Fodbold: sparke, mål, spille, rund, kamp
    Telt: sove, camping, lejr, pløkker, festival
    Sovepose: telt, sove, varm, lynlås, lejr
    Kikkert: se, langt, øjne, fugle, tæt på
    Kompas: nord, retning, nål, finde vej, syd
    Landkort: vej, finde, land, papir, spille
    Lup: stor, lille, glas, detektiv, se
    Mikroskop: lille, se, forstørre, laboratorium, bakterier
    Termometer: temperatur, varm, kold, feber, grader
    Vægt: kilo, tung, veje, stå, tabe sig
    Slips: hals, skjorte, mand, jakkesæt, binde
    Bælte: bukser, holde, talje, spænde, læder
    Hat: hoved, have på, skygge, sol, høj
    Vante: hånd, kold, vinter, strik, fingre
    Halstørklæde: hals, kold, vinter, varm, strik
    Gummistøvler: regn, vand, fødder, vandpyt, våd
    Højhælede sko: fødder, dame, høj, gå, ondt
    Badedragt: svømme, strand, vand, kvinde, bikini
    Solbriller: sol, øjne, mørke, sommer, cool
    Ring: finger, gift, guld, smykke, forlovet
    Halskæde: hals, smykke, guld, perler, kvinde
    Krone: konge, dronning, guld, hoved, prinsesse
    Bamse: bjørn, blød, sove, børn, tøjdyr
    Dukke: pige, lege, barbie, baby, tøj
    Terning: kaste, seks, spil, øjne, slå
    Puslespil: brikker, samle, billede, passe, hjørne
    Ballon: puste, luft, fødselsdag, springe, helium
    Gave: pakke, fødselsdag, jul, papir, åbne
    Juletræ: december, pynte, gran, stjerne, gaver
    Flag: dannebrog, stang, rød, hvid, land
    Skraldespand: affald, smide ud, pose, lugte, tømme
    Hæklenål: garn, strikke, lave, tråd, tøj
    Postkasse: brev, post, avis, hus, sende
    Hængekøje: ligge, træer, sove, svinge, sommer
    Grill: pølser, kul, sommer, kød, varm
    Plaster: sår, blod, ondt, knæ, sætte på`) },
  mad: { navn: 'Mad og drikke', kort: forbud(`
    Pizza: Italien, ost, tomat, rund, ovn
    Burger: bøf, bolle, McDonald’s, pommes frites, salat
    Hotdog: pølse, brød, ketchup, pølsevogn, remoulade
    Pommes frites: kartofler, salt, ketchup, burger, friture
    Spaghetti: pasta, Italien, kødsovs, lang, tomat
    Lasagne: pasta, plader, Garfield, ovn, lag
    Sushi: fisk, ris, Japan, rå, pinde
    Suppe: ske, varm, tallerken, flydende, grøntsager
    Salat: grøn, sund, tomat, agurk, blade
    Spejlæg: høne, pande, gul, hvid, stege
    Bacon: gris, stegt, sprød, æg, brunch
    Frikadelle: kød, pande, dansk, stege, fars
    Flæskesteg: gris, jul, svær, kartofler, sovs
    Leverpostej: rugbrød, madpakke, brun, rødbede, smøre
    Rugbrød: mørkt, smørrebrød, frokost, pålæg, skive
    Smørrebrød: rugbrød, pålæg, frokost, dansk, sild
    Franskbrød: hvidt, bager, rugbrød, skive, smør
    Croissant: Frankrig, bager, smør, sprød, halvmåne
    Kanelsnegl: bager, kage, sukker, krydderi, rullet
    Pandekager: pande, sirup, vende, is, tynde
    Vafler: jern, is, syltetøj, tern, varm
    Æbleskiver: jul, runde, flormelis, syltetøj, gløgg
    Lagkage: fødselsdag, lys, flødeskum, lag, bunde
    Kransekage: nytår, marcipan, ringe, champagne, bryllup
    Brunsviger: Fyn, brun farin, kage, sukker, kagemand
    Småkager: jul, bage, dåse, vaniljekranse, sprøde
    Flødebolle: chokolade, skum, hvid, vaffel, bund
    Chokolade: mørk, kakao, sød, mælk, slik
    Lakrids: sort, salt, slik, smag, engelsk
    Vingummi: slik, bamse, sej, farver, sød
    Slikkepind: slik, sutte, pind, sød, tunge
    Tyggegummi: tygge, boble, mund, mynte, spytte ud
    Popcorn: biograf, majs, salt, poppe, film
    Chips: kartoffel, pose, salt, sprød, dip
    Is: kold, vaffel, sommer, kugle, fryser
    Yoghurt: mælk, morgenmad, skål, müsli, bakterier
    Havregrød: morgenmad, varm, mælk, gryn, smørklat
    Cornflakes: morgenmad, mælk, sprøde, majs, skål
    Risengrød: jul, nisse, kanel, smørklat, ris
    Risalamande: jul, mandel, kirsebær, dessert, ris
    Kartoffel: jord, koge, skrælle, sovs, rund
    Gulerod: orange, kanin, grøntsag, jord, sprød
    Agurk: grøn, lang, salat, vand, skiver
    Tomat: rød, grøntsag, ketchup, rund, salat
    Løg: græde, skære, lugte, lag, øjne
    Hvidløg: fed, lugte, vampyr, ånde, krydre
    Broccoli: grøn, træ, sund, grøntsag, buket
    Rødkål: jul, flæskesteg, lilla, sur, grøntsag
    Peberfrugt: rød, gul, grøn, grøntsag, sprød
    Chili: stærk, rød, brænde, krydret, Mexico
    Champignon: svamp, skov, hvid, hat, pizza
    Græskar: halloween, orange, skære, lygte, suppe
    Avocado: grøn, sten, guacamole, moden, toast
    Ærter: grønne, runde, små, bælg, prinsesse
    Majskolbe: gul, smør, grill, popcorn, korn
    Æble: træ, frugt, rød, Eva, kerner
    Banan: gul, abe, skræl, frugt, krum
    Appelsin: orange, frugt, juice, skræl, rund
    Citron: sur, gul, frugt, fisk, presse
    Vandmelon: grøn, rød, stor, sommer, kerner
    Ananas: gul, pizza, tropisk, frugt, stikkende
    Jordbær: rød, sommer, fløde, bær, mark
    Kirsebær: rød, sten, træ, risalamande, sovs
    Vindruer: vin, klase, rosiner, grøn, frugt
    Kokosnød: palme, hård, mælk, øde ø, brun
    Peanuts: nød, jord, smør, salt, elefant
    Rosin: vindrue, tør, lille, æske, sød
    Honning: bi, sød, Peter Plys, gul, te
    Syltetøj: bær, sukker, glas, brød, sød
    Ketchup: tomat, rød, pølse, pommes frites, flaske
    Sennep: gul, stærk, hotdog, pølse, dressing
    Remoulade: gul, hotdog, fiskefilet, roastbeef, pickles
    Mayonnaise: æg, olie, pommes frites, hvid, rejer
    Sovs: brun, kartofler, hælde, kød, mel
    Ost: mælk, gul, mus, huller, skive
    Smør: brød, fedt, gul, mælk, smøre
    Æg: høne, skal, blomme, koge, påske
    Laks: fisk, lyserød, røget, Norge, sushi
    Rejer: lyserøde, pille, hav, mayonnaise, små
    Sild: fisk, karry, frokost, snaps, marineret
    Østers: skal, hav, slubre, citron, perle
    Kylling: høne, vinger, stege, fugl, lår
    Bøf: ko, stege, rød, kød, bearnaise
    Kebab: shawarma, kød, spyd, tyrkisk, pita
    Taco: Mexico, fredag, skal, krydret, sprød
    Kaffe: sort, kop, morgen, bønner, koffein
    Te: varm, pose, kop, England, drikke
    Kakao: varm, chokolade, mælk, flødeskum, vinter
    Mælk: ko, hvid, drikke, karton, kold
    Juice: appelsin, frugt, morgenmad, presse, glas
    Sodavand: brus, sød, cola, flaske, bobler
    Vand: drikke, hane, våd, hav, glas
    Øl: skum, drikke, humle, Carlsberg, flaske
    Vin: rød, hvid, drue, flaske, glas
    Champagne: bobler, nytår, skåle, prop, Frankrig
    Gløgg: jul, varm, rosiner, rødvin, æbleskiver
    Madpakke: skole, rugbrød, frokost, smøre, taske
    Brunch: morgenmad, frokost, weekend, æg, café
    Dessert: sød, efter, is, kage, middag
    Buffet: tage selv, bord, tallerken, spise, mange retter
    Opskrift: følge, bage, lave mad, ingredienser, bog`) },
  steder: { navn: 'Steder og natur', kort: forbud(`
    Strand: sand, vand, bade, sommer, sol
    Skov: træer, gå tur, grøn, dyr, svampe
    Bjerg: høj, klatre, sne, top, Norge
    Ørken: sand, varm, kamel, tør, Sahara
    Jungle: træer, abe, Tarzan, regn, tropisk
    Vulkan: lava, bjerg, udbrud, varm, Island
    Vandfald: vand, ned, flod, klippe, Niagara
    Øde ø: alene, palme, hav, strandet, Robinson
    Hule: mørk, bjørn, sten, flagermus, bjerg
    Skole: lærer, elev, klasse, lære, børn
    Børnehave: børn, lege, pædagog, små, aflevere
    Bibliotek: bøger, låne, læse, stille, reol
    Museum: gammelt, kunst, udstilling, se, malerier
    Biograf: film, popcorn, lærred, mørkt, billet
    Teater: skuespiller, scene, publikum, tæppe, stykke
    Cirkus: klovn, telt, dyr, manege, akrobat
    Tivoli: forlystelser, København, rutsjebane, sommer, lys
    Zoologisk have: dyr, bur, løve, elefant, se
    Svømmehal: vand, bade, klor, svømme, bassin
    Fitnesscenter: træne, vægte, muskler, løbebånd, svede
    Stadion: fodbold, kamp, tilskuere, bane, stort
    Golfbane: bold, hul, kølle, græs, slå
    Campingplads: telt, campingvogn, sommer, ferie, vogn
    Sommerhus: ferie, hav, leje, træ, Vestkysten
    Hotel: sove, værelse, ferie, nat, reception
    Slot: konge, tårn, prinsesse, stort, dronning
    Kirke: præst, Gud, bryllup, klokker, bede
    Kirkegård: død, grav, begrave, sten, præst
    Hospital: læge, syg, sygeplejerske, seng, operation
    Apotek: medicin, piller, recept, syg, købe
    Fængsel: fange, tremmer, forbryder, straf, celle
    Politistation: betjent, tyv, anmelde, uniform, celle
    Bank: penge, konto, lån, røveri, kort
    Supermarked: købe, mad, kurv, kasse, Netto
    Bager: brød, kage, morgen, rundstykker, mel
    Frisør: hår, klippe, saks, vaske, farve
    Loppemarked: brugt, sælge, billig, boder, gamle ting
    Restaurant: spise, tjener, mad, menukort, bestille
    Diskotek: danse, musik, nat, dj, lys
    Køkken: mad, lave, komfur, hus, vask
    Badeværelse: toilet, bad, vaske, håndvask, hus
    Kælder: under, hus, mørk, trappe, kold
    Loft: op, tag, hus, gemme, nisse
    Altan: lejlighed, ude, sol, stå, blomster
    Drivhus: tomater, glas, varm, have, planter
    Legeplads: børn, gynge, rutsjebane, sandkasse, lege
    Bondegård: dyr, ko, landmand, mark, gris
    Kontor: arbejde, computer, møde, skrivebord, kollega
    Byggeplads: kran, håndværker, hjelm, hus, bygge
    Tankstation: benzin, bil, pølse, fylde, køre
    Motorvej: hurtig, bil, køre, kø, 130
    Bro: over, vand, Storebælt, køre, forbinde
    Tunnel: under, mørk, køre, tog, bjerg
    Fyrtårn: lys, skib, hav, kyst, højt
    Havn: skib, båd, vand, fisk, kaj
    Lufthavn: fly, rejse, Kastrup, kuffert, sikkerhed
    Togstation: tog, perron, vente, rejse, skinner
    Elevator: op, ned, etage, knap, trappe
    Månen: nat, himmel, rund, astronaut, ost
    Solen: varm, gul, himmel, skinne, dag
    Regnbue: farver, regn, sol, himmel, guld
    Torden: lyn, brage, regn, bange, vejr
    Lyn: torden, himmel, slå ned, strøm, hurtig
    Sne: hvid, kold, vinter, falde, mand
    Regn: våd, paraply, vand, sky, vejr
    Vind: blæse, luft, kraftig, drage, mølle
    Tåge: se, grå, vejr, morgen, sky
    Storm: blæst, vejr, vind, træer, vælte
    Istap: is, kold, hænge, spids, tag
    Vandpyt: regn, våd, hoppe, gummistøvler, jord
    Bølge: hav, surfe, vand, strand, høj
    Sky: himmel, regn, hvid, vand, luft
    Stjerneskud: himmel, ønske, nat, falde, rejer
    Jordskælv: ryste, bygninger, falde, Richter, naturkatastrofe
    Sommer: sol, varm, ferie, årstid, juli
    Vinter: kold, sne, årstid, december, frakke
    Forår: årstid, blomster, marts, påske, varmere
    Efterår: blade, falde, årstid, oktober, vind
    Rose: rød, blomst, torne, kærlighed, buket
    Kaktus: ørken, stikke, grøn, plante, vand
    Juletræsplantage: gran, fælde, jul, save, december
    København: hovedstad, Danmark, by, Tivoli, Havfruen
    Aarhus: by, Jylland, smil, ARoS, næststørst
    Bornholm: ø, sild, færge, rundkirker, Østersøen
    Skagen: Grenen, top, malere, have, Jylland
    Legoland: Billund, klodser, forlystelser, børn, Jylland
    Paris: Frankrig, Eiffeltårnet, by, kærlighed, Louvre
    London: England, Big Ben, by, bus, konge
    New York: USA, by, Frihedsgudinden, taxa, store æble
    Rom: Italien, by, Colosseum, paven, gladiator
    Italien: pizza, land, støvle, Rom, pasta
    Sverige: land, elg, Stockholm, Ikea, nabo
    Norge: fjeld, land, ski, Oslo, olie
    Tyskland: grænse, land, Berlin, øl, bratwurst
    Grønland: is, kold, isbjørn, ø, Nuuk
    Australien: kænguru, land, Sydney, koala, langt væk
    Egypten: pyramide, land, Kairo, farao, Nilen
    Japan: sushi, land, Tokyo, Asien, samurai
    Nordpolen: kold, is, isbjørn, julemand, nord
    Rummet: stjerner, astronaut, planet, raket, sort`) },
  folk: { navn: 'Dyr og mennesker', kort: forbud(`
    Løve: konge, dyr, manke, brøle, Afrika
    Elefant: stor, snabel, grå, ører, dyr
    Giraf: hals, lang, dyr, høj, pletter
    Zebra: striber, hest, sort, hvid, fodgængerfelt
    Krokodille: tænder, grøn, flod, farlig, taske
    Slange: lang, giftig, bide, hvæse, kravle
    Skildpadde: langsom, skjold, dyr, gammel, hare
    Abe: banan, træ, dyr, klatre, menneske
    Panda: sort, hvid, bambus, Kina, bjørn
    Kænguru: hoppe, pung, Australien, unge, bokse
    Isbjørn: hvid, kold, Nordpolen, bjørn, Grønland
    Ulv: hyle, Rødhætte, hund, flok, måne
    Ræv: rød, snedig, høns, hale, skov
    Pindsvin: pigge, have, rulle, stikke, nat
    Egern: nødder, træ, hale, rødt, klatre
    Mus: ost, lille, kat, hale, pibe
    Kanin: hoppe, ører, gulerod, påske, kæledyr
    Hund: gø, kæledyr, logre, vov, snor
    Kat: mjave, kæledyr, spinde, mus, killing
    Hest: ride, sadel, galop, dyr, føl
    Ko: mælk, muh, mark, kalv, bondegård
    Gris: øf, bacon, lyserød, mudder, svin
    Får: uld, mæh, hvid, klippe, lam
    Høne: æg, hane, kylling, bondegård, gokke
    And: rap, sø, jul, næb, Anders
    Pingvin: sort, hvid, is, Sydpolen, vralte
    Papegøje: tale, farver, pirat, fugl, efterligne
    Ugle: nat, klog, fugl, øjne, Harry Potter
    Flagermus: nat, hænge, flyve, vampyr, Batman
    Haj: tænder, farlig, hav, finne, fisk
    Hval: stor, hav, dyr, blå, spæk
    Delfin: klog, hav, springe, hval, svømme
    Blæksprutte: arme, otte, hav, blæk, sugekopper
    Vandmand: hav, brænde, gople, strand, gennemsigtig
    Krabbe: klo, sidelæns, strand, skal, hav
    Snegl: langsom, hus, slim, have, kravle
    Regnorm: jord, fugl, lang, fiske, våd
    Edderkop: ben, spind, otte, bange, insekt
    Bi: honning, stikke, gul, sort, blomst
    Hveps: stikke, gul, sort, sommer, bi
    Myg: klø, stik, blod, sommer, summe
    Sommerfugl: larve, vinger, flyve, smuk, farver
    Dinosaur: uddød, stor, T. rex, gammel, øgle
    Drage: ild, eventyr, ridder, flyve, snor
    Enhjørning: horn, hest, eventyr, hvid, pande
    Læge: syg, hospital, doktor, patient, medicin
    Tandlæge: tænder, bore, mund, hul, gøre ondt
    Dyrlæge: dyr, hund, syg, behandle, klinik
    Politibetjent: tyv, uniform, lov, anholde, bøde
    Brandmand: ild, slukke, slange, brænde, bil
    Lærer: skole, elev, undervise, klasse, tavle
    Kok: mad, køkken, lave, restaurant, hue
    Tjener: restaurant, bestille, bære, mad, drikkepenge
    Landmand: mark, traktor, gård, dyr, bonde
    Fisker: fisk, båd, net, hav, fange
    Pilot: fly, flyve, lufthavn, kaptajn, uniform
    Astronaut: rummet, månen, raket, dragt, NASA
    Præst: kirke, Gud, bryllup, bede, kjole
    Dommer: fodbold, ret, lov, fløjte, straf
    Advokat: ret, lov, forsvare, dommer, klient
    Skuespiller: film, rolle, teater, spille, kendt
    Sanger: musik, stemme, mikrofon, synge, band
    Forfatter: bog, skrive, roman, læse, historie
    Maler: pensel, farve, væg, billede, kunst
    Klovn: cirkus, rød næse, sjov, sko, sminke
    Tryllekunstner: trick, kanin, hat, stav, magi
    Fotograf: billede, kamera, tage, bryllup, model
    Detektiv: opklare, spor, Sherlock, mord, lup
    Spion: hemmelig, James Bond, agent, skjult, udspionere
    Pirat: skib, skat, papegøje, klap, sørøver
    Ridder: rustning, hest, sværd, borg, middelalder
    Viking: hjelm, skib, horn, gammel, plyndre
    Cowboy: hest, hat, ko, lasso, vesten
    Sørøverskat: pirat, guld, kiste, kort, grave
    Heks: kost, trylle, kat, ond, flyve
    Vampyr: blod, bide, tænder, Dracula, hvidløg
    Spøgelse: død, hvid, lagen, bange, hjemsøge
    Zombie: død, levende, hjerne, spise, langsom
    Julemand: gaver, rød, skæg, rensdyr, december
    Nisse: jul, hue, grød, loft, rød
    Prinsesse: konge, slot, kjole, krone, eventyr
    Konge: krone, dronning, slot, land, Frederik
    Statsminister: politik, land, regering, leder, Christiansborg
    Baby: lille, græde, ble, født, barn
    Teenager: ung, alder, 13, voksen, pubertet
    Bedstemor: gammel, farmor, mormor, forældre, strikke
    Tvillinger: to, ens, søskende, født, samtidig
    Svigermor: gift, kone, mand, mor, familie
    Nabo: ved siden af, bo, hus, hæk, larm
    Kæreste: elske, forelsket, kysse, date, sammen
    Brud: hvid, kjole, bryllup, gift, kirke
    Chef: arbejde, bestemme, leder, løn, ansat
    Turist: ferie, rejse, kamera, land, seværdighed
    H.C. Andersen: eventyr, Odense, forfatter, ælling, havfrue
    Kim Larsen: Gasolin, sanger, hat, Midt om natten, musik
    Harry Potter: tryllestav, Hogwarts, briller, ar, troldmand
    Superman: flyve, kappe, S, stærk, helt
    Pippi Langstrømpe: fletninger, stærk, abe, hest, Sverige
    Anders And: and, Andeby, Disney, sømand, blad
    Snehvide: dværge, æble, dronning, spejl, eventyr`) },
};
