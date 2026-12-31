const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// desenho
const ICO={us:'<path d="M3 21V11l6 4v-4l6 4V4h4v17zM2 21h20M8 18h1M13 18h1"/>','v': '<path d="M2 6h11v11H2zM13 10h4.500l3.500 3.500V17h-8z"/><circle cx="6.500" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>', 'a': '<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M7 7h4v4H7zM14 12h2a2 2 0 0 1 2 2v3a1.5 1.5 0 0 0 3 0V9l-3-3"/>', 'q': '<path d="M20.500 7.500a5 5 0 0 1-6.800 5.800L7 20a2.100 2.100 0 0 1-3-3l6.700-6.700A5 5 0 0 1 16.500 3.500l-2.800 2.800.6 3.400 3.400.6z"/>'},ico=k=>`<span class="bo ${k}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg></span>`;
function ceu(){const h=new Date().getHours(),c=h>=5&&h<7?'cedo':h>=7&&h<17?'dia':h>=17&&h<19?'tarde':'noite';$('top').dataset.ceu=c;cena.ceu=c}
let tela='viagem';function mostra(t){tela=t;$('s-viagem').hidden=t!=='viagem';$('s-dados').hidden=t==='viagem';$('res').hidden=t!=='resumo';$('hist').hidden=t!=='historico';$('tit').textContent=t==='resumo'?'Resumo':'Histórico';
  $('nav').querySelectorAll('button').forEach(b=>b.dataset.t===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));scrollTo(0,0)}
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)mostra(b.dataset.t)};
// dados: tudo fica guardado neste aparelho
const ler=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},gua=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const vazio=()=>({viagens:{},abastecimentos:{},motoristas:{}}),srv={...vazio(),...ler('cv_dados',{})};
let pronto=true,erroGravar=false,periodo=ler('cv_per','mes'),lim=100,form=null;
const todos=c=>Object.entries(srv[c]).map(([id,d])=>({...d,id}));
const limpo=({id,...d})=>d,novoId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function salvar(c,id,d){if(d)srv[c][id]=d;else delete srv[c][id];erroGravar=!gua('cv_dados',srv);pinta()}
// formatos
const nf=(v,a=0,b=2)=>v.toLocaleString('pt-BR',{minimumFractionDigits:a,maximumFractionDigits:b}),rs=v=>'R$\u00a0'+nf(v,2,2),dois=n=>String(n).padStart(2,'0');
const hora=t=>{const d=new Date(t);return dois(d.getHours())+':'+dois(d.getMinutes())},dia=t=>new Date(t).setHours(0,0,0,0);
const data=t=>new Date(t).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',year:new Date(t).getFullYear()===new Date().getFullYear()?undefined:'numeric'});
const dur=ms=>{const m=Math.max(0,Math.floor(ms/6e4));return Math.floor(m/60)+'h '+dois(m%60)+'min'};
const paraCampo=t=>{if(!t)return'';const d=new Date(t);return`${d.getFullYear()}-${dois(d.getMonth()+1)}-${dois(d.getDate())}T${hora(t)}`};
const num=(v,mil)=>{v=v.trim().replace(/\s|R\$/g,'');if(!v)return null;if(v.includes(','))v=v.replace(/\./g,'').replace(',','.');else if(mil&&/^\d{1,3}(\.\d{3})+$/.test(v))v=v.replace(/\./g,'');return/^\d+(\.\d+)?$/.test(v)?+v:NaN};
const txt=v=>v==null?'':String(v).replace('.',',');
// períodos
const P={hoje:'Hoje',semana:'Esta semana',mes:'Este mês',passado:'Mês passado',tudo:'Tudo'};
function faixa(){const n=new Date(),y=n.getFullYear(),m=n.getMonth(),h=dia(n);
  return{hoje:[h,Infinity],semana:[new Date(y,m,n.getDate()-(n.getDay()+6)%7).getTime(),Infinity],mes:[new Date(y,m,1).getTime(),Infinity],passado:[new Date(y,m-1,1).getTime(),new Date(y,m,1).getTime()],tudo:[-Infinity,Infinity]}[periodo]}
if(!P[periodo])periodo='mes';
$('per').innerHTML=Object.entries({hoje:'Hoje',semana:'Semana',mes:'Mês',passado:'Mês passado',tudo:'Tudo'}).map(([k,v])=>`<button data-p="${k}">${v}</button>`).join('');
const abertas=()=>todos('viagens').filter(v=>!v.fim).sort((a,b)=>b.inicio-a.inicio),aberta=()=>abertas()[0];
const comQuem=v=>v.trocas?.length?v.trocas[v.trocas.length-1].para:v.motorista||'';
const quemFoi=v=>[...new Set([v.motorista,...(v.trocas||[]).map(x=>x.para),v.motoristaFim].filter(Boolean))];
const kmDe=v=>v.km1!=null&&v.km2!=null?v.km2-v.km1:0;
function calc(){const[a,b]=faixa(),ok=t=>t>=a&&t<b,vs=todos('viagens').filter(v=>ok(v.inicio)),ab=todos('abastecimentos').filter(x=>ok(x.em)),f=vs.filter(v=>v.fim);
  const l=ab.reduce((t,x)=>t+x.litros,0),g=ab.reduce((t,x)=>t+x.total,0);
  const nu=f.map(naUsina).filter(Boolean);return{vs,ab,us:nu.length?nu.reduce((a,b)=>a+b)/nu.length:0,qb:vs.filter(v=>v.quebra==='sim').length,q:f.length,tempo:f.reduce((t,v)=>t+v.fim-v.inicio,0),peso:f.reduce((t,v)=>t+(v.peso||0),0),f,km:f.reduce((t,v)=>t+kmDe(v),0),l,g}}
