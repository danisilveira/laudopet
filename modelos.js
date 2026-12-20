/* ===================== MODELOS (texto normal + alterações) ===================== */
const V='([\\d,]+|__)';
const M=(id,label,pre,suf,o={})=>({id,label,re:new RegExp('('+pre+')'+V+'('+suf+')','i'),...o});
const W='[^\\s(]+';

const CAO=[
 {k:'fig',label:'Fígado',imp:'Imagens hepática sugerem',text:'Em topografia habitual, dimensões preservadas e bordos afilados, contornos e margens definidos, superfície lisa, ecogenicidade mantida e ecotextura homogênea. Arquitetura vascular de calibre e trajetos preservados. Sem alterações em vias biliares intra e extra-hepáticas.',
  chips:[{id:'meg',label:'Hepatomegalia',reps:[['dimensões preservadas e bordos afilados','dimensões aumentadas e bordos arredondados']],imp:'Hepatomegalia'},
   {id:'eca',label:'Ecogenicidade aumentada',reps:[['ecogenicidade mantida','ecogenicidade aumentada']],imp:'Hepatopatia vacuolar/Infiltrado gorduroso hepático'},
   {id:'ecr',label:'Ecogenicidade reduzida',reps:[['ecogenicidade mantida','ecogenicidade reduzida']],imp:'Hepatopatia aguda/Toxemia hepática'},
   {id:'nod',label:'Áreas nodulares',reps:[['ecotextura homogênea','ecotextura heterogênea, devido a presença de pequenas áreas de aspecto nodulares, de contornos pouco definidos e regulares, hipoecogênicas e homogêneas, em topografia de lobo __ hepático']],imp:'Alteração infiltrativa hepática'},
   {id:'cro',label:'Hepatopatia crônica',reps:[],imp:'Hepatopatia crônica'}]},
 {k:'vb',label:'Vesícula biliar',imp:'Imagens de VB sugerem',text:'Normodistendida, formato piriforme, parede fina (__cm) e regular, repleta por conteúdo anecogênico. Não há evidências ultrassonográficas de alterações em ductos biliares.',
  ms:[M('parede','Parede','parede '+W+' \\(','\\s?cm\\)')],
  chips:[{id:'lmd',label:'Lama discreta',reps:[['repleta por conteúdo anecogênico.','repleta por conteúdo anecogênico, com presença de discreta quantidade de material ecogênico amorfo.']],imp:'Lama biliar em discreta quantidade'},
   {id:'lmm',label:'Lama moderada',reps:[['repleta por conteúdo anecogênico.','repleta por conteúdo anecogênico, com presença de moderada quantidade de material ecogênico amorfo.']],imp:'Lama biliar em moderada quantidade'},
   {id:'muc',label:'Mucocele',reps:[['repleta por conteúdo anecogênico.','preenchida por conteúdo predominantemente ecogênico amorfo, imóvel e estruturado, com estriações estendendo-se do centro em direção a periferia.']],imp:'Mucocele biliar'},
   {id:'pes',label:'Parede espessada',reps:[['parede fina','parede espessada']],imp:''}]},
 {k:'panc',label:'Pâncreas',imp:'Imagens pancreática sugerem',text:'Normoespessado, medindo aproximadamente __cm em lobo direito (N < 1,00 cm), contornos regulares, parênquima de ecogenicidade e ecotextura mantidas, nos segmentos passíveis de visibilização. Não há evidências de reatividade tecidual periférica.',
  ms:[M('esp','Espessura','aproximadamente ','\\s?cm',{max:1.0,ref:'< 1,00'})],
  chips:[{id:'agu',label:'Pancreatopatia aguda',reps:[['parênquima de ecogenicidade e ecotextura mantidas','parênquima de ecogenicidade reduzida e ecotextura mantidas'],['Não há evidências de reatividade tecidual periférica.','Presença de reatividade tecidual periférica.']],imp:'Pancreatopatia aguda, associada a reatividade tecidual adjacente'},
   {id:'ni',label:'Não individualizado',set:'Não individualizado neste exame, porém gordura adjacente sem alterações.',imp:''}]},
 {k:'est',label:'Estômago',imp:'Imagens gástrica sugerem',text:'Em topografia habitual, preenchido por conteúdo de padrão gasoso/mucoso, apresenta paredes normoespessas (__cm) e estratificação parietal preservada. Motilidade e progressão mantida durante esse exame.',
  ms:[M('parede','Parede','paredes '+W+' \\(','\\s?cm\\)')],
  chips:[{id:'vaz',label:'Esvaziamento completo',reps:[['preenchido por conteúdo de padrão gasoso/mucoso','esvaziamento completo gástrico']],imp:''},
   {id:'gas',label:'Conteúdo gasoso',reps:[['padrão gasoso/mucoso','padrão gasoso']],imp:''},
   {id:'hip',label:'Hipomotilidade',reps:[['Motilidade e progressão mantida','Motilidade e progressão reduzida']],imp:'Hipomotilidade gástrica'},
   {id:'esp',label:'Paredes espessadas',reps:[['paredes normoespessas','paredes espessadas']],imp:'Gastropatia/Processo inflamatório da mucosa'}]},
 {k:'alc',label:'Alças intestinais',imp:'Imagens intestinais sugerem',text:'Distribuição topográfica habitual nos segmentos passíveis de avaliação, preenchidas por conteúdo de padrão gasoso/mucoso, paredes normoespessas (duodeno __cm, jejuno __cm, cólon descendente __cm), estratificação parietal preservada, motilidade e progressão mantida durante esse exame. Cólon preenchido por conteúdo hiperecogênico produtor de sombreamento acústico posterior (fezes).',
  ms:[M('duo','Duodeno','duodeno ','\\s?cm'),M('jej','Jejuno','jejuno ','\\s?cm'),M('ca','Cólon asc.','cólon ascendente ','\\s?cm'),M('cd','Cólon desc.','cólon descendente ','\\s?cm')],
  chips:[{id:'hip',label:'Hipomotilidade',reps:[['motilidade e progressão mantida','motilidade e progressão reduzida']],imp:'Hipomotilidade intestinal'},
   {id:'esp',label:'Paredes espessadas',reps:[['paredes normoespessas','paredes espessadas']],imp:'Enteropatia/Processo inflamatório intestinal'},
   {id:'pas',label:'Fezes pastosas',reps:[['Cólon preenchido por conteúdo hiperecogênico produtor de sombreamento acústico posterior (fezes).','Cólon preenchido por conteúdo fecal pastoso.']],imp:''},
   {id:'cas',label:'+ cólon ascendente',reps:[[', cólon descendente ',', cólon ascendente __cm, cólon descendente ']],imp:''}]},
 {k:'baco',label:'Baço',imp:'Imagens esplênica sugerem',text:'Em topografia habitual, contornos e margens definidos, dimensões preservadas e bordos afilados, parênquima de ecotextura homogênea e ecogenicidade mantida. Arquitetura vascular de calibre e trajetos preservados.',
  chips:[{id:'meg',label:'Esplenomegalia',reps:[['dimensões preservadas','dimensões aumentadas']],imp:'Esplenomegalia'}]},
 {k:'rins',label:'Rins',imp:'Imagens renais sugerem',text:'Em topografias habituais, dimensões habituais (RE: __cm; RD: __cm), cápsulas preservadas, arquiteturas mantidas, boa relação e definição corticomedular, corticais normoespessas e ecogenicidade mantida. Sem evidências de dilatação de pelve e litíases.',
  ms:[M('re','RE','RE: ?','\\s?cm'),M('rd','RD','RD: ?','\\s?cm'),M('pe','Pelve RE','RE ','cm/'),M('pd','Pelve RD','RD ','cm\\)')],
  chips:[{id:'nef',label:'Nefropatia',reps:[['boa relação e definição corticomedular','boa relação e leve perda de definição corticomedular'],['ecogenicidade mantida','ecogenicidade aumentada']],imp:'Nefropatia/Cronicidade, associada a exames complementares'},
   {id:'min',label:'Mineralizações pélvicas',reps:[['. Sem evidências de dilatação de pelve e litíases.',', com presença de diminutas estruturas hiperecogênicas em recessos pélvicos renais bilaterais, formadoras de tênue sombreamento acústico posterior. Sem evidências de dilatação de pelve e litíases.']],imp:'Mineralizações em recessos pélvicos renais bilaterais'},
   {id:'pie',label:'Pielectasia',reps:[['Sem evidências de dilatação de pelve e litíases.','Pielectasia discreta bilateral (RE __cm/RD __cm). Sem evidências de litíases.']],imp:'Pielectasia discreta bilateral renal'}]},
 {k:'adr',label:'Adrenais',imp:'Imagens de adrenais sugerem',text:'Em topografia habitual, contornos regulares e dimensões habituais, parênquima homogêneo de ecogenicidade preservada. Adrenal esquerda medindo __cm de comprimento, __cm de polo caudal e __cm de polo cranial. Adrenal direita medindo __cm de comprimento, __cm de polo caudal e __cm de polo cranial.',
  ms:[M('ec','AE compr.','Adrenal esquerda medindo ','cm de comprimento'),M('eca','AE caudal','Adrenal esquerda medindo [\\d,_]+cm de comprimento, ','cm de polo caudal'),M('ecr','AE cranial','Adrenal esquerda medindo [^.]*?polo caudal e ','cm de polo cranial'),
      M('dc','AD compr.','Adrenal direita medindo ','cm de comprimento'),M('dca','AD caudal','Adrenal direita medindo [\\d,_]+cm de comprimento, ','cm de polo caudal'),M('dcr','AD cranial','Adrenal direita medindo [^.]*?polo caudal e ','cm de polo cranial')],
  chips:[{id:'meg',label:'Adrenomegalia',reps:[['dimensões habituais','dimensões aumentadas'],['parênquima homogêneo','parênquima heterogêneo']],imp:'Adrenomegalia/Hiperplasia das adrenais'},
   {id:'nod',label:'Nódulo',reps:[['de ecogenicidade preservada.','de ecogenicidade preservada, devido a presença de estrutura nodular de contornos definidos e regulares, hiperecogênica e homogênea, medindo cerca de __cm x __cm em polo __.']],imp:'Hiperplasia nodular/neoformação'}]},
 {k:'bex',label:'Bexiga urinária',imp:'Imagens de bexiga urinária sugerem',text:'Em topografia habitual, normodistendida, formato regular, parede normoespessa (__cm), repleta por conteúdo anecogênico.',
  ms:[M('parede','Parede','parede '+W+'[^(]*\\(','\\s?cm\\)')],
  chips:[{id:'pou',label:'Pouco distendida',reps:[['normodistendida','pouco distendida']],imp:''},
   {id:'crd',label:'Cristalúria discreta',reps:[['repleta por conteúdo anecogênico.','repleta por conteúdo anecogênico, com presença de discreta quantidade de pontos hiperecogênicos flutuantes ao balotamento.']],imp:'Mineralizações/Cristalúria em discreta quantidade'},
   {id:'cri',label:'Cristalúria importante',reps:[['repleta por conteúdo anecogênico.','repleta por conteúdo anecogênico, com presença de importante quantidade de pontos hiperecogênicos flutuantes ao balotamento.']],imp:'Mineralizações/Cristalúria em importante quantidade'},
   {id:'cis',label:'Parede espessada',reps:[['parede normoespessa','parede espessada e irregular']],imp:'Cistite'}]},
 {k:'prost',label:'Próstata',sex:'M',imp:'Imagens prostática sugerem',text:'Em topografia habitual, simétrica, bilobada, dimensões preservadas (__cm x __cm x __cm - comprimento x altura x largura), contornos regulares e definidos, ecotextura e ecogenicidade do parênquima preservados.',
  ms:[M('com','Compr.','dimensões '+W+' \\(','\\s?cm x'),M('alt','Altura','\\([\\d,_]+cm x ','\\s?cm x [\\d,_]+cm -'),M('lar','Largura','\\([\\d,_]+cm x [\\d,_]+cm x ','\\s?cm -')],
  chips:[{id:'hip',label:'Hiperplasia',reps:[['dimensões preservadas','dimensões aumentadas']],imp:'Hiperplasia prostática'},
   {id:'cis',label:'Cistos',reps:[['parênquima preservados.','parênquima aumentada, com presença de múltiplas estruturas de aspecto císticos, dispersos pelo parênquima.']],imp:'Alteração degenerativa crônica com presença de múltiplas áreas císticas'}]},
 {k:'test',label:'Testículos',sex:'M',imp:'Imagens testiculares sugerem',text:'Em topografia habitual, simétricos, dimensões preservadas (TE __cm) (TD __cm), com contornos regulares e definidos, ecotextura e ecogenicidade do parênquima mantida, linha mediastinal preservada.',
  ms:[M('te','TE','\\(TE ?','\\s?cm\\)'),M('td','TD','\\(TD ?','\\s?cm\\)')],
  chips:[{id:'crp',label:'Criptorquidia',reps:[['Em topografia habitual','Ambos em cavidade abdominal']],imp:'Criptorquidia/Testículos ectópicos em cavidade abdominal'}]},
 {k:'ov',label:'Ovários',sex:'F',imp:'Imagens de ovários sugerem',text:'Em topografia habitual, dimensões preservadas (OE __cm/OD __cm), contornos regulares e definidos, parênquima de ecotextura e ecogenicidade mantida.',
  ms:[M('oe','OE','\\(OE ?','\\s?cm/'),M('od','OD','OD ?','\\s?cm\\)')],
  chips:[{id:'cis',label:'Áreas císticas',reps:[['dimensões preservadas','dimensões aumentadas'],['parênquima de ecotextura e ecogenicidade mantida','parênquima de ecotextura heterogênea e ecogenicidade mantida, devido a presença de áreas de aspecto cístico']],imp:'Ovários foliculares/corrugados'},
   {id:'ni',label:'Não individualizados',set:'Não individualizados neste exame.',imp:''}]},
 {k:'ut',label:'Corpo e cornos uterinos',sex:'F',imp:'Imagens uterinas sugerem',text:'De dimensões normais, medindo aproximadamente __cm em corpo uterino, __cm em corno uterino esquerdo e __cm em corno uterino direito, com paredes normoespessas, sem evidências de conteúdo intraluminal.',
  ms:[M('cp','Corpo','aproximadamente ','\\s?cm em corpo'),M('ce','Corno esq.','corpo uterino, ','\\s?cm em corno uterino esquerdo'),M('cd','Corno dir.','esquerdo e ','\\s?cm em corno uterino direito')],
  chips:[{id:'cont',label:'Conteúdo intraluminal',reps:[['sem evidências de conteúdo intraluminal','com presença de conteúdo intraluminal __']],imp:'Piometra/Hemometra/Mucometra'},
   {id:'ni',label:'Não individualizado',set:'Não individualizado neste exame.',imp:''}]},
 {k:'linf',label:'Linfonodos',imp:'Imagens de linfonodos sugerem',text:'Sem sinais de alterações ultrassonográficas neste exame.',
  ms:[M('c','Compr.','cerca de ','\\s?cm x'),M('l','Larg.','cerca de [\\d,_]+cm x ','\\s?cm')],
  chips:[{id:'rea',label:'Linfonodo reacional',set:'Linfonodo __ em maior evidência, de dimensões discretamente aumentadas, contornos definidos e regulares, ecogenicidade pouco reduzida e ecotextura homogênea, medindo cerca de __cm x __cm – Sugestivo de linfonodo reacional inflamatório.',imp:''}]},
 {k:'obs',label:'Observações',imp:'',text:'Não há evidências de presença de líquido/gás livre intra-abdominais.\nPaciente colaborativo durante o exame.',
  chips:[{id:'pcol',label:'Pouco colaborativo',reps:[['Paciente colaborativo durante o exame.','Paciente pouco colaborativo durante o exame sugere-se controle ultrassonográfico com tranquilização prévia.']],imp:''}]}
];

