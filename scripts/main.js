(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var finePointer=window.matchMedia('(pointer: fine)').matches;
var BRL0=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
var BRL2=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',minimumFractionDigits:2,maximumFractionDigits:2});
function escHtml(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

/* ---------- toasts ---------- */
var toastsEl=$('#toasts');
function toast(msg,kind){
 var t=document.createElement('div');t.className='toast'+(kind?' '+kind:'');t.textContent=msg;
 toastsEl.appendChild(t);
 while(toastsEl.children.length>3){toastsEl.removeChild(toastsEl.firstChild)}
 requestAnimationFrame(function(){requestAnimationFrame(function(){t.classList.add('in')})});
 setTimeout(function(){t.classList.remove('in');setTimeout(function(){if(t.parentNode)t.parentNode.removeChild(t)},400)},3200);
}

/* ---------- clock ---------- */
var clockFmt=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
var clockEls=$$('[data-clock]');
function tickClock(){var s=clockFmt.format(new Date());clockEls.forEach(function(el){el.textContent=s})}
tickClock();setInterval(tickClock,1000);

/* ---------- header / tape / totop ---------- */
var header=$('#siteHeader'),tapeFill=$('#tapeFill'),tapePct=$('#tapePct'),toTop=$('#toTop');
var scrollTick=false;
function onScroll(){
 if(scrollTick)return;scrollTick=true;
 requestAnimationFrame(function(){
  scrollTick=false;
  var y=window.scrollY||window.pageYOffset;
  header.classList.toggle('scrolled',y>30);
  var h=document.documentElement.scrollHeight-window.innerHeight;
  var p=h>0?Math.min(100,Math.max(0,y/h*100)):0;
  tapeFill.style.width=p+'%';tapePct.textContent=Math.round(p)+'%';
  toTop.classList.toggle('show',y>700);
 });
}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();
toTop.addEventListener('click',function(){window.scrollTo({top:0,behavior:reduced?'auto':'smooth'})});

/* ---------- mobile menu ---------- */
var burger=$('#burgerBtn'),mmenu=$('#mobileMenu'),menuOpen=false;
function setMenu(open){
 menuOpen=open;
 mmenu.classList.toggle('open',open);
 mmenu.setAttribute('aria-hidden',String(!open));
 burger.classList.toggle('x',open);
 burger.setAttribute('aria-expanded',String(open));
 burger.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');
 document.body.classList.toggle('lock',open);
}
burger.addEventListener('click',function(){setMenu(!menuOpen)});
$$('.mmenu a').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});