let eu=ler('cv_mot','');
const LOC={roca:['Roça',{carregado:'Carregado',aguardando:'Aguardando carregar',vazio:'Vazio'}],usina:['Usina',{carregado:'Carregado',descarregado:'Descarregado'}]};
const local=x=>LOC[x.loc]?LOC[x.loc][0]+(LOC[x.loc][1][x.est]?', '+LOC[x.loc][1][x.est].toLowerCase():''):'';
// aceita toneladas (74,350 ou 74.350) ou quilos (74350)
const lePeso=v=>{let n=num(v);if(n>=1000)n/=1000;return n>120?NaN:n},ton=v=>nf(v,0,3)+' t';
const nomes=()=>todos('motoristas').sort((a,b)=>a.nome.localeCompare(b.nome));
function locs(){document.querySelectorAll('.lc').forEach(g=>{const p=g.dataset.p,l=$(p+'_loc').value,e=$(p+'_est').value;g.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l));
  g.querySelector('.es').hidden=!LOC[l];g.querySelector('.op').innerHTML=LOC[l]?Object.entries(LOC[l][1]).map(([k,v])=>`<button type="button" data-e="${k}" aria-pressed="${k===e}">${v}</button>`).join(''):''})}
document.querySelectorAll('.lc').forEach(g=>g.onclick=e=>{const{l,e:s}=e.target.dataset,p=g.dataset.p;if(l){if($(p+'_loc').value!==l)$(p+'_est').value='';$(p+'_loc').value=l}else if(s)$(p+'_est').value=s;else return;g.closest('dialog').querySelector('.err').textContent='';locs()});
function pesos(){for(const p of['v','q','s']){const n=lePeso($(p+'_peso').value);$(p+'_lp').querySelector('.pv').textContent=n?'Vai ficar registrado: '+ton(n):Number.isNaN(n)?'Confira o peso':''}}
for(const p of['v','q','s'])$(p+'_peso').oninput=pesos;
let depois=null;
function pintaMot(){$('mot').textContent=eu||'Escolher motorista';$('m_l').innerHTML=nomes().map(m=>`<div class="ch"><button type="button" data-n="${esc(m.nome)}" aria-pressed="${m.nome===eu}">${esc(m.nome)}</button><button type="button" data-r="${esc(m.id)}" aria-label="Remover ${esc(m.nome)}">Remover</button></div>`).join('')}
function abreMot(f){depois=f||null;$('m_n').value='';$('dm').querySelector('.err').textContent='';pintaMot();$('dm').showModal()}
function escolhe(n){eu=n;gua('cv_mot',n);const f=depois;depois=null;$('dm').close();pinta();f?.()}
$('mot').onclick=()=>abreMot();$('m_f').onclick=()=>{depois=null;$('dm').close()};
$('m_l').onclick=e=>{const{n,r}=e.target.dataset;if(n)escolhe(n);else if(r){const m=nomes().find(x=>x.id===r);if(m?.nome===eu){eu='';gua('cv_mot','')}salvar('motoristas',r,null)}};
$('fm').onsubmit=e=>{e.preventDefault();const n=$('m_n').value.trim().replace(/\s+/g,' ');if(!n){$('dm').querySelector('.err').textContent='Escreva o nome do motorista.';return}
  const j=nomes().find(m=>m.nome.toLowerCase()===n.toLowerCase());if(!j)salvar('motoristas',novoId(),{nome:n});escolhe(j?j.nome:n)};
const USI=[['uc','chegUsina','Cheguei na usina','Chegou na usina'],['us','saiUsina','Saí da usina','Saiu da usina']];
const naUsina=x=>x.chegUsina&&x.saiUsina>x.chegUsina?x.saiUsina-x.chegUsina:0;
for(const[b,k,,s]of USI)$(b).onclick=()=>{const v=aberta(),t=Date.now();if(!v)return;if(v[k])return t-v[k]>1500&&abre('v',v.id);
  salvar('viagens',v.id,{...limpo(v),[k]:t});aviso(s+' às '+hora(t),()=>{const x=pega('v',v.id);if(x)salvar('viagens',v.id,{...limpo(x),[k]:null})})};
