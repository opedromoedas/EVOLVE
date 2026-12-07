/* EVOLVE Beta 0.4 — Personalização, mascote Evo e leitor de anotações do Gemini.
 * Tudo roda no navegador. Nenhum texto de reunião é enviado a servidores do EVOLVE.
 */
(()=>{'use strict';

/* ---------- utilidades de cor ---------- */
const hexRx=/^#?([0-9a-f]{6})$/i;
function rgb(hex){const m=hexRx.exec(String(hex||'').trim());if(!m)return [138,240,208];const n=parseInt(m[1],16);return [n>>16&255,n>>8&255,n&255]}
function hex(r){return '#'+r.map(x=>Math.round(Math.max(0,Math.min(255,x))).toString(16).padStart(2,'0')).join('')}
function mix(a,b,t){const A=rgb(a),B=rgb(b);return hex(A.map((v,i)=>v+(B[i]-v)*t))}
function lum(h){const c=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function rgba(h,a){return `rgba(${rgb(h).join(',')},${a})`}
function validHex(h,def){return hexRx.test(String(h||''))?(h[0]==='#'?h:'#'+h).toLowerCase():def}

/* ---------- paletas ---------- */
const PRESETS={
 vagafacil:{label:'VagaFácil',d:['#d77bff','#4dc3ff'],l:['#9c00d6','#0077bd'],df:['#bf00ff','#00a3ff'],lf:['#bf00ff','#00a3ff']},
 aurora:{label:'Aurora',d:['#8af0d0','#83a7ff'],l:['#087e67','#476bd8']},
 oceano:{label:'Oceano',d:['#6ad5ff','#7b8cff'],l:['#0b6fa4','#4255c9']},
 violeta:{label:'Violeta',d:['#c4a6ff','#ff9ed8'],l:['#6f45c9','#b8327f']},
 sol:{label:'Pôr do sol',d:['#ffb37a','#ff7e9d'],l:['#b45a12','#c23a5d']},
 floresta:{label:'Floresta',d:['#9be37a','#e5d56b'],l:['#3b7d1d','#8a7410']},
 ouro:{label:'Ouro',d:['#f5cf72','#f0a35e'],l:['#8f6a0e','#a95b13']},
 neon:{label:'Neon',d:['#ff8ad8','#8ac6ff'],l:['#b02c88','#2a6fc2']},
 mono:{label:'Minimal',d:['#e8edf5','#9aa7ba'],l:['#1b293d','#55657d']}
};
const BGS={
 papel:{label:'Papel / Filme',d:['#0f0a16','#1a1325','#201830','#271d38'],l:['#f8f8f8','#ffffff','#ffffff','#f0eff3'],dx:{ink:'#f6f2fb',muted:'#b9b1c7',muted2:'#8c8399',border:'rgba(255,255,255,.1)'},lx:{ink:'#121212',muted:'#5c5c63',muted2:'#7a7a80',border:'rgba(18,18,18,.12)'}},
 noite:{label:'Noite',d:['#0b1221','#142036','#1a2842','#1d2b43'],l:['#f5f7fc','#ffffff','#f5f8fd','#eef2f9']},
 grafite:{label:'Grafite',d:['#0f1012','#18191c','#1e2024','#232529'],l:['#f4f4f5','#ffffff','#f7f7f8','#ececee']},
 ameixa:{label:'Ameixa',d:['#120d1c','#1d1530','#241a3b','#281e41'],l:['#f8f5fd','#ffffff','#f9f6ff','#efe9fa']},
 abismo:{label:'Abismo',d:['#05161c','#0d2530','#11303c','#143440'],l:['#f1f8fa','#ffffff','#f4fafc','#e4f1f5']},
 absoluto:{label:'Absoluto',d:['#000000','#0d0d0f','#131316','#18181b'],l:['#faf7f0','#fffdf8','#fbf8f1','#f1ece1']}
};
const FONTS={
 jakarta:{label:'Jakarta',stack:'"Plus Jakarta Sans",-apple-system,"Segoe UI",Arial,sans-serif'},
 sistema:{label:'Sistema',stack:'-apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",sans-serif'},
 arredondada:{label:'Arredondada',stack:'ui-rounded,"SF Pro Rounded","Nunito","Varela Round","Segoe UI",sans-serif'},
 serifada:{label:'Editorial',stack:'"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif'},
 mono:{label:'Código',stack:'ui-monospace,"SF Mono","JetBrains Mono",Menlo,Consolas,monospace'}
};
const SIZES=[.92,1,1.07,1.14];
const MASCOT_COLORS=['auto','#8af0d0','#ffd36e','#ff9ebb','#a9b8ff','#ffa86b','#c9a6ff','#9be37a'];
const ACCESSORIES={nenhum:'Nenhum',oculos:'Óculos',fones:'Fones',bone:'Boné',laco:'Laço',coroa:'Coroa'};
const HOME_BLOCKS={mascot:'Mascote',stats:'Números da semana',goals:'Prioridades',today:'Hoje e insights',meetings:'Pendências de reuniões',research:'Convite de pesquisa'};

const DESIGN_SYSTEMS={vagafacil:{label:'VagaFácil',desc:'Papel claro, preto, roxo #BF00FF e azul #00A3FF. Plus Jakarta Sans + Barlow Condensed.',set:{preset:'vagafacil',bg:'papel',fx:'nenhum',font:'jakarta',radius:'suave',mode:'light'}},classico:{label:'EVOLVE clássico',desc:'O visual original da Beta: azul-noite, menta e aurora.',set:{preset:'aurora',bg:'noite',fx:'aurora',font:'sistema',radius:'suave',mode:'auto'}}};
function defaults(){return {ds:'vagafacil',preset:'vagafacil',accent:'#bf00ff',accent2:'#00a3ff',bg:'papel',fx:'nenhum',font:'jakarta',size:1,radius:'suave',motion:true,mode:'light',
 mascot:{species:'broto',name:'Evo',color:'auto',accessory:'nenhum',show:true,sidebar:true,talk:true},
 motto:'Consistência, não perfeição.',myNames:'',emojis:{},unlocked:[],home:{mascot:true,stats:true,goals:true,today:true,meetings:true,research:true}}}
function normalize(c){const d=defaults();c=c&&typeof c==='object'?c:{};const o={...d,...c,mascot:{...d.mascot,...(c.mascot||{})},home:{...d.home,...(c.home||{})},emojis:{...(c.emojis||{})}};
 if(!DESIGN_SYSTEMS[o.ds])o.ds='vagafacil';if(!PRESETS[o.preset]&&o.preset!=='custom')o.preset='vagafacil';if(!BGS[o.bg])o.bg='papel';if(!['nenhum','aurora','grade','pontos'].includes(o.fx))o.fx='aurora';if(!FONTS[o.font])o.font='jakarta';
 o.size=Math.max(0,Math.min(3,Number.isInteger(o.size)?o.size:1));if(!['reto','suave','redondo'].includes(o.radius))o.radius='suave';if(!['auto','dark','light'].includes(o.mode))o.mode='auto';
 o.accent=validHex(o.accent,d.accent);o.accent2=validHex(o.accent2,d.accent2);o.motto=String(o.motto||'').slice(0,90);o.myNames=String(o.myNames||'').slice(0,160);
 if(!ACCESSORIES[o.mascot.accessory])o.mascot.accessory='nenhum';o.unlocked=Array.isArray(c.unlocked)?c.unlocked.filter(k=>SPECIES[k]?.locked):[];if(!SPECIES[o.mascot.species]||(SPECIES[o.mascot.species].locked&&!o.unlocked.includes(o.mascot.species)))o.mascot.species='broto';o.mascot.name=String(o.mascot.name||'Evo').slice(0,18)||'Evo';
 if(o.mascot.color!=='auto')o.mascot.color=validHex(o.mascot.color,'auto');
 for(const k of Object.keys(o.emojis))o.emojis[k]=String(o.emojis[k]||'').slice(0,4);return o}

/* Cores efetivas do tema para o modo atual */
function colors(c,theme){const light=theme==='light';let a,b;
 if(c.preset==='custom'){a=c.accent;b=c.accent2;if(light){a=lum(a)>.3?mix(a,'#0d1b2a',.45):a;b=lum(b)>.3?mix(b,'#0d1b2a',.45):b}}
 else{[a,b]=PRESETS[c.preset][light?'l':'d']}
 const fill=c.preset!=='custom'&&PRESETS[c.preset][light?'lf':'df'];const B=BGS[c.bg];const [bg,surface,surface2,soft]=B[light?'l':'d'];return {a,b,fa:fill?fill[0]:null,fb:fill?fill[1]:null,bg,surface,surface2,soft,light,extra:B[light?'lx':'dx']||null}}

function apply(c,theme){c=normalize(c);const root=document.documentElement,st=root.style,k=colors(c,theme);
 st.setProperty('--mint',k.a);st.setProperty('--blue',k.b);st.setProperty('--accent-rgb',rgb(k.a).join(','));st.setProperty('--accent2-rgb',rgb(k.b).join(','));
 st.setProperty('--bg',k.bg);st.setProperty('--surface',k.surface);st.setProperty('--surface2',k.surface2);st.setProperty('--soft',k.soft);
 st.setProperty('--glass',rgba(k.surface,k.light?.9:.82));st.setProperty('--nav',rgba(k.surface,k.light?.93:.9));
 st.setProperty('--hero',k.light?`linear-gradient(120deg,${mix(k.a,'#ffffff',.82)} 0%,${mix(k.b,'#ffffff',.84)} 100%)`:`linear-gradient(120deg,${mix(k.bg,k.a,.26)} 0%,${mix(k.bg,k.b,.3)} 100%)`);
 /* botão principal: em modo claro usa a cor cheia; texto com contraste calculado */
 const g1=k.fa||(k.light?k.a:mix(k.a,'#ffffff',.08)),g2=k.fb||(k.light?k.b:mix(k.b,'#ffffff',.08));
 for(const key of ['ink','muted','muted2','border']){if(k.extra)st.setProperty('--'+key,k.extra[key]);else st.removeProperty('--'+key)}
 st.setProperty('--btn-a',g1);st.setProperty('--btn-b',g2);st.setProperty('--btn-ink',lum(mix(g1,g2,.5))>.42?'#10202f':'#ffffff');st.setProperty('--fill-a',g1);st.setProperty('--fill-b',g2);
 st.setProperty('--orbit-core',k.light?mix(k.a,'#ffffff',.88):mix(k.bg,k.a,.18));
 st.setProperty('--font',FONTS[c.font].stack);st.setProperty('--ui-scale',SIZES[c.size]);
 root.dataset.ds=c.ds;root.dataset.fx=c.fx;root.dataset.radius=c.radius;root.dataset.motion=c.motion?'on':'off';root.dataset.font=c.font;
 const tag=document.querySelector('meta[name="theme-color"]');if(tag)tag.content=k.bg;return k}

function surprise(){const pick=o=>o[Math.floor(Math.random()*o.length)];const hue=()=>{const h=Math.random()*360,s=.72,l=.72;const f=n=>{const q=(n+h/30)%12,a=s*Math.min(l,1-l);return l-a*Math.max(-1,Math.min(q-3,9-q,1))};return hex([f(0)*255,f(8)*255,f(4)*255])};
 const useCustom=Math.random()<.45;return {preset:useCustom?'custom':pick(Object.keys(PRESETS)),accent:hue(),accent2:hue(),bg:pick(Object.keys(BGS)),fx:pick(['aurora','grade','pontos','aurora']),font:pick(Object.keys(FONTS)),radius:pick(['reto','suave','redondo']),accessory:pick(Object.keys(ACCESSORIES)),mascotColor:pick(MASCOT_COLORS)}}

/* ---------- Mascote ---------- */
const MOODS={radiante:'Radiante',feliz:'Feliz',tranquilo:'Tranquilo',triste:'Triste',chorando:'Chorando',dormindo:'Dormindo',festa:'Comemorando'};
const STAGES=['Semente','Broto','Folhagem','Florescer'];
const SPECIES={
 broto:{label:'Broto',name:'Evo',auto:null,desc:'Uma sementinha que vira flor com as suas metas.',stages:['Semente','Broto','Folhagem','Florescer']},
 bit:{label:'Robô',name:'Bit',auto:'#9fb4ff',desc:'Um robô que faz upgrade a cada conquista.',stages:['Protótipo','Beta','Versão 1.0','Turbo']},
 miau:{label:'Gato',name:'Miau',auto:'#ffb37a',desc:'Um gato curioso que ganha rabo, sininho e brilho.',stages:['Filhote','Curioso','Aventureiro','Lendário']},
 nimbus:{label:'Nuvem',name:'Nimbus',auto:'#e6ecff',desc:'Uma nuvem que abre o céu e solta arco-íris.',stages:['Névoa','Nuvem','Arco-íris','Céu aberto']},
 faisca:{label:'Chama',name:'Faísca',auto:'#ff9a52',desc:'Uma chama que vira fogueira de motivação.',stages:['Faísca','Chama','Fogueira','Estrela']},
 pingo:{label:'Gota',name:'Pingo',auto:'#7cc8ff',desc:'Uma gota que cresce até virar oceano.',stages:['Gota','Riacho','Rio','Oceano']},
 chimp:{label:'Chimpanzé',name:'NoSenSe',auto:'#6b4a3a',locked:true,tag:'NoSenSe Creations',art:'mascots/nosense/chimp.webp',desc:'Edição especial com o chimpanzé oficial da NoSenSe Creations. Ganha notas musicais, óculos e o cachimbo de bolhas.',stages:['Filhote','Curioso','Estiloso','Lenda NoSenSe']},
 sasah:{label:'Sasah',name:'Sasah',auto:'#ff8fc8',locked:true,tag:'Homenagem à Sasah',img:'mascots/sasah/',desc:'Edição especial com as emotes oficiais da Sasah. Cada humor é uma emote dela.',stages:['Offline','Ao vivo','Em alta','Viral']}};
/* Desbloqueio: só o hash fica no código. Para trocar o código, rode no console: await EvolvePlus.hashCode('NOVOCODIGO') e cole o resultado aqui. */
const UNLOCKS={chimp:'b5e179043868a88c8ec1ead7cef8fdf583daedc73e79cc54add2bce4aa7a43db',sasah:'82427e4c4c46e163a5d65f2fc63ba589b19bc93cabe142198f6d08f91745e199'};
const normCode=c=>String(c||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/gi,'').toUpperCase();
async function hashCode(code){const data=new TextEncoder().encode('evolve|'+normCode(code));const buf=await crypto.subtle.digest('SHA-256',data);return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('')}
async function tryUnlock(code){if(!crypto?.subtle)throw Error('Navegador sem suporte a verificação segura.');const h=await hashCode(code);return Object.keys(UNLOCKS).filter(k=>UNLOCKS[k]===h)}
function stageName(sp,st){return (SPECIES[sp]||SPECIES.broto).stages[Math.max(0,Math.min(3,st))]}
function levelFromXp(xp){const level=Math.floor(Math.sqrt(Math.max(0,xp)/25))+1;const cur=25*(level-1)**2,next=25*level**2;return {level,cur,next,pct:Math.round((xp-cur)/(next-cur)*100),stage:level>=7?3:level>=4?2:level>=2?1:0}}
/* m: {goals,planned,done,streak,checkedToday,missed3,overdueTasks,xp} */
function mood(m){if(!m.goals)return {key:'dormindo',score:50};
 let score=m.planned?Math.round(m.done/m.planned*55):28;score+=Math.min(m.streak,7)/7*20;if(m.checkedToday)score+=10;score+=m.goals?7:0;
 score-=Math.min(30,m.missed3*8);score-=Math.min(15,m.overdueTasks*5);score=Math.max(0,Math.min(100,Math.round(score)));
 const key=score>=78?'radiante':score>=58?'feliz':score>=38?'tranquilo':score>=18?'triste':'chorando';return {key,score}}
const LINES={
 dormindo:n=>[`Zzz… Quando você criar sua primeira meta, eu acordo! Quer que eu te ajude, ${n}?`,`Ainda estou em modo semente. Uma meta pequena já me faz brotar.`],
 radiante:n=>[`Que semana, ${n}! Estou explodindo de orgulho ✨`,`Você está no ritmo. Que tal subir o nível de uma meta?`,`Sequência firme. Eu poderia fazer uma dancinha agora.`],
 feliz:n=>[`Estamos indo bem, ${n}. Mais uma atividade e eu fico radiante!`,`Gosto do seu ritmo. Já registrou seu dia hoje?`],
 tranquilo:n=>[`Tudo sob controle, mas sei que dá para crescer mais um pouco.`,`Um passo pequeno hoje já muda meu humor. Bora?`],
 triste:n=>[`Senti sua falta essa semana, ${n}. Que tal uma tarefa de 10 minutos?`,`Algumas atividades ficaram para trás. Posso replanejar com você.`],
 chorando:n=>[`Snif… nossas metas estão paradas. Vamos recomeçar pequeno?`,`Não precisa recuperar tudo. Só uma coisa hoje e eu já sorrio.`],
 festa:n=>[`UHUL! Mandou bem, ${n}! 🎉`,`Mais uma concluída! Estou crescendo! 🌿`,`Isso! Cada check me faz crescer.`]};
function line(key,name,seed=0){const arr=(LINES[key]||LINES.tranquilo)(name||'você');return arr[Math.abs(seed)%arr.length]}

function svg(opts){const {mood:md='feliz',stage=1,color='#8af0d0',accessory='nenhum',size=120,label='Mascote',species='broto'}=opts;const ink='#1d2b3a',body=color,belly=mix(color,'#ffffff',.45),shade=mix(color,'#0b1221',.18);
 const sprout=[`<path d="M60 31 q-1 -6 2 -9" stroke="#3f9a5c" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="62.5" cy="21.5" r="3" fill="#6cc47f"/>`,
  `<path d="M60 31 q-1 -9 1 -15" stroke="#3f9a5c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M61 18 q10 -9 17 -2 q-8 8 -17 2z" fill="#6cc47f"/>`,
  `<path d="M60 31 q-1 -11 1 -19" stroke="#3f9a5c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M61 17 q11 -10 19 -2 q-9 9 -19 2z" fill="#6cc47f"/><path d="M60 22 q-11 -9 -18 -1 q9 8 18 1z" fill="#57b46c"/>`,
  `<path d="M60 31 q-1 -11 1 -19" stroke="#3f9a5c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M61 20 q11 -8 18 0 q-9 8 -18 0z" fill="#6cc47f"/><path d="M60 24 q-11 -8 -18 0 q9 8 18 0z" fill="#57b46c"/><g class="evo-flower">${[0,72,144,216,288].map(r=>`<ellipse cx="61" cy="7" rx="4" ry="6" fill="#ff9ebb" transform="rotate(${r} 61 13)"/>`).join('')}<circle cx="61" cy="13" r="3.6" fill="#ffd36e"/></g>`][Math.max(0,Math.min(3,stage))];
 const eyesOpen=`<g class="evo-eyes"><ellipse class="evo-eye" cx="47" cy="70" rx="4.6" ry="5.6" fill="${ink}"/><ellipse class="evo-eye" cx="73" cy="70" rx="4.6" ry="5.6" fill="${ink}"/><circle cx="48.6" cy="68" r="1.6" fill="#fff"/><circle cx="74.6" cy="68" r="1.6" fill="#fff"/></g>`;
 let eyes=eyesOpen,mouth='',extra='',brows='';
 switch(md){case'radiante':case'festa':eyes=`<path d="M41 72 q6 -8 12 0M67 72 q6 -8 12 0" stroke="${ink}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;mouth=`<path d="M49 81 q11 15 22 0z" fill="${ink}"/><path d="M54 87 q6 4 12 0 q-6 -3 -12 0z" fill="#ff8fa3"/>`;break;
  case'feliz':mouth=`<path d="M51 82 q9 9 18 0" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;break;
  case'tranquilo':mouth=`<path d="M53 85 q7 3 14 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;break;
  case'triste':brows=`<path d="M40 63 l11 -3.5M80 63 l-11 -3.5" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`;mouth=`<path d="M52 89 q8 -7 16 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;break;
  case'chorando':brows=`<path d="M40 63 l11 -4M80 63 l-11 -4" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`;mouth=`<path class="evo-wobble" d="M51 90 q9 -9 18 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;extra=`<path class="evo-tear" d="M44 77 q-3 5 0 7 q3 -2 0 -7z" fill="#7cc8ff"/><path class="evo-tear t2" d="M76 77 q-3 5 0 7 q3 -2 0 -7z" fill="#7cc8ff"/>`;break;
  case'dormindo':eyes=`<path d="M42 71 q5 4 10 0M68 71 q5 4 10 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;mouth=`<ellipse cx="60" cy="86" rx="2.6" ry="2" fill="${ink}"/>`;extra=`<g class="evo-z" fill="${ink}" font-family="ui-rounded,system-ui,sans-serif" font-weight="800"><text x="88" y="40" font-size="11">z</text><text x="96" y="30" font-size="8">z</text></g>`;break}
 const acc={nenhum:'',
  oculos:`<g stroke="${ink}" stroke-width="2.4" fill="rgba(255,255,255,.18)"><rect x="37" y="62" width="20" height="16" rx="6"/><rect x="63" y="62" width="20" height="16" rx="6"/></g><path d="M57 69 q3 -2 6 0" stroke="${ink}" stroke-width="2.4" fill="none"/>`,
  fones:`<path d="M23 66 Q23 26 60 26 Q97 26 97 66" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="15" y="60" width="13" height="22" rx="6" fill="${ink}"/><rect x="92" y="60" width="13" height="22" rx="6" fill="${ink}"/><rect x="18" y="64" width="6" height="14" rx="3" fill="${mix(color,'#ffffff',.3)}"/><rect x="96" y="64" width="6" height="14" rx="3" fill="${mix(color,'#ffffff',.3)}"/>`,
  bone:`<path d="M33 47 Q34 27 60 27 Q86 27 87 47z" fill="#ff7e6b"/><path d="M60 46 h40 q4 0 2 5 q-2 3 -8 3 h-34z" fill="#e5604f"/><circle cx="60" cy="27.5" r="2.6" fill="#e5604f"/>`,
  laco:`<g transform="translate(83 38) rotate(18)"><path d="M0 0 l-12 -7 v14z M0 0 l12 -7 v14z" fill="#ff7eb3"/><circle r="3.6" fill="#e0559a"/></g>`,
  coroa:`<path d="M43 36 l3 -15 l8 9 l6 -13 l6 13 l8 -9 l3 15z" fill="#ffd36e" stroke="#c99a2e" stroke-width="1.5" stroke-linejoin="round"/><circle cx="60" cy="30" r="2.2" fill="#ff7e9d"/>`}[accessory]||'';
 const SP=SPECIES[species]?species:'broto',st=Math.max(0,Math.min(3,stage)),hatless=['bone','coroa'].includes(accessory);
 if(SPECIES[SP].art){/* arte original + expressões desenhadas por cima (coordenadas da arte 1024px) */
  const O='#1c1512',SK='#f3cd91',SK2='#e2b479',W=13;
  const lids=`<ellipse cx="360" cy="343" rx="62" ry="49" fill="${SK}"/><ellipse cx="543" cy="342" rx="72" ry="57" fill="${SK}"/><path d="M300 318 Q360 290 420 318M470 312 Q543 280 616 312" stroke="${SK2}" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/>`;
  const happyEyes=`${lids}<path d="M305 362 Q360 300 415 362M476 362 Q543 292 611 362" stroke="${O}" stroke-width="${W}" fill="none" stroke-linecap="round"/>`;
  const closedEyes=`${lids}<path d="M305 340 Q360 384 415 340M476 338 Q543 388 611 338" stroke="${O}" stroke-width="${W}" fill="none" stroke-linecap="round"/><path d="M318 352 l-10 14M340 362 l-6 16M490 352 l-10 14M512 364 l-6 16" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
  const squeezeEyes=`${lids}<path d="M310 320 L405 345 L310 372M606 318 L486 345 L606 374" stroke="${O}" stroke-width="${W}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const sadLids=`<path d="M296 320 Q300 290 360 292 Q420 294 424 330 Q360 312 296 352Z" fill="${SK}"/><path d="M296 352 Q360 312 424 330" stroke="${O}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M466 330 Q470 284 543 282 Q616 284 620 316 Q543 304 466 330Z" fill="${SK}"/><path d="M466 330 Q543 304 620 316" stroke="${O}" stroke-width="10" fill="none" stroke-linecap="round" transform="rotate(0)"/><path d="M300 282 Q340 248 412 262M478 256 Q556 236 606 276" stroke="${O}" stroke-width="11" fill="none" stroke-linecap="round"/>`;
  const smile=`<path d="M252 690 Q226 682 222 650M640 674 Q668 660 668 626" stroke="${O}" stroke-width="${W}" fill="none" stroke-linecap="round"/>`;
  const bigSmile=`<path d="M300 700 Q445 800 600 690 Q450 740 300 700Z" fill="#6b2a22" stroke="${O}" stroke-width="10" stroke-linejoin="round"/><path d="M360 728 Q450 760 540 726 Q450 742 360 728Z" fill="#ff8fa3"/>${smile}`;
  const frown=`<path d="M252 690 Q232 706 236 736M640 674 Q662 690 662 720" stroke="${O}" stroke-width="${W}" fill="none" stroke-linecap="round"/>`;
  const blush=`<ellipse cx="282" cy="470" rx="38" ry="22" fill="#ff7a8c" opacity=".33"/><ellipse cx="612" cy="462" rx="38" ry="22" fill="#ff7a8c" opacity=".33"/>`;
  const spark=(x,y,r,c='#ffd36e',d=0)=>`<path class="evo-twinkle" style="animation-delay:${d}ms" d="M${x} ${y-r} L${x+r*.28} ${y-r*.28} L${x+r} ${y} L${x+r*.28} ${y+r*.28} L${x} ${y+r} L${x-r*.28} ${y+r*.28} L${x-r} ${y} L${x-r*.28} ${y-r*.28}Z" fill="${c}" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>`;
  const tears=`<path class="evo-tear" d="M330 380 q-14 60 -4 120 q16 6 26 0 q8 -60 -4 -120z" fill="#7cc8ff" stroke="${O}" stroke-width="6" opacity=".9"/><path class="evo-tear t2" d="M572 392 q-12 70 0 130 q16 6 26 0 q6 -70 -6 -130z" fill="#7cc8ff" stroke="${O}" stroke-width="6" opacity=".9"/>`;
  const sweat=`<path d="M690 190 q-34 52 -4 74 q34 10 34 -22 q0 -22 -30 -52z" fill="#7cc8ff" stroke="${O}" stroke-width="7"/><ellipse cx="690" cy="238" rx="7" ry="11" fill="#fff" opacity=".7"/>`;
  const zz=`<g class="evo-z" fill="#bf00ff" stroke="${O}" stroke-width="5" paint-order="stroke" font-family="ui-rounded,system-ui,sans-serif" font-weight="900"><text x="700" y="190" font-size="130">z</text><text x="810" y="110" font-size="96">z</text></g>`;
  const notes=(k=1)=>`<g class="evo-note" fill="#bf00ff" stroke="${O}" stroke-width="5" paint-order="stroke" font-family="system-ui,sans-serif" font-weight="900"><text x="850" y="230" font-size="150">♪</text>${k>1?'<text x="60" y="250" font-size="130" fill="#00a3ff">♫</text>':''}</g>`;
  const shades=`<g transform="rotate(-6 460 210)"><rect x="300" y="168" width="150" height="74" rx="30" fill="#121212" stroke="${O}" stroke-width="8"/><rect x="478" y="160" width="160" height="78" rx="30" fill="#121212" stroke="${O}" stroke-width="8"/><path d="M450 200 Q464 188 478 196" stroke="#121212" stroke-width="16" fill="none"/><path d="M330 186 l52 0M510 180 l54 0" stroke="#fff" stroke-width="10" opacity=".45" stroke-linecap="round"/></g>`;
  const pipe=`<path d="M632 682 Q690 702 748 676" stroke="#3a2518" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M632 682 Q690 702 748 676" stroke="#6b4226" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M740 610 h80 v78 q0 46 -40 46 q-40 0 -40 -46z" fill="#6b4226" stroke="${O}" stroke-width="9"/><rect x="730" y="596" width="100" height="26" rx="10" fill="#3a2518" stroke="${O}" stroke-width="7"/><circle class="evo-bubble-up" cx="800" cy="520" r="28" fill="rgba(191,230,255,.25)" stroke="#9fd8ff" stroke-width="7"/><circle class="evo-bubble-up b2" cx="860" cy="440" r="20" fill="rgba(240,194,255,.25)" stroke="#e7a6ff" stroke-width="6"/>`;
  let ov='';switch(md){case'radiante':ov=happyEyes+bigSmile+blush+spark(150,330,46)+spark(890,420,38,'#ff9ebb',500);break;case'feliz':ov=smile+blush;break;case'tranquilo':ov='';break;
   case'triste':ov=sadLids+frown+sweat;break;case'chorando':ov=squeezeEyes+frown+tears;break;case'dormindo':ov=closedEyes+zz;break;case'festa':ov=happyEyes+bigSmile+blush;break}
  const stageOv=(st>=1&&md!=='dormindo'?notes(st>=3?2:1):'')+(st>=2&&!['dormindo'].includes(md)?shades:'')+(st>=3?pipe+spark(860,860,34,'#ff00ff',800):'');
  const conf=md==='festa'?`<g class="evo-confetti">${[[10,24,'#ffd36e'],[106,26,'#ff9ebb'],[6,60,'#83a7ff'],[110,56,'#bf00ff']].map(([x,y,c],i)=>`<rect x="${x}" y="${y}" width="5" height="5" rx="1.2" fill="${c}" style="animation-delay:${i*90}ms"/>`).join('')}</g>`:'';
  return `<svg class="evo evo--${md} evo-sp--${SP} evo-img" viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="${label}">${conf}<ellipse class="evo-shadow" cx="60" cy="113" rx="34" ry="4" fill="rgba(0,0,0,.16)"/><g class="evo-body"><svg x="0" y="0" width="120" height="120" viewBox="40 20 1000 1000" overflow="visible"><image href="${SPECIES[SP].art}" x="0" y="0" width="1024" height="1024"/>${ov}${stageOv}</svg></g></svg>`}
 if(SPECIES[SP].img){const file=(st>=3&&md==='tranquilo')?'estilosa':md;
  const live=st>=1?`<g transform="translate(78 4)"><rect width="36" height="15" rx="7.5" fill="#ff2d55"/><circle class="evo-glow" cx="8.5" cy="7.5" r="2.8" fill="#fff"/><text x="14" y="11.2" font-size="9" font-weight="800" fill="#fff" font-family="ui-rounded,system-ui,sans-serif">LIVE</text></g>`:'';
  const heart=(x,y,k,c,d)=>`<path class="evo-heart" style="animation-delay:${d}ms" transform="translate(${x} ${y}) scale(${k})" d="M0 3 C0 -1 5 -2 6 2 C7 -2 12 -1 12 3 C12 7 6 10 6 11 C6 10 0 7 0 3Z" fill="${c}"/>`;
  const hearts=(st>=2?heart(2,30,.85,'#ff4fa3',0):'')+(st>=3?heart(104,70,.75,'#bf00ff',700)+heart(4,80,.65,'#ff8fc8',1400):'');
  const conf=md==='festa'?`<g class="evo-confetti">${[[10,24,'#ffd36e'],[106,26,'#ff9ebb'],[6,60,'#83a7ff'],[110,56,'#bf00ff']].map(([x,y,c],i)=>`<rect x="${x}" y="${y}" width="5" height="5" rx="1.2" fill="${c}" style="animation-delay:${i*90}ms"/>`).join('')}</g>`:'';
  return `<svg class="evo evo--${md} evo-sp--${SP} evo-img" viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="${label}">${conf}<ellipse class="evo-shadow" cx="60" cy="112" rx="34" ry="4" fill="rgba(0,0,0,.16)"/><g class="evo-body"><image href="${SPECIES[SP].img}${file}.webp" x="4" y="2" width="112" height="112" preserveAspectRatio="xMidYMax meet"/>${hearts}${live}</g></svg>`}
 const blob='M60 31 C89 31 101 53 101 75 C101 97 83 107 60 107 C37 107 19 97 19 75 C19 53 31 31 60 31Z';
 const arms=`<ellipse class="evo-arm l" cx="22" cy="82" rx="7" ry="9.5" fill="${shade}"/><ellipse class="evo-arm r" cx="98" cy="82" rx="7" ry="9.5" fill="${shade}"/>`;
 const shine=`<ellipse cx="43" cy="47" rx="9" ry="5" fill="#fff" opacity=".35" transform="rotate(-24 43 47)"/>`;
 const cheeks=`<circle cx="38" cy="81" r="5" fill="#ff8fa3" opacity=".45"/><circle cx="82" cy="81" r="5" fill="#ff8fa3" opacity=".45"/>`;
 const sparkle=(x,y,r=4,c='#ffd36e')=>`<path class="evo-twinkle" d="M${x} ${y-r} L${x+r*.3} ${y-r*.3} L${x+r} ${y} L${x+r*.3} ${y+r*.3} L${x} ${y+r} L${x-r*.3} ${y+r*.3} L${x-r} ${y} L${x-r*.3} ${y-r*.3}Z" fill="${c}"/>`;
 let back='',bodyS='',deco='',dy=0,face=true;
 switch(SP){
  case'broto':bodyS=`${arms}<path d="${blob}" fill="${body}"/><ellipse cx="60" cy="90" rx="23" ry="14" fill="${belly}" opacity=".7"/>${shine}`;deco=hatless?'':sprout;break;
  case'bit':{const ant=['<rect x="57" y="30" width="6" height="9" rx="2" fill="'+shade+'"/>',
    '<path d="M60 39 V24" stroke="'+shade+'" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="21" r="4.5" fill="#ff7e9d"/>',
    '<path d="M60 39 V22" stroke="'+shade+'" stroke-width="3" stroke-linecap="round"/><circle class="evo-glow" cx="60" cy="18" r="5.5" fill="#ffd36e"/><path d="M50 14 q-4 4 0 8M70 14 q4 4 0 8" stroke="#ffd36e" stroke-width="2" fill="none" stroke-linecap="round"/>',
    '<path d="M52 39 L44 22M68 39 L76 22" stroke="'+shade+'" stroke-width="3" stroke-linecap="round"/><circle class="evo-glow" cx="43" cy="19" r="5" fill="#7cc8ff"/><circle class="evo-glow" cx="77" cy="19" r="5" fill="#ff7e9d"/>'+sparkle(60,20,6)][st];
   bodyS=`<rect x="10" y="66" width="10" height="16" rx="4" fill="${shade}"/><rect x="100" y="66" width="10" height="16" rx="4" fill="${shade}"/><rect x="18" y="38" width="84" height="68" rx="16" fill="${body}"/><rect x="28" y="50" width="64" height="46" rx="11" fill="${mix(color,'#ffffff',.72)}"/><rect x="24" y="99" width="12" height="4" rx="2" fill="${shade}" opacity=".6"/><rect x="84" y="99" width="12" height="4" rx="2" fill="${shade}" opacity=".6"/><circle cx="26" cy="45" r="2" fill="#fff" opacity=".5"/><circle cx="94" cy="45" r="2" fill="#fff" opacity=".5"/>`;deco=hatless?'':ant;dy=8;break}
  case'miau':{const tail=st>=1?`<path d="M94 96 q22 -4 14 -30 q-3 -9 -9 -6" stroke="${shade}" stroke-width="8" fill="none" stroke-linecap="round"/>`:'';
   back=tail;bodyS=`${arms}<path d="M30 52 L33 22 L52 38Z M90 52 L87 22 L68 38Z" fill="${body}"/><path d="M35 44 L36 29 L46 37Z M85 44 L84 29 L74 37Z" fill="#ff9ebb" opacity=".75"/><path d="${blob}" fill="${body}"/><ellipse cx="60" cy="90" rx="23" ry="14" fill="${belly}" opacity=".7"/>${shine}<path d="M31 80 h-14M31 85 l-13 4M89 80 h14M89 85 l13 4" stroke="${mix(color,'#1d2b3a',.55)}" stroke-width="1.6" stroke-linecap="round"/>`;
   deco=(st>=2?`<path d="M38 98 q22 10 44 0" stroke="#e5604f" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="60" cy="103" r="4.5" fill="#ffd36e" stroke="#c99a2e" stroke-width="1.2"/>`:'')+(st>=3?sparkle(28,28,5)+sparkle(96,32,4,'#ff9ebb'):'');break}
  case'nimbus':{back=[ '',sparkle(98,30,5),`<g fill="none" stroke-width="5" stroke-linecap="round" opacity=".9"><path d="M10 92 A50 72 0 0 1 110 92" stroke="#ff9ebb"/><path d="M16 92 A44 66 0 0 1 104 92" stroke="#ffd36e"/><path d="M22 92 A38 60 0 0 1 98 92" stroke="#7cc8ff"/></g>`,
    `<circle class="evo-glow" cx="100" cy="22" r="11" fill="#ffd36e"/><g fill="none" stroke-width="5" stroke-linecap="round" opacity=".9"><path d="M10 92 A50 72 0 0 1 110 92" stroke="#ff9ebb"/><path d="M16 92 A44 66 0 0 1 104 92" stroke="#ffd36e"/><path d="M22 92 A38 60 0 0 1 98 92" stroke="#7cc8ff"/></g>`][st];
   bodyS=`<g fill="${body}"><circle cx="38" cy="76" r="21"/><circle cx="60" cy="62" r="27"/><circle cx="84" cy="76" r="20"/><rect x="24" y="76" width="74" height="30" rx="15"/></g><ellipse cx="60" cy="92" rx="26" ry="11" fill="${belly}" opacity=".6"/><ellipse cx="47" cy="47" rx="9" ry="5" fill="#fff" opacity=".45" transform="rotate(-24 47 47)"/>`;dy=4;break}
  case'faisca':{const flame='M60 14 C70 32 97 46 97 76 C97 96 81 107 60 107 C39 107 23 96 23 76 C23 58 35 50 41 36 C45 48 51 50 53 43 C55 33 55 24 60 14Z';
   bodyS=`${arms}<path class="evo-flicker" d="${flame}" fill="${body}"/><path d="M60 52 C67 62 84 70 84 86 C84 98 73 104 60 104 C47 104 36 98 36 86 C36 74 48 68 60 52Z" fill="${mix(color,'#fff6c8',.6)}" opacity=".75"/>`;
   deco=[ '',sparkle(92,40,4),sparkle(92,40,4)+sparkle(26,48,3.5,'#ff9ebb'),sparkle(92,40,5)+sparkle(26,48,4,'#ff9ebb')+sparkle(60,8,5,'#7cc8ff')][st];dy=-6;break}
  case'chimp':{const tan=mix(color,'#f3d2ad',.72),dark=mix(color,'#140c08',.35);
   const phones=`<path d="M20 60 Q20 20 60 20 Q100 20 100 60" stroke="#121212" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="5" y="56" width="17" height="28" rx="8" fill="#121212"/><rect x="98" y="56" width="17" height="28" rx="8" fill="#121212"/><rect x="9" y="61" width="9" height="18" rx="4.5" fill="#bf00ff"/><rect x="102" y="61" width="9" height="18" rx="4.5" fill="#00a3ff"/>`;
   const shades=`<g transform="rotate(-4 60 41)"><rect x="34" y="34" width="22" height="12" rx="5" fill="#121212"/><rect x="64" y="34" width="22" height="12" rx="5" fill="#121212"/><path d="M56 39 h8" stroke="#121212" stroke-width="3"/><path d="M38 37 l7 0" stroke="#fff" stroke-width="1.6" opacity=".5" stroke-linecap="round"/><path d="M68 37 l7 0" stroke="#fff" stroke-width="1.6" opacity=".5" stroke-linecap="round"/></g>`;
   const pipe=`<path d="M68 90 q10 2 16 -2" stroke="#3a2518" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M82 82 h9 v8 q0 5 -5 5 h0 q-4 0 -4 -5z" fill="#5a3a26"/><rect x="81" y="80" width="11" height="3.5" rx="1.5" fill="#3a2518"/><circle class="evo-bubble-up" cx="90" cy="70" r="3.6" fill="none" stroke="#bfe6ff" stroke-width="1.5"/><circle class="evo-bubble-up b2" cx="96" cy="62" r="2.6" fill="none" stroke="#f0c2ff" stroke-width="1.4"/>`;
   bodyS=`<ellipse class="evo-arm l" cx="22" cy="90" rx="7" ry="9.5" fill="${dark}"/><ellipse class="evo-arm r" cx="98" cy="90" rx="7" ry="9.5" fill="${dark}"/><circle cx="18" cy="70" r="12" fill="${color}"/><circle cx="102" cy="70" r="12" fill="${color}"/><circle cx="18" cy="70" r="7" fill="${tan}"/><circle cx="102" cy="70" r="7" fill="${tan}"/><path d="${blob}" fill="${color}"/><path d="M60 54 C70 47 89 52 89 65 C89 73 85 77 85 82 C85 97 74 105 60 105 C46 105 35 97 35 82 C35 77 31 73 31 65 C31 52 50 47 60 54Z" fill="${tan}"/><path d="M48 34 q12 -6 24 0" stroke="${dark}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/><ellipse cx="56" cy="79" rx="1.6" ry="1.2" fill="#4a3022"/><ellipse cx="64" cy="79" rx="1.6" ry="1.2" fill="#4a3022"/>`;
   deco=(st>=1&&accessory!=='fones'?phones:'')+(st>=2&&!['oculos','bone','coroa'].includes(accessory)?shades:'')+(st>=3?pipe+sparkle(26,30,5,'#ff00ff'):'');dy=0;break}
  case'pingo':{const drop='M60 14 C72 36 100 56 100 78 C100 96 82 107 60 107 C38 107 20 96 20 78 C20 56 48 36 60 14Z';
   bodyS=`${arms}<path d="${drop}" fill="${body}"/><ellipse cx="60" cy="92" rx="25" ry="12" fill="${belly}" opacity=".6"/><path d="M46 42 q-8 12 -9 24" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".5"/>`;
   deco=['',`<circle class="evo-bubble-up" cx="96" cy="44" r="4" fill="none" stroke="${shade}" stroke-width="1.6"/>`,`<circle class="evo-bubble-up" cx="96" cy="44" r="4" fill="none" stroke="${shade}" stroke-width="1.6"/><circle class="evo-bubble-up b2" cx="24" cy="52" r="3" fill="none" stroke="${shade}" stroke-width="1.4"/>`,
    `<circle class="evo-bubble-up" cx="96" cy="44" r="4" fill="none" stroke="${shade}" stroke-width="1.6"/><circle class="evo-bubble-up b2" cx="24" cy="52" r="3" fill="none" stroke="${shade}" stroke-width="1.4"/><g transform="translate(60 26)"><path d="M0 0 q-9 -4 -10 -12 q8 0 10 8 q2 -8 10 -8 q-1 8 -10 12z" fill="#6cc47f"/></g>`][st];dy=-6;break}
 }
 const confetti=md==='festa'?`<g class="evo-confetti">${[[18,30,'#ffd36e'],[102,28,'#ff9ebb'],[12,62,'#83a7ff'],[108,58,'#8af0d0'],[28,14,'#c9a6ff'],[94,12,'#ffa86b']].map(([x,y,c],i)=>`<rect x="${x}" y="${y}" width="5" height="5" rx="1.2" fill="${c}" style="animation-delay:${i*90}ms"/>`).join('')}</g>`:'';
 return `<svg class="evo evo--${md} evo-sp--${SP}" viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="${label}">${confetti}<ellipse class="evo-shadow" cx="60" cy="110" rx="30" ry="4.5" fill="rgba(0,0,0,.18)"/><g class="evo-body">${back}${bodyS}${deco}${cheeks}${brows}${eyes}${mouth}${extra}${acc?`<g transform="translate(0 ${dy})">${acc}</g>`:''}</g></svg>`}

/* ---------- Sugestões de metas (o Evo ajuda a criar) ---------- */
const TEMPLATES={
 health:[{name:'Caminhada leve',weekly:3,duration:25,preferred:'morning',why:'Movimento simples que cabe em qualquer rotina.'},{name:'Treino de força',weekly:3,duration:45,preferred:'evening',why:'Constrói energia para a semana inteira.'},{name:'Alongamento ao acordar',weekly:5,duration:10,preferred:'morning',why:'Dez minutos que destravam o dia.'}],
 mind:[{name:'Ler 15 páginas',weekly:4,duration:20,preferred:'evening',why:'Um livro por mês sem esforço heroico.'},{name:'Estudar um idioma',weekly:3,duration:30,preferred:'flex',why:'Constância vence intensidade.'},{name:'Curso online',weekly:2,duration:45,preferred:'evening',why:'Aprendizado que vira carreira.'}],
 business:[{name:'Bloco de foco profundo',weekly:4,duration:60,preferred:'morning',why:'Proteja tempo para o que gera valor.'},{name:'Prospecção ativa',weekly:3,duration:45,preferred:'flex',why:'Pipeline cheio é tranquilidade no fim do mês.'},{name:'Projeto pessoal',weekly:2,duration:60,preferred:'evening',why:'A ideia que você sempre adia.'}],
 life:[{name:'Tempo de qualidade com quem eu amo',weekly:2,duration:60,preferred:'evening',why:'Presença também é meta.'},{name:'Hobby criativo',weekly:2,duration:45,preferred:'flex',why:'Criar recarrega.'},{name:'Momento offline',weekly:3,duration:30,preferred:'evening',why:'Descanso de tela intencional.'}],
 home:[{name:'Organizar a casa',weekly:2,duration:30,preferred:'flex',why:'Ambiente leve, cabeça leve.'},{name:'Revisar finanças',weekly:1,duration:30,preferred:'flex',why:'Clareza sobre o dinheiro reduz ansiedade.'},{name:'Planejar a semana',weekly:1,duration:20,preferred:'evening',why:'Domingo de 20 minutos, semana sem susto.'}],
 other:[{name:'Algo novo esta semana',weekly:1,duration:30,preferred:'flex',why:'Pequenas aventuras mantêm a rotina viva.'}]};
const CAT_DAYS={morning:[1,2,3,4,5],evening:[1,2,3,4,5],flex:[1,2,3,4,5,6,0]};
/* ctx: {priorities, goals:[{id,name,category,weekly}], avgSleep, avgEnergy, goalRates:{id:rate}, openTasks} */
function suggestions(ctx){const out=[],have=new Set(ctx.goals.map(g=>g.category)),names=new Set(ctx.goals.map(g=>g.name.toLowerCase()));
 const tpl=(cat,i=0)=>{const t=(TEMPLATES[cat]||TEMPLATES.other).find((x,j)=>j>=i&&!names.has(x.name.toLowerCase()));return t?{kind:'new',category:cat,...t,days:t.weekly>5?[1,2,3,4,5,6,0]:CAT_DAYS[t.preferred]}:null};
 if(ctx.avgSleep!=null&&ctx.avgSleep<7&&!names.has('ritual para dormir'))out.push({kind:'new',category:'health',name:'Ritual para dormir',weekly:5,duration:15,preferred:'evening',days:[0,1,2,3,4],why:`Seu sono médio está em ${ctx.avgSleep.toFixed(1).replace('.',',')}h. Um ritual curto ajuda.`});
 if(ctx.avgEnergy!=null&&ctx.avgEnergy<=2.5&&!names.has('pausa para respirar'))out.push({kind:'new',category:'health',name:'Pausa para respirar',weekly:5,duration:10,preferred:'flex',days:[1,2,3,4,5],why:'Energia baixa nos check-ins. Dez minutos de pausa protegem o resto do dia.'});
 for(const g of ctx.goals){if((ctx.goalRates[g.id]||0)>=100&&g.weekly<7)out.push({kind:'levelup',goalId:g.id,name:g.name,category:g.category,why:`Você bateu 100% em “${g.name}”. Que tal ${g.weekly+1}x por semana?`})}
 if(ctx.openTasks)out.push({kind:'tasks',name:'Pendências de reuniões',category:'business',why:`${ctx.openTasks} pendência(s) vinda(s) das suas reuniões. Agende um bloco para resolvê-las.`});
 for(const p of ctx.priorities||[])if(!have.has(p)){const t=tpl(p);if(t){t.why=`Você marcou ${p==='health'?'Saúde':p==='mind'?'Aprendizado':p==='business'?'Negócios':p==='life'?'Vida pessoal':'Organização'} como prioridade e ainda não tem meta nessa área.`;out.push(t)}}
 if(out.length<3)for(const cat of ['health','mind','business','life','home'])if(out.length<4){const t=tpl(cat);if(t&&!out.some(o=>o.name===t.name))out.push(t)}
 return out.slice(0,4)}

/* ---------- Anotações do Gemini → pendências ---------- */
const deaccent=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const NEXT_RX=/^(?:#+\s*)?(?:pr[oó]xim[ao]s?\s+(?:etapas|passos)(?:\s+sugerid[ao]s)?|etapas\s+seguintes|(?:suggested\s+)?next\s+steps|action\s+items|itens\s+de\s+a[cç][aã]o|encaminhamentos|tarefas|to-?dos?|follow[- ]?ups?)\s*:?\s*$/i;
const STOP_RX=/^(?:#+\s*)?(?:resumo|summary|detalhes|details|decis[oõ]es|decisions|transcri[cç][aã]o|transcript|participantes|attendees|convidados|anexos|attachments|observa[cç][oõ]es|notas|notes|t[oó]picos|topics)\b.{0,30}$/i;
const SUMMARY_RX=/^(?:#+\s*)?(?:resumo|summary)\s*:?\s*$/i;
const BULLET_RX=/^\s*(?:[-*•●◦▪–]\s+|\d{1,2}[.)]\s+|\[\s?[xX✓]?\s?\]\s*|[☐☑✅🔲]\s*)/;
const GROUP_RX=/^(todos|todas|equipe|time|n[oó]s|grupo|all|everyone|team|the group)$/i;
const NAME='[A-ZÁÉÍÓÚÂÊÔÃÕÇÀ][\\wÀ-ÿ.\'’-]*(?:\\s+(?:da|de|do|dos|das|e)?\\s*[A-ZÁÉÍÓÚÂÊÔÃÕÇÀ][\\wÀ-ÿ.\'’-]*){0,3}';
const OWNER_SAY=new RegExp(`^(${NAME}(?:\\s*(?:,|\\be\\b|\\band\\b|&)\\s*${NAME})*)\\s+(vai|v[aã]o|ir[aá]|ir[aã]o|deve|devem|ficou de|ficaram de|ficar[aá] respons[aá]vel por|se comprometeu a|precisa|will|should|needs to|is going to|to)\\s+(.+)$`);
const OWNER_COLON=new RegExp(`^(${NAME}(?:\\s*(?:,|\\be\\b|\\band\\b|&)\\s*${NAME})*)\\s*[:–—]\\s+(.+)$`);
const WEEK={domingo:0,segunda:1,'segunda-feira':1,terca:2,'terca-feira':2,quarta:3,'quarta-feira':3,quinta:4,'quinta-feira':4,sexta:5,'sexta-feira':5,sabado:6,sunday:0,monday:1,tuesday:2,wednesday:3,thursday:4,friday:5,saturday:6};
const MONTHS={jan:1,fev:2,feb:2,mar:3,abr:4,apr:4,mai:5,may:5,jun:6,jul:7,ago:8,aug:8,set:9,sep:9,out:10,oct:10,nov:11,dez:12,dec:12};
function pad(n){return String(n).padStart(2,'0')}
function kd(d){return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`}
function parseMeetingDate(s){let m=/(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/.exec(s);if(m)return `${m[1]}-${pad(m[2])}-${pad(m[3])}`;m=/\b(\d{1,2})\/(\d{1,2})\/(\d{2,4})\b/.exec(s);if(m)return `${m[3].length===2?'20'+m[3]:m[3]}-${pad(m[2])}-${pad(m[1])}`;
 m=/\b(\d{1,2})\s+de\s+([a-zç]{3})[a-zç.]*\s+(?:de\s+)?(\d{4})/i.exec(deaccent(s));if(m&&MONTHS[m[2]])return `${m[3]}-${pad(MONTHS[m[2]])}-${pad(m[1])}`;
 m=/\b([a-z]{3})[a-z.]*\s+(\d{1,2}),?\s+(\d{4})/i.exec(s);if(m&&MONTHS[m[1].toLowerCase()])return `${m[3]}-${pad(MONTHS[m[1].toLowerCase()])}-${pad(m[2])}`;return ''}
function dueFrom(text,base){const t=deaccent(text),ref=base?new Date(base+'T12:00:00'):new Date();let m=/\b(?:ate|by|prazo:?|para|until|due)\s+(?:o\s+dia\s+|a\s+|o\s+)?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/.exec(t);
 if(m){let y=m[3]?(m[3].length===2?2000+Number(m[3]):Number(m[3])):ref.getFullYear();const d=new Date(y,Number(m[2])-1,Number(m[1]),12);if(!m[3]&&d<ref)d.setFullYear(y+1);return kd(d)}
 if(/\b(amanha|tomorrow)\b/.test(t)){ref.setDate(ref.getDate()+1);return kd(ref)}if(/\b(hoje|today)\b/.test(t))return kd(ref);
 if(/\b(fim|final) da semana|end of (the )?week\b/.test(t)){ref.setDate(ref.getDate()+((5-ref.getDay()+7)%7||7));return kd(ref)}
 if(/\b(proxima semana|next week)\b/.test(t)){ref.setDate(ref.getDate()+((1-ref.getDay()+7)%7||7));return kd(ref)}
 m=/\b(?:ate|by|na|no|on|para|ate a|ate o)\s+(?:proxima\s+|next\s+)?(domingo|segunda(?:-feira)?|terca(?:-feira)?|quarta(?:-feira)?|quinta(?:-feira)?|sexta(?:-feira)?|sabado|sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/.exec(t);
 if(m){const wd=WEEK[m[1]];ref.setDate(ref.getDate()+(((wd-ref.getDay())+7)%7||7));return kd(ref)}return ''}
function names(list){return String(list||'').split(/[,;\n]/).map(deaccent).filter(x=>x.length>=2)}
function matchesMe(str,me){const s=deaccent(str);return me.some(n=>{if(s===n)return true;const re=new RegExp(`(^|[^a-z])${n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}([^a-z]|$)`);return re.test(s)})}
function cleanTitle(t){return t.replace(/\s*[-–—]\s*(anota[cç][oõ]es|notas)\s+(do|por|by)\s+gemini.*$/i,'').replace(/\s*[-–—]\s*notes\s+by\s+gemini.*$/i,'').replace(/\s*[-–—]\s*\d{4}\/\d{2}\/\d{2}.*$/,'').replace(/^anota[cç][oõ]es\s*[:-]\s*/i,'').trim()}
function hash(s){let h=2166136261;for(const ch of deaccent(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
function ucfirst(s){s=String(s||'').trim();return s?s[0].toUpperCase()+s.slice(1):s}
function parseLine(raw,me,base){let text=raw.replace(BULLET_RX,'').replace(/\*\*/g,'').replace(/\s+/g,' ').trim();if(text.length<4)return null;let owner='',detail='',m;
 if((m=/^\[([^\]]{2,80})\]\s*(.+)$/.exec(text))){owner=m[1];text=m[2]}
 else if((m=OWNER_SAY.exec(text))&&m[1].split(/\s+/).length<=8){owner=m[1];text=ucfirst(m[2].match(/^(will|should|to|needs to|is going to)$/i)?m[3]:m[3])}
 else if((m=OWNER_COLON.exec(text))&&m[1].split(/\s+/).length<=8&&!/^(prazo|data|obs|nota|status)$/i.test(m[1])){owner=m[1];text=m[2]}
 const split=/^(.{6,90}?):\s+(.{8,})$/.exec(text);if(split){text=split[1];detail=split[2]}
 owner=owner.replace(/^[@\s]+|[\s.]+$/g,'');const ownersArr=owner?owner.split(/\s*(?:,|\be\b|\band\b|&)\s*/i).filter(Boolean):[];
 const group=ownersArr.some(o=>GROUP_RX.test(o.trim()));const mine=me.length&&ownersArr.some(o=>matchesMe(o,me));const mention=me.length&&matchesMe(text+' '+detail,me);
 const role=mine?'mine':(group||mention)?'involves':owner?'others':'unassigned';
 return {title:ucfirst(text).slice(0,140),detail:ucfirst(detail).slice(0,400),owner,role,due:dueFrom(text+' '+detail,base)}}

function parse(input,opts={}){const me=names(opts.myNames);const lines=String(input||'').replace(/\r/g,'').split('\n').map(l=>l.replace(/ /g,' ').trimEnd());
 const first=lines.find(l=>l.trim()&&!NEXT_RX.test(l.trim())&&!STOP_RX.test(l.trim()))||'';let title=cleanTitle(opts.title||first.trim()).slice(0,120)||'Reunião';
 const date=parseMeetingDate(opts.title||'')||parseMeetingDate(lines.slice(0,6).join(' '))||opts.date||'';
 let inNext=false,inSummary=false,found=false;const summary=[],raw=[];
 for(const l of lines){const t=l.trim();if(!t){continue}
  if(NEXT_RX.test(t)){inNext=true;inSummary=false;found=true;continue}
  if(SUMMARY_RX.test(t)){inSummary=true;inNext=false;continue}
  if(STOP_RX.test(t)&&t.length<45){inNext=false;inSummary=false;continue}
  if(inNext)raw.push(t);else if(inSummary&&summary.join(' ').length<420)summary.push(t)}
 let candidates=raw;let guessed=false;
 if(!found){guessed=true;candidates=lines.map(x=>x.trim()).filter(t=>BULLET_RX.test(t)&&(/^\s*\S+\s*\[/.test(t)||/\[[^\]]+\]/.test(t)||OWNER_SAY.test(t.replace(BULLET_RX,''))||/\b(enviar|preparar|revisar|agendar|criar|definir|validar|apresentar|ligar|send|prepare|review|schedule|create|follow up)\b/i.test(t)))}
 const seen=new Set(),items=[];for(const r of candidates){const it=parseLine(r,me,date);if(!it)continue;const h=hash(title+'|'+it.title);if(seen.has(h))continue;seen.add(h);items.push({...it,hash:h,pick:it.role==='mine'||it.role==='involves'||(!guessed&&it.role==='unassigned')})}
 return {title,date,summary:summary.join(' ').slice(0,420),items,guessed,me:me.length}}

/* Converte HTML (Docs exportado) em texto simples preservando quebras */
function htmlToText(html){const doc=new DOMParser().parseFromString(String(html||''),'text/html');doc.querySelectorAll('br').forEach(b=>b.replaceWith('\n'));doc.querySelectorAll('li').forEach(li=>li.prepend('- '));doc.querySelectorAll('p,div,li,h1,h2,h3,h4,h5,h6,tr').forEach(el=>el.append('\n'));return (doc.body?.textContent||'').replace(/\n{3,}/g,'\n\n')}

window.EvolvePlus={hashCode,tryUnlock,SPECIES,stageName,DESIGN_SYSTEMS,lum,PRESETS,BGS,FONTS,SIZES,MASCOT_COLORS,ACCESSORIES,HOME_BLOCKS,MOODS,STAGES,defaults,normalize,apply,colors,surprise,mix,
 mascot:{svg,mood,line,levelFromXp},suggestions,TEMPLATES,meetings:{parse,htmlToText,dueFrom,names}};
})();
