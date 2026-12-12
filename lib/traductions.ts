/**
 * Les langues du site en plus du français et du Tavissiv : allemand, suédois, breton,
 * anglais, polonais, finnois, luxembourgeois, irlandais (gaélique), latin, grec, danois, islandais, norvégien, russe et cherokee (ᏣᎳᎩ).
 * Chaque ligne : [français, Deutsch, svenska, brezhoneg] ; les autres langues sont dans lib/langues/,
 * une liste par langue, dans le même ordre que ces lignes. Les nombres s'écrivent « # » :
 * ils sont repris tels quels à leur place (dates, comptes à rebours, versions…).
 * Les majuscules suivent le texte affiché : un titre en capitales reste en capitales.
 */

import { EN } from "./langues/en";
import { FI } from "./langues/fi";
import { GA } from "./langues/ga";
import { LB } from "./langues/lb";
import { PL } from "./langues/pl";
import { LA } from "./langues/la";
import { EL } from "./langues/el";
import { DA } from "./langues/da";
import { IS } from "./langues/is";
import { NO } from "./langues/no";
import { RU } from "./langues/ru";
import { CHR } from "./langues/chr";
import { CHR_SUPPLEMENT } from "./langues/chr-supplement";
import { SUPPLEMENT } from "./langues/supplement";

export type LangueEtrangere = "de" | "sv" | "br" | "en" | "pl" | "fi" | "lb" | "ga" | "la" | "el" | "da" | "is" | "no" | "ru" | "chr";
export const LANGUES_ETRANGERES: LangueEtrangere[] = ["de", "sv", "br", "en", "pl", "fi", "lb", "ga", "la", "el", "da", "is", "no", "ru", "chr"];
type Autre = "en" | "pl" | "fi" | "lb" | "ga" | "la" | "el" | "da" | "is" | "no" | "ru" | "chr";
const AUTRES: Record<Autre, string[]> = { en: EN, pl: PL, fi: FI, lb: LB, ga: GA, la: LA, el: EL, da: DA, is: IS, no: NO, ru: RU, chr: CHR };

const JOURS: [string, string, string, string][] = [
  ["lundi", "Montag", "måndag", "Lun"],
  ["mardi", "Dienstag", "tisdag", "Meurzh"],
  ["mercredi", "Mittwoch", "onsdag", "Merc’her"],
  ["jeudi", "Donnerstag", "torsdag", "Yaou"],
  ["vendredi", "Freitag", "fredag", "Gwener"],
  ["samedi", "Samstag", "lördag", "Sadorn"],
  ["dimanche", "Sonntag", "söndag", "Sul"],
];

const MOIS: [string, string, string, string][] = [
  ["janvier", "Januar", "januari", "Genver"],
  ["février", "Februar", "februari", "C’hwevrer"],
  ["mars", "März", "mars", "Meurzh"],
  ["avril", "April", "april", "Ebrel"],
  ["mai", "Mai", "maj", "Mae"],
  ["juin", "Juni", "juni", "Even"],
  ["juillet", "Juli", "juli", "Gouere"],
  ["août", "August", "augusti", "Eost"],
  ["septembre", "September", "september", "Gwengolo"],
  ["octobre", "Oktober", "oktober", "Here"],
  ["novembre", "November", "november", "Du"],
  ["décembre", "Dezember", "december", "Kerzu"],
];