$('dup').onclick=e=>{const id=e.target.dataset.id;if(id)detalhe(id)};
$('ass').onclick=()=>{const v=aberta();if(!v||!eu)return;const de=comQuem(v),a=v.trocas||[],n=[...a,{de,para:eu,t:Date.now()}];salvar('viagens',v.id,{...limpo(v),trocas:n});aviso(eu+' assumiu o caminhão',()=>{const x=pega('v',v.id);if(x)salvar('viagens',v.id,{...limpo(x),trocas:a})})};
const ultima=()=>todos('viagens').filter(v=>v.fim).sort((a,b)=>b.fim-a.fim)[0];
$('ult').onclick=()=>{const v=ultima();if(v)detalhe(v.id)};
function textoViagem(id){const x=pega('v',id);if(!x)return'';const f=x.fim||Date.now(),km=kmDe(x),ab=todos('abastecimentos').filter(a=>a.em>=x.inicio&&a.em<=f).sort((a,b)=>a.em-b.em);
  const h=t=>hora(t)+(dia(t)!==dia(x.inicio)?' ('+new Date(t).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+')':'');
  const mm=quemFoi(x),mot=mm.length>1?mm.slice(0,-1).join(', ')+' e '+mm[mm.length-1]:mm[0];
  return[`*${ordem[id]}ª viagem do dia ${new Date(x.inicio).toLocaleDateString('pt-BR')}*`,mot&&(mm.length>1?'Motoristas: ':'Motorista: ')+mot,x.loc&&'Início em: '+local(x),!!x.destino&&'Destino: '+x.destino,x.peso&&`*Peso da cana: ${ton(x.peso)}*`,'',
    'Início: '+h(x.inicio),x.chegUsina&&'Chegada na usina: '+h(x.chegUsina),x.saiUsina&&'Saída da usina: '+h(x.saiUsina),...(x.trocas||[]).map(q=>`${q.para} assumiu às ${h(q.t)}`),naUsina(x)&&'Tempo na usina: '+dur(naUsina(x)),x.fim?'Fim: '+h(x.fim):'Ainda em viagem',(x.fim?'Duração: ':'Tempo até agora: ')+dur(f-x.inicio),km&&`Km rodados: ${nf(km)} km`,'',
    ...ab.map(a=>`Abastecimento às ${h(a.em)}: ${nf(a.litros)} L a R$ ${nf(a.preco,2,3)} = ${rs(a.total)}${a.posto?', '+a.posto:''}`),x.quebra==='sim'?`*Quebra${x.quebraEm?' às '+h(x.quebraEm):''}:* ${x.quebraTxt}`:x.quebra==='nao'&&'Quebra: não teve'].filter(l=>l||l==='').join('\n').replace(/\u00a0/g,' ').trim()}
let atual,nHoje=0,ordem={};
const porMot=f=>{const m=new Map;for(const v of f)if(v.motorista){const x=m.get(v.motorista)||[v.motorista,0,0];x[1]++;x[2]+=v.peso||0;m.set(v.motorista,x)}return[...m.values()].sort((a,b)=>b[1]-a[1])};
function relogio(){ceu();if(atual){const x=Math.max(0,Math.floor((Date.now()-atual.inicio)/1000));$('rel').innerHTML=`${Math.floor(x/3600)}:${dois(Math.floor(x/60)%60)}<small>${dois(x%60)}</small>`}
  else $('rel').innerHTML=`${nHoje}<small>${nHoje===1?'viagem':'viagens'} hoje</small>`}
function pintaDia(){const h=dia(Date.now()),n=new Date(),f=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1).getTime(),pc=t=>(Math.min(f,Math.max(h,t))-h)/(f-h)*100;
  const vs=todos('viagens').filter(v=>v.inicio<f&&(v.fim||Date.now())>=h),ab=todos('abastecimentos').filter(x=>x.em>=h&&x.em<f),de=vs.filter(v=>v.inicio>=h&&v.fim);nHoje=de.length;
  $('hn').innerHTML=[['Viagens',nHoje],['Cana',ton(de.reduce((t,v)=>t+(v.peso||0),0))],['Na estrada',dur(vs.reduce((t,v)=>t+Math.max(0,(v.fim||Date.now())-Math.max(h,v.inicio)),0))],['Diesel',rs(ab.reduce((t,x)=>t+x.total,0))]].map(([a,b])=>`<div><dt>${a}</dt><dd class="n">${b}</dd></div>`).join('');
  $('dia').innerHTML=vs.map(v=>{const a=pc(v.inicio);return`<i class="${v.quebra==='sim'?'q':''}" style="left:${a}%;width:${pc(v.fim||Date.now())-a}%"></i>`}).join('')+ab.map(x=>`<i class="a" style="left:${pc(x.em)}%"></i>`).join('')+`<i class="ag" style="left:${pc(Date.now())}%"></i>`}
