// Kortene til Sandt eller falsk: S eller F | påstand | forklaring.
const fakta = t => linjer(t).map(l => { const [v, tekst, hvorfor] = l.split('|'); return [tekst, v === 'S', hvorfor]; });
const FAKTA_KORT = {
  natur: { navn: 'Dyr og natur', kort: fakta(`
    S|En blæksprutte har tre hjerter.|To pumper blod til gællerne, og ét til resten af kroppen.
    F|En guldfisk kan kun huske i tre sekunder.|Forsøg viser, at den kan huske ting i flere måneder.
    S|Isbjørnens hud er sort under pelsen.|Pelsen ser hvid ud, men hårene er gennemsigtige.
    F|Strudsen stikker hovedet i sandet, når den er bange.|Den løber eller lægger sig fladt ned.
    S|En flamingo får sin farve fra maden.|Den kommer fra farvestoffer i alger og små krebsdyr.
    F|Tyre bliver vrede af farven rød.|De kan ikke se rødt ordentligt. Det er bevægelsen, de går efter.
    S|Honning kan holde sig i tusinder af år.|Der er for lidt vand i den til, at bakterier kan leve.
    F|Flagermus er helt blinde.|Alle flagermus har øjne, der virker.
    S|En vombats afføring er formet som terninger.|Tarmen former den, før den kommer ud.
    F|Kameler gemmer vand i puklerne.|Puklerne er fulde af fedt.
    S|Søheste-hannen føder ungerne.|Hunnen lægger æggene i en pose på hans mave.
    F|Pingviner lever på Nordpolen.|De lever på den sydlige halvkugle.
    S|En giraf har lige så mange halshvirvler som et menneske.|Begge har syv. Girafens er bare meget længere.
    F|En edderkop er et insekt.|Den har otte ben. Insekter har seks.
    S|Blåhvalen er det største dyr, der nogensinde har levet, så vidt man ved.|Den kan veje mere end 100 ton.
    F|Delfiner er fisk.|De er pattedyr og skal op og trække vejret.
    S|En snegl har flere tusind bittesmå tænder.|De sidder på tungen som et rivejern.
    F|En hund ser kun i sort og hvid.|Den ser blå og gule farver.
    S|Køer har bedste venner.|Forsøg viser, at de er roligere sammen med en ko, de kender godt.
    F|Lyn slår aldrig ned det samme sted to gange.|Høje bygninger bliver ramt mange gange om året.
    S|En kolibri kan flyve baglæns.|Den er den eneste fuglegruppe, der gør det rigtig godt.
    F|En kænguru kan ikke svømme.|Den er faktisk en ret god svømmer.
    S|Et dovendyr kommer ofte kun ned fra træet cirka én gang om ugen.|Det gør det for at lave stort.
    F|En regnorm bliver til to levende orme, hvis man skærer den over.|I bedste fald overlever den ene ende.
    S|Havoddere kan holde hinanden i poten, mens de sover på vandet.|Så driver de ikke fra hinanden.
    F|En skildpadde kan kravle ud af sit skjold.|Skjoldet er en del af skelettet.
    S|Bier danser for at vise hinanden vej til blomster.|Dansen fortæller både retning og afstand.
    F|En myg dør, når den har stukket.|Den kan stikke igen og igen.
    S|Kun hunmyg stikker mennesker.|De bruger blodet til at lave æg.
    F|Bananer vokser på træer.|Bananplanten er en kæmpestor urt uden rigtig træstamme.
    S|En banan er botanisk set et bær.|Det er et jordbær til gengæld ikke.
    F|Solen er en planet.|Den er en stjerne.
    S|Der findes gopler, der kan blive unge igen.|Den kaldes tit den udødelige vandmand.
    F|Tomaten er botanisk set en rodfrugt.|Den er en frugt, og endda et bær.
    S|En elefant er drægtig i næsten to år.|Det tager omkring 22 måneder.
    F|En elefant kan hoppe højt.|Voksne elefanter kan slet ikke hoppe.
    S|En krokodille kan ikke række tungen ud.|Tungen sidder fast i bunden af munden.
    F|Et zebraføl bliver født helt uden striber.|Striberne er der fra fødslen, men de er ofte brunlige.
    S|Zebraers striber er forskellige fra dyr til dyr.|De er lige så personlige som fingeraftryk.
    F|Alle hajer skal have varmt vand for at overleve.|Grønlandshajen lever i iskoldt vand.
    S|Hajer fandtes før dinosaurerne.|De har været her i mere end 400 millioner år.
    F|Mennesker og dinosaurer levede på samme tid.|Der er omkring 65 millioner år imellem dem.
    S|Fugle nedstammer fra dinosaurer.|En høne er altså en fjern slægtning til T. rex.
    F|En ko har fire maver.|Den har én mave med fire kamre.
    S|En ko producerer mælk, fordi den har fået en kalv.|Uden kælvning kommer der normalt ingen mælk.
    F|Brune æg er sundere end hvide.|Farven kommer an på hønens race.
    S|Høns kan lægge æg uden en hane.|Der kommer bare ingen kyllinger ud af dem.
    F|En ulv hyler, fordi den er vred på månen.|Den hyler for at tale med andre ulve.
    S|En ugle kan ikke bevæge øjnene fra side til side.|Derfor drejer den hele hovedet.
    F|En ugle kan dreje hovedet hele vejen rundt.|Den kan dreje det cirka 270 grader.
    S|En kat kan ikke smage sødt.|Den mangler smagssansen for det.
    F|En kat lander altid uskadt på benene.|Den er god til det, men kan sagtens komme til skade.
    S|En hunds snude har et unikt mønster.|Det kan bruges som et fingeraftryk.
    F|Kaniner har bedst af at leve af gulerødder.|De skal mest have hø. Gulerødder er meget søde.
    S|Der findes et pattedyr, der lægger æg.|Det gør næbdyret og myrepindsvinene.
    F|Koalaen er en bjørn.|Den er et pungdyr.
    S|En kæmpepanda spiser næsten kun bambus.|Den bruger det meste af dagen på det.
    F|En isbjørn spiser pingviner i naturen.|De bor i hver sin ende af verden.
    S|Geparden er verdens hurtigste landdyr.|Den kan løbe omkring 100 km i timen i korte ryk.
    F|Løven bor i junglen.|De fleste løver lever på savannen.
    S|Hos løverne er det mest hunnerne, der jager.|Hannerne forsvarer især flokken.
    F|En blæksprutte har ti hjerner i hovedet.|Den har én hjerne, men mange nerveceller i armene.
    S|Blækspruttens blod er blåt.|Det kommer af kobber i stedet for jern.
    F|En vandmand har en lille hjerne.|Den har slet ingen hjerne.
    S|En søstjerne kan få en ny arm, hvis den mister en.|Det kan tage lang tid, men det lykkes tit.
    F|Hvaler trækker vejret under vandet.|De skal op til overfladen efter luft.
    S|Svanen er Danmarks nationalfugl.|Det har knopsvanen været siden 1984.
    F|Danmarks nationaltræ er grantræet.|Det er bøgen, der normalt bliver kaldt nationaltræ.
    S|Der har ynglet vilde ulve i Danmark i nyere tid.|De første hvalpe blev set i Jylland i 2017.
    F|Der findes ingen giftige slanger i Danmark.|Hugormen er giftig.
    S|Snogen er ufarlig for mennesker.|Den har gule pletter i nakken.
    F|Et pindsvin kan skyde med sine pigge.|Piggene sidder fast.
    S|Pindsvin tåler ikke komælk godt.|De får dårlig mave. Giv hellere vand.
    F|Man skal give ænder så meget franskbrød som muligt.|Brød er dårlig mad for dem.
    S|Bjørnedyr kan overleve i rummet.|Nogle af dem klarede en tur uden for et rumfartøj i 2007.
    F|Bjørnedyr er på størrelse med en hund.|De er omkring en halv millimeter lange.
    S|Myrer fandtes, mens dinosaurerne levede.|Man har fundet dem i rav fra den tid.
    F|Alle myrer kan flyve hele livet.|Kun dronninger og hanner har vinger, og kun i en kort tid.
    S|Bambus kan vokse næsten en meter på et døgn.|Nogle arter er verdens hurtigst voksende planter.
    F|Kaktusser findes vildt i Sahara.|De kommer næsten alle fra Amerika.
    S|Et træs alder kan ses på årringene.|Der kommer normalt én ring om året.
    F|Alle træer taber bladene om vinteren.|De fleste nåletræer er grønne hele året.
    S|Der bor flere bakterier på en teske jord, end der er mennesker i Danmark.|Der kan være over en milliard.
    F|Svampe er planter.|De har deres egen gruppe og er tættere på dyr.
    S|Den største kendte levende organisme er en svamp.|Den breder sig under jorden i Oregon i USA.
    F|Regnbuen har en ende, man kan stå ved.|Den flytter sig, når man selv flytter sig.
    S|Lyn er varmere end solens overflade.|Et lyn kan blive omkring fem gange så varmt.
    F|Torden kommer af skyer, der støder sammen.|Den kommer af luft, der udvider sig lynhurtigt omkring lynet.
    S|Man kan regne ud, hvor langt væk et lyn er, ved at tælle.|Tre sekunder er cirka en kilometer.
    F|To snefnug er altid helt ens.|Det er næsten umuligt at finde to ens.
    S|Isbjerge har det meste af isen under vandet.|Omkring ni tiendedele er skjult.
    F|Nordpolen ligger på land.|Der er kun havis. Sydpolen ligger på land.
    S|Antarktis er teknisk set en ørken.|Der falder næsten ingen nedbør.
    F|Sahara er verdens største ørken, hvis man også tæller de kolde med.|Antarktis er større.
    S|Verdens højeste bjerg over havet er Mount Everest.|Det er omkring 8.849 meter højt.
    F|Der er lige så meget ferskvand som saltvand på Jorden.|Omkring 97 procent er saltvand.
    S|Tidevandet skyldes især Månen.|Solen hjælper også lidt til.
    F|Havvand kan drikkes, hvis man er tørstig nok.|Saltet gør én endnu mere tørstig.
    S|Kyllinger er de mest almindelige fugle i verden.|Der er flere end 20 milliarder.
    F|En flodhest er i nær familie med hesten.|Den er tættest på hvalerne.
    S|En hest kan sove stående.|Den må dog ligge ned for at drømme.
    F|Alle fugle kan flyve.|Blandt andre strudsen og pingvinen kan ikke.
    S|Ravne kan løse svære opgaver.|De er blandt de klogeste fugle.`) },
  krop: { navn: 'Krop og mad', kort: fakta(`
    F|Mennesker bruger kun 10 procent af hjernen.|Vi bruger det hele, bare ikke på samme tid.
    S|Den mindste knogle i kroppen sidder i øret.|Den hedder stigbøjlen.
    F|Hår bliver tykkere, når man barberer det.|Spidsen er bare stump og føles kraftigere.
    S|En baby har flere knogler end en voksen.|Nogle af dem vokser sammen med tiden.
    F|Negle og hår vokser videre, når man er død.|Huden trækker sig sammen, så det ser sådan ud.
    S|Tungeaftryk er forskellige fra person til person.|Ligesom fingeraftryk.
    F|Man bliver forkølet af at have vådt hår.|Forkølelse skyldes virus.
    S|Hjertet slår omkring 100.000 gange om dagen.|Det bliver til over 35 millioner slag om året.
    F|Blodet i årerne er blåt.|Det er altid rødt. Det er lyset i huden, der snyder.
    S|Huden er kroppens største organ, når man ser på overfladen.|Den fylder næsten to kvadratmeter hos en voksen.
    F|Tungen har ét område til hver smag.|Alle smage kan mærkes på det meste af tungen.
    S|Man er en lille smule højere om morgenen end om aftenen.|Rygsøjlen bliver trykket sammen i løbet af dagen.
    F|Det er farligt at sluge tyggegummi, for det bliver i maven i syv år.|Det kommer ud igen efter få dage.
    S|Man kan ikke kilde sig selv ordentligt.|Hjernen ved på forhånd, hvad der sker.
    F|Man får gigt af at knække fingre.|Det er der ikke fundet beviser for.
    S|Gab smitter.|Man kan komme til at gabe bare af at læse om det.
    F|Hjertet går helt i stå, hver gang man nyser.|Rytmen kan ændre sig lidt, men hjertet slår videre.
    S|De fleste mennesker er højrehåndede.|Omkring 90 procent er det.
    F|Mennesker har præcis fem sanser og ikke flere.|Vi har også blandt andet balance og temperatursans.
    S|Hjernen bruger omkring en femtedel af kroppens energi.|Selvom den kun fylder lidt.
    F|Hjernen kan selv mærke smerte.|Den har ingen smertesensorer.
    S|Mavesyre er stærk nok til at skade huden.|Mavens slimhinde beskytter sig selv.
    F|Man har kun ét sæt tænder i livet.|De fleste får både mælketænder og blivende tænder.
    S|Tandemalje er det hårdeste stof i kroppen.|Det er hårdere end knogler.
    F|Mennesket har 100 knogler.|En voksen har normalt 206.
    S|Lårbenet er kroppens længste knogle.|Det er også en af de stærkeste.
    F|Man skal vente en time med at bade, når man har spist.|Det er en myte, så længe man ikke har drukket alkohol.
    S|Man kan godt dø af at drikke alt for meget vand.|Det er sjældent, men saltbalancen kan blive ødelagt.
    F|Gulerødder giver nattesyn som en kat.|A-vitamin er godt for øjnene, men giver ikke superkræfter.
    S|Astronauter kan blive lidt højere i rummet.|Rygsøjlen strækker sig uden tyngdekraft.
    F|Øjnene vokser ikke efter fødslen.|De vokser især i de første leveår.
    S|Fingre og tæer bliver rynkede i vand, fordi nerverne styrer det.|Det giver måske bedre greb.
    F|Alle får hvidt hår på én nat af et chok.|Hår, der er groet ud, skifter ikke farve på den måde.
    S|Rødt hår er den sjældneste naturlige hårfarve.|Kun omkring én til to procent har det.
    F|Voksne har mere vand i kroppen end babyer.|Det er omvendt.
    S|Lungerne er ikke lige store.|Den venstre er mindre, så der er plads til hjertet.
    F|Hjertet sidder helt ude i venstre side.|Det sidder næsten i midten.
    S|Man taber hår hver dag.|50 til 100 hår om dagen er normalt.
    F|Man kan leve i en måned uden vand.|De fleste klarer kun få dage.
    S|Leveren kan vokse ud igen, selvom man har fået fjernet en del.|Derfor kan man give en del af den til en anden.
    F|Alle mennesker drømmer kun én gang om natten.|De fleste drømmer flere gange, men glemmer det.
    S|Der findes mennesker, der ikke kan se billeder for sig i hovedet.|Det kaldes afantasi.
    F|Man vejer mere, når man holder vejret i lang tid.|Vægten er den samme.
    S|Nogle mennesker nyser, når de ser på solen.|Det er arveligt.
    F|Sukker gør børn hyperaktive.|Forsøg har ikke kunnet vise det.
    S|Kaffe er lavet af kerner fra et bær.|Bærret kaldes ofte et kaffekirsebær.
    F|Wienerschnitzel er normalt lavet af fisk.|Den klassiske er lavet af kalvekød.
    S|Wienerbrød hedder “Danish” på engelsk.|I Danmark er det opkaldt efter Wien.
    F|Hawaii-pizzaen er opfundet på Hawaii.|Den blev lavet i Canada i 1962.
    S|Ketchup blev engang solgt som medicin.|Det skete i USA i 1830’erne.
    F|Sushi betyder rå fisk.|Ordet handler om de syrlige ris.
    S|Hvid chokolade indeholder ikke kakaomasse.|Den er lavet med kakaosmør.
    F|Chokolade er sundt for hunde.|Det er giftigt for dem.
    S|Jordnødder er ikke rigtige nødder.|De er i familie med ærter og bønner.
    F|Peberkorn og chili kommer fra samme plante.|De er slet ikke i nær familie.
    S|Gulerødder findes også i lilla, gul og hvid.|De orange blev først almindelige senere.
    F|Rosiner er tørrede blommer.|De er tørrede vindruer.
    S|Agurk består mest af vand.|Omkring 95 procent.
    F|Mælk bliver til smør, hvis man fryser den.|Man skal piske eller kærne fløden.
    S|Ost er næsten altid lavet af mælk, men ikke altid fra en ko.|Får, geder og bøfler giver også ost.
    F|Alle grønne peberfrugter er en helt anden plante end de røde.|De grønne er ofte bare ikke modne endnu.
    S|Lakrids kommer fra en planterod.|Planten hedder lakridsplanten.
    F|Salmiak kommer fra havet, ligesom bordsalt.|Det er et andet stof, der hedder ammoniumklorid.
    S|For meget lakrids kan give højt blodtryk.|Det skyldes stoffet glycyrrhizin.
    F|Vaniljestænger vokser på et palmetræ.|De kommer fra en orkidé.
    S|Safran er et af verdens dyreste krydderier.|Trådene skal plukkes i hånden fra krokusblomster.
    F|Popcorn kan laves af alle slags majs.|Det kræver en særlig majs med hård skal.
    S|Æbler flyder i vand.|En fjerdedel af æblet er luft.
    F|Et råddent æg synker til bunds i vand.|Et gammelt æg flyder, fordi der kommer luft i det.
    S|Tranebær kan hoppe.|De har små luftlommer indeni.
    F|Den wasabi, man får til sushi, er næsten altid ægte.|Det er oftest farvet peberrod.
    S|Muskatnød kan være giftig i store mængder.|En smule på kartoffelmosen er helt fint.
    F|Man må aldrig fryse brød.|Det kan sagtens fryses.
    S|Løg får én til at græde på grund af en gas.|Den dannes, når man skærer i løget.
    F|Spinat er det mest jernholdige, man kan spise.|Myten er meget overdrevet.
    S|Coca-Cola blev opfundet af en farmaceut.|John Pemberton lavede den i Atlanta i 1886.
    F|Fanta blev opfundet i Spanien.|Den blev lavet i Tyskland under Anden Verdenskrig.
    S|Grøn og sort te kommer fra den samme plante.|Det er behandlingen af bladene, der er forskellig.
    F|Koffeinfri kaffe er helt uden koffein.|Der er næsten altid en lille smule tilbage.
    S|Danskerne er blandt dem, der spiser mest slik i verden.|Vi ligger helt i top.
    F|Der er altid lever fra ænder i dansk leverpostej.|Den er normalt lavet af svinelever.
    S|Marmelade kan laves af løg.|Løgmarmelade er god til ost og kød.
    F|Danskerne valgte frikadeller, da de stemte om en nationalret.|Stegt flæsk med persillesovs vandt i 2014.
    S|Stegt flæsk med persillesovs blev kåret til Danmarks nationalret.|Danskerne stemte i 2014.
    F|Risalamande er en fransk ret, som alle i Frankrig kender.|Navnet lyder fransk, men retten er dansk.
    S|Brød bliver hurtigere gammelt i køleskabet end på køkkenbordet.|Kulden får stivelsen til at blive tør og hård.
    F|Alkohol gør kroppen varmere.|Man føler varme, men kroppen taber den.
    S|Man smager dårligere, når man er forkølet.|Det meste af smagen kommer fra lugtesansen.
    F|Mad med hvidløg skræmmer myg væk hver gang.|Det er der ikke gode beviser for.
    S|Banan er let radioaktiv.|Den indeholder kalium, men det er helt ufarligt.
    F|Vand kan ikke koge under 100 grader.|På et højt bjerg koger det ved lavere temperatur.
    S|Honning bør man ikke give til babyer under et år.|Den kan indeholde sporer, som de ikke tåler.
    F|Agurker er botanisk set rødder.|De er frugter.
    S|Verdens stærkeste chilier er mange hundrede gange stærkere end en jalapeño.|Styrken måles i scoville.
    F|Mælk slukker ikke chili i munden, men det gør vand.|Det er omvendt. Mælk hjælper bedst.
    S|Kartoflen kommer oprindeligt fra Sydamerika.|Den blev dyrket i Andesbjergene.
    F|Tomater har altid været brugt i Italien.|De kom først til Europa fra Amerika i 1500-tallet.
    S|Marcipan er lavet af mandler.|Mandler, sukker og ikke meget mere.
    F|Pasta vokser på træer i Schweiz.|Det var en aprilsnar fra BBC i 1957.
    S|Gelatine kommer fra dyr.|Derfor spiser vegetarer ikke almindelig vingummi.
    F|Sort te har aldrig koffein.|Det har den, bare mindre end kaffe.`) },
  verden: { navn: 'Verden og historie', kort: fakta(`
    F|Den kinesiske mur kan nemt ses fra månen med det blotte øje.|Den er alt for smal.
    S|Dannebrog er et af verdens ældste flag, der stadig bruges.|Ifølge sagnet faldt det ned fra himlen i 1219.
    F|Vikingerne havde horn på hjelmene.|Det er en opfindelse fra 1800-tallet.
    S|Kleopatra levede tættere på månelandingen end på bygningen af Keopspyramiden.|Pyramiden var allerede omkring 2.500 år gammel.
    F|Napoleon var usædvanligt lille.|Han var cirka gennemsnitlig for sin tid.
    S|Verdens mindste land er Vatikanstaten.|Den er mindre end en halv kvadratkilometer.
    F|Hovedstaden i Australien er Sydney.|Det er Canberra.
    S|Rusland er verdens største land.|Det strækker sig over 11 tidszoner.
    F|Hovedstaden i Tyrkiet er Istanbul.|Det er Ankara.
    S|Island var i mange år kendt som et land uden myg.|De første vilde myg blev først fundet i 2025.
    F|Grønland er et kontinent.|Det er verdens største ø.
    S|Danmarks højeste naturlige punkt er Møllehøj.|Det er 170,86 meter højt.
    F|Himmelbjerget er Danmarks højeste punkt.|Det er kun 147 meter.
    S|København har været Danmarks hovedstad siden 1400-tallet.|Før det havde flere byer stor betydning.
    F|Den Lille Havfrue er lige så stor som Frihedsgudinden.|Den er kun 125 centimeter høj.
    S|Tivoli i København åbnede i 1843.|Dyrehavsbakken er endnu ældre.
    F|Verdens ældste forlystelsespark ligger i Florida.|Det er Dyrehavsbakken ved København.
    S|LEGO kommer af ordene “leg godt”.|Firmaet blev grundlagt i Billund.
    F|LEGO blev opfundet i USA.|Det er dansk.
    S|LEGO er en af verdens største producenter af dæk.|De er bare meget små.
    F|H.C. Andersen skrev Den lille Rødhætte.|Den kendes fra Perrault og brødrene Grimm.
    S|H.C. Andersen blev født i Odense.|Det var den 2. april 1805.
    F|Bluetooth er opkaldt efter en amerikansk ingeniør.|Det er opkaldt efter Harald Blåtand.
    S|Bluetooth-logoet er lavet af runer.|Det er Harald Blåtands forbogstaver.
    F|Danmark har aldrig haft en regerende dronning.|Margrethe 2. var dronning fra 1972 til 2024.
    S|Dronning Margrethe 2. gik af i januar 2024.|Hun blev afløst af kong Frederik 10.
    F|Danmark er medlem af eurozonen og bruger euro.|Vi har stadig kroner.
    S|Færøerne og Grønland hører til Rigsfællesskabet.|De har begge selvstyre på mange områder.
    F|Storebæltsbroen er verdens længste bro.|Den er lang, men langt fra rekorden.
    S|Øresundsforbindelsen åbnede i år 2000.|Den går både over bro og gennem tunnel.
    F|Der bor flere mennesker end grise i Danmark.|Der er normalt flere grise end mennesker.
    S|Der er flere cykler end biler i Danmark.|Vi elsker at cykle.
    F|Danmark har aldrig vundet EM i herrefodbold.|Det gjorde vi i 1992.
    S|Danmark var egentlig ikke kvalificeret til EM i 1992.|Holdet kom med i stedet for Jugoslavien.
    F|De Olympiske Lege stammer fra Italien.|De stammer fra Grækenland.
    S|Guldmedaljer ved OL er mest lavet af sølv.|De har kun et tyndt lag guld.
    F|Der er syv ringe i OL-flaget.|Der er fem.
    S|Badminton er en af verdens hurtigste ketsjersport.|Bolden kan slås afsted med over 400 km i timen.
    F|En fodboldkamp varer officielt 100 minutter.|Den varer to gange 45 minutter plus tillæg.
    S|Verdens korteste krig varede under en time.|Den var mellem Storbritannien og Zanzibar i 1896.
    F|Hundredårskrigen varede præcis hundrede år.|Den varede omkring 116 år.
    S|Australien tabte en slags krig mod store fugle.|Soldaterne kunne ikke få bugt med emuerne i 1932.
    F|Titanic nåede frem til New York på sin første tur.|Den ramte et isbjerg i 1912.
    S|Eiffeltårnet bliver lidt højere om sommeren.|Jernet udvider sig i varmen.
    F|Eiffeltårnet var fra starten planlagt til at stå for evigt.|Det skulle kun have stået i 20 år.
    S|Det Skæve Tårn i Pisa begyndte at hælde, mens det blev bygget.|Jorden var for blød.
    F|Frihedsgudinden var en gave fra England.|Den var en gave fra Frankrig.
    S|Big Ben er egentlig navnet på klokken og ikke tårnet.|Tårnet hedder Elizabeth Tower.
    F|Rom blev bygget på tre bjerge.|Byen er kendt for sine syv høje.
    S|Colosseum i Rom er omkring 2.000 år gammelt.|Det stod færdigt omkring år 80.
    F|Pyramiderne i Giza blev bygget af romerne.|De blev bygget af egypterne.
    S|De gamle egyptere mumificerede også katte.|Man har fundet rigtig mange.
    F|Einstein dumpede i matematik som barn.|Han var fremragende til matematik.
    S|Marie Curie vandt nobelprisen to gange.|Én gang i fysik og én gang i kemi.
    F|Thomas Edison opfandt telefonen.|Alexander Graham Bell fik patentet.
    S|Den danske fysiker Niels Bohr fik nobelprisen.|Det var i 1922.
    F|Den første mand på månen var Jurij Gagarin.|Det var Neil Armstrong. Gagarin var det første menneske i rummet.
    S|Det første menneske i rummet var fra Sovjetunionen.|Jurij Gagarin fløj i 1961.
    F|Der har aldrig været en dansker i rummet.|Andreas Mogensen var der første gang i 2015.
    S|Hunden Lajka var i rummet før noget menneske.|Hun blev sendt op i 1957.
    F|Månen lyser af sig selv.|Den kaster solens lys tilbage.
    S|Et døgn på Venus er længere end et år på Venus.|Planeten drejer utrolig langsomt.
    F|Mars er den største planet i solsystemet.|Det er Jupiter.
    S|Saturn ville kunne flyde på vand, hvis badekarret var stort nok.|Den vejer mindre end vand i forhold til sin størrelse.
    F|Pluto regnes stadig for den niende planet af astronomerne.|Den har været dværgplanet siden 2006.
    S|Jupiter er så stor, at Jorden kan være i den over 1.000 gange.|Den er den største planet.
    F|Jorden er den tredjestørste planet i solsystemet.|Den er den femtestørste, men den tredje fra solen.
    S|Der er fodspor på månen, som kan blive der i meget lang tid.|Der er hverken vind eller regn.
    F|Man kan høre et brag i rummet.|Lyd skal have luft eller et andet stof.
    S|Solens lys er omkring otte minutter om at nå Jorden.|Afstanden er cirka 150 millioner kilometer.
    F|Jorden er tættest på solen om sommeren i Danmark.|Den er tættest på i januar.
    S|Der er flere stjerner i universet end sandkorn på alle strande.|Det regner mange forskere med. Det er selvfølgelig et groft skøn.
    F|Mount Everest er det bjerg, der er højest målt fra Jordens centrum.|Det er Chimborazo i Ecuador.
    S|Afrika er det kontinent med flest lande.|Der er 54 lande i FN-systemet.
    F|Afrika er mindre end Europa.|Afrika er omkring tre gange så stort.
    S|Kina har kun én officiel tidszone.|Selvom landet er enormt bredt.
    F|Sverige og Danmark kører begge i venstre side.|Sverige skiftede til højre i 1967.
    S|Sverige skiftede fra venstre- til højrekørsel på en enkelt dag.|Det skete den 3. september 1967.
    F|I Japan kører man i højre side.|Man kører i venstre side.
    S|Canada har flere søer end noget andet land.|Landet har flere hundredtusinde.
    F|Amazonfloden løber gennem Afrika.|Den løber gennem Sydamerika.
    S|Venedig er bygget på mange små øer.|Man kommer rundt i båd og til fods.
    F|Der bor flest mennesker i USA af alle lande.|Indien og Kina har langt flere.
    S|Indien har flere indbyggere end Kina.|Landet overhalede Kina omkring 2023.
    F|Spansk er det officielle sprog i Brasilien.|Det er portugisisk.
    S|Schweiz har fire nationalsprog.|Tysk, fransk, italiensk og rætoromansk.
    F|Finlands flag er rødt og hvidt.|Det er hvidt med et blåt kors.
    S|Nepals flag er ikke firkantet.|Det ligner to trekanter oven på hinanden.
    F|Mona Lisa hænger i London.|Den hænger på Louvre i Paris.
    S|Van Gogh skar i sit eget øre.|Det skete i 1888.
    F|Shakespeares Hamlet foregår i Norge.|Den foregår på Kronborg i Helsingør.
    S|Den første julemand i rød dragt fandtes før Coca-Colas reklamer.|Reklamerne gjorde ham bare endnu mere kendt.
    F|Internettet og World Wide Web er præcis det samme.|Nettet er ledningerne, og webben er siderne, man ser på det.
    S|Den første computermus var af træ.|Den blev lavet i 1960’erne.
    F|Den første mobiltelefon vejede under 100 gram.|Den vejede omkring et kilo.
    S|Bibelen er verdens mest solgte bog.|Den er trykt i milliarder af eksemplarer.
    F|Alle år har 365 dage.|Skudår har 366.
    S|Skudår falder normalt hvert fjerde år.|Men år 1900 var ikke et skudår.
    F|Et kilo fjer vejer mindre end et kilo sten.|Et kilo er et kilo.
    S|Hvis man folder et stykke papir 42 gange, ville det nå til månen.|I teorien. I praksis stopper man efter omkring syv.
    F|En trekant kan have to rette vinkler på et fladt stykke papir.|Vinklerne giver 180 grader i alt, så der er kun plads til én.`) },
};