const LIGNES: [string, string, string, string][] = [
  // la 404 mise à jour
  ["son", "Ton", "Ljud", "Son"],
  ["voir la constellation", "Die Konstellation ansehen", "Se konstellationen", "Gwelet ar steredeg"],
  ["départs", "Abfahrten", "Avgångar", "Loc’hadennoù"],
  ["voie", "Gleis", "Spår", "Hent"],
  ["destination", "Ziel", "Destination", "Pal"],
  ["état", "Status", "Status", "Stad"],
  ["introuvable", "Nicht gefunden", "Hittades inte", "Kollet"],
  ["recherche…", "Suche…", "Söker…", "O klask…"],
  ["destination inconnue", "Unbekanntes Ziel", "Okänd destination", "Pal dianav"],
  ["aucun train ne part vers cette adresse. tout ce à quoi vous pouvez accéder se trouve sur le site.", "Kein Zug fährt zu dieser Adresse. Alles, worauf Sie zugreifen können, finden Sie auf der Seite.", "Inget tåg går till den här adressen. Allt du kan nå finns på webbplatsen.", "Tren ebet ne ya d’ar chomlec’h-mañ. Kement a c’hallit tizhout a zo war al lec’hienn."],
  ["pas de signal", "Kein Signal", "Ingen signal", "Sinad ebet"],
  ["ne répond pas. tout ce à quoi vous pouvez accéder se trouve sur le site.", "antwortet nicht. Alles, worauf Sie zugreifen können, finden Sie auf der Seite.", "svarar inte. Allt du kan nå finns på webbplatsen.", "ne respont ket. Kement a c’hallit tizhout a zo war al lec’hienn."],
  // actualité : Hanck 7 Pro Max
  ["// nouveau", "// Neu", "// Nytt", "// Nevez"],
  ["archives d’odyssée #.#", "Archiv von Odyssée #.#", "Arkiv från Odyssée #.#", "Dielloù Odyssée #.#"],
  ["↻ lâcher encore", "↻ nochmal fallen lassen", "↻ släpp igen", "↻ laoskel adarre"],
  ["attrape les logos, déplace-les, lance-les.", "Schnapp dir die Logos, schieb sie herum, wirf sie.", "Fånga logotyperna, flytta dem, kasta dem.", "Pak al logoioù, fiñv anezho, strink anezho."],
  ["actualité : hanck # pro max, endurreisen, l'aube et le cadran", "Aktuelles: Hanck # Pro Max, Endurreisen, die Morgendämmerung und das Zifferblatt", "Aktuellt: Hanck # Pro Max, Endurreisen, gryningen och urtavlan", "Keleier: Hanck # Pro Max, Endurreisen, ar gouloù-deiz hag ar c’hadran"],
  // événements : l'archive d'AakanOS
  ["du # au # novembre #, un téléphone entier a vécu caché dans ce site. il avait son propre système, son réseau, ses habitants, ses secrets… et un code pour l’allumer, dissimulé quelque part sous vos yeux. ceux qui l’ont trouvé savent ce qu’il y avait dedans. les autres ne le sauront jamais : il a été effacé, et il ne reviendra pas.",
    "Vom # bis # November # lebte ein ganzes Telefon versteckt auf dieser Seite. Es hatte sein eigenes System, sein Netz, seine Bewohner, seine Geheimnisse… und einen Code zum Einschalten, irgendwo vor Ihren Augen versteckt. Wer ihn gefunden hat, weiß, was darin war. Die anderen werden es nie erfahren: Es wurde gelöscht und kommt nicht wieder.",
    "Från # till # november # levde en hel telefon gömd på den här webbplatsen. Den hade sitt eget system, sitt nät, sina invånare, sina hemligheter… och en kod för att slå på den, gömd någonstans framför era ögon. De som hittade den vet vad som fanns där inne. De andra får aldrig veta: den har raderats och kommer inte tillbaka.",
    "Eus an # d’an # a viz Du #, ur pellgomz a-bezh a zo bet o vevañ kuzhet el lec’hienn-mañ. E reizhiad, e rouedad, e annezidi, e sekredoù en doa… hag ur c’hod evit e enaouiñ, kuzhet en ul lec’h bennak dirak ho taoulagad. Ar re o deus e gavet a oar petra a oa e-barzh. Ar re all ne ouezint biken : diverket eo bet ha ne zeuio ket en-dro."],
  ["mises à jour", "Updates", "Uppdateringar", "Hizivadurioù"],
  ["version du site · odyssée #.#", "Version der Seite · Odyssée #.#", "Webbplatsversion · Odyssée #.#", "Stumm al lec’hienn · Odyssée #.#"],
  ["affiche : aakanos, odyssée #.#", "Plakat: AakanOS, Odyssée #.#", "Affisch: AakanOS, Odyssée #.#", "Skritell: AakanOS, Odyssée #.#"],
  // page 404
  ["erreur 404", "Fehler 404", "Fel 404", "Fazi 404"],
  ["la page que vous voulez n’existe pas.", "Die Seite, die Sie suchen, existiert nicht.", "Sidan du letar efter finns inte.", "N’eus ket eus ar bajenn a fell deoc’h."],
  ["site en maintenance", "Seite in Wartung", "Webbplatsen underhålls", "Lec’hienn o vezañ kempennet"],
  ["(votre site va revenir encore plus beau)", "(Ihre Seite kommt noch schöner zurück)", "(din webbplats kommer tillbaka ännu vackrare)", "(distreiñ a raio ho lec’hienn bravoc’h c’hoazh)"],
  ["votre site devrait être prêt en fin de journée.", "Ihre Seite sollte bis zum Ende des Tages fertig sein.", "Din webbplats bör vara klar i slutet av dagen.", "Prest e vefe ho lec’hienn a-benn fin an devezh."],
  ["vous avez un android ? dommage.", "Sie haben ein Android? Schade.", "Har du en Android? Synd.", "Un Android hoc’h eus? Domaj."],
  ["(le site n’est accessible qu’avec un iphone ou un ordinateur.)", "(Die Seite ist nur mit einem iPhone oder einem Computer erreichbar.)", "(Webbplatsen är bara tillgänglig med en iPhone eller en dator.)", "(N’eus tu da dizhout al lec’hienn nemet gant un iPhone pe un urzhiataer.)"],
  ["nouveautés", "Neuigkeiten", "Nyheter", "Nevezinti"],
  ["interface", "Oberfläche", "Gränssnitt", "Etrefas"],
  ["langues", "Sprachen", "Språk", "Yezhoù"],
  ["radio", "Radio", "Radio", "Skingomz"],
  ["et plus", "Und mehr", "Och mer", "Ha muioc’h"],
  ["une interface plus belle.", "Eine schönere Oberfläche.", "Ett vackrare gränssnitt.", "Un etrefas bravoc’h."],
  ["tout le site, repensé avec soin.", "Die ganze Seite, sorgfältig neu gedacht.", "Hela webbplatsen, omsorgsfullt omtänkt.", "Al lec’hienn a-bezh, adsoñjet gant evezh."],
  ["de nouvelles langues.", "Neue Sprachen.", "Nya språk.", "Yezhoù nevez."],
  ["pour que de nouvelles personnes comprennent mon tout.", "Damit neue Menschen mein Ganzes verstehen.", "Så att nya människor förstår mitt Allt.", "Evit ma komprenfe tud nevez ma Holl."],
  ["un nouvel easter egg.", "Ein neues Easter Egg.", "Ett nytt påskägg.", "Un Easter egg nevez."],
  ["pour plus de fun. cherche bien.", "Für mehr Spaß. Such gut.", "För mer kul. Leta noga.", "Evit muioc’h a fent. Klask mat."],
  ["une radio.", "Ein Radio.", "En radio.", "Ur skingomz."],
  ["des chefs-d’œuvre musicaux, choisis par franck.", "Musikalische Meisterwerke, ausgewählt von Franck.", "Musikaliska mästerverk, utvalda av Franck.", "Pennoberennoù sonerezh, dibabet gant Franck."],
  ["et d’autres choses.", "Und noch mehr.", "Och mer därtill.", "Ha traoù all."],
  ["on garde un peu de surprise.", "Ein bisschen Überraschung bleibt.", "Lite överraskning sparar vi.", "Un tamm souezh a viro."],
  ["précédent", "Zurück", "Föregående", "Kent"],
  ["suivant", "Weiter", "Nästa", "War-lerc’h"],
  ["erreur étrange", "Seltsamer Fehler", "Konstigt fel", "Fazi iskis"],
  ["qu’essayez-vous de faire ?", "Was versuchen Sie zu tun?", "Vad försöker du göra?", "Petra a glaskit ober?"],
  ["tout ce à quoi vous pouvez accéder se trouve sur le site.", "Alles, worauf Sie zugreifen können, finden Sie auf der Seite.", "Allt du kan komma åt finns på webbplatsen.", "Kement tra a c’hellit tizhout a zo war al lec’hienn."],
  ["cette page n’existe pas.", "Diese Seite existiert nicht.", "Den här sidan finns inte.", "N’eus ket eus ar bajenn-mañ."],
  ["retour à l’accueil", "Zurück zur Startseite", "Tillbaka till startsidan", "Distreiñ d’an degemer"],
  ["// signal perdu", "// Signal verloren", "// Signal förlorad", "// Arouez kollet"],
  // navigation
  ["accueil", "Startseite", "Hem", "Degemer"],
  ["qui suis-je", "Wer bin ich", "Vem är jag", "Piv on-me"],
  ["projets", "Projekte", "Projekt", "Raktresoù"],
  ["projet", "Projekt", "Projekt", "Raktres"],
  ["paramètres", "Einstellungen", "Inställningar", "Arventennoù"],
  ["rechercher", "Suchen", "Sök", "Klask"],
  ["recherche", "Suche", "Sökning", "Klask"],
  ["retour", "Zurück", "Tillbaka", "Distro"],
  ["fermer", "Schließen", "Stäng", "Serriñ"],
  ["suivant", "Weiter", "Nästa", "War-lerc’h"],
  ["précédent", "Zurück", "Föregående", "A-raok"],
  ["navigation principale", "Hauptnavigation", "Huvudnavigering", "Merdeiñ pennañ"],
  ["revenir aux tuiles", "Zurück zu den Kacheln", "Tillbaka till rutorna", "Distreiñ d’ar c’harrezennoù"],
  ["[échap]", "[ESC]", "[ESC]", "[ESC]"],
  ["[échap] retour", "[ESC] Zurück", "[ESC] Tillbaka", "[ESC] Distro"],
  ["[entrée] ouvrir", "[Enter] Öffnen", "[Enter] Öppna", "[Enter] Digeriñ"],
  ["[↑ ↓] choisir", "[↑ ↓] Wählen", "[↑ ↓] Välj", "[↑ ↓] Dibab"],
  ["[entrée] ou toucher pour ouvrir", "[Enter] oder tippen zum Öffnen", "[Enter] eller tryck för att öppna", "[Enter] pe stekiñ evit digeriñ"],
  // accueil
  ["identifié", "Identifiziert", "Identifierad", "Anavezet"],
  ["polymathe", "Polymath", "Polymat", "Polimat"],
  ["polymathe · autoromantique · tthpi · tdah", "Polymath · Autoromantiker · TTHPI · ADHS", "Polymat · Autoromantiker · TTHPI · ADHD", "Polimat · Autoromantour · TTHPI · TDAH"],
  ["bienvenue", "Willkommen", "Välkommen", "Degemer mat"],
  ["explorer", "Entdecken", "Utforska", "Ergerzhout"],
  ["le blason des christen · la constellation de franck", "Das Wappen der Christen · Das Sternbild von Franck", "Christens vapen · Francks stjärnbild", "Ardamez ar Christen · Steredeg Franck"],
  ["blason des christen", "Wappen der Christen", "Christens vapen", "Ardamez ar Christen"],
  ["la constellation de franck", "Das Sternbild von Franck", "Francks stjärnbild", "Steredeg Franck"],
  ["code caché : toucher pour l’afficher un instant", "Versteckter Code: tippen, um ihn kurz zu zeigen", "Dold kod: tryck för att visa den en stund", "Kod kuzh: stekiñ evit e welet ur pennadig"],
  ["la polymathie", "Die Polymathie", "Polymatin", "Ar polimatiezh"],
  ["l’autoromantisme", "Die Autoromantik", "Autoromantiken", "An autoromantelezh"],
  ["tthpi et tdah", "TTHPI und ADHS", "TTHPI och ADHD", "TTHPI hag TDAH"],
  ["doppelte außergewöhnlichkeit. avec addal ditella.", "Doppelte Außergewöhnlichkeit. Mit Addal Ditella.", "Dubbel exceptionalitet. Med Addal Ditella.", "Doubl dreist-ordinalded. Gant Addal Ditella."],
  ["deux constellations, un seul esprit", "Zwei Sternbilder, ein einziger Geist", "Två stjärnbilder, ett enda sinne", "Daou steredeg, ur spered hepken"],
  ["chercher partout, relier ce qui semble séparé.", "Überall suchen, verbinden, was getrennt scheint.", "Söka överallt, förena det som verkar åtskilt.", "Klask e pep lec’h, liammañ ar pezh a seblant bezañ disrannet."],
  ["die autoromantik nach franck christen. avec freya.", "Die Autoromantik nach Franck Christen. Mit Freya.", "Autoromantiken enligt Franck Christen. Med Freya.", "An autoromantelezh hervez Franck Christen. Gant Freya."],
  ["benjamin franklin, par david martin (#)", "Benjamin Franklin, von David Martin (#)", "Benjamin Franklin, av David Martin (#)", "Benjamin Franklin, gant David Martin (#)"],
  ["titessis, par franck j.h. christen", "Titessis, von Franck J.H. Christen", "Titessis, av Franck J.H. Christen", "Titessis, gant Franck J.H. Christen"],
  ["avancer dans l’enregistrement", "In der Aufnahme springen", "Spola i inspelningen", "Mont war-raok en enrolladenn"],
  ["écouter", "Anhören", "Lyssna", "Selaou"],
  ["pause", "Pause", "Paus", "Ehan"],
  ["lecture", "Wiedergabe", "Uppspelning", "Lenn"],
  ["étoile", "Stern", "Stjärna", "Steredenn"],
  ["transcription", "Transkript", "Transkription", "Treuzskrivadur"],
  ["masquer la transcription", "Transkript ausblenden", "Dölj transkriptionen", "Kuzhat an treuzskrivadur"],
  ["activer le son", "Ton einschalten", "Slå på ljudet", "Lakaat ar son"],
  ["couper le son", "Ton ausschalten", "Stäng av ljudet", "Troc’hañ ar son"],
  // qui suis-je
  ["information", "Information", "Information", "Titouroù"],
  ["rapport", "Bericht", "Rapport", "Danevell"],
  ["fin du rapport", "Ende des Berichts", "Slut på rapporten", "Fin an danevell"],
  ["dossier #", "Akte #", "Akt #", "Teuliad #"],
  ["bonjour, je m’appelle franck j. h. christen h. m. b. k.", "Hallo, ich heiße Franck J. H. Christen H. M. B. K.", "Hej, jag heter Franck J. H. Christen H. M. B. K.", "Demat, Franck J. H. Christen H. M. B. K. eo ma anv."],
  ["je suis né en # en france.", "Ich wurde # in Frankreich geboren.", "Jag föddes # i Frankrike.", "Ganet on bet e # e Frañs."],
  ["je suis né différent : tthpi, profondément et exceptionnellement surdoué, et tdah.", "Ich wurde anders geboren: TTHPI, zutiefst und außergewöhnlich hochbegabt, und ADHS.", "Jag föddes annorlunda: TTHPI, djupt och exceptionellt särbegåvad, och ADHD.", "Ganet on bet disheñvel: TTHPI, donezonet-bras en un doare don ha dibar, ha TDAH."],
  ["depuis toujours, je vis, je vois, je mange, je fais, je parle, je pense et je rêve différemment — je fais tout différemment.", "Schon immer lebe, sehe, esse, handle, spreche, denke und träume ich anders — ich mache alles anders.", "Jag har alltid levt, sett, ätit, gjort, talat, tänkt och drömt annorlunda — jag gör allt annorlunda.", "A-viskoazh e vevan, e welan, e tebran, e ran, e komzan, e soñjan hag e huñvreoan en un doare disheñvel — pep tra a ran en un doare disheñvel."],
  ["depuis toujours, je me suis intéressé à ce que personne ne voulait ou ne pouvait regarder.", "Schon immer habe ich mich für das interessiert, was niemand sehen wollte oder konnte.", "Jag har alltid intresserat mig för det som ingen ville eller kunde se.", "A-viskoazh on bet dedennet gant ar pezh na felle da zen na ne c’helle den sellet outañ."],
  ["ce site, il sert à quoi ?", "Wozu dient diese Seite?", "Vad är den här webbplatsen till för?", "Da betra e talv al lec’hienn-mañ?"],
  ["à publier ce que je fais, à montrer à des gens qui veulent comprendre ce que je fais en tant que polymath au quotidien.", "Um zu veröffentlichen, was ich mache, und es Menschen zu zeigen, die verstehen wollen, was ich als Polymath im Alltag tue.", "Att publicera det jag gör och visa det för människor som vill förstå vad jag gör som polymat i vardagen.", "Da embann ar pezh a ran, ha d’e ziskouez d’an dud a fell dezho kompren petra a ran evel polimat bemdez."],
  ["création de la langue tavissiv", "Erschaffung der Sprache Tavissiv", "Skapandet av språket Tavissiv", "Krouidigezh ar yezh Tavissiv"],
  ["une seconde ne détruit pas la minute, une minute ne détruit pas l’heure, une heure ne détruit pas la journée. le point noir au milieu d’une grande page blanche n’est qu’une toute petite partie de votre journée et de votre vie, concentrez-vous sur cette blancheur.", "Eine Sekunde zerstört nicht die Minute, eine Minute zerstört nicht die Stunde, eine Stunde zerstört nicht den Tag. Der schwarze Punkt mitten auf einer großen weißen Seite ist nur ein winziger Teil Ihres Tages und Ihres Lebens, konzentrieren Sie sich auf dieses Weiß.", "En sekund förstör inte minuten, en minut förstör inte timmen, en timme förstör inte dagen. Den svarta pricken mitt på en stor vit sida är bara en liten del av din dag och ditt liv, fokusera på det vita.", "Un eilenn ne zistruj ket ar vunutenn, ur vunutenn ne zistruj ket an eurvezh, un eurvezh ne zistruj ket an devezh. Ar poent du e-kreiz ur bajenn wenn vras n’eo nemet ul lodenn vihan-vihan eus ho tevezh hag eus ho puhez, en em zalc’hit war ar gwennder-se."],
  ["instagram", "Instagram", "Instagram", "Instagram"],
  ["ici, des vocaux, vidéos, photos, textes et fichiers seront partagés sur cette page. suivez le compte instagram de franck et peut-être serez-vous averti des nouveautés.", "Hier werden Sprachnachrichten, Videos, Fotos, Texte und Dateien geteilt. Folgen Sie Francks Instagram-Konto, dann erfahren Sie vielleicht von den Neuigkeiten.", "Här kommer röstmeddelanden, videor, foton, texter och filer att delas. Följ Francks Instagramkonto så får du kanske veta om nyheterna.", "Amañ e vo rannet kemennadennoù mouezh, videoioù, luc’hskeudennoù, testennoù ha restroù. Heuliit kont Instagram Franck ha marteze e viot kelaouet eus an nevezinti."],
  // projets
  ["citations", "Zitate", "Citat", "Arroudennoù"],
  ["citation", "Zitat", "Citat", "Arroudenn"],
  ["événements", "Ereignisse", "Händelser", "Darvoudoù"],
  ["événement", "Ereignis", "Händelse", "Darvoud"],
  ["éléments", "Elemente", "Element", "Elfennoù"],
  ["médias", "Medien", "Media", "Mediaoù"],
  ["photo", "Foto", "Foto", "Luc’hskeudenn"],
  ["vidéo", "Video", "Video", "Video"],
  ["auteur", "Autor", "Författare", "Aozer"],
  ["date", "Datum", "Datum", "Deiziad"],
  ["aucun résultat.", "Keine Ergebnisse.", "Inga resultat.", "Disoc’h ebet."],
  ["aucun élément pour l’instant.", "Noch keine Elemente.", "Inga element ännu.", "Elfenn ebet evit ar mare."],
  ["un mot, un projet, une citation…", "Ein Wort, ein Projekt, ein Zitat…", "Ett ord, ett projekt, ett citat…", "Ur ger, ur raktres, un arroudenn…"],
  ["réception…", "Empfang…", "Tar emot…", "O resev…"],
  ["interceptions", "Abfangungen", "Avlyssningar", "Spiadennoù"],
  ["opérations", "Operationen", "Operationer", "Oberiadennoù"],
  ["missions", "Missionen", "Uppdrag", "Kefridioù"],
  ["options", "Optionen", "Alternativ", "Dibarzhioù"],
  ["sélection de mission", "Missionsauswahl", "Val av uppdrag", "Dibab ar gefridi"],
  ["dernier", "Neueste", "Senaste", "Diwezhañ"],
  ["dernière", "Neueste", "Senaste", "Diwezhañ"],
  ["volets", "Paneele", "Paneler", "Stalafoù"],
  ["tracé", "Linie", "Spår", "Tres"],
  ["l’aube", "Die Morgendämmerung", "Gryningen", "Ar gouloù-deiz"],
  ["l'aube", "Die Morgendämmerung", "Gryningen", "Ar gouloù-deiz"],
  ["cadran", "Zifferblatt", "Urtavla", "Kadran"],
  ["le cadran · toutes les rubriques = #", "Das Zifferblatt · alle Rubriken = #", "Urtavlan · alla avdelningar = #", "Ar c’hadran · an holl rubrikennoù = #"],
  ["actualité", "Aktuelles", "Aktuellt", "Keleier"],
  ["actualité : endurreisen, l'aube et le cadran", "Aktuelles: Endurreisen, die Morgendämmerung und das Zifferblatt", "Aktuellt: Endurreisen, gryningen och urtavlan", "Keleier: Endurreisen, ar gouloù-deiz hag ar c’hadran"],
  ["ouverture dans", "Öffnung in", "Öppnar om", "Digoradur a-benn"],
  ["début dans", "Beginn in", "Börjar om", "Kregiñ a-benn"],
  ["fin dans", "Ende in", "Slutar om", "Fin a-benn"],
  ["terminé", "Beendet", "Avslutad", "Echu"],
  ["terminée", "Beendet", "Avslutad", "Echu"],
  ["déroulement", "Ablauf", "Förlopp", "Kenderc’h"],
  ["commence dans # jours", "beginnt in # Tagen", "börjar om # dagar", "a grogo a-benn # devezh"],
  ["# jours # # #", "# Tage # # #", "# dagar # # #", "# devezh # # #"],
  ["# jours", "# Tage", "# dagar", "# devezh"],
  ["· # mois", "· # Monate", "· # månader", "· # miz"],
  ["au", "bis", "till", "betek"],
  ["l'aube · du", "Die Morgendämmerung · vom", "Gryningen · från", "Ar gouloù-deiz · eus an"],
  ["endurreisen · ouverture le", "Endurreisen · Öffnung am", "Endurreisen · öppnar den", "Endurreisen · digoradur d’an"],
  ["six mois, du # décembre # au # juin #.", "Sechs Monate, vom #. Dezember # bis zum #. Juni #.", "Sex månader, från # december # till # juni #.", "C’hwec’h miz, eus an # a viz Kerzu # betek an # a viz Even #."],
  ["le compte à rebours de l’ouverture des projets.", "Der Countdown bis zur Öffnung der Projekte.", "Nedräkningen till projektens öppning.", "Ar c’hontadur betek digoradur ar raktresoù."],
  ["aucun événement pour l'instant. chaque compte à rebours terminé viendra s'y ranger.", "Noch keine Ereignisse. Jeder abgelaufene Countdown wird hier eingeordnet.", "Inga händelser ännu. Varje avslutad nedräkning hamnar här.", "Darvoud ebet evit ar mare. Pep kontadur echu a vo renket amañ."],
  // paramètres
  ["apparence", "Darstellung", "Utseende", "Neuz"],
  ["langue", "Sprache", "Språk", "Yezh"],
  ["tire le fil.", "Zieh am Faden.", "Dra i tråden.", "Tenn war an neudenn."],
  ["remonter le fil", "Den Faden zurück", "Tillbaka längs tråden", "Distreiñ gant an neudenn"],
  ["la mise à jour sortira au plus tard le # décembre.", "Das Update erscheint spätestens am #. Dezember.", "Uppdateringen kommer senast den # december.", "Dont a raio an hizivadur d’an # a viz Kerzu d’an diwezhatañ."],
  ["encore # h # min", "Noch # Std. # Min.", "Kvar # tim # min", "Chom a ra # e # m"],
  ["contact", "Kontakt", "Kontakt", "Darempred"],
  ["à propos", "Über", "Om", "Diwar-benn"],
  ["système", "System", "System", "Reizhiad"],
  ["édition", "Bearbeitung", "Redigering", "Embann"],
  ["easter egg", "Easter Egg", "Påskägg", "Vi Pask"],
  ["présentation", "Vorstellung", "Presentation", "Kinnig"],
  ["horizon", "Horizont", "Horisont", "Dremmwel"],
  ["version", "Version", "Version", "Stumm"],
  ["actuelle", "aktuell", "aktuell", "a-vremañ"],
  ["mise à jour", "Update", "Uppdatering", "Hizivadur"],
  ["site classique", "Klassische Seite", "Klassisk webbplats", "Lec’hienn klasel"],
  ["le site comme un téléphone", "Die Seite als Telefon", "Webbplatsen som en telefon", "Al lec’hienn evel ur pellgomz"],
  ["choisis la langue du site", "Wähle die Sprache der Seite", "Välj webbplatsens språk", "Dibab yezh al lec’hienn"],
  ["choisis la langue du site.", "Wähle die Sprache der Seite.", "Välj webbplatsens språk.", "Dibab yezh al lec’hienn."],
  ["bretagne", "Bretagne", "Bretagne", "Breizh"],
  ["le tavissiv s’écrit en aaka, l’alphabet de franck.", "Tavissiv wird in Aaka geschrieben, Francks Alphabet.", "Tavissiv skrivs med Aaka, Francks alfabet.", "An Tavissiv a vez skrivet en Aaka, lizherenneg Franck."],
  ["écriture aaka", "Aaka-Schrift", "Aaka-skrift", "Skritur Aaka"],
  ["deux chemins mènent jusqu’à franck", "Zwei Wege führen zu Franck", "Två vägar leder till Franck", "Daou hent a gas betek Franck"],
  ["deux chemins mènent jusqu’à franck.", "Zwei Wege führen zu Franck.", "Två vägar leder till Franck.", "Daou hent a gas betek Franck."],
  ["une idée, une question, un projet à partager ? deux chemins mènent jusqu’à franck.", "Eine Idee, eine Frage, ein Projekt zum Teilen? Zwei Wege führen zu Franck.", "En idé, en fråga, ett projekt att dela? Två vägar leder till Franck.", "Ur soñj, ur goulenn, ur raktres da rannañ? Daou hent a gas betek Franck."],
  ["e-mail", "E-Mail", "E-post", "Postel"],
  ["ce qu’est ce site, et comment il évolue.", "Was diese Seite ist und wie sie sich entwickelt.", "Vad den här webbplatsen är, och hur den utvecklas.", "Petra eo al lec’hienn-mañ, ha penaos e emdro."],
  ["ce site", "Diese Seite", "Den här webbplatsen", "Al lec’hienn-mañ"],
  ["ce site est conçu pour la publication de la vie, des projets et des annonces de franck.", "Diese Seite ist für die Veröffentlichung von Francks Leben, Projekten und Ankündigungen gedacht.", "Den här webbplatsen är skapad för att publicera Francks liv, projekt och tillkännagivanden.", "Savet eo bet al lec’hienn-mañ evit embann buhez, raktresoù ha kemennoù Franck."],
  ["la vie, les projets et les annonces de franck y prennent place.", "Francks Leben, Projekte und Ankündigungen finden hier ihren Platz.", "Francks liv, projekt och tillkännagivanden får sin plats här.", "Buhez, raktresoù ha kemennoù Franck a gav o flas amañ."],
  ["le site évolue, et des posts paraissent régulièrement, avec des mises à jour environ tous les # jours.", "Die Seite entwickelt sich, regelmäßig erscheinen Beiträge, mit Updates etwa alle # Tage.", "Webbplatsen utvecklas och inlägg publiceras regelbundet, med uppdateringar ungefär var #:e dag.", "Emdreiñ a ra al lec’hienn, embannadennoù a zeu er-maez alies, gant hizivadurioù war-dro bep # devezh."],
  ["odyssée · le système du site et ses mises à jour.", "Odyssée · das System der Seite und seine Updates.", "Odyssée · webbplatsens system och dess uppdateringar.", "Odyssée · reizhiad al lec’hienn hag he hizivadurioù."],
  ["réservé à franck · code à # chiffres.", "Nur für Franck · #-stelliger Code.", "Endast för Franck · #-siffrig kod.", "Miret evit Franck · kod # sifr."],
  ["code d’accès · # chiffres", "Zugangscode · # Ziffern", "Åtkomstkod · # siffror", "Kod moned · # sifr"],
  ["# chiffres sur #", "# von # Ziffern", "# av # siffror", "# sifr war #"],
  ["authentification requise", "Authentifizierung erforderlich", "Autentisering krävs", "Dilesadur rekis"],
  ["connexion établie", "Verbindung hergestellt", "Anslutning upprättad", "Kevreadur savet"],
  ["accès autorisé", "Zugang gewährt", "Åtkomst beviljad", "Moned aotreet"],
  ["vérification…", "Überprüfung…", "Kontrollerar…", "O wiriañ…"],
  ["ce code n’est pas accepté.", "Dieser Code wird nicht akzeptiert.", "Den här koden godtas inte.", "N’eo ket degemeret ar c’hod-mañ."],
  ["effacer", "Löschen", "Radera", "Diverkañ"],
  ["écris en tavissiv, lis en aaka", "Schreibe in Tavissiv, lies in Aaka", "Skriv på Tavissiv, läs på Aaka", "Skriv e Tavissiv, lenn en Aaka"],
  ["écris en tavissiv, lis en aaka.", "Schreibe in Tavissiv, lies in Aaka.", "Skriv på Tavissiv, läs på Aaka.", "Skriv e Tavissiv, lenn en Aaka."],
  ["écris en tavissiv avec les lettres latines : il s'affiche aussitôt dans l'écriture aaka.", "Schreibe Tavissiv mit lateinischen Buchstaben: Es erscheint sofort in der Aaka-Schrift.", "Skriv Tavissiv med latinska bokstäver: det visas direkt i Aaka-skrift.", "Skriv Tavissiv gant al lizherennoù latin: diskouezet e vo diouzhtu er skritur Aaka."],
  ["texte à transcrire", "Zu übertragender Text", "Text att transkribera", "Testenn da dreuzskrivañ"],
  ["le site classique", "Die klassische Seite", "Den klassiska webbplatsen", "Al lec’hienn klasel"],
  ["la vie, les projets et les annonces de franck. tire le fil.", "Francks Leben, Projekte und Ankündigungen. Zieh am Faden.", "Francks liv, projekt och tillkännagivanden. Dra i tråden.", "Buhez, raktresoù ha kemennoù Franck. Sach war an neudenn."],
  ["polymathe vient du grec : « celui qui apprend beaucoup ».", "Polymath kommt aus dem Griechischen: „der viel lernt“.", "Polymat kommer från grekiskan: ”den som lär sig mycket”.", "Polymat a zeu eus ar gresianeg : « an hini a zesk kalz »."],
  ["die autoromantik nach franck christen. mit freya.", "Die Autoromantik nach Franck Christen. Mit Freya.", "Autoromantiken enligt Franck Christen. Med Freya.", "An emromantelezh hervez Franck Christen. Gant Freya."],
  ["s'aimer soi-même comme on aime un paysage.", "Sich selbst lieben, wie man eine Landschaft liebt.", "Att älska sig själv som man älskar ett landskap.", "En em garout evel ma karer ur maezioù."],
  ["le fil continue dans chaque rubrique.", "Der Faden geht in jeder Rubrik weiter.", "Tråden fortsätter under varje flik.", "Kenderc’hel a ra an neudenn e pep rann."],
  ["teodor te connaît déjà un peu.", "Teodor kennt dich schon ein bisschen.", "Teodor känner dig redan lite.", "Teodor a anavez ac’hanout un tammig dija."],
  ["ce qui se construit", "Was gerade entsteht", "Det som byggs", "Ar pezh a vez savet"],
  ["d'autres projets arrivent.", "Weitere Projekte kommen.", "Fler projekt är på väg.", "Raktresoù all a zeu."],
  ["le nouveau système du site.", "Das neue System der Website.", "Webbplatsens nya system.", "Reizhiad nevez al lec’hienn."],
  ["l'ouverture des projets.", "Die Öffnung der Projekte.", "Projektens öppning.", "Digoradur ar raktresoù."],
  ["un téléphone caché. effacé.", "Ein verstecktes Telefon. Gelöscht.", "En gömd telefon. Raderad.", "Ur pellgomzer kuzhet. Diverket."],
  ["l'ancien système. archive.", "Das alte System. Archiv.", "Det gamla systemet. Arkiv.", "An hini kozh. Diell."],
  ["sur le fil", "Auf dem Faden", "På tråden", "War an neudenn"],
  ["après odyssée #.# et endurreisen.", "Nach Odyssée #.# und Endurreisen.", "Efter Odyssée #.# och Endurreisen.", "Goude Odyssée #.# hag Endurreisen."],
  ["mentions légales", "Impressum", "Juridisk information", "Titouroù lezennel"],
  ["franck j.h. christen h.m.b.k., site personnel. hébergé par vercel inc. pas de compte, pas de publicité.", "Franck J.H. Christen H.M.B.K., persönliche Website. Gehostet von Vercel Inc. Kein Konto, keine Werbung.", "Franck J.H. Christen H.M.B.K., personlig webbplats. Driftas av Vercel Inc. Inget konto, ingen reklam.", "Franck J.H. Christen H.M.B.K., lec’hienn personel. Herberc’hiet gant Vercel Inc. Kont ebet, bruderezh ebet."],
  ["i · la polymathie", "I · Die Polymathie", "I · Polymatin", "I · Ar polymatiezh"],
  ["ii · l'autoromantisme", "II · Die Autoromantik", "II · Autoromantiken", "II · An emromantelezh"],
  ["ii · l'aube", "II · Die Morgendämmerung", "II · Gryningen", "II · Ar gouloù-deiz"],
  ["menu", "Menü", "Meny", "Lañser"],
  ["plus", "Mehr", "Mer", "Muioc’h"],
  ["fermer la recherche", "Suche schließen", "Stäng sökningen", "Serriñ ar c'hlask"],
  ["chercher…", "Suchen…", "Sök…", "Klask…"],
  ["rien trouvé.", "Nichts gefunden.", "Inget hittades.", "Netra kavet."],
  ["réglages", "Einstellungen", "Inställningar", "Arventennoù"],
  ["navigation", "Navigation", "Navigering", "Merdeiñ"],
  ["remonter", "Nach oben", "Till toppen", "D'an nec'h"],
  ["maintenant", "jetzt", "nu", "bremañ"],
  ["page", "Seite", "Sida", "Pajenn"],
  ["affichage", "Anzeige", "Visning", "Diskwel"],
  ["moins d'animations", "Weniger Animationen", "Färre animationer", "Nebeutoc'h a fiñvoù"],
  ["le démarrage à l'arrivée", "Der Systemstart beim Ankommen", "Uppstarten vid ankomst", "Al loc'hañ en ur erruout"],
  ["les annonces de teodor", "Teodors Ankündigungen", "Teodors meddelanden", "Kemennoù Teodor"],
  ["les effets de décembre", "Die Dezember-Effekte", "Decembereffekterna", "Efedoù miz Kerzu"],
  ["paramètres avancés", "Erweiterte Einstellungen", "Avancerade inställningar", "Arventennoù araokaet"],
  ["bienvenue dans odyssée #.# !", "Willkommen in Odyssée #.#!", "Välkommen till Odyssée #.#!", "Degemer mat en Odyssée #.# !"],
  ["ouverture demain.", "Öffnung morgen.", "Öppnar i morgon.", "Digoradur warc'hoazh."],
  ["ouverture dans # jours.", "Öffnung in # Tagen.", "Öppnar om # dagar.", "Digoradur a-benn # devezh."],
  ["le blason des christen", "Das Wappen der Christen", "Christens vapen", "Ardamez ar Christen"],
  ["ici, on aime", "Hier lieben wir es zu", "Här älskar vi att", "Amañ e karomp"],
  ["chercher", "suchen", "söka", "klask"],
  ["relier", "verbinden", "förena", "liammañ"],
  ["créer", "erschaffen", "skapa", "krouiñ"],
  ["rêver", "träumen", "drömma", "huñvreal"],
  ["je suis né différent, et je fais", "Ich wurde anders geboren, und ich mache", "Jag föddes annorlunda, och jag gör", "Ganet on bet disheñvel, hag e ran"],
  ["tout différemment", "alles anders", "allt annorlunda", "pep tra en un doare all"],
  ["ce site sert à", "Diese Seite dient dazu,", "Den här sidan finns för att", "Talvoudout a ra al lec'hienn-mañ da"],
  ["montrer ce que je fais", "zu zeigen, was ich mache", "visa vad jag gör", "diskouez ar pezh a ran"],
  ["l'humeur du jour", "DIE LAUNE DES TAGES", "DAGENS HUMÖR", "HUMOR AN DEIZ"],
  ["aujourd'hui teodor est heureux de te voir.", "Heute freut sich Teodor, dich zu sehen.", "I dag är Teodor glad att se dig.", "Hiziv eo laouen Teodor o welet ac'hanout."],
  ["teodor se demande ce que tu vas créer.", "Teodor fragt sich, was du erschaffen wirst.", "Teodor undrar vad du ska skapa.", "Teodor a c'houlenn outañ e-unan petra a grouiñ."],
  ["teodor réfléchit à la polymathie.", "Teodor denkt über die Polymathie nach.", "Teodor funderar på polymatin.", "Teodor a soñj er polymatiezh."],
  ["teodor n'en revient pas : odyssée #.# est là !", "Teodor kann es kaum glauben: Odyssée #.# ist da!", "Teodor kan inte tro det: Odyssée #.# är här!", "Ne gred ket Teodor : erru eo Odyssée #.# !"],
  ["coucou franck !", "Hallo Franck!", "Hej Franck!", "Demat Franck !"],
  ["salut teodor 💙", "Hallo Teodor 💙", "Hej Teodor 💙", "Salud Teodor 💙"],
  ["tu as vu la nouvelle odyssée ?", "Hast du die neue Odyssée gesehen?", "Har du sett nya Odyssée?", "Gwelet ec'h eus an Odyssée nevez ?"],
  ["oui, j'adore 🌹", "Ja, ich liebe es 🌹", "Ja, jag älskar det 🌹", "Ya, karout a ran 🌹"],
  ["une autre", "Noch eine", "En till", "Unan all"],
  ["je fais tout différemment.", "Ich mache alles anders.", "Jag gör allt annorlunda.", "Ober a ran pep tra en un doare all."],
  ["ce que personne ne voulait regarder, je l'ai regardé.", "Was niemand ansehen wollte, habe ich angesehen.", "Det ingen ville titta på, tittade jag på.", "Ar pezh ne felle da zen sellet outañ, em eus sellet outañ."],
  ["joyeux décembre", "Frohen Dezember", "God december", "Kerzu laouen"],
  ["la vidéo", "das video", "videon", "ar video"],
  ["le rapport", "der bericht", "rapporten", "an danevell"],
  ["ma vie", "mein leben", "mitt liv", "ma buhez"],
  ["questions", "fragen", "frågor", "goulennoù"],
  ["album", "album", "album", "albom"],
  ["calendrier", "kalender", "kalender", "deiziadur"],
  ["étoiles filantes", "sternschnuppen", "stjärnfall", "stered-red"],
  ["planétarium", "planetarium", "planetarium", "planetariom"],
  ["galaxie", "galaxie", "galax", "galaksienn"],
  ["orbites", "umlaufbahnen", "banor", "orbitennoù"],
  ["trou noir", "schwarzes loch", "svart hål", "toull du"],
  ["supernova", "supernova", "supernova", "supernova"],
  ["relief", "relief", "relief", "torosennoù"],
  ["radar", "radar", "radar", "radar"],
  ["terminal", "terminal", "terminal", "termenell"],
  ["statistiques", "statistiken", "statistik", "stadegoù"],
  ["ton menu", "dein menü", "din meny", "da lañser"],
  ["le coffre", "der tresor", "kassaskåpet", "ar c'houfr"],
  ["bonjour", "Hallo", "Hej", "Demat"],
  ["différent", "Anders", "Annorlunda", "Disheñvel"],
  ["curieux", "Neugierig", "Nyfiken", "Kurius"],
  ["né en", "geboren", "född", "ganet"],
  ["idées", "Ideen", "idéer", "mennozhioù"],
  ["touche pour retourner", "zum Umdrehen tippen", "tryck för att vända", "stok evit distreiñ"],
  ["touche pour revenir", "zum Zurückdrehen tippen", "tryck för att vända tillbaka", "stok evit dont en-dro"],
  ["que veut dire tthpi ?", "Was bedeutet TTHPI?", "Vad betyder TTHPI?", "Petra a dalvez TTHPI ?"],
  ["très très haut potentiel intellectuel.", "Sehr, sehr hohes intellektuelles Potenzial.", "Mycket, mycket hög intellektuell potential.", "Barregezh speredel uhel-tre, uhel-tre."],
  ["et adhs ?", "Und ADHS?", "Och ADHS?", "Ha ADHS ?"],
  ["tdah en allemand : trouble du déficit de l'attention avec ou sans hyperactivité.", "ADHS: Aufmerksamkeitsdefizit-/Hyperaktivitätsstörung.", "ADHD på tyska: uppmärksamhetsstörning med eller utan hyperaktivitet.", "TDAH e alamaneg : direizhamant an evezh gant pe hep gorobererezh."],
  ["polymath ?", "Polymath?", "Polymat?", "Polymat ?"],
  ["autoromantik ?", "Autoromantik?", "Autoromantik?", "Autoromantik ?"],
  ["pour être averti des nouveautés.", "Um über Neuigkeiten informiert zu werden.", "För att få veta om nyheter.", "Evit bezañ kelaouet eus ar nevezinti."],
  ["naissance", "Geburt", "Födelse", "Ganedigezh"],
  ["en france.", "In Frankreich.", "I Frankrike.", "E Bro-C'hall."],
  ["le premier système du site.", "Das erste System der Website.", "Webbplatsens första system.", "Reizhiad kentañ al lec'hienn."],
  ["six mois jusqu'au # juin #.", "Sechs Monate bis zum #. Juni #.", "Sex månader fram till # juni #.", "C'hwec'h miz betek an # a viz Even #."],
  ["ouverture", "Öffnung", "Öppning", "Digoradur"],
  ["premier mois", "Erster Monat", "Första månaden", "Miz kentañ"],
  ["mi-parcours", "Halbzeit", "Halvvägs", "Hanter-hent"],
  ["fin", "Ende", "Slut", "Fin"],
  ["les premières citations arrivent bientôt.", "Die ersten Zitate kommen bald.", "De första citaten kommer snart.", "Ar c'hentañ arroudennoù a erruo buan."],
  ["tirer une citation", "Ein Zitat ziehen", "Dra ett citat", "Tennañ un arroudenn"],
  ["maintenir pour ouvrir l'archive aakanos", "Gedrückt halten, um das AakanOS-Archiv zu öffnen", "Håll in för att öppna AakanOS-arkivet", "Derc'hel da bouezañ evit digeriñ diell AakanOS"],
  ["archive aakanos ouverte", "AakanOS-Archiv geöffnet", "AakanOS-arkivet öppnat", "Diell AakanOS digor"],
  ["un téléphone caché, du # au # novembre #. effacé.", "Ein verstecktes Telefon, vom #. bis #. November #. Gelöscht.", "En gömd telefon, från # till # november #. Raderad.", "Ur pellgomzer kuzhet, eus an # d'an # a viz Du #. Diverket."],
  ["refermer", "Schließen", "Stäng", "Serriñ"],
  ["teodor était là.", "Teodor war hier.", "Teodor var här.", "Teodor a oa amañ."],
  ["le ciel de franck. regarde, touche, lance des étoiles.", "Der Himmel von Franck. Schau, berühre, wirf Sterne.", "Francks himmel. Titta, rör, kasta stjärnor.", "Oabl Franck. Sell, stok, bann stered."],
  ["glisse les pages pour changer l'ordre de la barre du bas.", "Verschiebe die Seiten, um die Reihenfolge der unteren Leiste zu ändern.", "Dra sidorna för att ändra ordningen i nedre fältet.", "Ricl ar pajennoù evit cheñch urzh ar varrenn traoñ."],
  ["indice : l'année de naissance", "Hinweis: das Geburtsjahr", "Ledtråd: födelseåret", "Tun : bloavezh ar ganedigezh"],
  ["le coffre est ouvert.", "Der Tresor ist offen.", "Kassaskåpet är öppet.", "Digor eo ar c'houfr."],
  ["merci d'être venu jusqu'ici. teodor te fait un câlin 💙", "Danke, dass du bis hierher gekommen bist. Teodor umarmt dich 💙", "Tack för att du kom ända hit. Teodor ger dig en kram 💙", "Trugarez da vezañ deuet betek amañ. Teodor a ra ur pokig dit 💙"],
  ["la mise à jour d'odyssée, au plus tard.", "Das Update von Odyssée, spätestens.", "Uppdateringen av Odyssée, senast.", "Hizivadur Odyssée, d'an diwezhatañ."],
  ["l'aube · le début des six mois.", "L'Aube · der Beginn der sechs Monate.", "L'Aube · början på de sex månaderna.", "L'Aube · deroù ar c'hwec'h miz."],
  ["l'aube · la fin des six mois.", "L'Aube · das Ende der sechs Monate.", "L'Aube · slutet på de sex månaderna.", "L'Aube · fin ar c'hwec'h miz."],
  ["endurreisen · l'ouverture des projets.", "Endurreisen · die Öffnung der Projekte.", "Endurreisen · projektens öppning.", "Endurreisen · digoradur ar raktresoù."],
  ["aakanos · un téléphone caché, effacé.", "AakanOS · ein verstecktes Telefon, gelöscht.", "AakanOS · en gömd telefon, raderad.", "AakanOS · ur pellgomzer kuzhet, diverket."],
  ["décembre", "dezember", "december", "kerzu"],
  ["comprendre", "Verstehen", "Förstå", "Kompren"],
  ["évènements", "Ereignisse", "Händelser", "Darvoudoù"],
  ["entrer", "Eintreten", "Gå in", "Mont e-barzh"],
  ["retour aux étoiles", "Zurück zu den Sternen", "Tillbaka till stjärnorna", "Distro d'ar stered"],
  ["cette page arrive bientôt.", "Diese Seite kommt bald.", "Den här sidan kommer snart.", "Emañ ar bajenn-mañ o tont."],
  ["franck j.h. christen h.m.b.k., né en # en france. polymath, autoromantiker, tthpi.", "Franck J.H. Christen H.M.B.K., geboren # in Frankreich. Polymath, Autoromantiker, TTHPI.", "Franck J.H. Christen H.M.B.K., född # i Frankrike. Polymat, autoromantiker, TTHPI.", "Franck J.H. Christen H.M.B.K., ganet e # e Bro-C'hall. Polymat, autoromantiker, TTHPI."],
  ["ce qui se construit : endurreisen ouvre le #er décembre #, puis l'aube pendant six mois.", "Was gerade entsteht: Endurreisen öffnet am #. Dezember #, danach L'Aube für sechs Monate.", "Det som byggs: Endurreisen öppnar den # december #, sedan L'Aube i sex månader.", "Ar pezh a vez savet : Endurreisen a zigor d'an # a viz Kerzu #, ha goude L'Aube e-pad c'hwec'h miz."],
  ["la polymathie, l'autoromantisme, tthpi : les mots de franck, expliqués.", "Polymathie, Autoromantik, TTHPI: Francks Worte, erklärt.", "Polymatin, autoromantiken, TTHPI: Francks ord, förklarade.", "Ar polymatiezh, an emromantelezh, TTHPI : gerioù Franck, displeget."],
  ["aakanos, endurreisen, l'aube : ce qui s'est passé, et ce qui arrive.", "AakanOS, Endurreisen, L'Aube: was passiert ist und was kommt.", "AakanOS, Endurreisen, L'Aube: det som har hänt och det som kommer.", "AakanOS, Endurreisen, L'Aube : ar pezh a zo c'hoarvezet, hag ar pezh a zeu."],
  ["touche une étoile", "Berühre einen Stern", "Rör vid en stjärna", "Stok ouzh ur steredenn"],
  ["« je suis né différent. »", "„Ich wurde anders geboren.“", "”Jag föddes annorlunda.”", "« Ganet on bet disheñvel. »"],
  ["franck j.h. christen h.m.b.k., né en # en france. polymath, autoromantiker, tthpi et adhs. depuis toujours, il regarde ce que personne ne voulait ou ne pouvait regarder — et il fait tout différemment.", "Franck J.H. Christen H.M.B.K., geboren # in Frankreich. Polymath, Autoromantiker, TTHPI und ADHS. Schon immer sieht er hin, wo niemand hinsehen wollte oder konnte — und er macht alles anders.", "Franck J.H. Christen H.M.B.K., född # i Frankrike. Polymat, autoromantiker, TTHPI och ADHD. Han har alltid tittat på det ingen ville eller kunde se — och han gör allt annorlunda.", "Franck J.H. Christen H.M.B.K., ganet e # e Bro-C'hall. Polymat, autoromantiker, TTHPI hag ADHS. Bepred en deus sellet ouzh ar pezh na felle ket pe na c'helle ket den sellet outañ — hag e ra pep tra en un doare all."],
  ["« ce qui se construit. »", "„Was gerade entsteht.“", "”Det som byggs.”", "« Ar pezh a vez savet. »"],
  ["endurreisen ouvre le #er décembre #. puis l'aube : six mois, du # décembre # au # juin #. les missions, les citations, et tout ce qui arrive.", "Endurreisen öffnet am #. Dezember #. Dann L'Aube: sechs Monate, vom #. Dezember # bis zum #. Juni #. Die Missionen, die Zitate und alles, was kommt.", "Endurreisen öppnar den # december #. Sedan L'Aube: sex månader, från # december # till # juni #. Uppdragen, citaten och allt som kommer.", "Endurreisen a zigor d'an # a viz Kerzu #. Goude L'Aube : c'hwec'h miz, eus an # a viz Kerzu # d'an # a viz Even #. Ar c'hefridioù, an arroudennoù, hag kement tra a zeu."],
  ["« chercher partout, relier ce qui semble séparé. »", "„Überall suchen, verbinden, was getrennt scheint.“", "”Söka överallt, förena det som verkar åtskilt.”", "« Klask e pep lec'h, liammañ ar pezh a seblant bezañ disrannet. »"],
  ["la polymathie, l'autoromantisme, tthpi, adhs : les mots de franck, et ce qu'ils veulent dire pour lui.", "Polymathie, Autoromantik, TTHPI, ADHS: Francks Worte und was sie für ihn bedeuten.", "Polymatin, autoromantiken, TTHPI, ADHD: Francks ord och vad de betyder för honom.", "Ar polymatiezh, an emromantelezh, TTHPI, ADHS : gerioù Franck, hag ar pezh a dalvezont evitañ."],
  ["« ce qui s'est passé, et ce qui arrive. »", "„Was passiert ist, und was kommt.“", "”Det som hänt, och det som kommer.”", "« Ar pezh a zo c'hoarvezet, hag ar pezh a zeu. »"],
  ["aakanos, endurreisen, l'aube : les dates qui comptent, étoile après étoile.", "AakanOS, Endurreisen, L'Aube: die Daten, die zählen, Stern für Stern.", "AakanOS, Endurreisen, L'Aube: datumen som räknas, stjärna efter stjärna.", "AakanOS, Endurreisen, L'Aube : an deiziadoù a gont, steredenn goude steredenn."],
  ["qui", "Wer", "Vem", "Piv"],
  ["quatre étoiles", "Vier Sterne", "Fyra stjärnor", "Peder steredenn"],
  ["commencer", "Beginnen", "Börja", "Kregiñ"],
  ["polymath. autoromantiker.", "Polymath. Autoromantiker.", "Polymat. Autoromantiker.", "Polymat. Autoromantiker."],
  ["touche un dossier du terminal, ou tape une commande.", "Tippe auf einen Ordner im Terminal oder gib einen Befehl ein.", "Tryck på en mapp i terminalen eller skriv ett kommando.", "Stok ouzh un teuliad en termenell, pe skriv un urzhiad."],
  ["en ce moment", "GERADE JETZT", "JUST NU", "BREMAÑ"],
  ["me voir", "Mich sehen", "Se mig", "Ma gwelet"],
  ["deux signes", "Zwei Zeichen", "Två tecken", "Daou arouez"],
  ["je suis né différent.", "Ich wurde anders geboren.", "Jag föddes annorlunda.", "Ganet on bet disheñvel."],
  ["polymath · autoromantiker · tthpi · adhs", "Polymath · Autoromantiker · TTHPI · ADHS", "Polymat · Autoromantiker · TTHPI · ADHD", "Polymat · Autoromantiker · TTHPI · ADHS"],
  ["ce qui se construit.", "Was gerade entsteht.", "Det som byggs.", "Ar pezh a vez savet."],
  ["endurreisen ouvre le #er décembre #.", "Endurreisen öffnet am #. Dezember #.", "Endurreisen öppnar den # december #.", "Endurreisen a zigor d'an # a viz Kerzu #."],
  ["puis l'aube : six mois, du # décembre # au # juin #.", "Dann L'Aube: sechs Monate, vom #. Dezember # bis zum #. Juni #.", "Sedan L'Aube: sex månader, från # december # till # juni #.", "Goude L'Aube : c'hwec'h miz, eus an # a viz Kerzu # d'an # a viz Even #."],
  ["l'ouverture des projets", "Die Öffnung der Projekte", "Projektens öppning", "Digoradur ar raktresoù"],
  ["six mois", "Sechs Monate", "Sex månader", "C'hwec'h miz"],
  ["commence dans # jours.", "Beginnt in # Tagen.", "Börjar om # dagar.", "Kregiñ a ray a-benn # devezh."],
  ["jours", "Tage", "dagar", "devezh"],
  ["heures", "Stunden", "timmar", "eur"],
  ["minutes", "Minuten", "minuter", "munut"],
  ["secondes", "Sekunden", "sekunder", "eilenn"],
  ["les premiers projets arrivent avec endurreisen.", "Die ersten Projekte kommen mit Endurreisen.", "De första projekten kommer med Endurreisen.", "Ar c'hentañ raktresoù a zeu gant Endurreisen."],
  ["les mots de franck.", "Francks Worte.", "Francks ord.", "Gerioù Franck."],
  ["touche un mot pour l'ouvrir.", "Tippe auf ein Wort, um es zu öffnen.", "Tryck på ett ord för att öppna det.", "Stok ouzh ur ger evit e zigeriñ."],
  ["cinq mots", "Fünf Wörter", "Fem ord", "Pemp ger"],
  ["chercher partout, relier ce qui semble séparé. polymathe vient du grec : « celui qui apprend beaucoup ».", "Überall suchen, verbinden, was getrennt scheint. Polymath kommt aus dem Griechischen: „der viel lernt“.", "Söka överallt, förena det som verkar åtskilt. Polymat kommer från grekiskan: ”den som lär sig mycket”.", "Klask e pep lec'h, liammañ ar pezh a seblant bezañ disrannet. Polymat a zeu eus ar gresianeg : « an hini a zesk kalz »."],
  ["très très haut potentiel intellectuel : profondément et exceptionnellement surdoué.", "Sehr, sehr hohes intellektuelles Potenzial: zutiefst und außergewöhnlich hochbegabt.", "Mycket, mycket hög intellektuell potential: djupt och exceptionellt begåvad.", "Barregezh speredel uhel-tre, uhel-tre : donezonet-bras ha dreist-ordinal."],
  ["le tdah, en allemand : trouble du déficit de l'attention avec ou sans hyperactivité.", "ADHS: Aufmerksamkeitsdefizit-/Hyperaktivitätsstörung.", "ADHD på tyska: uppmärksamhetsstörning med eller utan hyperaktivitet.", "An TDAH, e alamaneg : direizhamant an evezh gant pe hep gorobererezh."],
  ["l'écriture de franck. elle se choisit comme une langue, dans les paramètres.", "Francks Schrift. Man wählt sie wie eine Sprache in den Einstellungen.", "Francks skrift. Den väljs som ett språk i inställningarna.", "Skritur Franck. Dibabet e vez evel ur yezh, en arventennoù."],
  ["ce qui s'est passé, et ce qui arrive.", "Was passiert ist, und was kommt.", "Det som hänt, och det som kommer.", "Ar pezh a zo c'hoarvezet, hag ar pezh a zeu."],
  ["les dates qui comptent.", "Die Daten, die zählen.", "Datumen som räknas.", "An deiziadoù a gont."],
  ["sur le fil du temps", "Auf dem Faden der Zeit", "På tidens tråd", "War neudenn an amzer"],
  ["demain", "morgen", "i morgon", "warc'hoazh"],
  ["dans # jours", "in # Tagen", "om # dagar", "a-benn # devezh"],
  ["en cours", "läuft", "pågår", "o vont en-dro"],
  ["aujourd'hui", "heute", "i dag", "hiziv"],
  ["passé", "vorbei", "förbi", "tremenet"],
  ["né en # en france. polymath, autoromantiker, tthpi et adhs. il regarde ce que personne ne voulait regarder.", "Geboren # in Frankreich. Polymath, Autoromantiker, TTHPI und ADHS. Er sieht hin, wo niemand hinsehen wollte.", "Född # i Frankrike. Polymat, autoromantiker, TTHPI och ADHD. Han tittar på det ingen ville se.", "Ganet e # e Bro-C'hall. Polymat, autoromantiker, TTHPI hag ADHS. Sellet a ra ouzh ar pezh na felle da zen sellet outañ."],
  ["endurreisen ouvre le #er décembre #, puis l'aube pendant six mois.", "Endurreisen öffnet am #. Dezember #, danach L'Aube für sechs Monate.", "Endurreisen öppnar den # december #, sedan L'Aube i sex månader.", "Endurreisen a zigor d'an # a viz Kerzu #, ha goude L'Aube e-pad c'hwec'h miz."],
  ["la polymathie, l'autoromantisme, tthpi, adhs : les mots de franck.", "Polymathie, Autoromantik, TTHPI, ADHS: Francks Worte.", "Polymatin, autoromantiken, TTHPI, ADHD: Francks ord.", "Ar polymatiezh, an emromantelezh, TTHPI, ADHS : gerioù Franck."],
  ["aakanos, endurreisen, l'aube : les dates qui comptent.", "AakanOS, Endurreisen, L'Aube: die Daten, die zählen.", "AakanOS, Endurreisen, L'Aube: datumen som räknas.", "AakanOS, Endurreisen, L'Aube : an deiziadoù a gont."],
  ["du grec : « celui qui apprend beaucoup ».", "aus dem Griechischen: „der viel lernt“.", "från grekiskan: ”den som lär sig mycket”.", "eus ar gresianeg : « an hini a zesk kalz »."],
  ["die autoromantik nach franck christen.", "die Autoromantik nach Franck Christen.", "autoromantiken enligt Franck Christen.", "an emromantelezh hervez Franck Christen."],
  ["vidéo · #", "VIDEO · #", "VIDEO · #", "VIDEO · #"],
  ["bienvenue dans odyssée.", "Willkommen in Odyssée.", "Välkommen till Odyssée.", "Degemer mat en Odyssée."],
  ["chargement", "Laden", "Laddar", "O kargañ"],
  ["ici", "hier", "här", "amañ"],
  ["le début du voyage.", "Der Beginn der Reise.", "Resans början.", "Deroù ar veaj."],
  ["une page, un mot, une citation…", "Eine Seite, ein Wort, ein Zitat…", "En sida, ett ord, ett citat…", "Ur bajenn, ur ger, un arroudenn…"],
  ["résultat(s)", "Ergebnis(se)", "resultat", "disoc'h"],
  ["suggestions", "Vorschläge", "Förslag", "Kinnigoù"],
  ["teodor n'a rien trouvé.", "Teodor hat nichts gefunden.", "Teodor hittade ingenting.", "N'en deus kavet netra Teodor."],
  ["chercher dans qui suis-je…", "In „Wer bin ich“ suchen…", "Sök i Vem är jag…", "Klask e Piv on-me…"],
  ["tout", "Alles", "Allt", "Pep tra"],
  ["texte", "Text", "Text", "Testenn"],
  ["infos", "Infos", "Info", "Titouroù"],
  ["sommaire", "Inhalt", "Innehåll", "Taolenn"],
  ["aucune phrase ne correspond.", "Kein Satz passt.", "Ingen mening matchar.", "Frazenn ebet ne glot."],
  ["information instagram", "Information Instagram", "Information Instagram", "Titouroù Instagram"],
  ["qui suis-je · rapport", "Wer bin ich · Bericht", "Vem är jag · rapport", "Piv on-me · danevell"],
  ["projets · projet", "Projekte · Projekt", "Projekt · projekt", "Raktresoù · raktres"],
  ["projets · citation", "Projekte · Zitat", "Projekt · citat", "Raktresoù · arroudenn"],
  ["étoiles", "Sterne", "Stjärnor", "Stered"],
  ["dans cette page", "Auf dieser Seite", "På den här sidan", "War ar bajenn-mañ"],
  ["« franck j.h. christen, en un regard. »", "„Franck J.H. Christen, auf einen Blick.“", "”Franck J.H. Christen, i en blick.”", "« Franck J.H. Christen, en ur sell. »"],
  ["le portrait", "Das Porträt", "Porträttet", "Ar poltred"],
  ["le blason et la constellation", "Das Wappen und das Sternbild", "Vapnet och stjärnbilden", "An ardamez hag ar steredeg"],
  ["la polymathie et l'autoromantisme, à écouter", "Polymathie und Autoromantik, zum Anhören", "Polymatin och autoromantiken, att lyssna på", "Ar polymatiezh hag an emromantelezh, da selaou"],
  ["la vidéo et la photo", "Das Video und das Foto", "Videon och fotot", "Ar video hag al luc'hskeudenn"],
  ["le rapport, en quatre parties", "Der Bericht, in vier Teilen", "Rapporten, i fyra delar", "An danevell, e pevar lodenn"],
  ["information et instagram", "Information und Instagram", "Information och Instagram", "Titouroù hag Instagram"],
  ["endurreisen, l'aube et le cadran", "Endurreisen, L'Aube und das Zifferblatt", "Endurreisen, L'Aube och urtavlan", "Endurreisen, L'Aube hag ar c'hadran"],
  ["les citations", "Die Zitate", "Citaten", "An arroudennoù"],
  ["les projets", "Die Projekte", "Projekten", "Ar raktresoù"],
  ["les événements", "Die Ereignisse", "Händelserna", "An darvoudoù"],
  // interface Géométrie × Carbone (/test)
  ["autoromantique", "Autoromantisch", "Autoromantisk", "Emromantel"],
  ["chaque étoile est une page. touche-la pour voir ce qu'elle contient, puis entre.", "Jeder Stern ist eine Seite. Tippe ihn an, um zu sehen, was sie enthält, und tritt dann ein.", "Varje stjärna är en sida. Tryck på den för att se vad den innehåller, och gå sedan in.", "Pep steredenn a zo ur bajenn. Stok outi evit gwelet petra a zo enni, ha deus e-barzh."],
  ["chargement…", "Wird geladen…", "Laddar…", "O kargañ…"],
  ["chercher dans la page", "Auf der Seite suchen", "Sök på sidan", "Klask er bajenn"],
  ["constellation", "Sternbild", "Stjärnbild", "Steredeg"],
  ["franck j.h. christen, en un regard.", "Franck J.H. Christen, auf einen Blick.", "Franck J.H. Christen, i en blick.", "Franck J.H. Christen, en ur sell."],
  ["la constellation", "Das Sternbild", "Stjärnbilden", "Ar steredeg"],
  ["le blason", "Das Wappen", "Vapnet", "An ardamez"],
  ["né en #", "Geboren #", "Född #", "Ganet e #"],
  ["position", "Position", "Position", "Lec'hiadur"],
  ["touche le blason pour l'agrandir.", "Tippe auf das Wappen, um es zu vergrößern.", "Tryck på vapnet för att förstora det.", "Stok ouzh an ardamez evit e vrasaat."],
  ["à écouter", "Zum Anhören", "Att lyssna på", "Da selaou"],
  ["découvrir", "Entdecken", "Upptäck", "Dizoleiñ"],
  ["lire", "Lesen", "Läs", "Lenn"],
  ["voir", "Ansehen", "Visa", "Gwelet"],
  ["projets · événement", "Projekte · Ereignis", "Projekt · händelse", "Raktresoù · darvoud"],
  // maintenance (mise à jour) et radio
  ["maintenance", "Wartung", "Underhåll", "Kempenn"],
  ["le nouveau site ouvre aujourd’hui à # h.", "Die neue Seite öffnet heute um # Uhr.", "Den nya webbplatsen öppnar i dag kl. #.", "Digoret e vo al lec’hienn nevez hiziv da # eur."],
  ["min", "Min.", "min", "m"],
  ["sec", "Sek.", "sek", "s"],
  ["suivante", "Nächster", "Nästa", "War-lerc’h"],
  ["précédente", "Vorheriger", "Föregående", "A-raok"],
  ["mettre la radio en pause", "Radio pausieren", "Pausa radion", "Ehanañ ar skingomz"],
  ["hymne orthodoxe · grec", "Orthodoxer Hymnus · Griechisch", "Ortodox hymn · grekiska", "Kanaouenn ortodoks · gresianeg"],
  ["the mist covered mountains · gaélique écossais", "The Mist Covered Mountains · Schottisch-Gälisch", "The Mist Covered Mountains · skotsk gäliska", "The Mist Covered Mountains · gouezeleg Bro-Skos"],
  ["chant des bateliers de la volga · russe", "Lied der Wolgaschlepper · Russisch", "Pråmdragarnas sång på Volga · ryska", "Kan bagerien ar Volga · rusianeg"],
  ["fjhc · tavissiv", "FjhC · Tavissiv", "FjhC · tavissiv", "FjhC · tavissiv"],
  ["chant · inuktitut", "Gesang · Inuktitut", "Sång · inuktitut", "Kan · inuktitut"],
  // textes qui manquaient (Bienvenue, Qui suis-je)
  ["ici, je publie ce que je fais : mes projets, mes idées, mes recherches, ma voix.", "Hier veröffentliche ich, was ich mache: meine Projekte, meine Ideen, meine Forschungen, meine Stimme.", "Här publicerar jag det jag gör: mina projekt, mina idéer, mina undersökningar, min röst.", "Amañ e embannan ar pezh a ran : ma raktresoù, ma mennozhioù, ma enklaskoù, ma mouezh."],
  ["polymathe et autoromantique, je relie ce qui semble séparé.", "Polymath und Autoromantiker, verbinde ich, was getrennt scheint.", "Polymat och autoromantiker, förenar jag det som verkar åtskilt.", "Polimat hag emromantek, e liamman ar pezh a seblant bezañ disrannet."],
  ["prends ton temps.", "Nimm dir Zeit.", "Ta din tid.", "Kemer da amzer."],
  ["identité", "Identität", "Identitet", "Identelezh"],
  ["# · france", "# · Frankreich", "# · Frankrike", "# · Bro-C’hall"],
  ["profil", "Profil", "Profil", "Aelad"],
  ["tthpi · tdah", "TTHPI · ADHS", "TTHPI · ADHD", "TTHPI · TDAH"],
  ["regard", "Blick", "Blick", "Sell"],
  ["ce que personne ne regarde", "Was niemand ansieht", "Det ingen ser på", "Ar pezh na sell den outañ"],
  ["actualité", "Aktuelles", "Aktuellt", "Keleier"],
  ["tout voir", "Alles ansehen", "Visa allt", "Gwelet pep tra"],
  ["événement", "Veranstaltung", "Evenemang", "Darvoud"],
  ["événement en cours", "Laufende Veranstaltung", "Pågående evenemang", "Darvoud o ren"],
  ["échec et mat", "Schachmatt", "Schack matt", "Mat"],
  ["les blancs commencent", "Weiß beginnt", "Vit börjar", "Ar re wenn a grog"],
  ["outils", "Werkzeuge", "Verktyg", "Ostilhoù"],
  ["bientôt disponible", "Bald verfügbar", "Kommer snart", "A-benn nebeut"],
  ["des outils pour faire, apprendre et comprendre arrivent ici.", "Werkzeuge zum Machen, Lernen und Verstehen kommen bald hierher.", "Verktyg för att skapa, lära och förstå kommer hit.", "Ostilhoù evit ober, deskiñ ha kompren a zeuio amañ."],
  // vérification des traductions (décembre 2026) : Paramètres, recherche, Qui suis-je, le fil
  ["entre le code à six chiffres pour ouvrir l’édition.", "Gib den sechsstelligen Code ein, um die Bearbeitung zu öffnen.", "Ange den sexsiffriga koden för att öppna redigeringen.", "Lak ar c’hod c’hwec’h sifr evit digeriñ an embann."],
  ["Nom", "Name", "Efternamn", "Anv-familh"],
  ["Prénoms", "Vornamen", "Förnamn", "Anvioù-bihan"],
  ["Fonctionnement", "Funktionsweise", "Funktion", "Doare-ober"],
  ["Passeport", "Reisepass", "Pass", "Tremenyad"],
  ["Visa", "Visum", "Visum", "Visa"],
  ["Rechercher…", "Suchen…", "Sök…", "Klask…"],
  ["Descendre", "Nach unten", "Nedåt", "Diskenn"],
  ["Progression de la lecture", "Lesefortschritt", "Läsförlopp", "Araokadur al lenn"],
  ["Progression", "Fortschritt", "Förlopp", "Araokadur"],
  ["Le fil", "Der Faden", "Tråden", "An neudenn"],
  ["Tout ce qui se sait tient à un seul fil. Tire-le.", "Alles Wissen hängt an einem einzigen Faden. Zieh daran.", "Allt vetande hänger på en enda tråd. Dra i den.", "Kement a ouzer a zalc’h ouzh un neudenn hepken. Tenn warni."],
  ["Histoire", "Geschichte", "Historia", "Istor"],
  ["Philosophie", "Philosophie", "Filosofi", "Prederouriezh"],
  ["Sociologie", "Soziologie", "Sociologi", "Sokiologiezh"],
  ["Linguistique", "Linguistik", "Lingvistik", "Yezhoniezh"],
  ["Et tout le reste", "Und alles andere", "Och allt annat", "Hag an holl draoù all"],
  ["Pourquoi les empires tombent-ils ?", "Warum fallen Imperien?", "Varför faller imperier?", "Perak e kouez an impalaeriezhioù ?"],
  ["Qu’est-ce qu’une vie bonne ?", "Was ist ein gutes Leben?", "Vad är ett gott liv?", "Petra eo ur vuhez vat ?"],
  ["Pourquoi obéit-on ?", "Warum gehorchen wir?", "Varför lyder vi?", "Perak e senter ?"],
  ["Les mots pensent-ils pour nous ?", "Denken die Wörter für uns?", "Tänker orden åt oss?", "Ha soñjal a ra ar gerioù evidomp ?"],
  ["Où mène le fil ?", "Wohin führt der Faden?", "Vart leder tråden?", "Da belec’h e kas an neudenn ?"],
  ["L’Empire romain d’Orient a survécu mille ans à celui d’Occident.", "Das Oströmische Reich überlebte das Weströmische um tausend Jahre.", "Östrom överlevde Västrom med tusen år.", "Impalaeriezh roman ar Reter he deus padet mil vloaz muioc’h eget hini ar C’hornôg."],
  ["Pour Épicure, il suffisait d’un jardin, d’amis et de pain.", "Für Epikur genügten ein Garten, Freunde und Brot.", "För Epikuros räckte det med en trädgård, vänner och bröd.", "Evit Epikouros e oa a-walc’h ul liorzh, mignoned ha bara."],
  ["On obéit plus souvent à l’habitude qu’à la peur.", "Wir gehorchen öfter der Gewohnheit als der Angst.", "Vi lyder oftare vanan än rädslan.", "Aliesoc’h e senter ouzh ar boaz eget ouzh an aon."],
  ["Le guugu yimithirr n’a pas de « gauche » ni de « droite » : seulement les points cardinaux.", "Das Guugu Yimithirr kennt kein „links“ und kein „rechts“: nur Himmelsrichtungen.", "Guugu yimithirr har inget ”vänster” eller ”höger”: bara väderstreck.", "N’eus ket a « gleiz » nag a « zehou » e guugu yimithirr : poentoù kardinal hepken."],
  ["Léonard de Vinci peignait, disséquait, inventait. Tout à la fois.", "Leonardo da Vinci malte, sezierte, erfand. Alles zugleich.", "Leonardo da Vinci målade, dissekerade, uppfann. Allt på en gång.", "Leonardo da Vinci a livaoue, a zrailhe, a ijine. An holl war un dro."],
  ["Rome, Byzance, les Mayas : aucun n’a disparu d’un coup. Ils se sont défaits, fil après fil.", "Rom, Byzanz, die Maya: Keiner verschwand auf einen Schlag. Sie lösten sich auf, Faden um Faden.", "Rom, Bysans, mayafolket: ingen försvann på en gång. De löstes upp, tråd för tråd.", "Roma, Bizantion, ar Vayaed : hini ebet n’eo steuziet en un taol. En em zisoc’het int, neudenn goude neudenn."],
  ["Aristote répond le bonheur, Épicure le plaisir calme, Spinoza la joie. Trois réponses, un même fil.", "Aristoteles antwortet: das Glück, Epikur: die ruhige Lust, Spinoza: die Freude. Drei Antworten, ein Faden.", "Aristoteles svarar lyckan, Epikuros den lugna njutningen, Spinoza glädjen. Tre svar, samma tråd.", "Aristoteles a respont an eurusted, Epikouros ar blijadur sioul, Spinoza al levenez. Tri respont, un hevelep neudenn."],
  ["La force, la tradition, le charisme : Max Weber a trouvé trois raisons. Nous les vivons chaque jour.", "Gewalt, Tradition, Charisma: Max Weber fand drei Gründe. Wir erleben sie jeden Tag.", "Makt, tradition, karisma: Max Weber fann tre skäl. Vi lever dem varje dag.", "An nerzh, ar c’hengiz, ar garisma : Max Weber en deus kavet tri abeg. O bevañ a reomp bemdez."],
  ["Chaque langue découpe le monde à sa façon. Changer de langue, c’est un peu changer de monde.", "Jede Sprache schneidet die Welt auf ihre Weise zu. Die Sprache zu wechseln heißt ein wenig, die Welt zu wechseln.", "Varje språk delar upp världen på sitt sätt. Att byta språk är lite som att byta värld.", "Pep yezh a zidroc’h ar bed en he doare. Cheñch yezh a zo un tamm cheñch bed."],
  ["Des arts aux sciences, tout est lié. Le polymathe est celui qui tire le fil jusqu’au bout.", "Von den Künsten bis zu den Wissenschaften hängt alles zusammen. Der Universalgelehrte zieht den Faden bis zum Ende.", "Från konsten till vetenskapen hänger allt ihop. Polymaten är den som drar tråden ända till slutet.", "Eus an arzoù d’ar skiantoù, pep tra a zo liammet. An hollouizieg eo an hini a denn an neudenn betek penn."],
  ["Le savais-tu ?", "Wusstest du das?", "Visste du det?", "Gouzout a raes ?"],
  ["Le fil mène à Teodor.", "Der Faden führt zu Teodor.", "Tråden leder till Teodor.", "An neudenn a gas da Teodor."],
  ["Tu as allumé les # étoiles. Il t’accompagnera partout dans le site.", "Du hast alle # Sterne entzündet. Er begleitet dich nun überall auf der Seite.", "Du har tänt alla # stjärnor. Han följer dig överallt på sajten.", "Enaouet ec’h eus an # steredenn. Da ambroug a raio e pep lec’h el lec’hienn."],
  ["Retirer le fil ↑", "Faden zurückziehen ↑", "Dra tillbaka tråden ↑", "Tennañ an neudenn en-dro ↑"],
  // vérification des traductions (décembre 2026) : Paramètres, recherche, Qui suis-je, le fil
  ["ouvrir", "öffnen", "öppna", "digeriñ"],
  ["glisse pour tourner", "zum Drehen wischen", "svep för att vrida", "rikla evit treiñ"],
  ["Page # sur #", "Seite # von #", "Sida # av #", "Pajenn # war #"],
  ["éditeur", "Herausgeber", "utgivare", "embanner"],
  ["hébergeur", "Hoster", "webbhotell", "herberc’hier"],
  ["propriété intellectuelle", "geistiges Eigentum", "immateriella rättigheter", "perc’hentiezh intellektuel"],
  ["données personnelles", "personenbezogene Daten", "personuppgifter", "roadennoù personel"],
  ["accès", "Zugang", "åtkomst", "moned"],
  ["droit applicable", "anwendbares Recht", "tillämplig lag", "gwir da lakaat e pleustr"],
  ["Franck J.H. Christen H.M.B.K., personne physique. Site personnel, sans but commercial.", "Franck J.H. Christen H.M.B.K., natürliche Person. Private Website ohne kommerziellen Zweck.", "Franck J.H. Christen H.M.B.K., fysisk person. Personlig webbplats utan kommersiellt syfte.", "Franck J.H. Christen H.M.B.K., den fizikel. Lec’hienn bersonel, hep pal kenwerzhel."],
  ["Directeur de la publication : Franck J.H. Christen.", "Verantwortlich für den Inhalt: Franck J.H. Christen.", "Ansvarig utgivare: Franck J.H. Christen.", "Rener an embann : Franck J.H. Christen."],
  ["Contact : franckjhchristen@gmail.com", "Kontakt: franckjhchristen@gmail.com", "Kontakt: franckjhchristen@gmail.com", "Darempred : franckjhchristen@gmail.com"],
  ["Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.", "Vercel Inc., # N Barranca Ave, Suite #, Covina, CA #, USA.", "Vercel Inc., # N Barranca Ave, Suite #, Covina, CA #, USA.", "Vercel Inc., # N Barranca Ave, Suite #, Covina, CA #, Stadoù-Unanet."],
  ["Les textes, images, enregistrements, le logo, Teodor, l’écriture Tavissiv et le code de ce site appartiennent à Franck J.H. Christen.", "Texte, Bilder, Aufnahmen, das Logo, Teodor, die Tavissiv-Schrift und der Code dieser Website gehören Franck J.H. Christen.", "Texter, bilder, inspelningar, logotypen, Teodor, Tavissiv-skriften och koden på denna webbplats tillhör Franck J.H. Christen.", "An testennoù, ar skeudennoù, an enrolladennoù, al logo, Teodor, ar skritur Tavissiv ha kod al lec’hienn-mañ a zo da Franck J.H. Christen."],
  ["Toute reproduction ou réutilisation, même partielle, sans son autorisation écrite est interdite.", "Jede Vervielfältigung oder Weiterverwendung, auch auszugsweise, ist ohne seine schriftliche Genehmigung untersagt.", "All återgivning eller återanvändning, även delvis, utan hans skriftliga tillstånd är förbjuden.", "Difennet eo pep eilskrid pe adimplij, zoken a-ziwar-bouez, hep e aotre skrivet."],
  ["Le site ne demande aucun compte et n’affiche aucune publicité. Aucun traceur publicitaire n’est utilisé.", "Die Website verlangt kein Konto und zeigt keine Werbung. Es werden keine Werbe-Tracker verwendet.", "Webbplatsen kräver inget konto och visar ingen reklam. Inga annonsspårare används.", "Al lec’hienn ne c’houlenn kont ebet ha ne ziskouez bruderezh ebet. Heulier bruderezh ebet n’eo implijet."],
  ["Sur ton appareil seulement : la langue choisie et le réglage des sons.", "Nur auf deinem Gerät: die gewählte Sprache und die Toneinstellung.", "Bara på din enhet: valt språk och ljudinställningen.", "War da benveg hepken : ar yezh dibabet ha reizhadur ar sonioù."],
  ["Les cœurs : un identifiant anonyme de ton appareil, enregistré sous forme chiffrée (empreinte), pour qu’on ne compte qu’un cœur par appareil. Ton adresse IP sert un court moment à limiter les abus.", "Die Herzen: eine anonyme Kennung deines Geräts, verschlüsselt gespeichert (Hash), damit pro Gerät nur ein Herz zählt. Deine IP-Adresse dient kurz dazu, Missbrauch zu begrenzen.", "Hjärtan: ett anonymt id för din enhet, lagrat krypterat (hash), så att bara ett hjärta räknas per enhet. Din IP-adress används kort för att begränsa missbruk.", "Ar c’halonoù : un anaouder dizanv eus da venveg, enrollet ennañ ez-kuzh (roudenn), evit na vefe kontet nemet ur galon dre venveg. Da chomlec’h IP a dalvez ur pennadig evit bevenniñ ar gwallimplij."],
  ["L’espace d’édition utilise un cookie de session, réservé à Franck.", "Der Bearbeitungsbereich verwendet ein Sitzungscookie, das Franck vorbehalten ist.", "Redigeringsytan använder en sessionskaka som är reserverad för Franck.", "Ul toupin dalc’h a implij an egor embann, miret evit Franck."],
  ["L’hébergeur peut conserver des journaux techniques (adresse IP, date, page demandée) pour faire fonctionner et sécuriser le site.", "Der Hoster kann technische Protokolle (IP-Adresse, Datum, aufgerufene Seite) speichern, um die Website zu betreiben und abzusichern.", "Webbhotellet kan spara tekniska loggar (IP-adress, datum, begärd sida) för att driva och säkra webbplatsen.", "An herberc’hier a c’hall mirout marilhoù teknikel (chomlec’h IP, deiziad, pajenn goulennet) evit lakaat al lec’hienn da vont en-dro ha d’he surentiñ."],
  ["Tu peux demander l’accès, la rectification ou l’effacement de tes données en écrivant à franckjhchristen@gmail.com. Tu peux aussi saisir la CNIL (cnil.fr).", "Du kannst Auskunft, Berichtigung oder Löschung deiner Daten verlangen, indem du an franckjhchristen@gmail.com schreibst. Du kannst dich auch an die CNIL (cnil.fr) wenden.", "Du kan begära tillgång till, rättelse eller radering av dina uppgifter genom att skriva till franckjhchristen@gmail.com. Du kan också vända dig till CNIL (cnil.fr).", "Gallout a ri goulenn tizhout, reizhañ pe dilemel da roadennoù en ur skrivañ da franckjhchristen@gmail.com. Gallout a ri ivez mont e darempred gant ar CNIL (cnil.fr)."],
  ["Le site peut être fermé pour maintenance. Il n’est actuellement pas accessible depuis un appareil Android.", "Die Website kann wegen Wartung geschlossen sein. Sie ist derzeit nicht von Android-Geräten aus erreichbar.", "Webbplatsen kan vara stängd för underhåll. Den är för närvarande inte tillgänglig från Android-enheter.", "Al lec’hienn a c’hall bezañ serret evit ur prantad trezalc’h. N’eus ket tu d’he zizhout eus ur benveg Android evit poent."],
  ["Ces mentions sont régies par le droit français.", "Dieses Impressum unterliegt französischem Recht.", "Dessa uppgifter omfattas av fransk lag.", "Reizhet eo an titouroù-mañ gant gwir Frañs."],
  ["Dernière mise à jour : 28 novembre 2026.", "Letzte Aktualisierung: #. November #.", "Senast uppdaterad: # november #.", "Hizivadur diwezhañ : # a viz Du #."],
  // vérification des traductions (décembre 2026) : Paramètres, recherche, Qui suis-je, le fil
  ["Qui édite ce site, qui l’héberge, et ce qu’il fait de tes données.", "Wer diese Seite herausgibt, wer sie hostet und was sie mit deinen Daten macht.", "Vem som ger ut sajten, vem som är värd för den och vad den gör med dina uppgifter.", "Piv a embann al lec’hienn, piv he herberc’h, ha petra a ra gant da roadennoù."],
  // vérification des traductions (décembre 2026) : Paramètres, recherche, Qui suis-je, le fil
  ["Gouloù-deiz · le système du site et ses mises à jour.", "Gouloù-deiz · das System der Seite und seine Updates.", "Gouloù-deiz · webbplatsens system och dess uppdateringar.", "Gouloù-deiz · reizhiad al lec’hienn hag he hizivadurioù."],
  // la nouvelle 404 (décembre 2026)
  ["vous essayez de faire quoi là ?", "Was versuchen Sie da eigentlich?", "Vad försöker du göra där?", "Petra emaoc’h o klask ober aze ?"],
  // « Je suis » et ses mots qui tournent, sous Bienvenue (décembre 2026)
  ["je suis", "Ich bin", "Jag är", "Me zo"],
  ["tthpi", "TTHPI", "TTHPI", "TTHPI"],
  ["tdah", "ADHS", "ADHD", "TDAH"],
  ["de droite", "Rechts", "Höger", "A-zehou"],
  ["et tellement plus…", "Und so viel mehr…", "Och så mycket mer…", "Ha kement all…"],
  // la page de ban (décembre 2026)
  ["vous avez été banni.", "Sie wurden gesperrt.", "Du har blivit avstängd.", "Forbannet oc'h bet."],
  ["cause", "Grund", "Orsak", "Abeg"],
  ["durée", "Dauer", "Varaktighet", "Padelezh"],
  ["recours", "Einspruch", "Överklagande", "Galv"],
  ["téléphone android", "Android-Telefon", "Android-telefon", "Pellgomz Android"],
  ["tant que vous aurez un android", "Solange Sie ein Android haben", "Så länge du har en Android", "E-keit ma vo ganeoc'h un Android"],
  ["revenir avec un iphone ou un ordinateur", "Mit einem iPhone oder Computer wiederkommen", "Kom tillbaka med en iPhone eller en dator", "Distreiñ gant un iPhone pe un urzhiataer"],
  ["n° de dossier", "Aktenzeichen", "Ärendenummer", "Niv. an teuliad"],
  ["tentatives", "Versuche", "Försök", "Klaskoù"],
  ["récidive", "Rückfall", "Återfall", "Adkouezh"],
  ["retour déguisé", "Getarnte Rückkehr", "Förklädd återkomst", "Distro dindan diguz"],
  ["adresse ip bannie", "Gesperrte IP-Adresse", "Spärrad IP-adress", "Chomlec'h IP forbannet"],
  ["comportement suspect", "Verdächtiges Verhalten", "Misstänkt beteende", "Emzalc'h amheus"],
  ["trop de double-clics", "Zu viele Doppelklicks", "För många dubbelklick", "Re a glikoù doubl"],
  ["définitive", "Endgültig", "Permanent", "Da viken"],
  ["jusqu’au", "Bis zum", "Till och med", "Betek"],
  ["aucun", "Keiner", "Inget", "Hini ebet"],
  ["attendre la fin du bannissement", "Das Ende der Sperre abwarten", "Vänta tills avstängningen är slut", "Gortoz fin ar forbannerezh"],
];