function pintaGraf(vs){const n=new Date(),y=n.getFullYear(),m=n.getMonth();let g=[];$('graf').hidden=periodo==='hoje';
  if(periodo==='semana'){const d=n.getDate()-(n.getDay()+6)%7;['seg','ter','qua','qui','sex','sáb','dom'].forEach((r,i)=>g.push([r,new Date(y,m,d+i),new Date(y,m,d+i+1)]))}
  else if(periodo==='tudo')for(let i=11;i>=0;i--){const a=new Date(y,m-i,1);g.push([a.toLocaleDateString('pt-BR',{month:'short'}).slice(0,3),a,new Date(y,m-i+1,1)])}
  else{const k=periodo==='mes'?m:m-1,q=new Date(y,k+1,0).getDate();for(let i=1;i<=q;i++)g.push([i===1||i%5===0&&i<q||i===q&&q===31&&0?i:'',new Date(y,k,i),new Date(y,k,i+1)])}
  const c=g.map(([,a,b])=>vs.filter(v=>v.fim&&v.inicio>=a&&v.inicio<b).length),mx=Math.max(1,...c);
  $('graf').firstChild.textContent=periodo==='tudo'?'Viagens por mês, últimos 12 meses':'Viagens por dia';
  $('bar').innerHTML=g.map(([r],i)=>`<div>${c[i]||''}<i style="height:${c[i]?c[i]/mx*122:2}px${c[i]?'':';background:var(--line)'}"></i><em>${r}</em></div>`).join('')}
function pinta(){
  const v=atual=aberta(),ab=abertas(),cq=v?comQuem(v):'';$('top').classList.toggle('anda',!!v);{const u=!!v&&!!v.chegUsina&&!v.saiUsina,des=v?.chegUsina&&v.saiUsina>v.chegUsina;cena.usina=u;cena.anda=!!v&&!u;cena.carga=v&&!des&&(v.est==='carregado'||v.peso)?1:0;cena.alerta=v?.quebra==='sim';ceu();cena.liga()}
  pintaDia();pintaMot();
  $('est').textContent=!pronto?'Carregando…':v?`${cq?cq+' em viagem':'Em viagem'} desde ${dia(v.inicio)===dia(Date.now())?'':new Date(v.inicio).toLocaleDateString('pt-BR',{day:'numeric',month:'short'})+', '}${hora(v.inicio)}${v.destino?' para '+v.destino:''}${v.loc?'. Início: '+local(v).toLowerCase():''}`:(h=>h>=5&&h<12?'Bom dia':h>=12&&h<18?'Boa tarde':'Boa noite')(new Date().getHours())+', pronto para sair';
  $('ir').disabled=!pronto;$('ir').textContent=v?'Finalizar viagem':'Iniciar viagem';$('det').hidden=$('queb').hidden=!v;$('ass').hidden=!v||!eu||!cq||cq===eu;$('ass').textContent=`Assumir o caminhão de ${cq}`;
  $('dup').hidden=ab.length<2;$('dup').innerHTML=ab.length<2?'':`<p>Tem ${ab.length} viagens abertas ao mesmo tempo. Abra e exclua a repetida.</p>`+ab.map(x=>`<button data-id="${esc(x.id)}">${esc((x.motorista||'Sem nome')+', '+new Date(x.inicio).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' às '+hora(x.inicio))}</button>`).join('');
  $('usi').hidden=!v;$('ult').hidden=!!v||!ultima();for(const[b,k,n,s]of USI){$(b).textContent=v?.[k]?s+' às '+hora(v[k]):n;$(b).classList.toggle('f',!!v?.[k])}$('qt').textContent=v?.quebra==='sim'?'Ver quebra':'Quebra';relogio();
  const nv=Object.keys(srv.viagens).length,ub=ler('cv_bk',0),dias=ub?Math.floor((Date.now()-ub)/864e5):null;
  $('sync').textContent=erroGravar?'Atenção: o celular não deixou gravar. Libere espaço e tente de novo.':nv>=5&&(dias===null||dias>=7)?'Faça uma cópia de segurança na aba Resumo.':'';
  $('bk_d').textContent=ub?'Última cópia: '+new Date(ub).toLocaleDateString('pt-BR')+' às '+hora(ub):'Você ainda não salvou nenhuma cópia.';
  $('per').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===periodo));
  const c=calc();pintaGraf(c.vs);const pm=porMot(c.f),mm=Math.max(1,...pm.map(m=>m[1]));
  $('pm').innerHTML=pm.length?'<h2>Por motorista</h2>'+pm.map(([n,q,p])=>`<div class="pm"><p><b>${esc(n)}</b><span>${q} ${q>1?'viagens':'viagem'}${p?' · '+ton(p):''}</span></p><i style="width:${q/mm*100}%"></i></div>`).join(''):'';
  $('nums').innerHTML=[[c.q===1?'viagem feita':'viagens feitas',c.q],['Cana transportada',ton(c.peso)],['Gasto com diesel',rs(c.g)],['Litros',nf(c.l)+' L'],['Valor médio do litro',c.l?rs(c.g/c.l):'–'],['Tempo em viagem',dur(c.tempo)],...(c.us?[['Tempo médio na usina',dur(c.us)]]:[]),['Com quebra',c.qb],...(c.km?[['Km rodados',nf(c.km)+' km']]:[])].map(([a,b])=>`<div><dt>${a}</dt><dd class="n">${b}</dd></div>`).join('');
  const ord=ordem={},cont={};todos('viagens').sort((a,b)=>a.inicio-b.inicio).forEach(x=>{const d=dia(x.inicio);ord[x.id]=cont[d]=(cont[d]||0)+1});
  const it=[...c.vs.map(x=>({t:x.inicio,x,k:'v'})),...c.ab.map(x=>({t:x.em,x,k:'a'}))].sort((a,b)=>b.t-a.t);
  const td={};for(const{t,x,k}of it){const q=td[dia(t)]??={v:0,g:0};if(k==='a')q.g+=x.total;else if(x.fim)q.v++}
  let h='',d0;for(const{t,x,k}of it.slice(0,lim)){const d=dia(t);if(d!==d0){const q=td[d];h+=`<div class="dh"><h3>${esc(data(t))}</h3><span>${[q.v?q.v+(q.v>1?' viagens':' viagem'):'',q.g?rs(q.g):''].filter(Boolean).join(' · ')}</span></div>`;d0=d}
    const km=kmDe(x);
    h+=k==='v'?`<button class="it" data-k="v" data-id="${esc(x.id)}">${ico(x.quebra==='sim'?'q':'v')}<b>${ord[x.id]}ª viagem do dia</b><span class="v">${x.fim?dur(x.fim-x.inicio):'Em andamento'}</span><small>${esc([`Início ${hora(x.inicio)}`+(x.fim?`, fim ${hora(x.fim)}`+(dia(x.fim)!==d?' de '+new Date(x.fim).toLocaleDateString('pt-BR',{day:'numeric',month:'short'}):''):''),quemFoi(x).join(' e '),local(x),x.peso?ton(x.peso):'',x.destino,km?nf(km)+' km':''].filter(Boolean).join(' · '))}</small>${x.quebra==='sim'?`<small class="qb">Quebra: ${esc(x.quebraTxt)}</small>`:''}</button>`
    :`<button class="it" data-k="a" data-id="${esc(x.id)}">${ico('a')}<b>Abastecimento</b><span class="v">${rs(x.total)}</span><small>${esc([hora(x.em),`${nf(x.litros)} L a R$ ${nf(x.preco,2,3)}`,x.posto,x.motorista].filter(Boolean).join(' · '))}</small></button>`}
  $('lista').innerHTML=h;$('lista').querySelectorAll('.it').forEach(e=>{if(!e.nextElementSibling?.matches('.it'))e.classList.add('u')});$('mais').hidden=it.length<=lim;
  $('vazio').hidden=!!it.length||!pronto;$('vazio').textContent=periodo==='tudo'?'Toque em “Iniciar viagem” quando sair. Cada viagem e abastecimento aparece aqui.':'Nada registrado neste período.'}
