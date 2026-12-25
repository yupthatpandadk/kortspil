// Kortene til Sig det samme. Ét emne pr. linje. Fire tilfældige emner bliver til ét kort.
// Gode emner har flere mulige svar, men et par stykker, som mange tænker på først.
const linjer = t => t.trim().split('\n').map(l => l.trim());
const SAMME_KORT = {
  hjem: { navn: 'Hjem og hverdag', kort: linjer(`
    Noget, man altid leder efter
    Noget, der ligger under sengen
    Et møbel i stuen
    Noget, man gør om morgenen
    Noget, der larmer derhjemme
    En ting i en håndtaske
    Noget, man glemmer at købe
    Et rum i et hus
    Noget, der hænger på væggen
    En huslig pligt, ingen gider
    Noget, man har i lommen
    Noget, der går i stykker hele tiden
    Et stykke værktøj
    Noget, man låner af naboen
    En ting på badeværelset
    Noget, der skal vaskes ofte
    Noget, man har for mange af
    Noget, der lugter grimt
    En ting på et skrivebord
    Noget, man smider ud
    Et stykke tøj, man tager på, når det er koldt
    Noget, der bruger strøm
    Noget, man gør, lige før man skal sove
    En grund til at komme for sent
    Noget, der sker om mandagen
    Noget, man gemmer i kælderen
    En ting, man tager med på stranden
    Noget, man gør i bussen
    Noget, der ligger i handskerummet
    En ting i en skoletaske
    Noget, der er lavet af træ
    Noget, der er lavet af glas
    Noget rundt i hjemmet
    Noget blødt
    Noget, man kan tænde og slukke
    En undskyldning for ikke at gøre rent
    Noget, der står i entréen
    Noget, man køber brugt
    Noget, der er dyrt at få repareret
    En ting, man bruger hver dag
    Noget, der tager for lang tid
    Noget, man venter på
    En regning, man får
    Noget, man gør, når internettet er væk
    Noget, der ligger i en rodeskuffe
    Et husholdningsapparat
    Noget, man skal huske, når man tager hjemmefra
    En ting, der altid er tom, når man skal bruge den
    Noget, man bruger tape til
    Noget, man får med posten
    En lyd, man vågner af
    Noget, der er rart om søndagen
    Noget, man kan sidde på
    En farve til en sofa
    Noget, naboen gør, som er irriterende
    Noget, man gør i haven
    Noget, der hører til i et værksted
    Noget, man pudser
    Noget, der drypper
    Noget, man gemmer til bedre tider
    En ting, der skal have batterier
    Noget, man taber på gulvet
    Noget, der ligger på et natbord
    Et sted, hvor nøglerne ligger
    Noget, man gør, mens man ser fjernsyn
    Noget, der altid mangler ved en flytning
    En ting, man tager med på campingtur
    Noget, der er svært at folde
    Noget, som støver til
    Noget, der er på tilbud
    Noget, man stiller ud til storskrald
    En app på telefonen
    Noget, man bruger telefonen til
    Et kodeord, alt for mange har
    Noget, man skriver på en huskeseddel
    Noget, man gør på arbejdet, når chefen ikke kigger
    Noget, man siger til et møde
    En ting i en førstehjælpskasse
    Noget, man køber i et byggemarked
    Noget, der kan knirke
    Noget, der er hvidt i hjemmet
    Noget, der skal vandes
    Noget, man kun bruger én gang om året
    Noget, der er pakket ind i plastik
    En ting med hjul
    En ting med knapper
    Noget, man kan lukke
    Noget, man har på fødderne
    Noget, man tager på til et bryllup
    Noget, der krymper i vask
    Noget, man klipper i
    Noget, der er lettere sagt end gjort
    Noget, man gør i en elevator
    Noget, man gør, når man keder sig
    Noget, der koster under ti kroner
    Noget, der koster over tusind kroner
    Noget, man køber til en ny lejlighed
    Noget, der altid ligger på gulvet på børneværelset
    Noget, man gør ved rødt lys
    Noget, der er i alle biler
    Et klokkeslæt, hvor man spiser aftensmad
    Noget, man helst vil være i fred til
    Noget, man ikke må glemme på ferien`) },
  mad: { navn: 'Mad og drikke', kort: linjer(`
    Noget, man putter på en pizza
    En is-smag
    Noget, man spiser med ske
    Pålæg til rugbrød
    En grøntsag, børn ikke kan lide
    Noget, man griller
    Noget fra bageren
    En drik til en fest
    Noget, der er i alle køleskabe
    En rød frugt
    En gul frugt
    En grøn grøntsag
    En ost
    Noget, man spiser til jul
    Noget, man spiser til påske
    Et krydderi
    Noget, man drikker om morgenen
    Slik i en slikpose
    En ret med hakket oksekød
    En ret med kylling
    En ret med kartofler
    En ret med æg
    Noget sødt til kaffen
    Noget, man dypper i ketchup
    Noget, der smager bedst om sommeren
    Noget, man spiser i biografen
    En slags chokolade
    En suppe
    Noget, man kommer i en salat
    En slags fisk på tallerkenen
    Noget, der smager surt
    Noget, der smager stærkt
    Noget, der smager salt
    Mad, man spiser med fingrene
    En ret fra Italien
    En ret fra Asien
    Noget typisk dansk mad
    Noget, man køber på en tankstation
    En kage til en fødselsdag
    Noget, man smører på brød
    Noget, man kan koge
    Noget, der brænder på
    En nød
    Et bær
    Noget, man spiser, når man er syg
    Noget, man spiser klokken tre om natten
    En sodavand
    En slags te
    En drink med navn
    En slags øl
    Noget i en madpakke
    En ret, alle børn elsker
    En ret, bedstemor laver
    Noget, man køber i en pølsevogn
    Noget, der ligger i fryseren
    Noget, man bager til jul
    En slags brød
    En slags pasta
    En slags sovs
    Noget til en brunch
    Noget til en picnic
    Noget, der er bedst dagen efter
    Noget, der bliver hurtigt for gammelt
    Noget, man spiser alt for meget af
    Mad, der larmer, når man tygger
    Mad, der lugter
    Noget, man bestiller på en café
    En forret
    En dessert
    Noget med karamel
    Noget med hvidløg
    Noget med banan
    Noget med lakrids
    Noget, man river på et rivejern
    Noget, man skræller
    Noget, der får én til at græde i køkkenet
    Et køkkenredskab
    Noget, man bruger en gryde til
    Noget, man bruger en ovn til
    Noget, vegetarer spiser
    Noget, man spiser i Sønderjylland
    Noget, man køber til tacos
    Noget i en burger
    Noget i en omelet
    En ting i en frugtskål
    Noget, der er lyserødt og kan spises
    Noget, der er brunt og kan spises
    En spise, der sviner
    Et måltid, man springer over
    Noget, man spiser med pinde
    Noget, man får på en flyrejse
    En restaurant med kæmpe skilt
    Et supermarked
    Noget, man lægger i kurven ved kassen
    Noget, man tager med, når man er inviteret til middag
    En ret, der er nem at lave
    En ret, der er svær at lave
    Noget, man spiser nytårsaften
    Noget til en grillfest
    Noget, der er sundt
    Noget, der er usundt
    Noget, man fortryder, at man har spist
    En drik, der er varm
    En drik uden alkohol til voksne`) },
  steder: { navn: 'Steder og rejser', kort: linjer(`
    Et land med varmt vejr
    Et land, hvor man står på ski
    En hovedstad i Europa
    En by i Jylland
    En by på Fyn
    En by på Sjælland
    En dansk ø
    En storby i USA
    Et land i Afrika
    Et land i Sydamerika
    Et land, der er meget stort
    Et land, der er meget lille
    Et sted, danskere tager hen på ferie
    Noget, man pakker i kufferten
    Noget, man ser i Paris
    Noget, man ser i London
    Noget, man ser i Rom
    Noget, man forbinder med Sverige
    Noget, man forbinder med Norge
    Noget, man forbinder med Tyskland
    Noget, man forbinder med Spanien
    Noget, man forbinder med Italien
    Noget, man forbinder med Danmark
    Noget, man forbinder med USA
    Noget, man forbinder med Australien
    Noget, man forbinder med Japan
    Noget, man forbinder med Grønland
    Noget, man forbinder med Bornholm
    Noget, man forbinder med Aarhus
    Noget, man forbinder med Aalborg
    Noget, man forbinder med Skagen
    Noget, man køber i en lufthavn
    Et sted med lang kø
    Et sted, hvor man skal være stille
    Et sted, hvor det larmer
    Et sted, hvor der altid er koldt
    Et sted, man viser gæster i København
    En forlystelse i en forlystelsespark
    En dansk forlystelsespark
    Et museum
    Et berømt tårn
    En berømt bygning
    En berømt bro
    En flod
    Et bjerg
    Et hav
    Et sprog, det er svært at lære
    Et sprog, man lærer i skolen
    Et ord, man lærer først på ferien
    Et flag med rødt i
    Et flag med blåt i
    Et transportmiddel
    Noget, der går galt på en ferie
    Noget, børn spørger om på en lang køretur
    Noget, man gør på stranden
    Noget, man gør i et sommerhus
    Noget, man laver på en campingplads
    Noget, man gør på et hotel
    Noget, der er på et hotelværelse
    Et sted, hvor man møder naboen
    Et sted at holde fødselsdag
    Et sted at gå på første date
    Et sted at fri
    Et sted, hvor man helst ikke vil være alene om natten
    Et sted, hvor man mister sine ting
    Et sted at gemme sig
    Et sted, hvor man står i badetøj
    Et sted, hvor man tager pænt tøj på
    Et sted, hvor man får tiden til at gå
    Et sted, hvor man venter længe
    En butik i gågaden
    En butik, hvor man køber møbler
    En butik, hvor man køber tøj
    Noget, man ser fra en flyvemaskine
    Noget, man ser langs motorvejen
    Noget, der er på en havn
    Noget, der er i en gammel kirke
    Noget, der er på et slot
    Noget, der er på en legeplads
    Noget, der er på en bondegård
    Noget, der er i en skov
    Noget, der er på et sygehus
    Noget, der er i en svømmehal
    Et land med god mad
    Et land med dårligt vejr
    Et land, hvor man kører i venstre side
    Et land med en konge eller dronning
    Et land, der slutter på -land
    Et land, der begynder med F
    En by, der begynder med R
    En by, der begynder med H
    Et sted, alle turister fotograferer
    En souvenir
    Et sted, hvor man ser stjerner
    En planet
    Noget, man vil tage med til en øde ø
    En, man vil tage med til en øde ø
    Et sted med mange trapper
    Et sted, der dufter godt
    Et sted, der lugter
    Et sted i verden, man drømmer om at se
    En dansk vej, alle kender
    Et stop, man gør på en køretur`) },
  kendt: { navn: 'Film, musik og kendte', kort: linjer(`
    En superhelt
    En figur fra Disney
    En skurk fra en film
    En film, man græder til
    En film, alle har set
    En uhyggelig film
    En julefilm
    En dansk film
    En tegnefilm
    En dansk tv-serie
    En serie, man ser i ét stræk
    Et program, der sendes om fredagen
    En tv-vært
    En dansk skuespiller
    En dansk skuespillerinde
    En skuespiller fra Hollywood
    En dansk sanger
    En dansk sangerinde
    Et dansk band
    Et udenlandsk band
    En sangerinde fra USA
    En sang, man synger til karaoke
    En sang, der sætter sig fast
    En julesang
    En børnesang
    En sang til en bryllupsdans
    En sang af ABBA
    En sang af Kim Larsen
    Et musikinstrument
    Et højt instrument
    Et instrument, det er synd for naboen, man lærer
    En slags musik
    En dans
    En fodboldspiller
    En dansk fodboldklub
    En udenlandsk fodboldklub
    En sportsstjerne fra Danmark
    En sport med bold
    En sport uden bold
    En sport om vinteren
    En sport, der er kedelig at se på
    En sport, der er farlig
    En konge eller dronning
    En dansk politiker
    En udenlandsk politiker
    En berømt videnskabsmand
    En berømt maler
    En forfatter
    En bog, man læser i skolen
    En bog for børn
    En figur fra Harry Potter
    En figur fra Star Wars
    En figur fra Anders And
    En figur fra Matador
    En figur fra Olsen Banden
    Et eventyr af H.C. Andersen
    En person fra et eventyr
    En person fra Bibelen
    En nordisk gud
    En person fra danmarkshistorien
    En komiker
    En kok fra fjernsynet
    En rig person
    En person med briller
    En person med stort hår
    En skaldet kendis
    En kendt med overskæg
    En kendt, man gerne ville spise middag med
    En kendt, der altid er i ugebladene
    Et kendt par
    En kendt, der hedder Peter
    En kendt, der hedder Anne
    En kendt med et dyr
    Et computerspil
    Et brætspil
    Et kortspil
    Et blad eller en avis
    En reklame, man kan huske
    Et bilmærke
    Et tøjmærke
    Et dansk firma
    Et bogstav, der er svært i Scrabble
    Et land, der tit vinder Eurovision
    Noget, der altid sker i en krimi
    Noget, der altid sker i en romantisk film
    Noget, der altid sker i en gyserfilm
    Noget, en cowboy har
    Noget, en pirat har
    Noget, en heks har
    Noget, en ridder har
    Noget, James Bond bruger
    Noget, man ser i Den store bagedyst
    Noget, man ser i nyhederne
    Noget, man ser i vejrudsigten
    Noget, der er med til en koncert
    Noget, man råber til en fodboldkamp
    Noget, dommeren har
    En ting, der er med i Melodi Grand Prix
    Noget, der er på en rød løber
    En hund eller kat fra film og tv
    En bjørn, alle kender
    En mus, alle kender
    En prinsesse
    En robot`) },
  natur: { navn: 'Dyr og natur', kort: linjer(`
    Et kæledyr
    Et dyr på en bondegård
    Et dyr i zoologisk have
    Et farligt dyr
    Et sødt dyr
    Et langsomt dyr
    Et hurtigt dyr
    Et klogt dyr
    Et dumt dyr
    Et dyr med pels
    Et dyr med lang hals
    Et dyr med lange ører
    Et dyr med pletter
    Et dyr med striber
    Et dyr med horn
    Et dyr med skæl
    Et dyr, der er sort og hvidt
    Et dyr, der er gråt
    Et dyr, der er grønt
    Et dyr, der er lyserødt
    Et dyr, der bor i vand
    Et dyr, der bor i ørkenen
    Et dyr, der bor i junglen
    Et dyr, der bor i skoven
    Et dyr, der bor, hvor der er is
    Et dyr, der kan flyve
    Et dyr, der hopper
    Et dyr, der stinker
    Et dyr, der larmer
    Et dyr, der er vågent om natten
    Et dyr, der lægger æg
    Et dyr, man rider på
    Et dyr, man er bange for
    Et dyr, man ikke vil have i sengen
    Et dyr, der er mindre end en hånd
    Et dyr, der er større end en bil
    Et dyr med kun to stavelser
    Et dyr, der begynder med K
    Et dyr, der begynder med H
    Et dyr, der begynder med S
    Et dyr fra Australien
    Et dyr, der er uddødt
    Et dyr, der findes i eventyr
    Et insekt
    Et insekt, der stikker
    En fugl i haven
    En stor fugl
    En fugl, der kan lære at tale
    En fisk
    En hunderace
    Et navn til en hund
    Et navn til en kat
    Et navn til en hest
    Et navn til en guldfisk
    Noget, en hund gør
    Noget, en kat gør
    Noget, en ko giver os
    En lyd fra et dyr
    Et kælent dyr
    Et dyr, der ligner sin ejer
    En blomst
    En blomst i en buket
    En gul blomst
    En blomst, der stikker
    Et træ
    Et træ i den danske skov
    En plante i vindueskarmen
    Noget, der vokser i en køkkenhave
    Noget, der vokser på et træ
    Noget, der vokser under jorden
    Noget, man samler i skoven
    Noget, man samler på stranden
    Noget, man finder under en sten
    Noget, der er i havet
    Noget, der er på himlen
    Noget, der falder ned fra himlen
    Noget, der er koldt
    Noget, der er varmt
    Noget, der er vådt
    Noget, der er tungt
    Noget, der er let
    Noget, der er spidst
    Noget, der er glat
    Noget, der er rødt i naturen
    Noget, der er grønt
    Noget, der er blåt
    Noget, der er sort
    Noget, der lugter dejligt udenfor
    Noget, der sker om foråret
    Noget, der sker om efteråret
    Noget, man gør, når det sner
    Noget, man gør, når det regner
    Noget, man gør, når det er hedebølge
    Et ord for dårligt vejr
    En vintermåned
    En sommermåned
    Den bedste måned
    En farve i regnbuen
    Noget, der brænder
    Noget, der lyser
    Noget, der er rundt i naturen
    Noget, man laver ved et bål
    Noget, man tager med på en skovtur
    Noget, der driller en gartner`) },
  folk: { navn: 'Mennesker og fest', kort: linjer(`
    Et drengenavn
    Et pigenavn
    Et gammeldags drengenavn
    Et gammeldags pigenavn
    Et dansk efternavn
    Et navn til en tvilling, når den anden hedder Emma
    Et kælenavn til en kæreste
    Et bandeord, man må sige foran børn
    Et job
    Et job med uniform
    Et job, hvor man bliver beskidt
    Et job, man drømmer om som barn
    Et farligt job
    Et job, hvor man møder tidligt
    Et job med god løn
    Et job, der findes i alle krimier
    En kropsdel
    En kropsdel, man har to af
    En kropsdel, der tit gør ondt
    En kropsdel med hår
    Noget, der er i ansigtet
    Noget, der kan være langt på et menneske
    Noget, man har på hovedet
    Noget, man har om halsen
    En sygdom, alle har haft
    En grund til at gå til lægen
    Noget, der gør ondt
    Noget, der klør
    Noget, man er bange for
    Noget, børn er bange for
    Noget, man bliver sur over
    Noget, man bliver glad for
    Noget, man bliver flov over
    Noget, man lyver om
    Noget, man skændes om
    Noget, søskende slås om
    Noget, man siger til en baby
    Noget, en baby gør
    Noget, en teenager siger
    Noget, en bedstemor har
    Noget, en bedstefar gør
    Noget, forældre siger hele tiden
    Noget, en lærer siger
    Noget, en frisør siger
    Noget, en tandlæge siger
    Noget, en politibetjent har
    Noget, en brandmand har
    Noget, en læge har
    Noget, en landmand har
    Et fag i skolen
    Et fag, mange er dårlige til
    En leg i skolegården
    Et stykke legetøj
    En grund til at blive sendt uden for døren
    En fritidsinteresse
    Noget, folk samler på
    Noget, man gerne vil være bedre til
    Et nytårsforsæt
    Noget, man gør på sin fødselsdag
    En gave til en mand
    En gave til en kvinde
    En gave til et barn
    En gave til en lærer
    En gave, ingen bliver glad for
    En gave til værtinden
    Noget, man gør til en fest
    Noget, der er til et bryllup
    Noget, der er til en børnefødselsdag
    Noget, der er til en konfirmation
    Noget, der er til fastelavn
    Noget, man klæder sig ud som
    Noget, der er til Sankthans
    Noget, der er til nytår
    Noget, man pynter juletræet med
    Noget, der sker juleaften
    Noget, der går galt til en fest
    Noget, man siger i en skåltale
    Noget, man gør, når man er forelsket
    Noget romantisk
    En egenskab ved en god ven
    En dårlig vane
    En god vane
    Noget, man gør, når ingen kigger
    Noget, man gør i badet
    Noget, man fortryder dagen efter
    Noget, man gør med hænderne
    Noget, man gør med munden
    Noget, man kan tabe
    Noget, man kan vinde
    Noget, man kan fange
    Noget, man kan knække
    Noget, man kan ryste
    Noget, man kan kaste
    Et tal mellem 1 og 10
    Et tal mellem 1 og 5
    Et ulige tal under 20
    En ugedag
    Den bedste ugedag
    En farve
    En farve, ingen har på væggen
    En alder, hvor man er gammel
    En hilsen
    Det første ord, et barn siger
    Noget, man siger, når man slår tåen`) },
};
