// Ordlister, som flere spil deler: Hvem er spionen?, Tegn og gæt og Mimeleg.
const komma = t => t.trim().split(',').map(o => o.trim());
const ORD_KORT = {
  dyr: { navn: 'Dyr', kort: komma(`Løve, Tiger, Elefant, Giraf, Zebra, Næsehorn, Flodhest, Krokodille, Slange, Skildpadde, Firben, Kamæleon, Frø, Abe, Gorilla, Panda, Koala, Kænguru, Dovendyr, Isbjørn, Brun bjørn, Ulv, Ræv, Grævling, Bæver, Odder, Egern, Pindsvin, Muldvarp, Mus, Rotte, Hamster, Kanin, Hare, Hund, Kat, Hest, Ko, Gris, Får, Ged, Æsel, Høne, Hane, And, Gås, Svane, Kalkun, Påfugl, Struds, Pingvin, Flamingo, Pelikan, Papegøje, Ugle, Ørn, Måge, Due, Spætte, Stork, Krage, Kolibri, Flagermus, Hval, Delfin, Haj, Sæl, Hvalros, Blæksprutte, Vandmand, Krabbe, Hummer, Søstjerne, Søhest, Guldfisk, Ål, Rokke, Kuglefisk, Snegl, Regnorm, Edderkop, Skorpion, Myre, Bi, Hveps, Myg, Flue, Sommerfugl, Mariehøne, Guldsmed, Græshoppe, Larve, Kamel, Lama, Elg, Rensdyr, Hjort, Vildsvin, Bison, Gepard, Hyæne, Surikat, Vaskebjørn, Stinkdyr, Bæltedyr, Dinosaur`) },
  mad: { navn: 'Mad og drikke', kort: komma(`Pizza, Burger, Hotdog, Pommes frites, Spaghetti, Lasagne, Sushi, Tacos, Kebab, Suppe, Salat, Omelet, Spejlæg, Røræg, Bacon, Frikadelle, Flæskesteg, Leverpostej, Rugbrød, Franskbrød, Bolle med smør, Croissant, Kanelsnegl, Pandekager, Vafler, Æbleskiver, Lagkage, Cheesecake, Muffin, Småkager, Donut, Flødebolle, Chokolade, Lakrids, Vingummi, Slikkepind, Tyggegummi, Popcorn, Chips, Is, Sorbet, Yoghurt, Havregrød, Cornflakes, Risengrød, Ris, Kartoffelmos, Bagt kartoffel, Majskolbe, Gulerod, Agurk, Tomat, Løg, Hvidløg, Broccoli, Blomkål, Rødkål, Peberfrugt, Chili, Champignon, Græskar, Avocado, Ærter, Bønner, Æble, Banan, Pære, Appelsin, Citron, Vandmelon, Ananas, Jordbær, Hindbær, Blåbær, Kirsebær, Vindruer, Kiwi, Mango, Kokosnød, Peanuts, Honning, Marmelade, Ketchup, Sennep, Mayonnaise, Ost, Smør, Æg, Fiskefilet, Laks, Rejer, Sild, Kylling, Bøf, Pølse, Skinke, Kaffe, Te, Kakao, Mælk, Juice, Sodavand, Smoothie, Rødvin, Fadøl, Champagne`) },
  ting: { navn: 'Ting', kort: komma(`Paraply, Briller, Ur, Nøgle, Lampe, Stearinlys, Lommelygte, Saks, Hammer, Skruetrækker, Sav, Boremaskine, Stige, Spand, Kost, Støvsuger, Vaskemaskine, Køleskab, Brødrister, Kaffemaskine, Gryde, Pande, Kniv, Gaffel, Ske, Tallerken, Kop, Vinglas, Proptrækker, Dåseåbner, Sofa, Seng, Stol, Bord, Reol, Spejl, Gardin, Tæppe, Pude, Dyne, Badekar, Toilet, Tandbørste, Hårtørrer, Kam, Barberskraber, Sæbe, Toiletpapir, Håndklæde, Vægt, Telefon, Computer, Fjernsyn, Fjernbetjening, Hovedtelefoner, Kamera, Printer, Mikrofon, Guitar, Klaver, Trommesæt, Violin, Trompet, Bog, Avis, Blyant, Viskelæder, Lineal, Hæftemaskine, Konvolut, Frimærke, Pung, Rygsæk, Kuffert, Hat, Hue, Vante, Halstørklæde, Slips, Bælte, Strømpe, Gummistøvle, Højhælet sko, Bikini, Solbriller, Kjole, Bukser, Cykel, Cykelhjelm, Bil, Traktor, Bus, Tog, Fly, Helikopter, Sejlbåd, Kano, Raket, Luftballon, Skateboard, Telt, Sovepose, Fiskestang, Fodbold, Trampolin, Bamse, Terning, Ballon, Gave, Krone, Anker, Kikkert`) },
  steder: { navn: 'Steder', kort: komma(`Strand, Skov, Bjerg, Ørken, Jungle, Øde ø, Vulkan, Vandfald, Sø, Hule, Skole, Børnehave, Universitet, Bibliotek, Museum, Biograf, Teater, Cirkus, Tivoli, Zoologisk have, Akvarium, Svømmehal, Fitnesscenter, Fodboldstadion, Golfbane, Skøjtehal, Bowlinghal, Skibakke, Campingplads, Sommerhus, Hotel, Slot, Kirke, Kirkegård, Hospital, Lægehus, Tandlægeklinik, Apotek, Politistation, Fængsel, Brandstation, Retssal, Rådhus, Folketinget, Bank, Posthus, Supermarked, Bageri, Slagter, Blomsterbutik, Frisørsalon, Tøjbutik, Skobutik, Legetøjsbutik, Byggemarked, Møbelbutik, Loppemarked, Storcenter, Restaurant, Café, Bar, Diskotek, Pølsevogn, Isbutik, Køkken, Badeværelse, Soveværelse, Kælder, Loft, Garage, Altan, Have, Drivhus, Legeplads, Park, Bondegård, Stald, Fabrik, Kontor, Byggeplads, Værksted, Tankstation, Parkeringskælder, Motorvej, Bro, Tunnel, Fyrtårn, Havn, Færge, Krydstogtskib, Ubåd, Lufthavn, Flyvemaskine, Togstation, Metro, Busstoppested, Elevator, Rumstation, Månen, Piratskib, Spøgelseshus, Pyramide, Labyrint, Vaskeri, Spa, Bryllup, Festival, Rådhusplads`) },
  job: { navn: 'Job', kort: komma(`Læge, Sygeplejerske, Tandlæge, Dyrlæge, Kirurg, Psykolog, Fysioterapeut, Farmaceut, Jordemoder, Ambulanceredder, Politibetjent, Brandmand, Soldat, Fængselsbetjent, Detektiv, Dommer, Advokat, Spion, Livvagt, Vægter, Lærer, Pædagog, Professor, Bibliotekar, Skoleleder, Kok, Bager, Slagter, Tjener, Bartender, Barista, Opvasker, Frisør, Skrædder, Skomager, Guldsmed, Model, Makeupartist, Tatovør, Murer, Tømrer, Elektriker, Maler, Blikkenslager, Smed, Glarmester, Arkitekt, Ingeniør, Kranfører, Vejarbejder, Mekaniker, Buschauffør, Taxachauffør, Lastbilchauffør, Togfører, Pilot, Stewardesse, Astronaut, Kaptajn, Fisker, Landmand, Gartner, Skovhugger, Dyrepasser, Ridelærer, Skraldemand, Rengøringsassistent, Vinduespudser, Skorstensfejer, Pedel, Postbud, Cykelbud, Kassedame, Sælger, Ejendomsmægler, Bankrådgiver, Revisor, Sekretær, Direktør, Programmør, Videnskabsmand, Journalist, Fotograf, Forfatter, Skuespiller, Instruktør, Sanger, Dj, Dirigent, Balletdanser, Klovn, Tryllekunstner, Løvetæmmer, Komiker, Fodboldspiller, Badmintonspiller, Bokser, Livredder, Skiinstruktør, Yogalærer, Præst, Bedemand, Politiker, Dronning, Tolk, Auktionarius, Vejrvært, Influencer`) },
  handling: { navn: 'Noget, man gør', kort: komma(`Børste tænder, Tage brusebad, Vaske hår, Barbere sig, Lægge makeup, Klippe negle, Tage sokker på, Binde snørebånd, Stryge en skjorte, Hænge vasketøj op, Støvsuge, Vaske gulv, Pudse vinduer, Vaske op, Rede seng, Slå græs, Klippe hæk, Grave et hul, Vande blomster, Skovle sne, Hugge brænde, Male en væg, Save i træ, Skifte en pære, Slå et søm i, Bage en kage, Skære løg, Vende pandekager, Røre i en gryde, Åbne et syltetøjsglas, Åbne en champagneflaske, Spise spaghetti, Spise en meget varm kartoffel, Drikke med sugerør, Slikke på en is, Spille klaver, Spille violin, Spille trommer, Spille guitar, Spille trompet, Dirigere et orkester, Synge i karaoke, Danse vals, Danse ballet, Lave en breakdance, Løbe maraton, Hoppe i sjippetov, Løfte vægte, Lave armbøjninger, Lave yoga, Svømme, Dykke, Surfe, Ro i kajak, Stå på ski, Løbe på skøjter, Spille tennis, Spille golf, Spille fodbold, Spille basketball, Spille bowling, Spille bordtennis, Bokse, Skyde med bue, Ride på en hest, Klatre på et bjerg, Gå på line, Hoppe i faldskærm, Fiske, Slå et telt op, Grille pølser, Tænde et bål, Køre bil, Køre på motorcykel, Lappe en cykel, Skifte et dæk, Tanke benzin, Parkere baglæns, Flyve et fly, Tage et billede, Tage en selfie, Skrive på computer, Tale i telefon, Læse avis, Skrive et brev, Strikke, Sy en knap i, Pakke en gave ind, Puste en ballon op, Pynte et juletræ, Bygge en snemand, Kaste snebolde, Skifte ble, Made en baby, Køre med barnevogn, Lufte hund, Malke en ko, Klappe en kat, Fange en flue, Snorke, Gå i søvne, Nyse, Græde, Gabe, Fri til en kæreste, Kysse, Trylle, Jonglere, Spille skak, Lægge puslespil, Stemme ved et valg`) },
  scene: { navn: 'Skøre scener', kort: linjer(`
    En kat, der er bange for en agurk
    En elefant på rulleskøjter
    En hund, der jager sin egen hale
    En pingvin på ferie i ørkenen
    En giraf med ondt i halsen
    En ko, der danser ballet
    En robot, der løber tør for strøm
    En snemand på stranden
    En zombie, der har glemt sin madpakke
    En vampyr hos tandlægen
    Et spøgelse, der er bange for mørke
    En heks, hvis kost er gået i stykker
    En pirat, der er søsyg
    En ridder, der skal på toilettet
    En ninja, der falder på en banan
    En astronaut, der taber sin is
    En superhelt med kappen i klemme
    En cowboy på en gyngehest
    En konge uden bukser
    En prinsesse, der kysser en frø
    En klovn, der er ked af det
    En tryllekunstner, der taber kaninen
    En løvetæmmer, der er bange for løver
    En kok, der brænder maden på
    En bager med mel i hele hovedet
    En tjener, der taber alle tallerkener
    En brandmand uden vand
    En politibetjent, der fanger en and
    En læge, der er bange for blod
    En lærer, der falder i søvn
    En frisør, der klipper for meget af
    En tandlæge med hikke
    En baby, der kører bil
    En bedstemor på skateboard
    En bedstefar, der rapper
    En julemand, der sidder fast i skorstenen
    En nisse, der er for høj
    En påskehare, der har tabt æggene
    En brud, der løber efter bussen
    En gæst, der spilder rødvin
    En mand, der er låst ude i underbukser
    En dame, hvis hat flyver væk
    En turist med alt for meget bagage
    En fisker, der fanger en støvle
    En dykker, der møder en haj
    En surfer uden bølger
    En skiløber, der rammer et træ
    En bokser, der er bange for at slå
    En fodboldspiller, der sparker sin sko af
    En dommer, der har tabt sin fløjte
    En løber, der løber den forkerte vej
    En vægtløfter med en fjer
    En ballerina i gummistøvler
    En dirigent, der har en myg på næsen
    En rockstjerne med ødelagt guitar
    En pianist med boksehandsker
    En sanger, der har mistet stemmen
    En maler, der maler sig op i et hjørne
    En tømrer, der rammer sin tommelfinger
    En elektriker, der får stød
    En vinduespudser, der ser noget pinligt
    En skraldemand, der finder en skat
    En postmand, der bliver jaget af en hund
    En taxachauffør, der er faret vild
    En pilot, der er bange for højder
    En kaptajn på et skib med hul i
    En spion, der er dårlig til at gemme sig
    En tyv, der vækker hele huset
    En detektiv med alt for stor lup
    En myre, der løfter en elefant
    En snegl, der vinder et væddeløb
    En edderkop, der er bange for mennesker
    En bjørn, der ikke kan falde i søvn
    En abe, der tager en selfie
    En flamingo, der taber balancen
    En hane, der sover over sig
    En gris, der tager bad
    En haj hos tandlægen
    En blæksprutte, der tager handsker på
    En skildpadde, der har for travlt
    En papegøje, der ikke vil holde mund
    En mus, der stjæler en hel ost
    En dinosaur, der prøver at rede seng
    En drage, der har hikke
    To mennesker i én trøje
    Tre personer under en lille paraply
    En familie i en alt for lille bil
    En kø til toilettet på en festival
    En person, der sidder fast i en elevator
    En person, der er gået ind i en glasdør
    En person, der prøver at samle et møbel
    En person, der jagter en myg om natten
    En person, der går på glat is
    En person, der prøver for små bukser
    En person, der har tyggegummi under skoen
    En person, der har spist en stærk chili
    En person, der har låst nøglen inde i bilen
    En person, der glemmer sin egen fødselsdag
    En person, der falder i søvn i biografen
    En person, der bliver forfulgt af en gås
    En person, der danser alene i køkkenet
    En person, der taber sin telefon i toilettet
    En person, der vinder i lotto`) },
};