// aviso com desfazer
let tt,volta;function aviso(m,f){$('toast').hidden=false;$('toast').firstChild.textContent=m;volta=f;$('toast').lastChild.hidden=!f;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,8000)}
$('toast').lastChild.onclick=()=>{$('toast').hidden=true;volta?.()};
let trava=0;$('ir').onclick=()=>{if(Date.now()-trava<1200)return;trava=Date.now();const v=aberta(),t=Date.now();
  if(v){salvar('viagens',v.id,{...limpo(v),fim:t,motoristaFim:eu});fimAviso={id:v.id,t};abre('q',v.id)}
  else if(eu)abre('s');else abreMot(()=>abre('s'))};
$('ds').onclose=()=>form=null;$('ds').querySelector('.x').onclick=()=>$('ds').close();
$('fs').onsubmit=e=>{e.preventDefault();const er=m=>$('ds').querySelector('.err').textContent=m,m=$('s_mot').value,loc=$('s_loc').value,est=$('s_est').value,peso=lePeso($('s_peso').value);
  if(!m)return er('Escolha o motorista.');if(!loc)return er('Escolha roça ou usina.');if(!est)return er('Diga como estava o caminhão.');if(Number.isNaN(peso))return er('Confira o peso. Digite em toneladas (74,350) ou em quilos (74350).');
  $('ds').close();{const j=aberta();if(j)return aviso('Já tem viagem aberta'+(comQuem(j)?' com '+comQuem(j):'')+'. Use “Assumir o caminhão”.')}
  eu=m;gua('cv_mot',m);const t=Date.now(),id=novoId();salvar('viagens',id,{inicio:t,fim:null,motorista:m,loc,est,peso,destino:'',km1:null,km2:null,quebra:'',quebraTxt:''});aviso('Viagem iniciada às '+hora(t),()=>salvar('viagens',id,null))};