// les jours et les mois des cinq autres langues (dans l'ordre de JOURS et MOIS)
const JOURS_A: Record<Autre, string[]> = {
  en: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  pl: ["poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota", "niedziela"],
  fi: ["maanantai", "tiistai", "keskiviikko", "torstai", "perjantai", "lauantai", "sunnuntai"],
  lb: ["Méindeg", "Dënschdeg", "Mëttwoch", "Donneschdeg", "Freideg", "Samschdeg", "Sonndeg"],
  ga: ["Dé Luain", "Dé Máirt", "Dé Céadaoin", "Déardaoin", "Dé hAoine", "Dé Sathairn", "Dé Domhnaigh"],
  la: ["dies Lunae", "dies Martis", "dies Mercurii", "dies Iovis", "dies Veneris", "dies Saturni", "dies Solis"],
  el: ["Δευτέρα", "Τρίτη", "Τετάρτη", "Πέμπτη", "Παρασκευή", "Σάββατο", "Κυριακή"],
  da: ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"],
  is: ["mánudagur", "þriðjudagur", "miðvikudagur", "fimmtudagur", "föstudagur", "laugardagur", "sunnudagur"],
  no: ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"],
  ru: ["понедельник", "вторник", "среда", "четверг", "пятница", "суббота", "воскресенье"],
  chr: ["ᎤᎾᏙᏓᏉᏅᎯ", "ᏔᎵᏁᎢᎦ", "ᏦᎢᏁᎢᎦ", "ᏅᎩᏁᎢᎦ", "ᏧᎾᎩᎶᏍᏗ", "ᎤᎾᏙᏓᏈᏕᎾ", "ᎤᎾᏙᏓᏆᏍᎬ"],
};
/** le mois tel qu'il s'écrit après un jour (« 24 listopada », « 24. marraskuuta ») */
const MOIS_A: Record<Autre, string[]> = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  pl: ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"],
  fi: ["tammikuuta", "helmikuuta", "maaliskuuta", "huhtikuuta", "toukokuuta", "kesäkuuta", "heinäkuuta", "elokuuta", "syyskuuta", "lokakuuta", "marraskuuta", "joulukuuta"],
  lb: ["Januar", "Februar", "Mäerz", "Abrëll", "Mee", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
  ga: ["Eanáir", "Feabhra", "Márta", "Aibreán", "Bealtaine", "Meitheamh", "Iúil", "Lúnasa", "Meán Fómhair", "Deireadh Fómhair", "Samhain", "Nollaig"],
  la: ["Ianuarii", "Februarii", "Martii", "Aprilis", "Maii", "Iunii", "Iulii", "Augusti", "Septembris", "Octobris", "Novembris", "Decembris"],
  el: ["Ιανουαρίου", "Φεβρουαρίου", "Μαρτίου", "Απριλίου", "Μαΐου", "Ιουνίου", "Ιουλίου", "Αυγούστου", "Σεπτεμβρίου", "Οκτωβρίου", "Νοεμβρίου", "Δεκεμβρίου"],
  da: ["januar", "februar", "marts", "april", "maj", "juni", "juli", "august", "september", "oktober", "november", "december"],
  is: ["janúar", "febrúar", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "september", "október", "nóvember", "desember"],
  no: ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"],
  ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
  chr: ["ᎤᏃᎸᏔᏅ", "ᎧᎦᎵ", "ᎠᏅᏱ", "ᎧᏬᏂ", "ᎠᏂᏍᎬᏘ", "ᏕᎭᎷᏱ", "ᎫᏰᏉᏂ", "ᎦᎶᏂ", "ᏚᎵᏍᏗ", "ᏚᏂᏅᏗ", "ᏄᏓᏕᏆ", "ᎥᏍᎩᏱ"],
};
/** le mois seul, devant une année (« grudzień 2026 », « joulukuu 2026 ») */
const MOIS_SEUL: Record<Autre, string[]> = {
  ...MOIS_A,
  pl: ["styczeń", "luty", "marzec", "kwiecień", "maj", "czerwiec", "lipiec", "sierpień", "wrzesień", "październik", "listopad", "grudzień"],
  fi: ["tammikuu", "helmikuu", "maaliskuu", "huhtikuu", "toukokuu", "kesäkuu", "heinäkuu", "elokuu", "syyskuu", "lokakuu", "marraskuu", "joulukuu"],
  la: ["Ianuarius", "Februarius", "Martius", "Aprilis", "Maius", "Iunius", "Iulius", "Augustus", "September", "October", "November", "December"],
  el: ["Ιανουάριος", "Φεβρουάριος", "Μάρτιος", "Απρίλιος", "Μάιος", "Ιούνιος", "Ιούλιος", "Αύγουστος", "Σεπτέμβριος", "Οκτώβριος", "Νοέμβριος", "Δεκέμβριος"],
  ru: ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"],
};
const ABREGES = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const POINT: Record<Autre, string> = { en: "", pl: "", fi: ".", lb: ".", ga: "", la: "", el: "", da: ".", is: ".", no: ".", ru: "", chr: "" };