const GATO_DIF={
 fig:{text:'Em topografia habitual, dimensões preservadas, contornos e margens definidos, parênquima homogêneo, ecotextura lisa e ecogenicidade mantida. Arquitetura vascular de calibre e trajetos preservados. Sem alterações em vias biliares intra e extra-hepáticas.',
  chips:[{id:'meg',label:'Hepatomegalia',reps:[['dimensões preservadas','dimensões aumentadas e bordos arredondados']],imp:'Hepatomegalia'},
   {id:'eca',label:'Ecogenicidade aumentada',reps:[['ecogenicidade mantida','ecogenicidade aumentada']],imp:'Hepatopatia vacuolar/Infiltrado gorduroso hepático'},
   {id:'ecr',label:'Ecogenicidade reduzida',reps:[['ecogenicidade mantida','ecogenicidade reduzida']],imp:'Hepatopatia aguda/Toxemia hepática'}]},
 vb:{text:'Normodistendida, formato piriforme, parede fina (__cm) (N: até 0,1 cm) e regular, repleta por conteúdo anecogênico. Não há evidências ultrassonográficas de alterações em ductos biliares. (N: até 0,4 cm).',
  ms:[M('parede','Parede','parede '+W+' \\(','\\s?cm\\)',{max:0.1,ref:'até 0,1'})],
  extraChips:[{id:'sep',label:'Septada',reps:[['Normodistendida,','Normodistendida, septada,']],imp:''}]},
 panc:{text:'Normoespessado, medindo aproximadamente __cm em lobo esquerdo (N: ± 0,70 cm), contornos regulares, parênquima de ecogenicidade e ecotextura mantidas. Ducto pancreático normoespesso (__cm) (N: 0,25cm). Não há evidências de reatividade tecidual periférica.',
  ms:[M('esp','Espessura','aproximadamente ','\\s?cm',{max:0.7,ref:'± 0,70'}),M('duc','Ducto','Ducto pancreático '+W+' \\(','\\s?cm\\)',{max:0.25,ref:'0,25'})]},
 est:{text:'Em topografia habitual, preenchido por conteúdo de padrão mucoso, apresenta paredes normoespessas (__cm) e estratificação parietal preservada (nas regiões passíveis de visibilização). Motilidade e progressão mantida durante esse exame.',
  chips:[{id:'vaz',label:'Esvaziamento completo',reps:[['preenchido por conteúdo de padrão mucoso','esvaziamento completo gástrico']],imp:''},
   {id:'flu',label:'Conteúdo fluido/particulado',reps:[['padrão mucoso','padrão fluido e particulado']],imp:''},
   {id:'hip',label:'Hipomotilidade',reps:[['Motilidade e progressão mantida','Motilidade e progressão reduzida']],imp:'Hipomotilidade gástrica'},
   {id:'esp',label:'Paredes espessadas',reps:[['paredes normoespessas','paredes espessadas']],imp:'Gastropatia/Processo inflamatório da mucosa'}]},
 alc:{text:'Distribuição topográfica habitual, nos segmentos de alças passíveis de avaliação, preenchidas por conteúdo de padrão gasoso/mucoide, paredes normoespessas, estratificação parietal preservada, motilidade e progressão mantida durante esse exame. Cólon preenchido por conteúdo hiperecogênico produtor de sombra acústica posterior (fezes).',
  ms:[], tgi:true,
  chips:[{id:'esp',label:'Paredes espessadas',reps:[['paredes normoespessas','paredes espessadas em segmento __']],imp:'Enteropatia/Processo inflamatório intestinal'},
   {id:'cro',label:'Inflamatório crônico',reps:[],imp:'Enteropatia/Processo inflamatório crônico intestinal – Diagnóstico definitivo: Histopatológico'},
   {id:'cor',label:'Corrugadas',reps:[['paredes normoespessas','paredes de aspecto irregulares e corrugadas']],imp:''},
   {id:'mus',label:'Muscular evidente (íleo)',reps:[['estratificação parietal preservada,','estratificação parietal preservada, com maior evidenciação da camada muscular em segmento de íleo distal,']],imp:''},
   {id:'hip',label:'Hipomotilidade',reps:[['motilidade e progressão mantida','motilidade e progressão reduzida']],imp:'Hipomotilidade intestinal'},
   {id:'vco',label:'Cólon vazio',reps:[['Cólon preenchido por conteúdo hiperecogênico produtor de sombra acústica posterior (fezes).','Esvaziamento completo em segmentos de cólon.']],imp:''}]},
 baco:{text:'Em topografia habitual, dimensões preservadas (__cm)(N<0,91 cm), contornos e margens definidos, bordos afilados, parênquima homogêneo e ecogenicidade mantida. Vascularização preservada.',
  ms:[M('esp','Espessura','dimensões '+W+' \\(','\\s?cm\\)',{max:0.91,ref:'< 0,91'})],
  chips:[{id:'meg',label:'Esplenomegalia',reps:[['dimensões preservadas','dimensões aumentadas']],imp:'Esplenomegalia (inflamatória/infecciosa)'}]},
 rins:{text:'Em topografias habituais, dimensões habituais RE: __cm; RD: __cm (N: 3,8 – 4,4 cm), cápsulas preservadas, arquiteturas mantidas, com boa relação e definição corticomedular, corticais normoespessas com ecogenicidade mantida, pelves renais dentro da normalidade (N<0,2 cm). Sem sinais de litíase.',
  ms:[M('re','RE','RE: ?','\\s?cm',{min:3.8,max:4.4,ref:'3,8–4,4'}),M('rd','RD','RD: ?','\\s?cm',{min:3.8,max:4.4,ref:'3,8–4,4'})],
  chips:[{id:'nef',label:'Nefropatia',reps:[['com boa relação e definição corticomedular','com leve perda de definição corticomedular'],['ecogenicidade mantida','ecogenicidade aumentada']],imp:'Nefropatia/Cronicidade, associada a exames complementares'},
   {id:'min',label:'Mineralizações pélvicas',reps:[['Sem sinais de litíase.','Presença de diminutas estruturas hiperecogênicas em recessos pélvicos renais bilaterais, formadoras de tênue sombreamento acústico posterior.']],imp:'Mineralizações em recessos pélvicos renais bilaterais'}]},
 adr:{label:'Glândulas adrenais',text:'Não individualizadas neste exame.',ms:[],chips:[]},
 bex:{text:'Em topografia habitual, formato regular, normodistendida, parede normoespessa (__cm) (N: 0,13 -0,17 cm), repleta por conteúdo anecogênico.',
  ms:[M('parede','Parede','parede '+W+'[^(]*\\(','\\s?cm\\)',{max:0.17,ref:'0,13–0,17'})],
  extraChips:[{id:'enf',label:'Cistite enfisematosa',reps:[['repleta por conteúdo anecogênico','associado a presença de conteúdo gasoso formador de artefato de reverberação advindo da parede ventral, repleta por conteúdo anecogênico']],imp:'Cistite acentuada/Cistite enfisematosa'}]},
 prost:{skip:true},
 test:{text:'Em topografia habitual, simétricos, dimensões normais (TE __cm) (TD __cm), com contornos regulares e definidos, parênquima de ecotextura e ecogenicidade preservada, linha mediastinal preservada.'}
};