// formulários
const campos={v:['v_dest','v_ini','v_fim','v_k1','v_k2','v_q','v_txt','v_mot','v_loc','v_est','v_peso','v_uc','v_us'],q:['q_q','q_txt','q_peso'],s:['s_mot','s_loc','s_est','s_peso'],a:['a_lit','a_pre','a_posto','a_em']};
const pega=(k,id)=>todos(k==='a'?'abastecimentos':'viagens').find(x=>x.id===id);
let fimAviso=null;
function segs(){document.querySelectorAll('.seg').forEach(g=>{const q=$(g.dataset.p+'_q').value;g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.q===q));g.querySelector('label').hidden=q!=='sim'})}
document.querySelectorAll('.seg').forEach(g=>g.onclick=e=>{const q=e.target.dataset.q;if(!q)return;$(g.dataset.p+'_q').value=q;g.closest('dialog').querySelector('.err').textContent='';segs();if(q==='sim')$(g.dataset.p+'_txt').focus()});
const lerQ=p=>{const q=$(p+'_q').value,x=$(p+'_txt').value.trim();return{quebra:q,quebraTxt:q==='sim'?x:''}};
function abre(k,id,vals){const x=id&&pega(k,id);if(id&&!x)return;form={k,id};const D=$('d'+k);D.querySelector('.err').textContent='';const dl=D.querySelector('.del');if(dl)dl.hidden=!id;if(k==='q'){$('q_lp').hidden=!fimAviso;$('tq').textContent=fimAviso?'Viagem finalizada':'Quebra na viagem'}
  if(k==='v'||k==='s'){const l=nomes().map(m=>m.nome),a=k==='v'?x.motorista:eu;if(a&&!l.includes(a))l.unshift(a);$(k+'_mot').innerHTML='<option value="">Não informado</option>'+l.map(n=>`<option>${esc(n)}</option>`).join('')}
  if(k==='v')$('lfim').hidden=!x.fim;
  const ult=todos('abastecimentos').sort((a,b)=>b.em-a.em)[0];
  const ini=k==='v'?[x.destino,paraCampo(x.inicio),paraCampo(x.fim),txt(x.km1),txt(x.km2),x.quebra,x.quebraTxt,x.motorista,x.loc,x.est,txt(x.peso),paraCampo(x.chegUsina),paraCampo(x.saiUsina)]:k==='q'?[x.quebra,x.quebraTxt,txt(x.peso)]:k==='s'?[eu,'','','']:x?[txt(x.litros),txt(x.preco),x.posto,paraCampo(x.em)]:['',txt(ult?.preco),'',''];
  form.ini=ini;campos[k].forEach((c,i)=>$(c).value=(vals||ini)[i]??'');soma();segs();locs();pesos();D.showModal()}
const soma=()=>{const l=num($('a_lit').value,true),p=num($('a_pre').value);$('total').textContent=rs(l&&p?Math.round(l*p*100)/100:0)};
$('a_lit').oninput=$('a_pre').oninput=soma;
const quando=(c,i,o)=>$(c).value===form.ini[i]?o:$(c).value?new Date($(c).value).getTime():null;
$('dq').onclose=()=>{form=null;const a=fimAviso;fimAviso=null;if(a)aviso('Viagem finalizada às '+hora(a.t),()=>{const x=pega('v',a.id);if(x)salvar('viagens',a.id,{...limpo(x),fim:null,motoristaFim:''})});};
$('dq').querySelector('.x').onclick=()=>$('dq').close();
$('fq').onsubmit=e=>{e.preventDefault();const x=pega('q',form.id),q=lerQ('q'),er=m=>$('dq').querySelector('.err').textContent=m;if(!x)return $('dq').close();
  if(!q.quebra)return er('Toque em “Não teve” ou “Teve quebra”.');if(q.quebra==='sim'&&!q.quebraTxt)return er('Escreva o que quebrou.');
  const peso=lePeso($('q_peso').value);if(Number.isNaN(peso))return er('Confira o peso. Digite em toneladas (74,350) ou em quilos (74350).');
  salvar('viagens',x.id,{...limpo(x),...q,peso,quebraEm:q.quebra==='sim'?x.quebraEm||(x.fim?null:Date.now()):null});$('dq').close()};
$('queb').onclick=()=>{const v=aberta();if(!v)return;abre('q',v.id);$('q_q').value='sim';segs()};
for(const k of['v','a']){const D=$('d'+k);D.onclose=()=>form=null;D.querySelector('.x').onclick=()=>D.close();
  D.querySelector('.del').onclick=()=>{const c=k==='v'?'viagens':'abastecimentos',x=pega(k,form.id);D.close();if(!x)return;salvar(c,x.id,null);aviso(k==='v'?'Viagem excluída':'Abastecimento excluído',()=>salvar(c,x.id,limpo(x)))}}