const cle = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, " ")
    .replace(/\d+/g, "#")
    .trim();

type Traductions = Record<LangueEtrangere, string>;
const TABLE = new Map<string, Traductions>();
const poser = (fr: string, t: Traductions) => TABLE.set(cle(fr), t);
LIGNES.forEach(([fr, de, sv, br], i) => {
  const t = { de, sv, br } as Traductions;
  for (const l of Object.keys(AUTRES) as Autre[]) t[l] = AUTRES[l][i] ?? de;
  poser(fr, t);
});
// les textes ajoutés ensuite (lib/langues/supplement.ts) : une ligne « français | de | sv | … | ru »
// (le cherokee a son propre fichier, « français | ᏣᎳᎩ » : lib/langues/chr-supplement.ts ; sans lui, l'anglais)
const SUP_LANGUES = LANGUES_ETRANGERES.filter((l) => l !== "chr");
const CHR_SUP = new Map<string, string>();
for (const ligne of CHR_SUPPLEMENT.split("\n")) {
  const c = ligne.split(" | ").map((x) => x.trim());
  if (c.length === 2) CHR_SUP.set(cle(c[0]!), c[1]!.replace(/\d+/g, "#"));
}
for (const ligne of SUPPLEMENT.split("\n")) {
  const c = ligne.split(" | ").map((x) => x.trim());
  if (c.length !== SUP_LANGUES.length + 1) continue;
  if (TABLE.has(cle(c[0]!))) continue;
  const t = {} as Traductions;
  SUP_LANGUES.forEach((l, k) => (t[l] = c[k + 1]!.replace(/\d+/g, "#")));
  t.chr = CHR_SUP.get(cle(c[0]!)) ?? t.en;
  poser(c[0]!, t);
}
if (process.env.NODE_ENV !== "production") {
  for (const l of Object.keys(AUTRES) as Autre[]) if (AUTRES[l].length !== LIGNES.length) console.warn(`traductions : ${l} a ${AUTRES[l].length} lignes au lieu de ${LIGNES.length}`);
}
// Dates : « 24 novembre 2026 », « 3 juin »…
MOIS.forEach(([fr, de, sv, br], i) => {
  const a = (f: (l: Autre) => string) => Object.fromEntries((Object.keys(AUTRES) as Autre[]).map((l) => [l, f(l)])) as Record<Autre, string>;
  poser(`# ${fr} #`, { de: `#. ${de} #`, sv: `# ${sv} #`, br: `# a viz ${br} #`, ...a((l) => `#${POINT[l]} ${MOIS_A[l][i]} #`) });
  poser(`# ${fr}`, { de: `#. ${de}`, sv: `# ${sv}`, br: `# a viz ${br}`, ...a((l) => `#${POINT[l]} ${MOIS_A[l][i]}`) });
  poser(`${fr} #`, { de: `${de} #`, sv: `${sv} #`, br: `${br} #`, ...a((l) => `${MOIS_SEUL[l][i]} #`) });
  // la date abrégée (« 3 déc. 2026 ») : le mois s'écrit en entier dans les autres langues
  const court = ABREGES[i]!;
  if (court !== fr) poser(`# ${court} #`, { de: `#. ${de} #`, sv: `# ${sv} #`, br: `# a viz ${br} #`, ...a((l) => `#${POINT[l]} ${MOIS_A[l][i]} #`) });
});