const TGI=[['Fundo gástrico','0,20 cm (0,17 - 0,22 cm)',.22],['Duodeno','0,22 cm (0,2 - 0,24 cm)',.24],['Jejuno','0,23 cm (0,21 - 0,25 cm)',.25],['Íleo distal','0,32 cm',.32],['Junção ileocecocólica (JICC)','0,32 cm',.32],['Ceco','0,25 - 0,30 cm (fundo cecal)',.30],['Cólon ascendente','0,15 cm (0,14 -0,17 cm)',.17],['Cólon descendente','0,15 cm (0,14 -0,17 cm)',.17]];
const REFS_GATO='PENNICK E D,ANJOU, 2015\nTORROJA, et al.;2015\nAUGUST, 2010.\nSAUNDERS, J. 2010\nNYMAN et al.; 2004';
const SEM_ALT='Imagens ultrassonográficas sem alterações dignas de nota para espécie e idade referida.';
const SIGLAS=['FIG','VB','PANC','EST','DUO','JEJ','ILE','JICC','CECO','CA','CD','BC','RE','RD','AE','AD','BX','PROST','TE','TD','OE','OD','UT','LN'];

function modelo(esp){
  if(esp==='canina')return CAO;
  return CAO.filter(o=>!(GATO_DIF[o.k]&&GATO_DIF[o.k].skip)).map(o=>{
    const d=GATO_DIF[o.k];if(!d)return o;
    const r={...o,...d};
    if(d.extraChips)r.chips=[...o.chips,...d.extraChips];
    if(!('ms' in d))r.ms=o.ms;
    return r;
  });
}
const tpl=(esp,k)=>modelo(esp).find(o=>o.k===k);