$('fv').onsubmit=e=>{e.preventDefault();const x=pega('v',form.id),er=m=>$('dv').querySelector('.err').textContent=m;if(!x)return $('dv').close();
  const a=quando('v_ini',1,x.inicio),b=x.fim?quando('v_fim',2,x.fim):null,k1=num($('v_k1').value,true),k2=num($('v_k2').value,true);
  if(!a)return er('Informe a data e a hora do início.');if(x.fim&&!b)return er('Informe a data e a hora do fim.');if(b&&b<a)return er('O fim não pode ser antes do início.');
  if(Number.isNaN(k1)||Number.isNaN(k2))return er('Digite o km só com números.');if(k1!=null&&k2!=null&&k2<k1)return er('O km final não pode ser menor que o inicial.');
  const uc=quando('v_uc',11,x.chegUsina)||null,us=quando('v_us',12,x.saiUsina)||null,mi=t=>Math.floor(t/6e4);
  for(const[h,n]of[[uc,'A chegada na usina'],[us,'A saída da usina']])if(h&&(mi(h)<mi(a)||b&&mi(h)>mi(b)))return er(n+' precisa ficar entre o início e o fim da viagem.');
  const q=lerQ('v');if(q.quebra==='sim'&&!q.quebraTxt)return er('Escreva o que quebrou.');
  const peso=lePeso($('v_peso').value);if(Number.isNaN(peso))return er('Confira o peso. Digite em toneladas (74,350) ou em quilos (74350).');
  const id=form.id;$('dv').close();salvar('viagens',id,{...limpo(x),motorista:$('v_mot').value,loc:$('v_loc').value,est:$('v_est').value,peso,chegUsina:uc,saiUsina:us,inicio:a,fim:b,destino:$('v_dest').value.trim(),km1:k1,km2:k2,...q,quebraEm:q.quebra==='sim'?x.quebraEm||null:null});aviso('Viagem salva')};
$('fa').onsubmit=e=>{e.preventDefault();const x=form.id&&pega('a',form.id),l=num($('a_lit').value,true),p=num($('a_pre').value),er=m=>$('da').querySelector('.err').textContent=m;
  if(!(l>0))return er('Informe quantos litros abasteceu.');if(!(p>0))return er('Informe o valor do litro.');
  const id=form.id||novoId(),em=quando('a_em',3,x?.em)||Date.now(),total=Math.round(l*p*100)/100;$('da').close();
  salvar('abastecimentos',id,{em,litros:l,preco:p,total,posto:$('a_posto').value.trim(),motorista:x?x.motorista||'':eu});aviso('Abastecimento salvo: '+rs(total))};
$('abast').onclick=()=>abre('a');$('det').onclick=()=>{const v=aberta();if(v)abre('v',v.id)};
$('lista').onclick=e=>{const b=e.target.closest('.it');if(b)b.dataset.k==='v'?detalhe(b.dataset.id):abre('a',b.dataset.id)};
let verId;function detalhe(id){const x=pega('v',id);if(!x)return;verId=id;
  const fim=x.fim||Date.now(),ab=todos('abastecimentos').filter(a=>a.em>=x.inicio&&a.em<=fim),km=kmDe(x);
  const qd=t=>hora(t)+(dia(t)!==dia(x.inicio)?' de '+new Date(t).toLocaleDateString('pt-BR',{day:'numeric',month:'short'}):'');
  $('d_tit').textContent=ordem[id]+'ª viagem do dia';$('d_dia').textContent=data(x.inicio);$('d_dur').textContent=dur(fim-x.inicio);
  const ev=[{t:x.inicio,k:'v',n:'Saiu para a viagem',d:[local(x),x.motorista,x.km1!=null&&'Km '+nf(x.km1)].filter(Boolean).join(' · ')},...ab.map(a=>({t:a.em,k:'a',n:'Abasteceu '+rs(a.total),d:[`${nf(a.litros)} L a R$ ${nf(a.preco,2,3)}`,a.posto,a.motorista].filter(Boolean).join(' · ')}))];
  for(const[,k,,s]of USI)if(x[k])ev.push({t:x[k],k:'us',n:s,d:k==='saiUsina'&&naUsina(x)?'Ficou '+dur(naUsina(x))+' na usina':''});
  for(const q of x.trocas||[])ev.push({t:q.t,k:'v',n:q.para+' assumiu o caminhão',d:'Estava com '+q.de});
  if(x.quebra==='sim')ev.push({t:x.quebraEm||fim-1,k:'q',n:'Teve quebra',d:x.quebraTxt,s:!x.quebraEm});
  ev.sort((a,b)=>a.t-b.t);ev.push(x.fim?{t:x.fim,k:'v',n:'Finalizou a viagem',d:[x.motoristaFim,x.km2!=null&&'Km '+nf(x.km2)].filter(Boolean).join(' · ')}:{k:'v',n:'Ainda em viagem',s:1});
  $('d_ev').innerHTML=ev.map((e,i)=>`<div class="it${i===ev.length-1?' u':''}">${ico(e.k)}<b>${esc(e.n)}</b><span class="v">${e.s?'':qd(e.t)}</span>${e.d?`<small${e.k==='q'?' class="qb"':''}>${esc(e.d)}</small>`:''}</div>`).join('');
  $('d_l').innerHTML=[[quemFoi(x).length>1?'Motoristas':'Motorista',quemFoi(x).join(', ')||'Não informado'],['Início em',local(x)||'Não informado'],['Peso da cana',x.peso?ton(x.peso):'Não informado'],['Destino',x.destino||'Não informado'],['Km rodados',km?nf(km)+' km':'Não informado'],['Gasto com diesel',ab.length?`${rs(ab.reduce((s,a)=>s+a.total,0))} (${nf(ab.reduce((s,a)=>s+a.litros,0))} L)`:'Não abasteceu'],...(x.quebra==='sim'?[]:[['Quebra',x.quebra==='nao'?'Não teve':'Não informado']])].map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  $('d_cop').textContent='Mandar resumo no WhatsApp';$('d_man').hidden=true;$('d_exc').className='';$('d_exc').textContent='Excluir';$('dd').showModal()}
