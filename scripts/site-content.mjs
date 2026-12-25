export const albums=[
  {id:'exterieur',label:'Exterieur',description:'Buitenkant, lak, velgen en carrosserie',image:'assets/front.webp'},
  {id:'interieur',label:'Interieur',description:'Dashboard, stoelen en binnenkant',image:'assets/interior.webp'},
  {id:'techniek',label:'Techniek',description:'Motor, onderdelen en mechaniek',image:'assets/engine.webp'},
  {id:'restauratie',label:'Restauratie',description:'Werk in uitvoering en voortgang',image:'assets/film-180.webp'},
  {id:'op-de-weg',label:'Op de weg',description:'Ritten, bijeenkomsten en uitjes',image:'assets/hero.webp'},
  {id:'heinz',label:'Heinz & werkplaats',description:'Persoonlijke herinneringen en vakmanschap',image:'assets/portrait.webp'},
  {id:'overig',label:'Overige herinneringen',description:'Alles wat niet in een ander album hoort',image:'assets/story-detail.webp'}
];
export const slots=[
  {id:'hero',label:'Grote Opel GT',description:'Liggende foto zonder zichtbaar kenteken',image:'assets/hero-car.webp'},
  {id:'heinz',label:'Portret Heinz',description:'Staande portretfoto',image:'assets/portrait.webp'},
  {id:'detail',label:'Detail bij Heinz',description:'Werk, handen of gereedschap',image:'assets/story-detail.webp'},
  {id:'exterieur',label:'Exterieur',description:'Hoofdbeeld bij de buitenkant',image:'assets/front.webp',album:'exterieur'},
  {id:'interieur',label:'Interieur',description:'Hoofdbeeld bij de binnenkant',image:'assets/interior.webp',album:'interieur'},
  {id:'techniek',label:'Techniek',description:'Hoofdbeeld bij de motorruimte',image:'assets/engine.webp',album:'techniek'},
  {id:'filmcover',label:'Film & weg',description:'Voorvertoningsfoto van de documentaire',image:'assets/hero.webp'}
];
export const textFields=[
  ['heroEyebrow','Startpagina','Regel boven de titel',60],['heroTitle1','Startpagina','Titel — eerste regel',12],['heroTitle2','Startpagina','Titel — tweede regel',8],['heroTagline','Startpagina','Ondertitel',60],['heroDescription','Startpagina','Korte introductie',240],['carName','Startpagina','Naam auto',35],['carYear','Startpagina','Bouwjaar',8],['ownerName','Startpagina','Naam eigenaar',40],
  ['storyEyebrow','Het verhaal','Regel boven de titel',55],['storyTitle1','Het verhaal','Titel — eerste regel',35],['storyTitle2','Het verhaal','Titel — tweede regel',35],['storyTitle3','Het verhaal','Titel — cursief',35],['storyLead','Het verhaal','Introductie',260],['storyParagraph1','Het verhaal','Alinea 1',800],['storyParagraph2','Het verhaal','Alinea 2',800],['experience','Het verhaal','Jaren ervaring (getal)',8],['experienceLabel','Het verhaal','Ervaring omschrijving',80],
  ['opelEyebrow','De Opel GT','Regel boven de titel',55],['opelTitle','De Opel GT','Titel',45],['opelDescription','De Opel GT','Introductie',380],['exteriorSubtitle','De Opel GT','Tekst bij exterieur',90],['interiorSubtitle','De Opel GT','Tekst bij interieur',90],['engineSubtitle','De Opel GT','Tekst bij techniek',90],
  ['driveEyebrow','Op de weg','Regel boven de titel',55],['driveTitle1','Op de weg','Titel — eerste regel',40],['driveTitle2','Op de weg','Titel — tweede regel',30],['driveTitle3','Op de weg','Titel — cursief',40],
  ['filmEyebrow','Documentaire','Regel boven de titel',55],['filmTitle','Documentaire','Titel',60],['filmDescription','Documentaire','Omschrijving',380],['filmOverlay','Documentaire','Tekst op de filmomslag',80],
  ['archiveEyebrow','Archief','Regel boven de titel',55],['archiveTitle','Archief','Titel',55],['archiveDescription','Archief','Introductie',380],['footerText','Afsluiting','Afsluitende tekst',240],['footerGift','Afsluiting','Kleine afsluitregel',80]
].map(([id,group,label,max])=>({id,group,label,max}));
export const visibilityFields=[
  {id:'story',label:'Het persoonlijke verhaal'},
  {id:'opel',label:'De Opel GT en categorieën'},
  {id:'drive',label:'Het wegfragment'},
  {id:'film',label:'De documentaire'},
  {id:'archive',label:'Het foto- en videoarchief'},
  {id:'stills',label:'De 15 filmstills'},
  {id:'production',label:'Het productiearchief (65 beelden)'}
];