function casse(source: string, traduit: string) {
  const lettres = source.replace(/[^A-Za-zÀ-ÿ]/g, "");
  if (lettres && lettres === lettres.toUpperCase()) return traduit.toUpperCase();
  // le syllabaire cherokee s'écrit en « capitales » : on ne le passe jamais en minuscules (peu de polices les ont)
  if (lettres && lettres === lettres.toLowerCase()) return /[\u13A0-\u13FF]/.test(traduit) ? traduit : traduit.toLowerCase();
  return traduit;
}

function chercher(texte: string, l: LangueEtrangere): string | null {
  const t = TABLE.get(cle(texte));
  if (!t) return null;
  const nombres = texte.match(/\d+/g) ?? [];
  let k = 0;
  return casse(texte, t[l].replace(/#/g, () => nombres[k++] ?? "#"));
}

const NOMS_JOURS = JOURS.map(([fr]) => fr);
const NOMS_MOIS = MOIS.map(([fr]) => fr);
const RANG3: Record<"de" | "sv" | "br", 1 | 2 | 3> = { de: 1, sv: 2, br: 3 };
const GUILLEMETS: Record<LangueEtrangere, [string, string]> = {
  de: ["„", "“"], sv: ["”", "”"], br: ["« ", " »"], en: ["“", "”"], pl: ["„", "”"], fi: ["”", "”"], lb: ["„", "“"], ga: ["“", "”"],
  la: ["«", "»"], el: ["«", "»"], da: ["“", "”"], is: ["„", "“"], no: ["«", "»"], ru: ["«", "»"], chr: ["“", "”"],
};
const COASSEES: Record<LangueEtrangere, string> = {
  de: "am meisten gequakt", sv: "mest kväkta", br: "ar re gragetañ", en: "most croaked", pl: "najczęściej rechotane", fi: "eniten kurnutetut", lb: "am meeschte gequaakt", ga: "is mó grágaíl",
  la: "maxime coaxatae", el: "οι πιο κοασμένες", da: "mest kvækkede", is: "mest kvökuð", no: "mest kvekket", ru: "самые расквакавшиеся", chr: "ᎤᏣᏘ ᏚᎾᏬᏂᏒ",
};

/** « mardi 24 novembre » → « Dienstag, 24. November » ; « // X · les plus coassées » → catégorie traduite. */
function special(coeur: string, l: LangueEtrangere): string | null {
  const d = /^(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche) (\d{1,2}) ([a-zéû]+)$/i.exec(coeur);
  if (d) {
    const ij = NOMS_JOURS.indexOf(d[1]!.toLowerCase());
    const im = NOMS_MOIS.indexOf(d[3]!.toLowerCase());
    if (ij >= 0 && im >= 0) {
      let r: string;
      if (l === "de" || l === "sv" || l === "br") {
        const j = JOURS[ij]![RANG3[l]];
        const m = MOIS[im]![RANG3[l]];
        r = l === "de" ? `${j}, ${d[2]}. ${m}` : l === "sv" ? `${j} ${d[2]} ${m}` : `${j} ${d[2]} a viz ${m}`;
      } else {
        const j = JOURS_A[l][ij];
        const m = MOIS_A[l][im];
        r = l === "pl" || l === "lb" ? `${j}, ${d[2]}${POINT[l]} ${m}` : `${j} ${d[2]}${POINT[l]} ${m}`;
      }
      return casse(coeur, r);
    }
  }
  const g = /^«\s*([\s\S]+?)\s*»$/.exec(coeur);
  if (g) {
    const t = chercher(g[1]!, l);
    if (t) return GUILLEMETS[l][0] + t + GUILLEMETS[l][1];
  }
  const c = /^\/\/ (.+) · les plus coassées$/i.exec(coeur);
  if (c) {
    const cat = chercher(c[1]!, l) ?? c[1]!;
    return casse(coeur, `// ${cat} · ${COASSEES[l]}`);
  }
  return null;
}

/** Traduit un texte affiché ; s'il n'est pas dans le dictionnaire, il reste tel quel. */
export function traduire(source: string, l: LangueEtrangere): string {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(source);
  if (!m) return source;
  const [, avant, coeur, apres] = m;
  if (!/[A-Za-zÀ-ÿ]{2}/.test(coeur!)) return source;
  let r = special(coeur!, l) ?? chercher(coeur!, l);
  if (r === null) {
    // « // 01 · CITATIONS », « 02 · EXPLORER » : on garde le préfixe et on traduit le reste
    const p = /^((?:\/\/\s*)?(?:\d+\s*(?:[·—–]\s*)?)?)(.+)$/.exec(coeur!);
    if (p && p[1]) {
      const reste = chercher(p[2]!, l);
      if (reste !== null) r = p[1] + reste;
    }
  }
  if (r === null && (coeur!.length > 30 || (coeur!.endsWith("…") && coeur!.length >= 10))) {
    // texte coupé à l'affichage (avec ou sans « … ») : on traduit le texte entier puis on le recoupe
    const debut = cle(coeur!.replace(/…$/, ""));
    for (const [k, t] of TABLE) {
      if (k.startsWith(debut)) {
        r = casse(coeur!, t[l]).slice(0, Math.max(10, coeur!.replace(/…$/, "").length)).trimEnd() + "…";
        break;
      }
    }
  }
  return r === null ? source : avant + r + apres;
}