$('d_cop').onclick=async()=>{const s=textoViagem(verId);if(navigator.share){try{await navigator.share({text:s});return}catch(e){if(e.name==='AbortError')return}}try{await navigator.clipboard.writeText(s);$('d_cop').textContent='Copiado! Agora cole no WhatsApp'}catch{$('d_man').hidden=false;$('d_txt').value=s;$('d_txt').focus();$('d_txt').select()}};
$('d_x').onclick=()=>$('dd').close();$('d_ed').onclick=()=>{$('dd').close();abre('v',verId)};
$('d_exc').onclick=()=>{const b=$('d_exc');if(!b.className){b.className='c';b.textContent='Confirmar exclusão';return}
  const id=verId,x=pega('v',id);$('dd').close();if(x){salvar('viagens',id,null);aviso('Viagem excluída',()=>salvar('viagens',id,limpo(x)))}};
$('ver').onclick=()=>mostra('historico');
$('per').onclick=e=>{const p=e.target.dataset.p;if(p){periodo=p;lim=100;gua('cv_per',p);pinta()}};
$('mais').onclick=()=>{lim+=100;pinta()};
$('cop').onclick=async()=>{const c=calc(),t=`Resumo: ${P[periodo].toLowerCase()}\nViagens: ${c.q}\nCana: ${ton(c.peso)}\nTempo em viagem: ${dur(c.tempo)}${c.us?`\nTempo médio na usina: ${dur(c.us)}`:''}${c.km?`\nKm rodados: ${nf(c.km)}`:''}\nViagens com quebra: ${c.qb}\nDiesel: ${nf(c.l)} L\nGasto: ${rs(c.g)}${c.l?`\nValor médio do litro: ${rs(c.g/c.l)}`:''}${porMot(c.f).map(([n,q,p])=>`\n${n}: ${q} ${q>1?'viagens':'viagem'}${p?', '+ton(p):''}`).join('')}`;
  try{await navigator.clipboard.writeText(t);aviso('Resumo copiado. É só colar no WhatsApp.')}catch{aviso('Não deu para copiar neste aparelho.')}};
// cópia de segurança
$('bk_s').onclick=async()=>{const n=new Date(),nome=`viagens-${n.getFullYear()}-${dois(n.getMonth()+1)}-${dois(n.getDate())}.json`,s=JSON.stringify({app:'controle-de-viagens',...srv}),ok=()=>{gua('cv_bk',Date.now());pinta();aviso('Cópia salva')};
  const f=new File([s],nome,{type:'application/json'});
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return ok()}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=nome;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);ok()};
$('bk_r').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const d=JSON.parse(await f.text());if(d.app!=='controle-de-viagens')throw 0;const antes=JSON.stringify(srv),ob=x=>x&&typeof x==='object'&&!Array.isArray(x);let n=0;
    for(const c in vazio())for(const[id,x]of Object.entries(d[c]||{})){if(!ob(x)||c==='viagens'&&!(x.inicio>0)||c==='abastecimentos'&&!(x.em>0&&x.litros>0&&x.total>0)||c==='motoristas'&&typeof x.nome!=='string')continue;if(!srv[c][id]){srv[c][id]=x;if(c!=='motoristas')n++}}
    erroGravar=!gua('cv_dados',srv);pinta();aviso(n?`${n} ${n>1?'registros recuperados':'registro recuperado'}`:'Tudo dessa cópia já estava aqui',n?()=>{Object.assign(srv,JSON.parse(antes));gua('cv_dados',srv);pinta()}:null)}
  catch{aviso('Esse arquivo não é uma cópia deste aplicativo.')}};
// funcionar sem internet
setTimeout(()=>{try{$('ico').href=cena.icone()}catch{}},900);
navigator.storage?.persist?.().catch(()=>{});
$('inst').hidden=!(/iPhone|iPad|iPod/.test(navigator.userAgent)&&!navigator.standalone&&!matchMedia('(display-mode:standalone)').matches);
if('serviceWorker'in navigator){$('off').textContent='Preparando para funcionar sem internet…';navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>$('off').textContent='Pronto para abrir sem internet.').catch(()=>$('off').textContent=navigator.onLine?'Não consegui preparar o uso sem internet. Feche e abra de novo com sinal.':'')}
setInterval(relogio,1000);setInterval(pintaDia,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){pinta()}});
const comeca=d=>{if(d?.tela)mostra(d.tela);pinta();if(d?.form&&(!d.form.id||pega(d.form.k,d.form.id)))abre(d.form.k,d.form.id,d.vals);};
const hot=window.claude?.hot;hot?.snapshot?.(()=>form?{tela,form:{k:form.k,id:form.id},vals:campos[form.k].map(c=>$(c).value)}:{tela});
hot?.ready?hot.ready(comeca):comeca(hot?.data);
