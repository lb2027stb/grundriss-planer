'use strict';
/* ======================= Konstanten ======================= */
const STORE='grundriss-planer-v1';
const PALETTE=['#fde68a','#bfdbfe','#bbf7d0','#fecaca','#ddd6fe','#fbcfe8','#c7d2fe','#fed7aa','#a5f3fc','#e5e7eb'];
const ROOM_NAMES=['Wohnzimmer','Esszimmer','Wohnen/Essen','Küche','Schlafzimmer','Kinderzimmer','Arbeitszimmer','Gästezimmer','Bad','Duschbad','Gäste-WC','Flur','Diele','Abstellraum','Hauswirtschaftsraum','Ankleide','Speisekammer','Balkon','Terrasse','Loggia','Wintergarten','Keller','Heizungsraum','Garage','Dachboden','Treppenhaus'];
const WALL_TYPES=[[36.5,'Außenwand 36,5 cm'],[30,'Außenwand 30 cm'],[24,'Tragende Innenwand 24 cm'],[17.5,'Innenwand 17,5 cm'],[11.5,'Trennwand 11,5 cm'],[10,'Trockenbau 10 cm']];
const DOOR_W=[[63.5,'63,5 cm'],[76,'76 cm'],[88.5,'88,5 cm (Standard)'],[101,'101 cm (Haustür)'],[126,'126 cm (zweiflügelig)']];
const WIN_W=[[60,'60 cm'],[80,'80 cm'],[100,'100 cm'],[120,'120 cm'],[150,'150 cm'],[200,'200 cm'],[250,'250 cm (Terrassentür)']];
const FACTORS=[[100,'100 % – voll (Raumhöhe ≥ 2 m)'],[50,'50 % – Raumhöhe 1–2 m / Wintergarten unbeheizt'],[25,'25 % – Balkon, Terrasse, Loggia'],[0,'0 % – nicht anrechenbar (Keller, Garage …)']];
const ROOF_TYPES=[['none','Kein Dach'],['gable','Satteldach'],['shed','Pultdach'],['flat','Flachdach']];
const OPEN_NAMES={door:'Tür',window:'Fenster',opening:'Durchgang'};
const CAT=[
 {g:'Wohnen',items:[['sofa','Sofa',220,90],['sofa_l','Ecksofa',260,180],['sessel','Sessel',80,80],['couchtisch','Couchtisch',110,60],['tv','TV-Board',180,45],['regal','Regal',100,35],['pflanze','Pflanze',50,50],['kamin','Kamin / Ofen',80,55],['garderobe','Garderobe',120,40]]},
 {g:'Essen',items:[['essgruppe','Essgruppe',180,170],['tisch','Tisch',140,80],['tisch_rund','Runder Tisch',110,110],['stuhl','Stuhl',45,50]]},
 {g:'Schlafen',items:[['bett2','Doppelbett',180,200],['bett1','Einzelbett',90,200],['nachttisch','Nachttisch',45,40],['schrank','Kleiderschrank',200,60],['kommode','Kommode',120,45]]},
 {g:'Küche',items:[['kuechenzeile','Küchenzeile',280,60],['herd','Herd',60,60],['spuele','Spüle',80,60],['spuelmaschine','Spülmaschine',60,60],['kuehlschrank','Kühlschrank',60,65],['insel','Kochinsel',180,90]]},
 {g:'Bad',items:[['wc','WC',38,60],['bidet','Bidet',38,55],['waschbecken','Waschbecken',60,45],['doppelwt','Doppelwaschtisch',140,50],['dusche','Dusche',90,90],['badewanne','Badewanne',170,75],['waschmaschine','Waschmaschine',60,60],['trockner','Trockner',60,60]]},
 {g:'Heizung & Elektro',items:[['heizkoerper','Heizkörper',100,12],['steckdose','Steckdose',20,20],['schalter','Lichtschalter',20,20],['leuchte','Deckenleuchte',30,30],['lan','Netzwerkdose',20,20],['rauchmelder','Rauchmelder',24,24]]},
 {g:'Arbeiten & Sonstiges',items:[['schreibtisch','Schreibtisch',140,70],['buerostuhl','Bürostuhl',60,60],['treppe','Treppe',100,300],['auto','Auto',180,450],['kasten','Objekt (frei)',100,100]]}
];
const KIND={}; CAT.forEach(c=>c.items.forEach(([k,n,w,h])=>KIND[k]={name:n,w,h}));
// Standard-Höhe über Boden (cm) für Objekte, die nicht auf dem Boden stehen
const Z0={heizkoerper:15,steckdose:30,schalter:105,lan:30,leuchte:240,rauchmelder:245};
// Elektro-Symbole: im Plan als Symbol, in 3D nicht dargestellt
const SYMBOL_KINDS=new Set(['steckdose','schalter','leuchte','lan','rauchmelder']);
const H3={kamin:110,garderobe:180,spuelmaschine:85,bidet:40,doppelwt:85,trockner:85,heizkoerper:60,steckdose:8,schalter:8,leuchte:10,lan:8,rauchmelder:5,sofa:85,sofa_l:85,sessel:85,couchtisch:45,tv:50,regal:200,pflanze:120,essgruppe:75,tisch:75,tisch_rund:75,stuhl:90,bett2:90,bett1:90,nachttisch:55,schrank:220,kommode:85,kuechenzeile:90,herd:90,spuele:90,kuehlschrank:180,insel:90,wc:80,waschbecken:85,dusche:200,badewanne:58,waschmaschine:85,schreibtisch:75,buerostuhl:100,treppe:270,auto:150,kasten:100};
const ICON={
 new:'M6 3h8l4 4v14H6z M14 3v4h4', proj:'M3 6h7l2 2h9v11H3z M3 10h18', csv:'M4 4h16v16H4z M4 9h16 M4 14h16 M10 9v11', tbl:'M3 5h18v14H3z M3 10h18 M3 14.5h18 M8 5v14 M8 10h0', open:'M3 7h6l2 2h10v10H3z', save:'M5 3h12l2 2v16H5z M8 3v5h8V3 M8 21v-7h8v7',
 undo:'M9 14L4 9l5-5 M4 9h11a5 5 0 010 10h-4', redo:'M15 14l5-5-5-5 M20 9H9a5 5 0 000 10h4',
 fit:'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5', zin:'M11 4a7 7 0 110 14 7 7 0 010-14z M20 20l-4-4 M11 8v6 M8 11h6', zout:'M11 4a7 7 0 110 14 7 7 0 010-14z M20 20l-4-4 M8 11h6',
 png:'M4 5h16v14H4z M4 16l5-5 4 4 3-3 4 4 M15.5 7.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3z', svg:'M8 6l-5 6 5 6 M16 6l5 6-5 6',
 print:'M7 9V3h10v6 M7 17H4v-6a2 2 0 012-2h12a2 2 0 012 2v6h-3 M7 14h10v7H7z', help:'M12 3a9 9 0 110 18 9 9 0 010-18z M9.5 9.5a2.5 2.5 0 115 0c0 1.8-2.5 2-2.5 4 M12 17v.5',
 select:'M5 3l14 7-6 1.8L10 19z', wall:'M3 9h18v6H3z M7 9l-4 4 M12 9l-6 6 M17 9l-6 6 M21 10l-5 5',
 room:'M4 4h16v16H4z M4 13h7 M11 13v7 M14 8h3', door:'M3 20h18 M6 20V6 M6 6a14 14 0 0114 14', window:'M3 9h18v6H3z M3 12h18 M8 9v6 M16 9v6',
 opening:'M2 9h6v6H2z M16 9h6v6h-6z', furn:'M4 11V8a2 2 0 012-2h12a2 2 0 012 2v3 M3 11h18v6H3z M5 17v2 M19 17v2',
 dim:'M3 12h18 M3 8v8 M21 8v8 M6 10l-3 2 3 2 M18 10l3 2-3 2', text:'M5 6V4h14v2 M12 4v16 M9 20h6', erase:'M15 4l5 5-10 10H5v-5z M10 9l5 5 M10 20h10',
 more:'M4.5 12a1.5 1.5 0 103 0 1.5 1.5 0 00-3 0 M10.5 12a1.5 1.5 0 103 0 1.5 1.5 0 00-3 0 M16.5 12a1.5 1.5 0 103 0 1.5 1.5 0 00-3 0',
 sheet:'M4 6h16 M4 12h16 M4 18h10', trash:'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13', rotate:'M20 12a8 8 0 11-2.3-5.6 M20 4v5h-5', copy:'M8 8h12v12H8z M4 16V4h12', close:'M6 6l12 12 M18 6L6 18'
};
const TOOLS=[
 ['select','Auswahl','V'],null,['wall','Wand','W'],['room','Raum','R'],null,['door','Tür','T'],['window','Fenster','F'],['opening','Durchgang','O'],null,
 ['furn','Möbel','K'],['dim','Maß','M'],['text','Text','B'],null,['erase','Radierer','L']
];
const HINTS={
 select:'Klicken = auswählen · <b>Strg+Klick / Rahmen ziehen</b> = mehrere · Pfeiltasten = Punkt/Auswahl verschieben · rechte Maustaste = Ansicht verschieben',
 wall:'Punkte anklicken · <b>Länge eintippen + Enter</b> · Doppelklick / Esc = fertig · Shift = freier Winkel',
 room:'<b>In geschlossene Wände klicken</b> = Raum erkennen · oder Rechteck aufziehen',
 door:'Auf eine Wand klicken · Anschlag &amp; Richtung folgen der Maus',
 window:'Auf eine Wand klicken, um ein Fenster einzusetzen',
 opening:'Auf eine Wand klicken, um einen Durchgang (ohne Tür) einzusetzen',
 dim:'Anfangs- und Endpunkt anklicken',
 text:'Auf den Plan klicken, um eine Beschriftung zu setzen',
 erase:'Auf ein Element klicken, um es zu löschen',
 place:'Klicken = platzieren · <b>E</b> = drehen · Shift+Klick = mehrfach · Esc = abbrechen',
 calib:'Zwei Punkte auf dem Vorlagenbild anklicken, deren Abstand Sie kennen'
};
const HINTS_T={
 select:'Tippen = auswählen · Ziehen = verschieben · 2 Finger = Ansicht · <b>Mehrfachauswahl</b>: antippen oder Rahmen ziehen',
 wall:'Finger aufsetzen, ausrichten, <b>loslassen = Punkt</b> · oder Länge eingeben + Richtung',
 room:'<b>In geschlossene Wände tippen</b> = Raum erkennen · oder Rechteck ziehen',
 door:'Auf eine Wand tippen – beim Loslassen wird die Tür gesetzt',
 window:'Auf eine Wand tippen – beim Loslassen wird das Fenster gesetzt',
 opening:'Auf eine Wand tippen – beim Loslassen wird der Durchgang gesetzt',
 dim:'Anfangs- und Endpunkt antippen', text:'Auf den Plan tippen, um eine Beschriftung zu setzen',
 erase:'Element antippen, um es zu löschen', place:'Auf den Plan tippen, um das Möbel zu platzieren',
 calib:'Zwei Punkte einer bekannten Strecke auf der Vorlage antippen'
};