/* ---------- reveal + counters ---------- */
function runCount(el){
 if(el.dataset.done)return;el.dataset.done='1';
 var target=parseInt(el.getAttribute('data-count'),10)||0;
 if(reduced||target===0){el.textContent=String(target);return}
 var t0=performance.now(),dur=1300;
 function step(now){
  var k=Math.min(1,(now-t0)/dur);k=1-Math.pow(1-k,3);
  el.textContent=String(Math.round(target*k));
  if(k<1)requestAnimationFrame(step);
 }
 requestAnimationFrame(step);
}
var revObs=new IntersectionObserver(function(entries){
 entries.forEach(function(en){
  if(en.isIntersecting){en.target.classList.add('is-in');revObs.unobserve(en.target);
   $$('[data-count]',en.target).forEach(runCount);
  }
 });
},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
$$('[data-reveal]').forEach(function(el){revObs.observe(el)});

/* ---------- nav spy ---------- */
var navLinks=$$('nav.desk a');
var spyObs=new IntersectionObserver(function(entries){
 entries.forEach(function(en){
  if(en.isIntersecting){
   var id=en.target.id;
   navLinks.forEach(function(a){a.classList.toggle('on',a.getAttribute('data-nav')===id)});
  }
 });
},{rootMargin:'-40% 0px -55% 0px'});
['precos','como','monte','clientes','marca','contato'].forEach(function(id){var s=document.getElementById(id);if(s)spyObs.observe(s)});

/* ---------- accordions ---------- */
function initAccordion(items,headSel,single){
 items.forEach(function(item){
  var head=$(headSel,item);
  head.addEventListener('click',function(){
   var isOpen=item.classList.contains('open');
   if(single){items.forEach(function(o){o.classList.remove('open');$(headSel,o).setAttribute('aria-expanded','false')})}
   item.classList.toggle('open',!isOpen);
   head.setAttribute('aria-expanded',String(!isOpen));
  });
 });
}
initAccordion($$('.why'),'.why-head',true);
initAccordion($$('.faq-item'),'.faq-q',false);

/* ---------- process spy ---------- */
var steps=$$('.step'),procIdx=$('#procIdx'),procLabel=$('#procLabel'),stitches=$$('#procStitches i');
var stepNames=['Escolher','Sinal','Acompanhar','Receber'];
var curStep=0;
var stepObs=new IntersectionObserver(function(entries){
 entries.forEach(function(en){
  if(en.isIntersecting){
   var i=parseInt(en.target.getAttribute('data-step'),10);
   if(i===curStep)return;curStep=i;
   procIdx.textContent='0'+(i+1);
   procIdx.classList.remove('flip');void procIdx.offsetWidth;procIdx.classList.add('flip');
   procLabel.textContent=stepNames[i];
   stitches.forEach(function(s,j){s.classList.toggle('on',j<=i)});
   steps.forEach(function(s,j){s.classList.toggle('active',j===i)});
  }
 });
},{rootMargin:'-42% 0px -42% 0px'});
steps.forEach(function(s){stepObs.observe(s)});

/* ---------- manifesto words ---------- */
var mani=$('#manifesto'),maniText=$('#maniText');
var hlWords=['luxo.','junto','preço,','capricho.'];
(function(){
 var words=maniText.textContent.trim().split(/\s+/);
 maniText.innerHTML=words.map(function(w,i){
  var hl=hlWords.indexOf(w.toLowerCase())>-1;
  return '<span class="mw'+(hl?' hl':'')+'" style="--i:'+i+'">'+w+'</span>';
 }).join(' ');
})();
var maniObs=new IntersectionObserver(function(entries){
 entries.forEach(function(en){if(en.isIntersecting){mani.classList.add('in');maniObs.disconnect()}});
},{threshold:.25});
maniObs.observe(mani);

/* ---------- shared range fill ---------- */
function fillRange(el){
 var min=+el.min,max=+el.max,v=+el.value;
 el.style.setProperty('--val',((v-min)/(max-min)*100)+'%');
}

/* ---------- budget matcher ---------- */
var budgetEl=$('#budgetRange'),budgetOut=$('#budgetOut'),budgetHelp=$('#budgetHelp');
var stampEls=$$('[data-stamp]');
function priceOf(el){
 var holder=el.hasAttribute('data-price')?el:el.closest('[data-price]');
 return parseFloat(holder.getAttribute('data-price'));
}
var lastFit=null;
function updateMatcher(){
 var b=+budgetEl.value,okCount=0;
 fillRange(budgetEl);
 budgetOut.textContent=BRL0.format(b)+'/mês';
 stampEls.forEach(function(st){
  var p=priceOf(st);
  var fit=p<=b?'ok':(p<=b*1.35?'near':'no');
  var txt=fit==='ok'?'CABE NO BOLSO':(fit==='near'?'QUASE LÁ':'AINDA NÃO');
  if(fit==='ok')okCount++;
  st.classList.toggle('near',fit==='near');
  st.classList.toggle('no',fit==='no');
  if(st.textContent!==txt){
   st.textContent=txt;
   st.classList.remove('pop');void st.offsetWidth;st.classList.add('pop');
  }
 });
 var key=b+'|'+okCount;
 if(key!==lastFit){
  lastFit=key;
  budgetHelp.innerHTML='Com esse teto, <b>'+okCount+' de '+stampEls.length+'</b> peças cabem no bolso.'+(okCount<stampEls.length?' as outras parcelam em mais vezes — chama no zap.':' tudo cabe. bora escolher?');
 }
}
budgetEl.addEventListener('input',updateMatcher);

/* ---------- configurator ---------- */
var TYPES={
 site:{label:'Site',base:690,unit:90,unitName:'seções & páginas',slider:'Seções & páginas',integUnit:90,days:7},
 sistema:{label:'Sistema',base:2900,unit:180,unitName:'telas do painel',slider:'Telas do painel',integUnit:200,days:21},
 app:{label:'App simples',base:5900,unit:220,unitName:'telas do app',slider:'Telas do app',integUnit:200,days:35},
 auto:{label:'Automação',base:390,unit:70,unitName:'rotinas & robôs',slider:'Rotinas & robôs',integUnit:70,days:3}
};
var URG=[{label:'Padrão',mult:1,speed:1},{label:'Com pressa',mult:1.25,speed:1.4},{label:'Pra ontem',mult:1.5,speed:1.7}];
var state={type:'site',modules:5,integ:1,urg:0,pay:1,logo:false,textos:false,dominio:true,aula:false};
var proto='URD-26-'+String(Math.floor(1000+Math.random()*9000));
var elModules=$('#cfgModules'),elInteg=$('#cfgInteg');
var outModules=$('#modulesOut'),outInteg=$('#integOut'),lblModules=$('#modulesLabel');
var tkLines=$('#tkLines'),tkTotal=$('#tkTotal'),tkType=$('#tkType'),tkRitmo=$('#tkRitmo'),tkProto=$('#tkProto'),tkDays=$('#tkDays');
var tkPayLabel=$('#tkPayLabel'),tkPayBig=$('#tkPayBig'),tkPaySub=$('#tkPaySub'),cfgWhats=$('#cfgWhats');
function compute(){
 var t=TYPES[state.type],u=URG[state.urg];
 var rows=[];
 rows.push({k:'Base · '+t.label,v:t.base});
 rows.push({k:state.modules+' × '+t.unitName,v:state.modules*t.unit});
 if(state.integ>0)rows.push({k:state.integ+' × integrações',v:state.integ*t.integUnit});
 if(state.logo)rows.push({k:'Logo & identidade',v:190});
 if(state.textos)rows.push({k:'Textos prontos',v:120});
 if(state.dominio)rows.push({k:'Domínio + e-mail · 1 ano',v:90});
 if(state.aula)rows.push({k:'Aula em vídeo',v:80});
 var sub=rows.reduce(function(a,r){return a+r.v},0);
 var total=Math.round(sub*u.mult/10)*10;
 var days=Math.max(2,Math.ceil((t.days+state.modules*0.5+state.integ)/u.speed));
 return {rows:rows,mult:u.mult,total:total,days:days};
}
var prevTotal=null,totalRaf=null;
function tweenTotal(total){
 if(totalRaf)cancelAnimationFrame(totalRaf);
 if(reduced||prevTotal===null){tkTotal.textContent=BRL0.format(total);prevTotal=total;return}
 var from=prevTotal,t0=performance.now(),dur=380;prevTotal=total;
 function step(now){
  var k=Math.min(1,(now-t0)/dur);k=1-Math.pow(1-k,3);
  tkTotal.textContent=BRL0.format(Math.round(from+(total-from)*k));
  if(k<1){totalRaf=requestAnimationFrame(step)}else{totalRaf=null}
 }
 totalRaf=requestAnimationFrame(step);
}
function payLines(c){
 var total=c.total;
 if(state.pay===0){
  var disc=Math.round(total*0.95/10)*10;
  return {label:'à vista · 5% off aplicado',big:BRL0.format(disc),sub:'você economiza '+BRL0.format(total-disc)+' · pix ou boleto'};
 }
 if(state.pay===1){
  return {label:'no cartão, sem juros',big:'12x de '+BRL2.format(total/12),sub:'total '+BRL0.format(total)+' · sem entrada'};
 }
 var entry=Math.round(total*0.3/10)*10;
 var rest=total-entry;
 return {label:'entrada pra entrar na fila',big:BRL0.format(entry)+' + 10x de '+BRL2.format(rest/10),sub:'30% de sinal · restante '+BRL0.format(rest)+' parcelado'};
}
function specText(c){
 var t=TYPES[state.type],u=URG[state.urg],p=payLines(c);
 var lines=['FICHA '+proto+' — URDUME · ateliê de software','Peça: '+t.label+' · Ritmo: '+u.label];
 c.rows.forEach(function(r){lines.push('· '+r.k+' — '+BRL0.format(r.v))});
 if(c.mult!==1)lines.push('· Ritmo '+u.label+' — × '+String(c.mult).replace('.',','));
 lines.push('Total da peça: '+BRL0.format(c.total));
 lines.push('Pagamento: '+p.big+' ('+p.sub+')');
 lines.push('Prazo: ~'+c.days+' dias · fila em até 3 dias');
 lines.push('Garantia: 7 dias · código no seu nome');
 return lines.join('\n');
}
function render(){
 var c=compute(),t=TYPES[state.type],u=URG[state.urg],p=payLines(c);
 lblModules.textContent=t.slider;
 outModules.textContent=String(state.modules);
 outInteg.textContent=String(state.integ);
 fillRange(elModules);fillRange(elInteg);
 tkProto.textContent='Nº '+proto;
 tkType.textContent=t.label;tkRitmo.textContent=u.label;
 var html=c.rows.map(function(r){return '<div class="tk-row"><span>'+r.k+'</span><span>'+BRL0.format(r.v)+'</span></div>'}).join('');
 if(c.mult!==1)html+='<div class="tk-row"><span>Ritmo '+u.label+'</span><span>× '+String(c.mult).replace('.',',')+'</span></div>';
 tkLines.innerHTML=html;
 tweenTotal(c.total);
 tkPayLabel.textContent=p.label;tkPayBig.textContent=p.big;tkPaySub.textContent=p.sub;
 tkDays.textContent='pronto em ~'+c.days+' dias';
 return c;
}
function setType(t){
 state.type=t;
 $$('#typeGrid .type-btn').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-type')===t)});
 render();
}
$$('#typeGrid .type-btn').forEach(function(b){b.addEventListener('click',function(){setType(b.getAttribute('data-type'))})});
elModules.addEventListener('input',function(){state.modules=+elModules.value;render()});
elInteg.addEventListener('input',function(){state.integ=+elInteg.value;render()});
$$('input[name="ritmo"]').forEach(function(r){r.addEventListener('change',function(){state.urg=+r.value;render()})});
$$('input[name="pagamento"]').forEach(function(r){r.addEventListener('change',function(){state.pay=+r.value;render()})});
[['tglLogo','logo'],['tglTextos','textos'],['tglDominio','dominio'],['tglAula','aula']].forEach(function(pair){
 var el=document.getElementById(pair[0]);
 el.addEventListener('change',function(){state[pair[1]]=el.checked;render()});
});
function syncControls(){
 elModules.value=state.modules;elInteg.value=state.integ;
 document.getElementById('urg'+state.urg).checked=true;
 document.getElementById('pay'+state.pay).checked=true;
 $('#tglLogo').checked=state.logo;$('#tglTextos').checked=state.textos;$('#tglDominio').checked=state.dominio;$('#tglAula').checked=state.aula;
 setType(state.type);
}
$('#cfgReset').addEventListener('click',function(){
 state={type:'site',modules:5,integ:1,urg:0,pay:1,logo:false,textos:false,dominio:true,aula:false};
 proto='URD-26-'+String(Math.floor(1000+Math.random()*9000));
 syncControls();toast('Ficha zerada. Medidas de volta ao padrão.');
});
$('#cfgRandom').addEventListener('click',function(){
 var keys=Object.keys(TYPES);
 state.type=keys[Math.floor(Math.random()*keys.length)];
 state.modules=2+Math.floor(Math.random()*13);
 state.integ=Math.floor(Math.random()*5);
 state.urg=Math.floor(Math.random()*3);
 state.pay=Math.floor(Math.random()*3);
 state.logo=Math.random()<.4;state.textos=Math.random()<.4;state.dominio=Math.random()<.7;state.aula=Math.random()<.4;
 syncControls();toast('Peça sorteada. Gostou? Leva pro contato.');
});
function copyText(text,okMsg){
 function ok(){toast(okMsg)}
 function fb(){
  var ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
  document.body.appendChild(ta);ta.select();var d=false;try{d=document.execCommand('copy')}catch(e){d=false}
  document.body.removeChild(ta);
  if(d){ok()}else{toast('Não deu para copiar automaticamente.','err')}
 }
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(ok,fb)}else{fb()}
}
$('#cfgCopy').addEventListener('click',function(){copyText(specText(compute()),'Ficha copiada para a área de transferência.')});
$('#cfgToContact').addEventListener('click',function(){
 var c=compute();
 $('#fMessage').value=specText(c);
 var fn=$('#fName'),fc=$('#fContact');
 if(fn&&!fn.value.trim()&&cfgName.value.trim())fn.value=cfgName.value.trim().replace(/\s+/g,' ');
 if(fc&&!fc.value.trim()&&cfgPhone.value.trim())fc.value=cfgPhone.value.trim();
 $('#fPeca').value=c.total<=900?'retalho':(c.total<=2500?'primeiro':(c.total<=5500?'firme':'inteira'));
 document.getElementById('contato').scrollIntoView({behavior:reduced?'auto':'smooth'});
 toast('Ficha anexada ao pedido. Só falta seu nome.');
 setTimeout(function(){$('#fName').focus({preventScroll:true})},reduced?0:700);
});

