export const albums=[
  {id:'bezichtiging',label:'Bezichtiging – 2025',year:'2025',description:'De eerste kennismaking met de Opel GT.',field:'exteriorSubtitle',legacy:'exterieur'},
  {id:'aankoop-transport',label:'Aankoop & transport – 2025',year:'2025',description:'De aankoop en het ophalen van de auto.',field:'interiorSubtitle',legacy:'interieur'},
  {id:'het-begin',label:'Het begin – 2026',year:'2026',description:'Reinigen, poetsen en de eerste werkzaamheden.',field:'engineSubtitle',legacy:'techniek'},
  {id:'motorherstel',label:'Het herstellen van de motor',description:'Werkzaamheden aan de motor.',field:'motorSubtitle',legacy:'restauratie'},
  {id:'laswerk',label:'Het laswerk',description:'Werkzaamheden aan de carrosserie.',field:'weldSubtitle',legacy:'heinz'},
  {id:'kabelboom',label:'De kabelboom',description:'De elektrische bedrading van de GT.',field:'wiringSubtitle',legacy:'op-de-weg'},
  {id:'diverse-werkzaamheden',label:'Diverse werkzaamheden',description:'Onderdelen, details en overige werkzaamheden.',field:'miscSubtitle',legacy:'overig'}
];
export const slots=[
  {id:'hero',label:'Grote Opel GT',description:'De gekozen frontfoto van Heinz, zonder zichtbaar kenteken',image:'assets/hero-car.webp'},
  {id:'heinz',label:'Portret Heinz',description:'Staande portretfoto',image:'assets/portrait.webp'},
  {id:'detail',label:'Detail bij Heinz',description:'Werk, handen of gereedschap',image:'assets/story-detail.webp'},
  ...albums.map(a=>({id:a.id,label:a.label,description:'Omslagfoto van dit restauratiehoofdstuk',image:null,album:a.id,legacy:['exterieur','interieur','techniek'].includes(a.legacy)?a.legacy:null})),
  {id:'filmcover',label:'Film & weg',description:'Voorvertoningsfoto van de documentaire',image:'assets/hero.webp'}
];
export const textFields=[
  ['heroEyebrow','Startpagina','Regel boven de titel',60],['heroTitle1','Startpagina','Titel — eerste regel',12],['heroTitle2','Startpagina','Titel — tweede regel',8],['heroTagline','Startpagina','Ondertitel',60],['heroDescription','Startpagina','Korte introductie',240],['carName','Startpagina','Naam auto',35],['carYear','Startpagina','Bouwjaar',8],['ownerName','Startpagina','Naam eigenaar',40],
  ['storyEyebrow','Het verhaal','Regel boven de titel',55],['storyTitle1','Het verhaal','Titel — eerste regel',35],['storyTitle2','Het verhaal','Titel — tweede regel',35],['storyTitle3','Het verhaal','Titel — cursief',35],['storyLead','Het verhaal','Introductie',260],['storyParagraph1','Het verhaal','Alinea 1',800],['storyParagraph2','Het verhaal','Alinea 2',800],['experience','Het verhaal','Jaren ervaring (getal)',8],['experienceLabel','Het verhaal','Ervaring omschrijving',80],
  ['opelEyebrow','De Opel GT','Regel boven de titel',55],['opelTitle','De Opel GT','Titel',45],['opelDescription','De Opel GT','Introductie',380],...albums.map(a=>[a.field,'Restauratiejournaal','Tekst bij '+a.label,180]),
  ['driveEyebrow','Op de weg','Regel boven de titel',55],['driveTitle1','Op de weg','Titel — eerste regel',40],['driveTitle2','Op de weg','Titel — tweede regel',30],['driveTitle3','Op de weg','Titel — cursief',40],
  ['filmEyebrow','Documentaire','Regel boven de titel',55],['filmTitle','Documentaire','Titel',60],['filmDescription','Documentaire','Omschrijving',380],['filmOverlay','Documentaire','Tekst op de filmomslag',80],
  ['archiveEyebrow','Archief','Regel boven de titel',55],['archiveTitle','Archief','Titel',55],['archiveDescription','Archief','Introductie',380],['footerText','Afsluiting','Afsluitende tekst',240],['footerGift','Afsluiting','Kleine afsluitregel',80]
].map(([id,group,label,max])=>({id,group,label,max}));
export const visibilityFields=[
  {id:'story',label:'Het persoonlijke verhaal'},
  {id:'opel',label:'Restauratiejournaal en hoofdstukken'},
  {id:'drive',label:'Het wegfragment'},
  {id:'film',label:'De documentaire'},
  {id:'archive',label:'Het foto- en videoarchief'},
  {id:'stills',label:'De 15 filmstills'},
  {id:'production',label:'Het productiearchief (65 beelden)'}
];
