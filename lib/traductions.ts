/**
 * Les langues du site en plus du français et du Tavissiv : allemand, suédois, breton.
 * Chaque ligne : [français, Deutsch, svenska, brezhoneg]. Les nombres s'écrivent « # » :
 * ils sont repris tels quels à leur place (dates, comptes à rebours, versions…).
 * Les majuscules suivent le texte affiché : un titre en capitales reste en capitales.
 */

export type LangueEtrangere = "de" | "sv" | "br";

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
];


// Dates : « 24 novembre 2026 », « 3 juin »…
for (const [fr, de, sv, br] of MOIS) {
  LIGNES.push([`# ${fr} #`, `#. ${de} #`, `# ${sv} #`, `# a viz ${br} #`]);
  LIGNES.push([`# ${fr}`, `#. ${de}`, `# ${sv}`, `# a viz ${br}`]);
  LIGNES.push([`${fr} #`, `${de} #`, `${sv} #`, `${br} #`]);
}

const cle = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, " ")
    .replace(/\d+/g, "#")
    .trim();

const TABLE = new Map<string, [string, string, string]>();
for (const [fr, de, sv, br] of LIGNES) TABLE.set(cle(fr), [de, sv, br]);
const RANG: Record<LangueEtrangere, 0 | 1 | 2> = { de: 0, sv: 1, br: 2 };

function casse(source: string, traduit: string) {
  const lettres = source.replace(/[^A-Za-zÀ-ÿ]/g, "");
  if (lettres && lettres === lettres.toUpperCase()) return traduit.toUpperCase();
  if (lettres && lettres === lettres.toLowerCase()) return traduit.toLowerCase();
  return traduit;
}

function chercher(texte: string, l: LangueEtrangere): string | null {
  const t = TABLE.get(cle(texte));
  if (!t) return null;
  const nombres = texte.match(/\d+/g) ?? [];
  let k = 0;
  return casse(texte, t[RANG[l]].replace(/#/g, () => nombres[k++] ?? "#"));
}

const JOUR = new Map(JOURS.map(([fr, ...t]) => [fr, t as [string, string, string]]));
const MOI = new Map(MOIS.map(([fr, ...t]) => [fr, t as [string, string, string]]));

/** « mardi 24 novembre » → « Dienstag, 24. November » ; « // X · les plus coassées » → catégorie traduite. */
function special(coeur: string, l: LangueEtrangere): string | null {
  const d = /^(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche) (\d{1,2}) ([a-zéû]+)$/i.exec(coeur);
  if (d) {
    const j = JOUR.get(d[1]!.toLowerCase());
    const m = MOI.get(d[3]!.toLowerCase());
    if (j && m) {
      const i = RANG[l];
      const r = l === "de" ? `${j[i]}, ${d[2]}. ${m[i]}` : l === "sv" ? `${j[i]} ${d[2]} ${m[i]}` : `${j[i]} ${d[2]} a viz ${m[i]}`;
      return casse(coeur, r);
    }
  }
  const g = /^«\s*([\s\S]+?)\s*»$/.exec(coeur);
  if (g) {
    const t = chercher(g[1]!, l);
    if (t) return l === "de" ? `„${t}“` : l === "sv" ? `”${t}”` : `« ${t} »`;
  }
  const c = /^\/\/ (.+) · les plus coassées$/i.exec(coeur);
  if (c) {
    const cat = chercher(c[1]!, l) ?? c[1]!;
    const fin = { de: "am meisten gequakt", sv: "mest kväkta", br: "ar re gragetañ" }[l];
    return casse(coeur, `// ${cat} · ${fin}`);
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
    const p = /^((?:\/\/\s*)?(?:\d+\s*(?:·\s*)?)?)(.+)$/.exec(coeur!);
    if (p && p[1]) {
      const reste = chercher(p[2]!, l);
      if (reste !== null) r = p[1] + reste;
    }
  }
  if (r === null && coeur!.length > 30) {
    // texte coupé à l'affichage (avec ou sans « … ») : on traduit le texte entier puis on le recoupe
    const debut = cle(coeur!.replace(/…$/, ""));
    for (const [k, t] of TABLE) {
      if (k.startsWith(debut)) {
        r = casse(coeur!, t[RANG[l]]).slice(0, Math.max(10, coeur!.replace(/…$/, "").length)).trimEnd() + "…";
        break;
      }
    }
  }
  return r === null ? source : avant + r + apres;
}