/* ---------- ficha em PDF (gerada no navegador, sem bibliotecas) ---------- */
var PDF_PAGE={W:595.28,H:841.89};
var PDF_RGB={ink:[20,22,18],paper:[239,236,228],acid:[163,184,108],signal:[217,107,67],mut:[95,93,82]};
var PDF_HELV={
 h:[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584],
 b:[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584]
};
var PDF_REPL={'—':'-','–':'-','’':"'",'‘':"'",'“':'"','”':'"','…':'...','×':'x','•':'-','→':'->'};
function pdfNum(v){return String(Math.round(v*100)/100)}
function pdfRgb(c){return pdfNum(c[0]/255)+' '+pdfNum(c[1]/255)+' '+pdfNum(c[2]/255)}
function pdfPlain(s){
 s=String(s==null?'':s);
 var o='';
 for(var i=0;i<s.length;i++){
  var ch=s.charAt(i);
  if(PDF_REPL[ch]){o+=PDF_REPL[ch];continue}
  var c=s.charCodeAt(i);
  if(c===10||c===13||c===9){o+=' ';continue}
  if(c<32)continue;
  if(c<=255){o+=ch;continue}
  var n=ch.normalize?ch.normalize('NFD'):ch;
  if(n.length>1&&n.charCodeAt(0)<=255){o+=n.charAt(0);continue}
  o+='?';
 }
 return o;
}
function pdfEsc(s){
 var p=pdfPlain(s),o='';
 for(var i=0;i<p.length;i++){var ch=p.charAt(i);o+=(ch==='\\'||ch==='('||ch===')')?('\\'+ch):ch}
 return o;
}
function pdfCharW(ch,bold){
 var c=ch.charCodeAt(0),t=bold?PDF_HELV.b:PDF_HELV.h;
 if(c>=32&&c<=126)return t[c-32];
 var n=ch.normalize?ch.normalize('NFD'):ch,b=n.charCodeAt(0);
 if(b>=32&&b<=126)return t[b-32];
 return 556;
}
function pdfWidth(s,mono,bold,size,sp){
 var p=pdfPlain(s),w=0;
 if(mono){w=p.length*600}else{for(var i=0;i<p.length;i++)w+=pdfCharW(p.charAt(i),bold)}
 var v=w/1000*size;
 if(sp&&p.length>1)v+=sp*(p.length-1);
 return v;
}
function pdfText(s,x,y,font,size,color,align,sp){
 var mono=(font==='C'||font==='CB'),bold=(font==='B'||font==='CB');
 var w=pdfWidth(s,mono,bold,size,sp||0),xx=x;
 if(align==='right')xx=x-w;else if(align==='center')xx=x-w/2;
 var f=font==='B'?'/F2':font==='C'?'/F3':font==='CB'?'/F4':'/F1';
 return 'BT '+f+' '+pdfNum(size)+' Tf '+pdfRgb(color)+' rg '+pdfNum(sp||0)+' Tc '+pdfNum(xx)+' '+pdfNum(PDF_PAGE.H-y)+' Td ('+pdfEsc(s)+') Tj ET\n';
}
function pdfFit(s,x,y,font,size,color,maxW,align,sp){
 var mono=(font==='C'||font==='CB'),bold=(font==='B'||font==='CB'),fs=size;
 while(fs>9&&pdfWidth(s,mono,bold,fs,sp||0)>maxW)fs-=0.5;
 if(pdfWidth(s,mono,bold,fs,sp||0)>maxW){
  var t=pdfPlain(s);
  while(t.length>4&&pdfWidth(t+'...',mono,bold,fs,sp||0)>maxW)t=t.slice(0,-1);
  s=t+'...';
 }
 return pdfText(s,x,y,font,fs,color,align,sp);
}
function pdfWrap(s,size,maxW){
 var per=Math.max(8,Math.floor(maxW/(600/1000*size))),words=pdfPlain(s).split(/\s+/),lines=[],cur='';
 words.forEach(function(w){
  while(w.length>per){if(cur){lines.push(cur);cur=''}lines.push(w.slice(0,per));w=w.slice(per)}
  if(!cur)cur=w;
  else if(cur.length+1+w.length<=per)cur+=' '+w;
  else{lines.push(cur);cur=w}
 });
 if(cur)lines.push(cur);
 return lines;
}
function pdfRect(x,y,w,h,fill,stroke,lw,dash){
 var o='q ';
 if(fill)o+=pdfRgb(fill)+' rg ';
 if(stroke)o+=pdfRgb(stroke)+' RG '+pdfNum(lw||1)+' w '+(dash?('['+dash.join(' ')+'] 0 d '):'');
 o+=pdfNum(x)+' '+pdfNum(PDF_PAGE.H-y-h)+' '+pdfNum(w)+' '+pdfNum(h)+' re '+(fill&&stroke?'B':(fill?'f':'S'));
 return o+' Q\n';
}
function pdfLine(x1,y1,x2,y2,color,lw,dash){
 return 'q '+pdfRgb(color)+' RG '+pdfNum(lw||1)+' w '+(dash?('['+dash.join(' ')+'] 0 d '):'')+pdfNum(x1)+' '+pdfNum(PDF_PAGE.H-y1)+' m '+pdfNum(x2)+' '+pdfNum(PDF_PAGE.H-y2)+' l S Q\n';
}
function pdfCircle(cx,cy,r,color,lw){
 var k=0.5523*r,x=cx,y=PDF_PAGE.H-cy;
 function pt(a,b){return pdfNum(a)+' '+pdfNum(b)}
 return 'q '+pdfRgb(color)+' RG '+pdfNum(lw)+' w '+pt(x+r,y)+' m '+
  pt(x+r,y+k)+' '+pt(x+k,y+r)+' '+pt(x,y+r)+' c '+
  pt(x-k,y+r)+' '+pt(x-r,y+k)+' '+pt(x-r,y)+' c '+
  pt(x-r,y-k)+' '+pt(x-k,y-r)+' '+pt(x,y-r)+' c '+
  pt(x+k,y-r)+' '+pt(x+r,y-k)+' '+pt(x+r,y)+' c S Q\n';
}
function pdfMark(x,y,s){
 var k=s/64,t=s/64,o=pdfRect(x,y,s,s,PDF_RGB.ink),r;
 [[8,8,48,10],[8,27,48,10],[8,46,48,10]].forEach(function(v){o+=pdfRect(x+v[0]*k,y+v[1]*k,v[2]*k,v[3]*k,PDF_RGB.paper)});
 [[8,8,10,19],[8,37,10,19],[27,18,10,28],[46,8,10,19],[46,37,10,19]].forEach(function(v){o+=pdfRect(x+v[0]*k,y+v[1]*k,v[2]*k,v[3]*k,PDF_RGB.acid)});
 o+='q '+pdfRgb(PDF_RGB.signal)+' RG '+pdfNum(5*t)+' w 1 J '+pdfNum(x+53*t)+' '+pdfNum(PDF_PAGE.H-(y+32*t))+' m '+pdfNum(x+58*t)+' '+pdfNum(PDF_PAGE.H-(y+32*t))+' '+pdfNum(x+60*t)+' '+pdfNum(PDF_PAGE.H-(y+26*t))+' '+pdfNum(x+59*t)+' '+pdfNum(PDF_PAGE.H-(y+18*t))+' c S Q\n';
 o+=pdfCircle(x+59*t,y+13.4*t,3.4*t,PDF_RGB.signal,Math.max(0.9,2.4*t*0.8));
 return o;
}
function pdfStampDate(){
 var d=new Date(Date.now()-3*3600*1000);
 function p(n){return String(n).padStart(2,'0')}
 return 'D:'+d.getUTCFullYear()+p(d.getUTCMonth()+1)+p(d.getUTCDate())+p(d.getUTCHours())+p(d.getUTCMinutes())+p(d.getUTCSeconds())+"-03'00'";
}
function pdfSlug(s){
 var n=s.normalize?s.normalize('NFD'):s;
 return n.replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,32)||'cliente';
}
function fichaFileName(who){return 'ficha-urdume-'+proto.toLowerCase()+'-'+pdfSlug(who.name)+'.pdf'}
function buildFichaPdf(c,who){
 var W=PDF_PAGE.W,H=PDF_PAGE.H,X=56,R=W-56,CW=R-X;
 var t=TYPES[state.type],u=URG[state.urg],p=payLines(c);
 var when=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date());
 var o='';
 o+=pdfRect(0,0,W,H,PDF_RGB.paper);
 o+=pdfRect(28,28,W-56,H-56,null,PDF_RGB.ink,2.2);
 o+=pdfRect(35,35,W-70,H-70,null,PDF_RGB.mut,0.8,[4,3.2]);
 /* cabeçalho */
 o+=pdfMark(X,50,40);
 o+=pdfText('URDUME',X+52,77,'B',24,PDF_RGB.ink,'left',3.4);
 o+=pdfText('ATELIÊ DE SOFTWARE',X+53,92,'C',6.8,PDF_RGB.mut,'left',1.7);
 o+=pdfText('FICHA Nº '+proto,R,64,'CB',9,PDF_RGB.signal,'right',0.7);
 o+=pdfText('emitida em '+when,R,79,'C',7.2,PDF_RGB.mut,'right');
 o+=pdfText('fl. 01 / 01',R,92,'C',7.2,PDF_RGB.mut,'right');
 o+=pdfLine(X,108,R,108,PDF_RGB.ink,1.6);
 o+=pdfText('Ficha técnica',X,150,'B',32,PDF_RGB.ink);
 o+=pdfText(('peça: '+t.label+' · ritmo: '+u.label).toUpperCase(),R,148,'CB',8.6,PDF_RGB.ink,'right',0.2);
 /* cliente */
 var cy=168;
 o+=pdfRect(X,cy,CW,52,PDF_RGB.ink);
 o+=pdfText('CLIENTE',X+14,cy+18,'C',6.8,PDF_RGB.acid,'left',1.8);
 o+=pdfFit(who.name,X+14,cy+39,'B',14.5,PDF_RGB.paper,CW*0.6-28,'left',0);
 o+=pdfText('WHATSAPP',X+CW*0.66,cy+18,'C',6.8,PDF_RGB.acid,'left',1.8);
 o+=pdfFit(who.phone,X+CW*0.66,cy+39,'B',14.5,PDF_RGB.acid,CW*0.34-14,'left',0);
 /* linhas da ficha */
 var y=cy+52+32;
 o+=pdfText('DESCRIÇÃO',X,y,'CB',7.2,PDF_RGB.mut,'left',1.4);
 o+=pdfText('VALOR',R,y,'CB',7.2,PDF_RGB.mut,'right',1.4);
 y+=8;
 o+=pdfLine(X,y,R,y,PDF_RGB.ink,1.2);
 var rh=22;
 c.rows.forEach(function(r){
  y+=rh;
  o+=pdfText(r.k,X,y-6.5,'C',9.2,PDF_RGB.ink);
  o+=pdfText(BRL0.format(r.v),R,y-6.5,'CB',9.2,PDF_RGB.ink,'right');
  o+=pdfLine(X,y+1,R,y+1,PDF_RGB.mut,0.6,[3,2.4]);
 });
 if(c.mult!==1){
  y+=rh;
  o+=pdfText('Ritmo '+u.label,X,y-6.5,'C',9.2,PDF_RGB.ink);
  o+=pdfText('× '+String(c.mult).replace('.',','),R,y-6.5,'CB',9.2,PDF_RGB.ink,'right');
  o+=pdfLine(X,y+1,R,y+1,PDF_RGB.mut,0.6,[3,2.4]);
 }
 y+=10;
 o+=pdfLine(X,y,R,y,PDF_RGB.ink,1.6);
 y+=30;
 o+=pdfText('TOTAL DA PEÇA',X,y,'CB',9,PDF_RGB.ink,'left',1.4);
 o+=pdfText(BRL0.format(c.total),R,y+1,'B',19,PDF_RGB.ink,'right');
 y+=12;
 /* pagamento */
 var ph=86;
 o+=pdfRect(X,y,CW,ph,PDF_RGB.ink);
 o+=pdfText('PAGAMENTO · '+p.label.toUpperCase(),X+16,y+19,'C',7,PDF_RGB.acid,'left',1.4);
 o+=pdfFit(p.big,X+16,y+52,'B',26,PDF_RGB.acid,CW-32,'left',0);
 o+=pdfText(p.sub,X+16,y+72,'C',8,PDF_RGB.paper);
 y+=ph+20;
 /* chips */
 var cx=X;
 [['pronto em ~'+c.days+' dias',true],['fila: entra em até 3 dias',false],['7 dias de garantia',false]].forEach(function(ch){
  var txt=ch[0].toUpperCase(),hot=ch[1],w=pdfWidth(txt,true,true,7.8,0)+18;
  if(hot){o+=pdfRect(cx,y,w,23,PDF_RGB.ink);o+=pdfText(txt,cx+9,y+15,'CB',7.8,PDF_RGB.acid)}
  else{o+=pdfRect(cx,y,w,23,PDF_RGB.paper,PDF_RGB.ink,1.1);o+=pdfText(txt,cx+9,y+15,'CB',7.8,PDF_RGB.ink)}
  cx+=w+8;
 });
 y+=23+18;
 /* letra miúda */
 var disc='* preço fechado por escrito antes de começar. 7 dias de garantia: não gostou do resultado, devolvemos o sinal. se o escopo crescer, avisamos antes — nunca depois. hospedagem e domínio ficam à parte, no seu nome, fora desta ficha.';
 pdfWrap(disc,7.6,CW).forEach(function(ln,i){o+=pdfText(ln,X,y+i*11.5,'C',7.6,PDF_RGB.mut)});
 y+=pdfWrap(disc,7.6,CW).length*11.5+7;
 var priv='Seus dados (nome e WhatsApp) ficam só neste PDF e na conversa que você abrir: o arquivo é gerado no seu navegador e nada é enviado pelo site.';
 pdfWrap(priv,7.6,CW).forEach(function(ln,i){o+=pdfText(ln,X,y+i*11.5,'C',7.6,PDF_RGB.mut)});
 /* rodapé */
 var fy=H-80;
 o+=pdfLine(X,fy-12,R,fy-12,PDF_RGB.ink,1,[4,3]);
 o+=pdfText('URDUME · ateliê de software',X,fy+2,'CB',8.4,PDF_RGB.ink,'left',0.8);
 o+=pdfText('feito à mão. preço de gente.',X,fy+15,'C',7.4,PDF_RGB.mut);
 o+=pdfText('ola@urdume.dev · +55 11 99999-9999',R,fy+2,'C',7.4,PDF_RGB.ink,'right');
 o+=pdfText('wa.me/5511999999999 · urdume.vercel.app',R,fy+15,'C',7.4,PDF_RGB.mut,'right');
 return o;
}
function buildPdfBytes(o){
 var objs=[];
 objs.push('<< /Type /Catalog /Pages 2 0 R >>');
 objs.push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
 objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pdfNum(PDF_PAGE.W)+' '+pdfNum(PDF_PAGE.H)+'] /Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R /F4 8 0 R >> >> /Contents 4 0 R >>');
 objs.push('<< /Length '+o.length+' >>\nstream\n'+o+'endstream');
 objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
 objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
 objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>');
 objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>');
 objs.push('<< /Title ('+pdfEsc('Ficha técnica '+proto+' — URDUME')+') /Author ('+pdfEsc('URDUME — Ateliê de Software')+') /Creator (URDUME - urdume.vercel.app) /Producer (URDUME ficha técnica em PDF) /CreationDate ('+pdfStampDate()+') >>');
 var out='%PDF-1.4\n%\xE2\xE3\xCF\xD3\n',offs=[],i;
 for(i=0;i<objs.length;i++){offs.push(out.length);out+=(i+1)+' 0 obj\n'+objs[i]+'\nendobj\n'}
 var xref=out.length;
 out+='xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n';
 for(i=0;i<offs.length;i++){var s=String(offs[i]);while(s.length<10)s='0'+s;out+=s+' 00000 n \n'}
 out+='trailer\n<< /Size '+(objs.length+1)+' /Root 1 0 R /Info 9 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
 var bytes=new Uint8Array(out.length);
 for(i=0;i<out.length;i++)bytes[i]=out.charCodeAt(i)&255;
 return bytes;
}
function fichaPdfBlob(c,who){return new Blob([buildPdfBytes(buildFichaPdf(c,who))],{type:'application/pdf'})}
function baixarFichaPdf(c,who){
 var url=URL.createObjectURL(fichaPdfBlob(c,who)),a=document.createElement('a');
 a.href=url;a.download=fichaFileName(who);a.rel='noopener';a.style.display='none';
 document.body.appendChild(a);a.click();document.body.removeChild(a);
 setTimeout(function(){URL.revokeObjectURL(url)},15000);
}
function fichaZapText(c,who){
 var p=payLines(c),t=TYPES[state.type];
 return 'Oi! Segue minha ficha técnica '+proto+' da URDUME em PDF.\nCliente: '+who.name+' · WhatsApp: '+who.phone+'\nPeça: '+t.label+' · '+BRL0.format(c.total)+' · '+p.big+'\nArquivo: '+fichaFileName(who);
}
var cfgName=$('#cfgName'),cfgPhone=$('#cfgPhone');
function readWho(){
 var name=cfgName.value.trim().replace(/\s+/g,' '),phone=cfgPhone.value.trim();
 var digits=phone.replace(/\D/g,'');
 var okName=name.length>=2&&name.length<=80;
 var okPhone=/^[\d\s()+.-]+$/.test(phone)&&digits.length>=10&&digits.length<=13;
 var wN=cfgName.closest('.tk-field'),wP=cfgPhone.closest('.tk-field');
 if(wN)wN.classList.toggle('bad',!okName);
 if(wP)wP.classList.toggle('bad',!okPhone);
 if(okName)cfgName.removeAttribute('aria-invalid');else cfgName.setAttribute('aria-invalid','true');
 if(okPhone)cfgPhone.removeAttribute('aria-invalid');else cfgPhone.setAttribute('aria-invalid','true');
 if(!okName||!okPhone){
  toast('Falta seu nome e WhatsApp na ficha pra gerar o PDF. Confere os campos marcados.','warn');
  (okName?cfgPhone:cfgName).focus();
  return null;
 }
 return {name:name,phone:phone};
}
[cfgName,cfgPhone].forEach(function(el){
 el.addEventListener('input',function(){
  var w=el.closest('.tk-field');if(w)w.classList.remove('bad');
  el.removeAttribute('aria-invalid');
 });
});
$('#cfgPdf').addEventListener('click',function(){
 var who=readWho();if(!who)return;
 baixarFichaPdf(compute(),who);
 toast('Ficha em PDF baixada: '+fichaFileName(who));
});
cfgWhats.addEventListener('click',function(e){
 var who=readWho();
 if(!who){e.preventDefault();return}
 var c=compute(),fname=fichaFileName(who),blob=fichaPdfBlob(c,who);
 var text=fichaZapText(c,who);
 var url='https://wa.me/5511999999999?text='+encodeURIComponent(text);
 var mobile=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
 var file=null;
 if(mobile&&typeof File==='function'){try{file=new File([blob],fname,{type:'application/pdf'})}catch(err){file=null}}
 if(file&&navigator.canShare&&navigator.share&&navigator.canShare({files:[file]})){
  e.preventDefault();
  navigator.share({files:[file],title:'Ficha técnica '+proto+' — URDUME',text:text}).then(function(){
   toast('PDF pronto no compartilhamento. Escolha o WhatsApp e envie.');
  }).catch(function(err){
   if(err&&err.name==='AbortError')return;
   baixarFichaPdf(c,who);
   cfgWhats.href=url;
   window.open(url,'_blank','noopener');
   toast('PDF baixado. Anexa o arquivo na conversa do WhatsApp que abrimos.');
  });
  return;
 }
 baixarFichaPdf(c,who);
 cfgWhats.href=url;
 toast('PDF baixado. Anexa o arquivo na conversa do WhatsApp que abriu.');
});

