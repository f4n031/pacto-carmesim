(() => {
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // menu lateral
  const gaveta = document.getElementById('gaveta'), veu = document.getElementById('veu');
  const abrir = (v) => { gaveta.classList.toggle('aberta', v); veu.classList.toggle('aberto', v); document.body.style.overflow = v ? 'hidden' : ''; };
  document.getElementById('abrirMenu')?.addEventListener('click', () => abrir(true));
  document.getElementById('fecharMenu')?.addEventListener('click', () => abrir(false));
  veu?.addEventListener('click', () => abrir(false));

  // barra de progresso + voltar ao topo + header
  const prog = document.getElementById('progresso'), topo = document.getElementById('topo'), cab = document.getElementById('cabecalho');
  const aoRolar = () => {
    const h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    prog.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
    topo.classList.toggle('opacity-0', h.scrollTop < 500); topo.classList.toggle('pointer-events-none', h.scrollTop < 500);
    cab.classList.toggle('shadow-[0_10px_40px_-15px_rgba(247,45,80,.5)]', h.scrollTop > 10);
  };
  addEventListener('scroll', aoRolar, { passive: true }); aoRolar();
  topo.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  // revelar ao rolar
  const itens = document.querySelectorAll('.revelar');
  if ('IntersectionObserver' in window && !reduz) {
    const io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    itens.forEach(el => io.observe(el));
  } else itens.forEach(el => el.classList.add('on'));

  // contadores
  const conta = (el) => {
    const alvo = +el.dataset.contar, dur = 1600, t0 = performance.now();
    const passo = (t) => { const p = Math.min(1, (t - t0) / dur), v = Math.round(alvo * (1 - Math.pow(1 - p, 3))); el.textContent = v.toLocaleString('pt-BR'); if (p < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  };
  const cs = document.querySelectorAll('[data-contar]');
  if ('IntersectionObserver' in window && !reduz) {
    const io2 = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { conta(e.target); io2.unobserve(e.target); } }), { threshold: .5 });
    cs.forEach(el => io2.observe(el));
  } else cs.forEach(el => el.textContent = (+el.dataset.contar).toLocaleString('pt-BR'));

  // luz que segue o mouse + inclinação leve
  document.querySelectorAll('.cartao-luz').forEach(c => {
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
      if (!reduz && c.hasAttribute('data-inclinar')) c.style.transform = `perspective(800px) rotateX(${((y / r.height) - .5) * -6}deg) rotateY(${((x / r.width) - .5) * 6}deg) translateY(-4px)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });

  // copiar IP
  document.querySelectorAll('[data-copiar]').forEach(b => b.addEventListener('click', async () => {
    const txt = b.dataset.copiar, rot = b.querySelector('[data-rotulo]') || b;
    const antigo = rot.textContent;
    try { await navigator.clipboard.writeText(txt); rot.textContent = 'Copiado!'; }
    catch (e) { const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); rot.textContent = 'Copiado!'; } catch (_) { rot.textContent = 'Copie o IP'; } t.remove(); }
    setTimeout(() => rot.textContent = antigo, 1800);
  }));

  // abas
  document.querySelectorAll('[data-abas]').forEach(grupo => {
    const botoes = grupo.querySelectorAll('[data-aba]');
    botoes.forEach(b => b.addEventListener('click', () => {
      botoes.forEach(x => { x.classList.toggle('ativa', x === b); x.setAttribute('aria-selected', x === b); });
      grupo.querySelectorAll('.painel-aba').forEach(p => p.classList.toggle('ativo', p.id === b.dataset.aba));
    }));
  });

  // busca de comandos
  const busca = document.getElementById('buscaCmd');
  if (busca) busca.addEventListener('input', () => {
    const q = busca.value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    let n = 0;
    document.querySelectorAll('[data-cmd]').forEach(l => { const ok = l.dataset.cmd.includes(q); l.style.display = ok ? '' : 'none'; if (ok) n++; });
    document.querySelectorAll('[data-grupo]').forEach(g => g.style.display = g.querySelector('[data-cmd]:not([style*="none"])') ? '' : 'none');
    document.getElementById('semCmd').classList.toggle('hidden', n > 0);
  });

  // transição entre páginas
  document.querySelectorAll('a[href$=".html"]').forEach(a => a.addEventListener('click', (e) => {
    if (reduz || e.metaKey || e.ctrlKey || a.target) return;
    e.preventDefault(); document.body.classList.add('saindo'); setTimeout(() => location.href = a.href, 200);
  }));
  addEventListener('pageshow', () => document.body.classList.remove('saindo'));

  // brasas
  const cv = document.getElementById('brasas');
  if (cv && !reduz) {
    const ctx = cv.getContext('2d'); let W, H, ps = [];
    const dpr = Math.min(2, devicePixelRatio || 1);
    const tam = () => { W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; };
    tam(); addEventListener('resize', tam);
    const qtd = innerWidth < 640 ? 28 : 60;
    const nova = (inicio) => ({ x: Math.random() * W, y: inicio ? Math.random() * H : H + 20, r: (Math.random() * 1.8 + .6) * dpr, vy: (Math.random() * .5 + .2) * dpr, vx: (Math.random() - .5) * .3 * dpr, a: Math.random() * .6 + .25, f: Math.random() * Math.PI * 2, ouro: Math.random() < .25 });
    for (let i = 0; i < qtd; i++) ps.push(nova(true));
    // neve
    const qtdNeve = innerWidth < 640 ? 70 : 170;
    const floco = (inicio) => { const desenho = Math.random() < .07; return { x: Math.random() * W, y: inicio ? Math.random() * H : -20, desenho, r: desenho ? (Math.random() * 4 + 3) * dpr : (Math.random() * 1.4 + .4) * dpr, vy: (Math.random() * .6 + .25) * dpr, f: Math.random() * Math.PI * 2, df: Math.random() * .015 + .005, amp: (Math.random() * .5 + .15) * dpr, a: Math.random() * .45 + .3, rot: Math.random() * Math.PI, vr: (Math.random() - .5) * .01 }; };
    const desenhaFloco = (s) => {
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
      ctx.strokeStyle = `rgba(235,245,255,${s.a})`; ctx.lineWidth = Math.max(1, s.r / 5); ctx.lineCap = 'round';
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        ctx.moveTo(0, 0); ctx.lineTo(0, -s.r);
        ctx.moveTo(0, -s.r * .55); ctx.lineTo(-s.r * .28, -s.r * .8);
        ctx.moveTo(0, -s.r * .55); ctx.lineTo(s.r * .28, -s.r * .8);
        ctx.rotate(Math.PI / 3);
      }
      ctx.stroke(); ctx.restore();
    };
    const neve = []; for (let i = 0; i < qtdNeve; i++) neve.push(floco(true));
    let visivel = true; document.addEventListener('visibilitychange', () => visivel = !document.hidden);
    const loop = () => {
      if (visivel) {
        ctx.clearRect(0, 0, W, H);
        for (const s of neve) {
          s.y += s.vy; s.f += s.df; s.x += Math.sin(s.f) * s.amp;
          if (s.y > H + 20) Object.assign(s, floco(false));
          if (s.x > W + 20) s.x = -20; else if (s.x < -20) s.x = W + 20;
          if (s.desenho) { s.rot += s.vr; desenhaFloco(s); }
          else { ctx.fillStyle = `rgba(255,255,255,${s.a})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); }
        }
        for (const p of ps) {
          p.y -= p.vy; p.f += .02; p.x += p.vx + Math.sin(p.f) * .25 * dpr;
          if (p.y < -20) Object.assign(p, nova(false));
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
          const cor = p.ouro ? '240,199,90' : '247,45,80';
          g.addColorStop(0, `rgba(${cor},${p.a})`); g.addColorStop(1, `rgba(${cor},0)`);
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2); ctx.fill();
        }
      }
      requestAnimationFrame(loop);
    };
    loop();
  }
})();
