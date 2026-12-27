(function(){
  'use strict';

  var $ = function(s, c){ return (c || document).querySelector(s); };
  var $$ = function(s, c){ return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var WA = 'https://wa.me/5511999999999';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==================== DADOS DOS MODELOS ==================== */
  var KINDS = {
    site:    { label: 'Site',    plural: 'Sites' },
    sistema: { label: 'Sistema', plural: 'Sistemas' },
    app:     { label: 'App',     plural: 'Apps' }
  };

  var MODELS = [
    {
      id: 'clinica-viva', kind: 'site', name: 'Clínica Viva',
      type: 'Site institucional', seg: 'Clínica · saúde',
      accent: '#8CC9A8',
      desc: 'Institucional para clínicas e consultórios: especialidades, equipe, depoimentos e agenda com confirmação e protocolo. Menu mobile e formulário validado.',
      tags: ['Agenda com validação', 'Depoimentos', 'Menu mobile'],
      price: 'R$ 690', plan: 'Primeiro Ponto', days: '~7 dias'
    },
    {
      id: 'brasa', kind: 'site', name: 'Brasa',
      type: 'Site de restaurante', seg: 'Restaurante · gastronomia',
      accent: '#F08A4B',
      desc: 'Casa de fogo em tema escuro: menu em abas com pratos ilustrados, história da cozinha, reserva validada e mapa. Para quem quer presença sem parecer template.',
      tags: ['Cardápio em abas', 'Reserva com confirmação', 'Ilustrações SVG'],
      price: 'R$ 690', plan: 'Primeiro Ponto', days: '~7 dias'
    },
    {
      id: 'estudio-norte', kind: 'site', name: 'Estúdio Norte',
      type: 'Portfólio de arquitetura', seg: 'Arquitetura · estúdio',
      accent: '#E5B96B',
      desc: 'Editorial claro com grade filtrável de projetos, lightbox acessível com ficha técnica, processo em quatro etapas e contato validado. Feito para portfólio autoral.',
      tags: ['Grade filtrável', 'Lightbox acessível', 'Layout editorial'],
      price: 'R$ 690', plan: 'Primeiro Ponto', days: '~7 dias'
    },
    {
      id: 'sistema-vitalis', kind: 'sistema', name: 'Vitalis',
      type: 'Sistema de gestão para clínicas', seg: 'Clínica · operação',
      accent: '#7FD3B0',
      desc: 'Agenda da semana com status de consulta, visão geral, pacientes, financeiro e relatórios. Inclui modal de novo agendamento que entra direto na agenda.',
      tags: ['Agenda com estados', 'KPIs e gráficos', 'Pacientes e financeiro'],
      price: 'R$ 2.900', plan: 'Ponto Firme', days: '~21 dias'
    },
    {
      id: 'sistema-balcao', kind: 'sistema', name: 'Balcão',
      type: 'PDV para bares, cafés e bistrôs', seg: 'Alimentação · ponto de venda',
      accent: '#F58A4E',
      desc: 'Ponto de venda com grade de produtos, comanda com quantidades, taxa de serviço, formas de pagamento, estoque com alertas e fechamento de caixa.',
      tags: ['PDV com comanda', 'Estoque com alertas', 'Financeiro e relatórios'],
      price: 'R$ 2.900', plan: 'Ponto Firme', days: '~21 dias'
    },
    {
      id: 'app-pulso', kind: 'app', name: 'Pulso',
      type: 'App de treino', seg: 'Fitness · mobile',
      accent: '#C8F05A',
      desc: 'Plano de treino, execução série a série com timer, resumo ao finalizar, progresso com gráfico de evolução e recordes. Navegação em quatro abas.',
      tags: ['Treino ativo com timer', 'Gráfico de evolução', 'Switches funcionais'],
      price: 'R$ 5.900', plan: 'App sob medida', days: '~35 dias'
    },
    {
      id: 'app-mesa', kind: 'app', name: 'Mesa',
      type: 'App de pedidos para restaurantes', seg: 'Alimentação · pedidos',
      accent: '#F2B441',
      desc: 'Cardápio digital com busca, detalhe do prato, carrinho, checkout em Pix, cartão ou dinheiro e acompanhamento do pedido em tempo real simulado.',
      tags: ['Carrinho e checkout', 'Pix, cartão e dinheiro', 'Pedido em andamento'],
      price: 'R$ 5.900', plan: 'App sob medida', days: '~35 dias'
    }
  ];

  function esc(s){
    return String(s).replace(/[&<>"']/g, function(c){
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }
  function pad2(n){ return String(n).padStart(2, '0'); }
  function modelById(id){ for (var i = 0; i < MODELS.length; i++) if (MODELS[i].id === id) return MODELS[i]; return null; }
  function hrefOf(m){ return './modelos/' + m.id + '.html'; }
  function waForModel(m){
    var text = 'Olá! Gostei do modelo "' + m.name + '" (' + m.type + ') na vitrine da Urdume e quero um parecido com a minha marca. Pode me passar prazo e valor?';
    return WA + '?text=' + encodeURIComponent(text);
  }

  /* ==================== GRADE DE MODELOS ==================== */
  var activeKind = 'all';
  var cards = [];

  function cardHTML(m, i){
    var k = KINDS[m.kind];
    var href = hrefOf(m);
    return '<article class="mcard" data-kind="' + m.kind + '" data-id="' + m.id + '" style="--ca:' + m.accent + '">' +
      '<div class="m-prev">' +
        '<div class="m-chrome" aria-hidden="true"><span class="m-dots"><i></i><i></i><i></i></span><span class="m-url">modelos/' + m.id + '.html</span><span class="m-kind">' + k.label + '</span></div>' +
        '<div class="pv-box">' +
          '<iframe src="' + href + '" title="Prévia do modelo ' + esc(m.name) + '" loading="lazy" tabindex="-1" scrolling="no" inert aria-hidden="true"></iframe>' +
          '<a class="veil" href="' + href + '" data-open="' + m.id + '" aria-label="Abrir demonstração de ' + esc(m.name) + ' em tela cheia"><b>Ver em tela cheia<svg class="ic"><use href="#i-up"/></svg></b></a>' +
        '</div>' +
      '</div>' +
      '<div class="m-body">' +
        '<div class="m-top"><h3>' + esc(m.name) + '</h3><span class="m-num" aria-hidden="true">' + pad2(i + 1) + '</span></div>' +
        '<p class="m-type">' + esc(m.type) + ' · ' + esc(m.seg) + '</p>' +
        '<p class="m-desc">' + esc(m.desc) + '</p>' +
        '<div class="m-tags">' + m.tags.map(function(t){ return '<i>' + esc(t) + '</i>'; }).join('') + '</div>' +
        '<div class="m-foot">' +
          '<div class="m-price"><small>a partir de</small>' + esc(m.price) + '</div>' +
          '<span class="m-days">' + esc(m.days) + '<br>' + esc(m.plan) + '</span>' +
        '</div>' +
        '<div class="m-actions">' +
          '<a class="btn sm" href="' + href + '" data-open="' + m.id + '">Ver demo</a>' +
          '<a class="btn sm ghost" href="' + href + '" data-direct target="_blank" rel="noopener">Abrir<svg class="ic"><use href="#i-up"/></svg></a>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function fitPreview(card){
    var box = $('.pv-box', card);
    var fr = $('iframe', card);
    if (!box || !fr) return;
    var bw = box.clientWidth, bh = box.clientHeight;
    if (bw < 20 || bh < 20) return;
    if (card.getAttribute('data-kind') === 'app') {
      var dw = 430, dh = 932;
      var sc = Math.min(bw / dw, bh / dh);
      fr.style.width = dw + 'px';
      fr.style.height = dh + 'px';
      fr.style.left = Math.round((bw - dw * sc) / 2) + 'px';
      fr.style.top = Math.round((bh - dh * sc) / 2) + 'px';
      fr.style.transform = 'scale(' + sc.toFixed(4) + ')';
    } else {
      var w = 1280;
      var s = bw / w;
      fr.style.width = w + 'px';
      fr.style.height = Math.ceil(bh / s) + 'px';
      fr.style.left = '0px';
      fr.style.top = '0px';
      fr.style.transform = 'scale(' + s.toFixed(4) + ')';
    }
  }
  function fitAllPreviews(){ cards.forEach(fitPreview); }

  function renderChips(){
    var counts = { all: MODELS.length, site: 0, sistema: 0, app: 0 };
    MODELS.forEach(function(m){ counts[m.kind]++; });
    var order = ['all', 'site', 'sistema', 'app'];
    var labels = { all: 'Todos', site: 'Sites', sistema: 'Sistemas', app: 'Apps' };
    var wrap = $('#kindChips');
    if (!wrap) return;
    wrap.innerHTML = order.map(function(k){
      var on = k === activeKind;
      return '<button class="vchip' + (on ? ' on' : '') + '" type="button" role="tab" aria-selected="' + on + '" data-kind="' + k + '">' + labels[k] + ' <b>' + pad2(counts[k]) + '</b></button>';
    }).join('');
    $$('.vchip', wrap).forEach(function(b){
      b.addEventListener('click', function(){ setKind(b.getAttribute('data-kind')); });
    });
  }

  function applyFilter(){
    var shown = 0;
    cards.forEach(function(c){
      var show = activeKind === 'all' || c.getAttribute('data-kind') === activeKind;
      c.hidden = !show;
      if (show) shown++;
    });
    var count = $('#modCount');
    if (count) {
      var html = 'Mostrando <b>' + pad2(shown) + '</b> de ' + pad2(MODELS.length) + ' modelos';
      if (activeKind !== 'all') html += ' · filtro: <b>' + KINDS[activeKind].plural + '</b>';
      count.innerHTML = html;
    }
    var grid = $('#modGrid');
    var empty = $('#modEmpty');
    if (shown === 0) {
      if (!empty && grid) {
        empty = document.createElement('div');
        empty.className = 'v-empty';
        empty.id = 'modEmpty';
        empty.innerHTML = '<b>Nada por aqui ainda</b>Nenhum modelo nesta categoria. Tente “Todos”.';
        grid.appendChild(empty);
      }
    } else if (empty && empty.parentNode) {
      empty.parentNode.removeChild(empty);
    }
    requestAnimationFrame(fitAllPreviews);
  }

  function setKind(k, scroll){
    if (!KINDS[k] && k !== 'all') k = 'all';
    activeKind = k;
    renderChips();
    applyFilter();
    if (scroll) {
      var sec = $('#modelos');
      if (sec) sec.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function renderGrid(){
    var grid = $('#modGrid');
    if (!grid) return;
    grid.innerHTML = MODELS.map(cardHTML).join('');
    cards = $$('.mcard', grid);
    grid.addEventListener('click', function(e){
      if (e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var direct = e.target.closest ? e.target.closest('[data-direct]') : null;
      if (direct) { e.preventDefault(); openDirect(direct.getAttribute('href')); return; }
      var open = e.target.closest ? e.target.closest('[data-open]') : null;
      if (open) { e.preventDefault(); openViewer(open.getAttribute('data-open')); }
    });
    renderChips();
    applyFilter();
    fitAllPreviews();
    if ('ResizeObserver' in window) {
      var raf = null;
      var ro = new ResizeObserver(function(){
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function(){ raf = null; fitAllPreviews(); });
      });
      ro.observe(grid);
    } else {
      var t2 = null;
      window.addEventListener('resize', function(){
        clearTimeout(t2);
        t2 = setTimeout(fitAllPreviews, 150);
      });
    }
  }

  /* ==================== VISUALIZADOR ==================== */
  var DEV = {
    desk: { w: 1280, h: 800 },
    tab:  { w: 834,  h: 1112 },
    mob:  { w: 390,  h: 844 }
  };
  var current = null, dev = 'desk', viewerOpen = false, lastFocus = null, closeTimer = null;

  function fitDevice(){
    var stage = $('#vStage'), device = $('#vDevice'), fr = $('#vFrame');
    if (!stage || !device || !fr) return;
    var dim = DEV[dev];
    var pad = window.innerWidth <= 760 ? 20 : 40;
    var aw = stage.clientWidth - pad;
    var ah = stage.clientHeight - pad;
    if (aw < 40 || ah < 40) return;
    var sc = Math.min(aw / dim.w, ah / dim.h, 1);
    device.style.width = (dim.w * sc) + 'px';
    device.style.height = (dim.h * sc) + 'px';
    fr.style.width = dim.w + 'px';
    fr.style.height = dim.h + 'px';
    fr.style.transform = 'scale(' + sc.toFixed(4) + ')';
  }

  function syncDevButtons(){
    $$('.v-dev button').forEach(function(b){
      var on = b.getAttribute('data-dev') === dev;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    var device = $('#vDevice');
    if (device) device.setAttribute('data-dev', dev);
  }

  function openDirect(href){
    if (!href) return;
    var w = null;
    try { w = window.open(href, '_blank'); } catch (err) { w = null; }
    if (w) {
      try { w.focus(); } catch (err) {}
    } else {
      window.location.href = href;
    }
  }

  function openViewer(id){
    var m = modelById(id);
    if (!m) return;
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    current = m;
    lastFocus = document.activeElement;
    var k = KINDS[m.kind];
    $('#vKicker').textContent = k.label + ' · modelo ' + pad2(MODELS.indexOf(m) + 1) + ' / ' + pad2(MODELS.length);
    $('#vTitle').textContent = m.name + ' — ' + m.type;
    $('#vDesc').innerHTML = esc(m.desc) + ' <b>A partir de ' + esc(m.price) + '</b> · ' + esc(m.plan) + ' · ' + esc(m.days) + '.';
    $('#vOpen').setAttribute('href', hrefOf(m));
    $('#vZap').setAttribute('href', waForModel(m));
    $('#vZap').setAttribute('aria-label', 'Quero um modelo como ' + m.name + ' — falar no WhatsApp');
    var fr = $('#vFrame');
    fr.setAttribute('title', 'Demonstração do modelo ' + m.name);
    fr.src = hrefOf(m);
    dev = m.kind === 'app' ? 'mob' : 'desk';
    syncDevButtons();
    var v = $('#viewer');
    v.classList.add('open');
    document.body.classList.add('lock');
    requestAnimationFrame(function(){
      v.classList.add('in');
      fitDevice();
    });
    viewerOpen = true;
    setTimeout(function(){ if (viewerOpen) $('#vClose').focus(); }, 40);
  }

  function closeViewer(){
    if (!viewerOpen) return;
    viewerOpen = false;
    var v = $('#viewer');
    v.classList.remove('in');
    document.body.classList.remove('lock');
    closeTimer = setTimeout(function(){
      v.classList.remove('open');
      var fr = $('#vFrame');
      if (fr) fr.src = 'about:blank';
      closeTimer = null;
    }, 340);
    if (lastFocus && document.contains(lastFocus) && lastFocus.focus) lastFocus.focus();
  }

  function initViewer(){
    var v = $('#viewer');
    if (!v) return;
    $$('[data-close]', v).forEach(function(el){ el.addEventListener('click', closeViewer); });
    $$('.v-dev button', v).forEach(function(b){
      b.addEventListener('click', function(){
        if (!current) return;
        dev = b.getAttribute('data-dev');
        syncDevButtons();
        fitDevice();
      });
    });
    var reload = $('#vReload');
    if (reload) reload.addEventListener('click', function(){
      if (!current) return;
      var fr = $('#vFrame');
      fr.src = hrefOf(current) + '?r=' + Date.now();
    });
    var openBtn = $('#vOpen');
    if (openBtn) openBtn.addEventListener('click', function(e){
      if (!current) return;
      if (e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      openDirect(hrefOf(current));
    });
    window.addEventListener('resize', function(){ if (viewerOpen) fitDevice(); });
    if ('ResizeObserver' in window) {
      var stage = $('#vStage');
      if (stage) new ResizeObserver(function(){ if (viewerOpen) fitDevice(); }).observe(stage);
    }
    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape') {
        if (viewerOpen) { closeViewer(); return; }
        var menu = $('#mobileMenu');
        if (menu && menu.classList.contains('open')) closeMenu();
        return;
      }
      if (e.key === 'Tab' && viewerOpen) {
        var focusables = $$('a[href], button:not([disabled]), iframe', v).filter(function(el){
          return el.offsetParent !== null;
        });
        if (!focusables.length) return;
        var first = focusables[0], last = focusables[focusables.length - 1];
        var active = document.activeElement;
        if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ==================== HEADER, MENU, RELOGIO, TOPO ==================== */
  var menuOpen = false;
  function closeMenu(){
    var menu = $('#mobileMenu'), burger = $('#burgerBtn');
    if (!menu || !burger) return;
    menuOpen = false;
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
    burger.classList.remove('x');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menu');
    document.body.classList.remove('lock');
  }
  function initHeader(){
    var burger = $('#burgerBtn'), menu = $('#mobileMenu');
    if (burger && menu) {
      burger.addEventListener('click', function(){
        menuOpen = !menuOpen;
        menu.classList.toggle('open', menuOpen);
        menu.setAttribute('aria-hidden', String(!menuOpen));
        burger.classList.toggle('x', menuOpen);
        burger.setAttribute('aria-expanded', String(menuOpen));
        burger.setAttribute('aria-label', menuOpen ? 'Fechar menu' : 'Abrir menu');
        document.body.classList.toggle('lock', menuOpen);
      });
      $$('a', menu).forEach(function(a){ a.addEventListener('click', closeMenu); });
    }

    var header = $('#siteHeader'), toTop = $('#toTop');
    var navLinks = $$('nav.desk a[data-nav]');
    var targets = navLinks.map(function(a){ return document.getElementById(a.getAttribute('data-nav')); });
    function onScroll(){
      var y = window.pageYOffset || document.documentElement.scrollTop;
      if (header) header.classList.toggle('scrolled', y > 24);
      if (toTop) toTop.classList.toggle('show', y > 700);
      var currentId = '';
      targets.forEach(function(t){
        if (t && t.getBoundingClientRect().top <= 160) currentId = t.id;
      });
      navLinks.forEach(function(a){ a.classList.toggle('on', a.getAttribute('data-nav') === currentId); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (toTop) toTop.addEventListener('click', function(){
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    var clockEls = $$('[data-clock]');
    function tick(){
      var s;
      try {
        s = new Date().toLocaleTimeString('pt-BR', { hour12: false, timeZone: 'America/Sao_Paulo' });
      } catch (err) {
        s = new Date().toLocaleTimeString('pt-BR', { hour12: false });
      }
      clockEls.forEach(function(el){ el.textContent = s; });
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ==================== ATALHOS DE CATEGORIA ==================== */
  function initKindJumps(){
    $$('[data-goto-kind]').forEach(function(el){
      el.addEventListener('click', function(e){
        e.preventDefault();
        setKind(el.getAttribute('data-goto-kind'));
        var sec = $('#modelos');
        if (sec) sec.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      });
    });
  }

  /* ==================== BOOT ==================== */
  initHeader();
  initViewer();
  renderGrid();
  initKindJumps();
})();