/* ---------- price tag picks ---------- */
var PICKS={
 retalho:{type:'auto',modules:2,integ:1},
 primeiro:{type:'site',modules:5,integ:1},
 firme:{type:'sistema',modules:8,integ:2},
 inteira:{type:'sistema',modules:16,integ:4}
};
$$('[data-pick]').forEach(function(btn){
 btn.addEventListener('click',function(){
  var k=btn.getAttribute('data-pick');
  if(k==='clube'){
   $('#fPeca').value='clube';
   $('#fMessage').value='Quero entrar no Clube Urdume (R$ 200/mês). Meu negócio: ';
   document.getElementById('contato').scrollIntoView({behavior:reduced?'auto':'smooth'});
   toast('Clube selecionado. Conta pra gente do seu negócio.');
   setTimeout(function(){$('#fName').focus({preventScroll:true})},reduced?0:700);
   return;
  }
  var p=PICKS[k];if(!p)return;
  state.type=p.type;state.modules=p.modules;state.integ=p.integ;
  syncControls();
  document.getElementById('monte').scrollIntoView({behavior:reduced?'auto':'smooth'});
  toast('Medidas dessa peça carregadas. Ajuste à vontade.');
 });
});

/* ---------- cases modal ---------- */
var CASES={
 urdu:{name:'Urdu ID',kicker:'Projeto da casa · ponto eletrônico · em validação',type:'sistema',modules:8,
  metrics:[['68','pontos no mapa facial'],['0','foto sai do celular'],['100%','hora do servidor']],
  contexto:'Pequena e média empresa ainda fecha ponto em papel, planilha ou app que manda a foto do rosto do funcionário pra nuvem. É caro, frágil e desconfortável pra quem bate o cartão todo dia.',
  costura:'Sistema multiempresa que roda no navegador do celular (ou PWA instalado): o rosto é mapeado no próprio aparelho, com 68 pontos e assinatura de aparência; o GPS confere a cerca virtual da sede e a hora é sempre a do servidor. Nenhuma foto ou vídeo sai do celular. O gestor acompanha a equipe, revisa alertas e exporta os registros em CSV.',
  resultado:'Em validação com empresas parceiras. O que já está de pé: registro em segundos, espelho de ponto por mês em PDF, consentimento LGPD e exclusão dos dados faciais pelo próprio funcionário. Não substitui, sozinho, a homologação exigida pela Portaria MTP 671/2021.',
  stack:['Next.js 16','React 19','PostgreSQL + Drizzle','face-api no navegador','PWA'],prazo:'validação em campo',equipe:'ateliê Urdume'}
};
var modal=$('#caseModal'),mCover=$('#mCover'),mBody=$('#mBody'),modalClose=$('#modalClose'),lastFocus=null,modalIsOpen=false;
function metricHtml(m){return '<div class="m-metric"><b>'+m[0]+'</b><span>'+m[1]+'</span></div>'}
function chipHtml(s){return '<span class="chip">'+s+'</span>'}
function openCase(id){
 var c=CASES[id];if(!c)return;
 var card=$('.case[data-case="'+id+'"]'),coverSvg=card?$('.case-cover svg',card):null;
 mCover.innerHTML=coverSvg?coverSvg.outerHTML.replace(/\bid="(pw\d+)"/g,'id="m$1"').replace(/url\(#(pw\d+)\)/g,'url(#m$1)'):'';
 mBody.innerHTML=
  '<p class="m-kicker"><svg class="on-paper" aria-hidden="true"><use href="#brandMark"/></svg>'+c.kicker+'</p><h3>'+c.name+'</h3>'+
  '<div class="m-metrics">'+c.metrics.map(metricHtml).join('')+'</div>'+
  '<div class="m-sec"><h4>O corre</h4><p>'+c.contexto+'</p></div>'+
  '<div class="m-sec"><h4>O que costuramos</h4><p>'+c.costura+'</p></div>'+
  '<div class="m-sec"><h4>O resultado</h4><p>'+c.resultado+'</p></div>'+
  '<div class="m-sec"><h4>Ficha da peça</h4><div class="m-stack">'+c.stack.map(chipHtml).join('')+'</div>'+
  '<div class="tk-chips"><span class="chip hot">prazo · '+c.prazo+'</span><span class="chip">oficina · '+c.equipe+'</span></div></div>'+
  '<div class="m-cta"><button class="btn" type="button" data-mtype="'+c.type+'" data-mmod="'+c.modules+'">Quero uma peça assim<svg class="ic"><use href="#i-arrow"/></svg></button></div>';
 lastFocus=document.activeElement;
 modal.classList.add('open');modalIsOpen=true;
 document.body.classList.add('lock');
 requestAnimationFrame(function(){requestAnimationFrame(function(){modal.classList.add('in')})});
 $('.modal-panel',modal).scrollTop=0;
 modalClose.focus();
}
function closeCase(){
 if(!modalIsOpen)return;modalIsOpen=false;
 modal.classList.remove('in');
 setTimeout(function(){modal.classList.remove('open');document.body.classList.remove('lock');if(lastFocus&&lastFocus.focus)lastFocus.focus()},reduced?0:320);
}
$$('.case').forEach(function(b){b.addEventListener('click',function(){openCase(b.getAttribute('data-case'))})});
modalClose.addEventListener('click',closeCase);
$('#modalScrim').addEventListener('click',closeCase);
mBody.addEventListener('click',function(e){
 var btn=e.target.closest('[data-mtype]');
 if(btn){
  state.type=btn.getAttribute('data-mtype');
  state.modules=parseInt(btn.getAttribute('data-mmod'),10)||state.modules;
  closeCase();syncControls();
  setTimeout(function(){document.getElementById('monte').scrollIntoView({behavior:reduced?'auto':'smooth'});toast('Medidas carregadas no configurador. Ajuste à vontade.')},reduced?0:340);
 }
});
document.addEventListener('keydown',function(e){
 if(e.key==='Escape'){if(modalIsOpen){closeCase()}else if(menuOpen){setMenu(false)}}
});

/* ---------- contact form ---------- */
var ctForm=$('#ctForm'),ctSuccess=$('#ctSuccess'),ctSubmit=$('#ctSubmit');
function fieldWrap(name){return $('.field[data-field="'+name+'"]')}
function setBad(name,bad){var w=fieldWrap(name);if(w)w.classList.toggle('bad',bad)}
['fName','fContact','fMessage'].forEach(function(id){
 document.getElementById(id).addEventListener('input',function(){
  var w=this.closest('.field');if(w)w.classList.remove('bad');
 });
});
ctForm.addEventListener('submit',function(e){
 e.preventDefault();
 var name=$('#fName').value.trim(),contact=$('#fContact').value.trim(),msg=$('#fMessage').value.trim();
 var emailOk=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact);
 var phoneOk=(contact.replace(/\D/g,'').length>=8&&/^[\d\s()+.-]+$/.test(contact));
 var okName=name.length>=2,okContact=emailOk||phoneOk,okMsg=msg.length>=10;
 setBad('name',!okName);setBad('contact',!okContact);setBad('message',!okMsg);
 if(!okName||!okContact||!okMsg){toast('Confere os campos marcados em vermelho.','warn');
  var firstBad=$('.field.bad input, .field.bad textarea');if(firstBad)firstBad.focus();return}
 ctSubmit.disabled=true;ctSubmit.textContent='COSTURANDO O PEDIDO…';
 setTimeout(function(){
  var ctProto='URD-26-P'+String(Math.floor(1000+Math.random()*9000));
  var pecaSel=$('#fPeca'),pecaTxt=pecaSel.options[pecaSel.selectedIndex].text;
  $('#ctSummary').innerHTML='PROTOCOLO: <b style="color:var(--ok)">'+escHtml(ctProto)+'</b><br>'+
   'CLIENTE: '+escHtml(name)+' · CONTATO: '+escHtml(contact)+'<br>PEÇA: '+escHtml(pecaTxt);
  $('#ctMail').href='mailto:ola@urdume.dev?subject='+encodeURIComponent('Pedido '+ctProto+' — '+name)+'&body='+encodeURIComponent(msg+'\n\n—\n'+name+' · '+contact+' · peça: '+pecaTxt);
  ctForm.style.display='none';ctSuccess.classList.add('show');
  toast('Pedido enviado. Protocolo '+ctProto+'.');
  ctSubmit.disabled=false;ctSubmit.innerHTML='Enviar pedido<svg class="ic"><use href="#i-arrow"/></svg>';
 },reduced?50:900);
});
$('#ctAgain').addEventListener('click',function(){
 ctForm.reset();ctSuccess.classList.remove('show');ctForm.style.display='flex';$('#fName').focus();
});

/* ---------- BRAND LAB ---------- */
var WORD_D='M0 0h10v48H0zM26 0h10v48H26zM0 38h36v10H0zM44 0h10v48H44zM44 0h34v10H44zM68 10h10v18H68zM44 19h34v10H44zM57 29h11l12 19H68zM88 0h10v48H88zM88 0h40v10H88zM118 0h10v48h-10zM88 38h40v10H88zM136 0h10v48h-10zM162 0h10v48h-10zM136 38h36v10h-36zM180 0h10v48h-10zM220 0h10v48h-10zM190 0h10l9 32h-10zM220 0h10l-9 32h-10zM238 0h10v48h-10zM238 0h36v10h-36zM238 19h28v10h-28zM238 38h36v10h-36z';
var WORD_W=274;
var BGS={
 ink:{bg:'#141612',warp:'#A3B86C',weft:'#EFECE4',thread:'#D96B43',word:'#EFECE4',desc:'#A8A69A',mono:'#EFECE4',guide:'#A3B86C'},
 paper:{bg:'#EFECE4',warp:'#141612',weft:'#4E67C8',thread:'#D96B43',word:'#141612',desc:'#5F5D52',mono:'#141612',guide:'#D96B43'},
 acid:{bg:'#A3B86C',warp:'#141612',weft:'#141612',thread:'#D96B43',word:'#141612',desc:'#2E381B',mono:'#141612',guide:'#141612'},
 blue:{bg:'#4E67C8',warp:'#A3B86C',weft:'#EFECE4',thread:'#D99B38',word:'#EFECE4',desc:'#C9D0FF',mono:'#EFECE4',guide:'#A3B86C'},
 signal:{bg:'#D96B43',warp:'#141612',weft:'#EFECE4',thread:'#A3B86C',word:'#141612',desc:'#4A1F10',mono:'#141612',guide:'#141612'}
};
var LOCKNAMES={horizontal:'assinatura horizontal',stacked:'assinatura empilhada',symbol:'símbolo',word:'wordmark'};
var LAB_DEFAULT={lockup:'horizontal',bg:'ink',scale:100,weight:10,mono:false,desc:true,grid:false,space:false,anim:true,tex:true,bgFile:false};
var lab={};for(var kk in LAB_DEFAULT){lab[kk]=LAB_DEFAULT[kk]}
var labSvg=$('#labSvg'),labStage=$('#labStage'),labSize=$('#labSize'),labName=$('#labName');
var codeBox=$('#codeBox'),codeBytes=$('#codeBytes');
var labScale=$('#labScale'),labWeight=$('#labWeight'),scaleOut=$('#scaleOut'),weightOut=$('#weightOut');
function nz(v){return Math.round(v*100)/100}
function markBody(t,c,anim){
 var p=(48-t)/2,s=[8,8+p,8+2*p],o='';
 for(var j=0;j<3;j++)o+='<rect x="8" y="'+nz(s[j])+'" width="48" height="'+t+'" fill="'+c.weft+'"/>';
 [s[0],s[2]].forEach(function(x){
  o+='<rect x="'+nz(x)+'" y="8" width="'+t+'" height="'+nz(p)+'" fill="'+c.warp+'"/>';
  o+='<rect x="'+nz(x)+'" y="'+nz(s[1]+t)+'" width="'+t+'" height="'+nz(56-s[1]-t)+'" fill="'+c.warp+'"/>';
 });
 o+='<rect x="'+nz(s[1])+'" y="'+nz(8+t)+'" width="'+t+'" height="'+nz(2*p-t)+'" fill="'+c.warp+'"/>';
 var cl=anim?' class="lab-thread"':'';
 o+='<path'+cl+' d="M53 32C58 32 60 26 59 18" fill="none" stroke="'+c.thread+'" stroke-width="'+nz(t/2)+'" stroke-linecap="round"/>';
 o+='<circle'+cl+' cx="59" cy="13.4" r="3.4" fill="none" stroke="'+c.thread+'" stroke-width="2.4"/>';
 return o;
}
function buildLogo(st,guides){
 var c=BGS[st.bg],t=st.weight;
 var col=st.mono?{warp:c.mono,weft:c.mono,thread:c.mono,word:c.mono,desc:c.mono}:c;
 var mk='<g>'+markBody(t,col,guides&&st.anim&&!reduced)+'</g>';
 var wd='<path fill="'+col.word+'" d="'+WORD_D+'"/>';
 var body,w,h;
 if(st.lockup==='symbol'){body=mk;w=64;h=64}
 else if(st.lockup==='word'){body=wd;w=WORD_W;h=48}
 else if(st.lockup==='horizontal'){body=mk+'<g transform="translate(84 14) scale(0.75)">'+wd+'</g>';w=84+WORD_W*0.75;h=64}
 else{var sw=WORD_W*0.8;body='<g transform="translate('+nz((sw-64)/2)+' 0)">'+mk+'</g><g transform="translate(0 82) scale(0.8)">'+wd+'</g>';w=sw;h=120.4}
 var dx=0;
 if(st.desc){
  if(w<178){dx=nz((178-w)/2);w=178}
  body='<g transform="translate('+dx+' 0)">'+body+'</g>'+
   '<text x="'+nz(w/2)+'" y="'+nz(h+20)+'" text-anchor="middle" font-family="Space Mono, ui-monospace, monospace" font-size="11" letter-spacing="3.1" fill="'+col.desc+'">ATELIÊ DE SOFTWARE</text>';
  h+=30;
 }
 var pad=guides?Math.max(26,t*2.6):t;
 var VW=nz(w+pad*2),VH=nz(h+pad*2);
 var out='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+nz(-pad)+' '+nz(-pad)+' '+VW+' '+VH+'" role="img" aria-label="Urdume — ateliê de software">';
 if(st.bgFile)out+='<rect x="'+nz(-pad)+'" y="'+nz(-pad)+'" width="'+VW+'" height="'+VH+'" fill="'+c.bg+'"/>';
 if(guides&&st.grid){
  var pitch=nz((48-t)/2+t),g='<g stroke="'+c.guide+'" stroke-width="0.5" opacity="0.32" fill="none">',v;
  for(v=0;v<=w;v+=pitch)g+='<path d="M'+nz(v)+' '+nz(-pad+8)+'V'+nz(h+pad-8)+'"/>';
  for(v=0;v<=h;v+=pitch)g+='<path d="M'+nz(-pad+8)+' '+nz(v)+'H'+nz(w+pad-8)+'"/>';
  g+='</g><g stroke="'+c.guide+'" stroke-width="0.9" opacity="0.6" fill="none"><path d="M'+nz(w/2)+' '+nz(-pad+8)+'V'+nz(h+pad-8)+'"/><path d="M'+nz(-pad+8)+' '+nz(h/2)+'H'+nz(w+pad-8)+'"/></g>';
  out+=g;
 }
 if(guides&&st.space)out+='<rect x="'+nz(-t)+'" y="'+nz(-t)+'" width="'+nz(w+2*t)+'" height="'+nz(h+2*t)+'" fill="none" stroke="'+c.guide+'" stroke-width="1" stroke-dasharray="5 4" opacity="0.8"/>';
 out+=body+'</svg>';
 return {svg:out,w:w,h:h,vw:VW,vh:VH};
}
function sizedLogo(){
 var o=buildLogo(lab,false);
 return o.svg.replace('<svg ','<svg width="'+Math.round(o.vw)+'" height="'+Math.round(o.vh)+'" ');
}
function renderLab(){
 var pv=buildLogo(lab,true),file=sizedLogo();
 labSvg.innerHTML=pv.svg;
 var el=labSvg.firstChild;
 el.style.width='min(100%,'+Math.round(pv.vw*(lab.scale/100))+'px)';
 el.style.height='auto';
 labStage.style.background=BGS[lab.bg].bg;
 labStage.classList.toggle('tex',lab.tex);
 labSize.textContent=Math.round(pv.w)+' × '+Math.round(pv.h);
 labName.textContent=LOCKNAMES[lab.lockup];
 scaleOut.textContent=lab.scale+'%';weightOut.textContent=String(lab.weight);
 fillRange(labScale);fillRange(labWeight);
 codeBox.textContent=file;
 codeBytes.textContent=new Blob([file]).size+' bytes';
}
$$('input[name="lockup"]').forEach(function(r){r.addEventListener('change',function(){lab.lockup=r.value;renderLab()})});
$$('#swRow .sw').forEach(function(b){b.addEventListener('click',function(){
 lab.bg=b.getAttribute('data-bg');
 $$('#swRow .sw').forEach(function(o){o.classList.toggle('on',o===b)});
 renderLab();
})});
labScale.addEventListener('input',function(){lab.scale=+labScale.value;renderLab()});
labWeight.addEventListener('input',function(){lab.weight=+labWeight.value;renderLab()});
[['labMono','mono'],['labDesc','desc'],['labGrid','grid'],['labSpace','space'],['labAnim','anim'],['labTex','tex'],['labBg','bgFile']].forEach(function(p){
 var el=document.getElementById(p[0]);
 el.addEventListener('change',function(){lab[p[1]]=el.checked;renderLab()});
});
function syncLab(){
 var r=$('input[name="lockup"][value="'+lab.lockup+'"]');if(r)r.checked=true;
 $$('#swRow .sw').forEach(function(o){o.classList.toggle('on',o.getAttribute('data-bg')===lab.bg)});
 labScale.value=lab.scale;labWeight.value=lab.weight;
 $('#labMono').checked=lab.mono;$('#labDesc').checked=lab.desc;$('#labGrid').checked=lab.grid;
 $('#labSpace').checked=lab.space;$('#labAnim').checked=lab.anim;$('#labTex').checked=lab.tex;$('#labBg').checked=lab.bgFile;
 renderLab();
}
$('#labReset').addEventListener('click',function(){
 for(var k in LAB_DEFAULT){lab[k]=LAB_DEFAULT[k]}
 syncLab();toast('Marca de volta ao padrão da casa.');
});
function dl(name,blob){
 var u=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=u;a.download=name;document.body.appendChild(a);a.click();document.body.removeChild(a);
 setTimeout(function(){URL.revokeObjectURL(u)},2000);
}
function fname(ext){return 'urdume-'+lab.lockup+'-'+lab.bg+(lab.mono?'-mono':'')+'.'+ext}
$('#labSvgDl').addEventListener('click',function(){
 dl(fname('svg'),new Blob([sizedLogo()],{type:'image/svg+xml;charset=utf-8'}));
 toast('SVG baixado no estado atual.');
});
$('#labCopy').addEventListener('click',function(){copyText(sizedLogo(),'Código SVG copiado — é só colar.')});
$('#labPngDl').addEventListener('click',function(){
 var o=buildLogo(lab,false),k=Math.max(1,1600/o.vw);
 var W=Math.round(o.vw*k),H=Math.round(o.vh*k);
 var s=o.svg.replace('<svg ','<svg width="'+W+'" height="'+H+'" ');
 var u=URL.createObjectURL(new Blob([s],{type:'image/svg+xml;charset=utf-8'}));
 var img=new Image();
 img.onload=function(){
  try{
   var cv=document.createElement('canvas');cv.width=W;cv.height=H;
   var cx=cv.getContext('2d');cx.drawImage(img,0,0,W,H);
   URL.revokeObjectURL(u);
   if(cv.toBlob){cv.toBlob(function(b){if(b){dl(fname('png'),b);toast('PNG '+W+'×'+H+' baixado.')}else{toast('Falha ao gerar PNG. Use o SVG.','err')}},'image/png')}
   else{toast('Navegador sem suporte a PNG. Use o SVG.','warn')}
  }catch(err){toast('Falha ao gerar PNG. Use o SVG.','err')}
 };
 img.onerror=function(){URL.revokeObjectURL(u);toast('Falha ao rasterizar. Use o SVG.','err')};
 img.src=u;
});

/* ---------- crosshair cursor ---------- */
if(finePointer&&!reduced){
 var chx=$('.chx'),chy=$('.chy'),chlab=$('.chlab');
 var cx=-100,cy=-100,tx=-100,ty=-100,chOn=false;
 document.addEventListener('mousemove',function(e){
  tx=e.clientX;ty=e.clientY;
  if(!chOn){chOn=true;cx=tx;cy=ty;document.body.classList.add('ch-on')}
  chlab.textContent='x:'+String(Math.round(tx)).padStart(4,'0')+' y:'+String(Math.round(ty)).padStart(4,'0');
 },{passive:true});
 document.addEventListener('mouseleave',function(){chOn=false;document.body.classList.remove('ch-on')});
 (function chLoop(){
  cx+=(tx-cx)*.22;cy+=(ty-cy)*.22;
  chx.style.transform='translateY('+cy+'px)';
  chy.style.transform='translateX('+cx+'px)';
  chlab.style.transform='translate('+(cx+14)+'px,'+(cy+16)+'px)';
  requestAnimationFrame(chLoop);
 })();
}

/* ---------- hero weave canvas ---------- */
var heroSec=$('#topo'),canvas=$('#heroCanvas'),ctx=canvas.getContext('2d');
var W=0,H=0,DPR=1,threadsV=[],threadsH=[],spacing=26,seg=26;
var mouse={x:-9999,y:-9999},ripples=[],heroVisible=true,rafId=null,lastT=0,timeAcc=0;
function buildThreads(){
 var rect=heroSec.getBoundingClientRect();
 W=Math.max(1,Math.round(rect.width));H=Math.max(1,Math.round(rect.height));
 DPR=Math.min(window.devicePixelRatio||1,1.75);
 canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);
 canvas.style.width=W+'px';canvas.style.height=H+'px';
 ctx.setTransform(DPR,0,0,DPR,0,0);
 spacing=W<720?32:26;seg=W<720?30:26;
 threadsV=[];threadsH=[];
 var i,j,nv=Math.ceil(W/spacing)+1,nh=Math.ceil(H/spacing)+1;
 for(i=0;i<nv;i++){threadsV.push({p:i*spacing,idx:i})}
 for(j=0;j<nh;j++){threadsH.push({p:j*spacing,idx:j})}
}
function threadStyle(idx){
 if(idx%9===4)return{c:'163,184,108',a:.15};
 if(idx%13===7)return{c:'217,107,67',a:.12};
 if(idx%11===6)return{c:'133,153,224',a:.13};
 return{c:'239,236,228',a:.075};
}
function displace(px,py,axis,t,idx,now){
 var d=Math.sin(t*.8+(axis==='v'?py:px)*.012+idx*.7)*2.2;
 var dx=px-mouse.x,dy=py-mouse.y,r=175;
 var f=Math.exp(-(dx*dx+dy*dy)/(2*r*r));
 d+=(axis==='v'?(dx>=0?1:-1):(dy>=0?1:-1))*f*26;
 for(var k=0;k<ripples.length;k++){
  var rp=ripples[k],age=(now-rp.t0)/1000;
  var rx=px-rp.x,ry=py-rp.y,dist=Math.sqrt(rx*rx+ry*ry);
  var band=Math.abs(dist-age*300);
  if(band<70&&age<1.5){
   var amp=(1-band/70)*(1-age/1.5)*15;
   d+=(axis==='v'?(rx/(dist||1)):(ry/(dist||1)))*amp;
  }
 }
 return d;
}
function drawFrame(now){
 ctx.clearRect(0,0,W,H);
 var t=timeAcc,i,st,alphaBoost,y,x,px,py;
 ctx.lineWidth=1;
 for(i=0;i<threadsV.length;i++){
  st=threadStyle(threadsV[i].idx);x=threadsV[i].p;
  alphaBoost=Math.max(0,1-Math.abs(x-mouse.x)/240)*.22;
  ctx.strokeStyle='rgba('+st.c+','+(st.a+alphaBoost)+')';
  ctx.beginPath();
  for(y=0;y<=H;y+=seg){px=x+displace(x,y,'v',t,threadsV[i].idx,now);if(y===0)ctx.moveTo(px,y);else ctx.lineTo(px,y)}
  ctx.stroke();
 }
 for(i=0;i<threadsH.length;i++){
  st=threadStyle(threadsH[i].idx+3);y=threadsH[i].p;
  alphaBoost=Math.max(0,1-Math.abs(y-mouse.y)/240)*.22;
  ctx.strokeStyle='rgba('+st.c+','+(st.a+alphaBoost)+')';
  ctx.beginPath();
  for(x=0;x<=W;x+=seg){py=y+displace(x,y,'h',t,threadsH[i].idx,now);if(x===0)ctx.moveTo(x,py);else ctx.lineTo(x,py)}
  ctx.stroke();
 }
 ripples=ripples.filter(function(rp){return now-rp.t0<1500});
}
function loop(now){
 rafId=requestAnimationFrame(loop);
 var dt=Math.min(.05,(now-lastT)/1000);lastT=now;timeAcc+=dt;
 drawFrame(now);
}
function startWeave(){if(rafId===null&&heroVisible&&!document.hidden&&!reduced){lastT=performance.now();rafId=requestAnimationFrame(loop)}}
function stopWeave(){if(rafId!==null){cancelAnimationFrame(rafId);rafId=null}}
buildThreads();
if(reduced){drawFrame(performance.now())}else{startWeave()}
var heroObs=new IntersectionObserver(function(entries){
 entries.forEach(function(en){heroVisible=en.isIntersecting;if(heroVisible){startWeave()}else{stopWeave()}});
},{threshold:.02});
heroObs.observe(heroSec);
document.addEventListener('visibilitychange',function(){if(document.hidden){stopWeave()}else{startWeave()}});
heroSec.addEventListener('pointermove',function(e){
 var rect=canvas.getBoundingClientRect();
 mouse.x=e.clientX-rect.left;mouse.y=e.clientY-rect.top;
},{passive:true});
heroSec.addEventListener('pointerleave',function(){mouse.x=-9999;mouse.y=-9999});
heroSec.addEventListener('pointerdown',function(e){
 if(reduced)return;
 var rect=canvas.getBoundingClientRect();
 ripples.push({x:e.clientX-rect.left,y:e.clientY-rect.top,t0:performance.now()});
 if(ripples.length>6)ripples.shift();
});
var rsTimer=null;
function onResize(){
 clearTimeout(rsTimer);
 rsTimer=setTimeout(function(){buildThreads();if(reduced)drawFrame(performance.now());renderLab()},160);
}
window.addEventListener('resize',onResize);
if('ResizeObserver' in window){new ResizeObserver(onResize).observe(heroSec)}

/* ---------- init ---------- */
syncControls();
updateMatcher();
syncLab();

})();