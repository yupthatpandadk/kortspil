// Spørgsmål til Hvem er mest …? De skal være sjove, men aldrig handle om udseende eller såre nogen.
const MEST_KORT = {
  hverdag: { navn: 'Hverdag', kort: linjer(`
    Hvem kommer oftest for sent?
    Hvem glemmer altid sine nøgler?
    Hvem har mest rod på sit værelse?
    Hvem snoozer flest gange om morgenen?
    Hvem bruger længst tid på badeværelset?
    Hvem svarer langsomst på beskeder?
    Hvem har flest ulæste mails?
    Hvem spiser sidst op?
    Hvem tager det sidste stykke kage uden at spørge?
    Hvem drikker mest kaffe?
    Hvem er sværest at vække?
    Hvem er mest frisk om morgenen?
    Hvem falder først i søvn foran en film?
    Hvem har altid tomt batteri på telefonen?
    Hvem ville gå i køkkenet og glemme hvorfor?
    Hvem brænder oftest maden på?
    Hvem laver den bedste mad?
    Hvem fryser altid?
    Hvem har det altid for varmt?
    Hvem klager mest over vejret?
    Hvem taler højest i telefon?
    Hvem taler mest med sig selv?
    Hvem synger mest i badet?
    Hvem har det mest rodede skrivebord?
    Hvem laver flest huskelister?
    Hvem mister flest strømper i vasken?
    Hvem køber ting og bruger dem aldrig?
    Hvem har flest ting i tasken?
    Hvem har altid et plaster med?
    Hvem læser altid brugsanvisningen?
    Hvem smider altid brugsanvisningen væk?
    Hvem er bedst til at samle møbler?
    Hvem ville skrue en hylde skævt op?
    Hvem er bedst til at parkere?
    Hvem farer oftest vild?
    Hvem er mest tålmodig i en kø?
    Hvem bliver mest utålmodig i en kø?
    Hvem snakker med fremmede i bussen?
    Hvem gemmer sig, når det ringer på døren?
    Hvem har svaret “jeg er på vej” fra sofaen?
    Hvem bruger mest tid på sin telefon?
    Hvem kunne bedst undvære sin telefon i en uge?
    Hvem ser flest serier?
    Hvem røber altid slutningen på en film?
    Hvem stiller flest spørgsmål under en film?
    Hvem læser flest bøger?
    Hvem er bedst til at spare penge?
    Hvem bruger sine penge hurtigst?
    Hvem køber mest på tilbud?
    Hvem har flest abonnementer uden at vide det?
    Hvem er mest ordentlig?
    Hvem folder sit undertøj?
    Hvem har flest planter, der er ved at dø?
    Hvem taler til sine planter?
    Hvem taler til dyr med babystemme?
    Hvem vil helst have en hund med alle vegne?
    Hvem er mest bange for edderkopper?
    Hvem ville redde en edderkop?
    Hvem er bedst til at huske fødselsdage?
    Hvem glemmer oftest navne?
    Hvem kalder folk noget forkert?
    Hvem siger oftest undskyld?
    Hvem siger oftest “bare fem minutter”?
    Hvem har altid en undskyldning?
    Hvem er dårligst til at lyve?
    Hvem er bedst til at holde på en hemmelighed?
    Hvem opdager alt først?
    Hvem opdager aldrig noget?
    Hvem spilder oftest på sin trøje?
    Hvem falder oftest over sine egne fødder?
    Hvem går ind i en glasdør?
    Hvem skubber på en dør, hvor der står træk?
    Hvem kan spise mest pizza?
    Hvem er mest kræsen?
    Hvem smager på alt?
    Hvem putter ketchup på det hele?
    Hvem har spist slik til aftensmad?
    Hvem gemmer slik for de andre?
    Hvem er mest sulten lige nu?
    Hvem er mest træt lige nu?
    Hvem er mest i godt humør i dag?
    Hvem har mest travlt?
    Hvem er bedst til at slappe af?
    Hvem er bedst til at sige nej?
    Hvem siger altid ja til for meget?
    Hvem planlægger ferien i detaljer?
    Hvem pakker kufferten i sidste øjeblik?
    Hvem har alt for meget tøj med på ferie?
    Hvem glemmer tandbørsten på ferien?
    Hvem er bedst til matematik?
    Hvem er bedst til at stave?
    Hvem har den sværeste håndskrift at læse?
    Hvem er mest vild med regler?
    Hvem går over for rødt?
    Hvem er mest forsigtig?
    Hvem er mest nysgerrig?
    Hvem er mest stædig?
    Hvem får altid ret?
    Hvem vil altid have det sidste ord?
    Hvem trøster bedst?
    Hvem giver de bedste kram?
    Hvem giver de bedste råd?`) },
  fest: { navn: 'Venner og fest', kort: linjer(`
    Hvem kommer først til festen?
    Hvem går altid sidst hjem fra festen?
    Hvem sniger sig hjem uden at sige farvel?
    Hvem danser først?
    Hvem danser vildest?
    Hvem skal overtales til at danse?
    Hvem tager mikrofonen til karaoke?
    Hvem kan alle teksterne udenad?
    Hvem synger højt på den forkerte tekst?
    Hvem bestemmer musikken?
    Hvem holder den længste tale?
    Hvem græder til bryllupper?
    Hvem griner højest?
    Hvem griner af sine egne vittigheder?
    Hvem fortæller de dårligste vittigheder?
    Hvem fortæller den samme historie igen og igen?
    Hvem overdriver mest, når de fortæller noget?
    Hvem får alle andre til at grine?
    Hvem griner på det forkerte tidspunkt?
    Hvem laver den bedste efterligning?
    Hvem bliver først venner med alle?
    Hvem taler med værtens hund hele aftenen?
    Hvem står i køkkenet til festen?
    Hvem spiser alle snacks?
    Hvem har altid gaven med i sidste øjeblik?
    Hvem giver de mest gennemtænkte gaver?
    Hvem giver en gave, de selv ønsker sig?
    Hvem har glemt at købe gave?
    Hvem har åbnet en gave i smug?
    Hvem gætter altid, hvad der er i pakken?
    Hvem er mest vild med jul?
    Hvem pynter op alt for tidligt?
    Hvem er den dårligste taber?
    Hvem er den værste vinder?
    Hvem snyder i brætspil?
    Hvem kan ikke forklare reglerne kort?
    Hvem vil altid spille én runde mere?
    Hvem tager spil alt for alvorligt?
    Hvem glemmer, at det er deres tur?
    Hvem vinder den her aften?
    Hvem ville klare sig bedst i en quiz?
    Hvem ville være bedst til at mime?
    Hvem ville tegne den mærkeligste hest?
    Hvem har det bedste pokerfjæs?
    Hvem bliver hurtigst rød i kinderne?
    Hvem starter et madkast?
    Hvem vælter et glas i aften?
    Hvem dukker op i udklædning, når ingen andre gør?
    Hvem har det bedste kostume?
    Hvem planlægger en overraskelsesfest?
    Hvem røber en overraskelsesfest?
    Hvem ville du ringe til midt om natten?
    Hvem ville du helst sidde fast i en elevator med?
    Hvem ville du helst på roadtrip med?
    Hvem ville du helst dele telt med?
    Hvem snorker højest i teltet?
    Hvem skal op og tisse om natten?
    Hvem kender flest mennesker?
    Hvem møder altid en, de kender?
    Hvem er bedst til smalltalk?
    Hvem hader smalltalk?
    Hvem har den bedste musiksmag?
    Hvem har den mest overraskende musiksmag?
    Hvem har været til flest koncerter?
    Hvem græder over film?
    Hvem græder over reklamer?
    Hvem er mest romantisk?
    Hvem skriver de længste beskeder?
    Hvem svarer kun med en emoji?
    Hvem sender flest talebeskeder?
    Hvem tager flest billeder?
    Hvem har altid lukkede øjne på billeder?
    Hvem laver grimasser på alle billeder?
    Hvem er bedst til at trøste en ven?
    Hvem hjælper altid med at flytte?
    Hvem har “desværre ondt i ryggen”, når nogen skal flytte?
    Hvem betaler for alle?
    Hvem har glemt sin pung?
    Hvem bestiller mad til deling og spiser det hele?
    Hvem bruger længst tid på at vælge fra menukortet?
    Hvem fortryder altid, hvad de har bestilt?
    Hvem stjæler pomfritter fra andres tallerken?
    Hvem vil gerne smage din mad?
    Hvem laver planerne i gruppen?
    Hvem aflyser i sidste øjeblik?
    Hvem siger ja til alt?
    Hvem får de skøreste idéer?
    Hvem får de andre med på noget dumt?
    Hvem redder de andre ud af problemer?
    Hvem er gruppens forælder?
    Hvem er gruppens baby?
    Hvem er gruppens leder?
    Hvem er gruppens klovn?
    Hvem er gruppens leksikon?
    Hvem er mest loyal?
    Hvem er sværest at blive sur på?
    Hvem bliver hurtigst gode venner igen?
    Hvem er bedst til at sige undskyld?
    Hvem har mest at fortælle?
    Hvem lytter bedst?
    Hvem har overrasket dig mest?
    Hvem vil have, at vi spiller igen i morgen?`) },
  vildt: { navn: 'Hvad nu hvis', kort: linjer(`
    Hvem ville overleve længst på en øde ø?
    Hvem ville overleve længst i en zombiefilm?
    Hvem ville blive spist først af zombierne?
    Hvem ville gå ned i den mørke kælder i en gyserfilm?
    Hvem ville blive venner med et rumvæsen?
    Hvem ville rejse til Mars?
    Hvem ville trykke på den røde knap?
    Hvem ville blive den bedste spion?
    Hvem ville blive den dårligste spion?
    Hvem ville blive opdaget først i gemmeleg?
    Hvem ville blive en god superhelt?
    Hvem ville blive en god superskurk?
    Hvem ville glemme sin hemmelige identitet?
    Hvem ville bruge usynlighed til at drille?
    Hvem ville få en tryllestav til at gå galt?
    Hvem ville tæmme en drage?
    Hvem ville blive kaptajn på piratskibet?
    Hvem ville blive søsyg på piratskibet?
    Hvem ville finde skatten?
    Hvem ville miste skattekortet?
    Hvem ville blive verdensberømt?
    Hvem ville blive berømt ved et uheld?
    Hvem ville gå viralt med noget pinligt?
    Hvem ville vinde et talentshow?
    Hvem ville vinde Den store bagedyst?
    Hvem ville klare sig bedst i et realityshow?
    Hvem ville blive stemt hjem først?
    Hvem ville vinde Melodi Grand Prix?
    Hvem ville blive statsminister?
    Hvem ville starte sit eget land?
    Hvem ville blive en retfærdig konge eller dronning?
    Hvem ville blive millionær?
    Hvem ville miste en million på en uge?
    Hvem ville give hele lottogevinsten væk?
    Hvem ville glemme at tjekke lottokuponen?
    Hvem ville købe en ø?
    Hvem ville købe en abe?
    Hvem ville ende med ti katte?
    Hvem ville bo i et træhus?
    Hvem ville flytte til den anden ende af verden?
    Hvem ville rejse jorden rundt uden plan?
    Hvem ville misse flyet?
    Hvem ville komme på det forkerte fly?
    Hvem ville blive stoppet i tolden?
    Hvem ville lære et nyt sprog på en måned?
    Hvem ville skrive en bestseller?
    Hvem ville opfinde noget genialt?
    Hvem ville opfinde noget helt ubrugeligt?
    Hvem ville vinde en nobelpris?
    Hvem ville sprænge laboratoriet i luften?
    Hvem ville løbe et maraton uden at træne?
    Hvem ville springe ud i faldskærm?
    Hvem ville fortryde lige før springet?
    Hvem ville bade i havet i januar?
    Hvem ville vinde en konkurrence i at spise hotdogs?
    Hvem ville spise en græshoppe?
    Hvem ville spise den stærkeste chili?
    Hvem ville kunne tie stille i et helt døgn?
    Hvem ville tale sig ud af en bøde?
    Hvem ville komme i fængsel ved en fejl?
    Hvem ville planlægge det perfekte bankkup?
    Hvem ville glemme flugtbilen?
    Hvem ville opklare mordet i en krimi?
    Hvem ville være den, ingen havde mistænkt?
    Hvem ville tale med et spøgelse?
    Hvem ville løbe skrigende væk fra et spøgelse?
    Hvem ville vinde en brydekamp mod en kænguru?
    Hvem ville blive jaget af en gås?
    Hvem ville klappe en løve?
    Hvem ville få dyrene i skoven som venner?
    Hvem ville blive en god landmand?
    Hvem ville blive en god lærer?
    Hvem ville blive en streng dommer?
    Hvem ville blive en sjov tv-vært?
    Hvem ville grine midt i nyhederne?
    Hvem ville stikke af med et cirkus?
    Hvem ville blive klovnen i cirkusset?
    Hvem ville gå på line?
    Hvem ville klare sig uden internet i et år?
    Hvem ville leve godt i vikingetiden?
    Hvem ville klare sig dårligst i stenalderen?
    Hvem ville passe ind på et slot?
    Hvem ville rejse tilbage i tiden og ødelægge alt?
    Hvem ville rejse frem i tiden og se lottotallene?
    Hvem ville blive over hundrede år?
    Hvem ville være den sejeste bedsteforælder?
    Hvem ville gå på skateboard som 80-årig?
    Hvem ville få en robot til at gøre alt?
    Hvem ville blive venner med sin robot?
    Hvem ville tabe en diskussion med en papegøje?
    Hvem ville få en statue?
    Hvem ville få en gade opkaldt efter sig?
    Hvem ville få en tatovering, de fortryder?
    Hvem ville gifte sig i Las Vegas?
    Hvem ville holde det største bryllup?
    Hvem ville komme for sent til sit eget bryllup?
    Hvem ville starte en ny dansetrend?
    Hvem ville lave verdens største snemand?
    Hvem ville bygge en rutsjebane i stuen?
    Hvem ville bruge alle tre ønsker på mad?
    Hvem ville ønske sig flere ønsker?
    Hvem ville redde verden til sidst?`) },
};
