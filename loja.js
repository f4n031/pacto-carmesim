/* Loja da Nobreza: checkout Tebex direto no site (Headless API + Tebex.js).
   Preencha TOKEN_PUBLICO e os ids dos pacotes depois de criar a loja no Tebex. */
const LOJA = {
  TOKEN_PUBLICO: '15k8i-144b3c6c3a31068902ec0e472fcfb470afea74d9', // token público do Tebex (pode ficar no site)
  PACOTES: { barao: '7877882', conde: '7877883' },  // Barão (vip1) e Conde (vip2)
};

(() => {
  const API = 'https://headless.tebex.io/api';
  const aviso = document.getElementById('lojaAviso');
  const nickEl = document.getElementById('lojaNick');
  const pronto = LOJA.TOKEN_PUBLICO && LOJA.PACOTES.barao && LOJA.PACOTES.conde;
  const msg = (t, erro) => { aviso.textContent = t; aviso.className = 'mt-3 min-h-[1.5rem] text-sm ' + (erro ? 'text-red-400' : 'text-ouro-300'); };

  if (!pronto) {
    document.querySelectorAll('[data-comprar]').forEach(b => { b.disabled = true; b.classList.add('opacity-50', 'cursor-not-allowed'); });
    msg('A loja está sendo configurada. Em breve a compra estará liberada aqui.', false);
    return;
  }
  try { const salvo = localStorage.getItem('pactoNick'); if (salvo) nickEl.value = salvo; } catch (e) {}

  const req = async (url, opt = {}) => {
    const r = await fetch(url, { ...opt, headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(opt.headers || {}) } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const t = (j.title || j.detail || j.message || ''); if (/Invalid Username/i.test(t)) throw new Error('nick não encontrado. Confira se digitou o nick exato'); throw new Error(t || ('Erro ' + r.status)); }
    return j;
  };
  const abrirCheckout = (ident) => {
    Tebex.checkout.init({ ident, locale: 'pt_BR', theme: 'dark', closeOnPaymentComplete: false,
      colors: [{ name: 'primary', color: '#e00b39' }, { name: 'secondary', color: '#f0c75a' }] });
    Tebex.checkout.launch();
  };

  // volta da autorização: ?cesta=IDENT
  const volta = new URLSearchParams(location.search).get('cesta');
  if (volta) { history.replaceState(null, '', location.pathname + location.hash); msg('Conta confirmada! Abrindo o pagamento...'); setTimeout(() => abrirCheckout(volta), 400); }

  document.querySelectorAll('[data-comprar]').forEach(btn => btn.addEventListener('click', async () => {
    const nick = nickEl.value.trim();
    if (!/^[A-Za-z0-9_]{3,16}$/.test(nick)) { msg('Digite seu nick exato do jogo (3 a 16 letras, números ou _).', true); nickEl.focus(); return; }
    try { localStorage.setItem('pactoNick', nick); } catch (e) {}
    const pacote = LOJA.PACOTES[btn.dataset.comprar];
    btn.disabled = true; msg('Preparando seu carrinho...');
    try {
      const aqui = location.origin + location.pathname;
      const cesta = (await req(`${API}/accounts/${LOJA.TOKEN_PUBLICO}/baskets`, { method: 'POST',
        body: JSON.stringify({ username: nick, complete_url: aqui + '?compra=ok#comprar', cancel_url: aqui + '#comprar', complete_auto_redirect: true }) })).data;
      // adiciona o pacote (rota nova e rota antiga da API)
      try { await req(`${API}/baskets/${cesta.ident}/packages`, { method: 'POST', body: JSON.stringify({ package_id: pacote, quantity: 1 }) }); }
      catch (e) { await req(`${API}/accounts/${LOJA.TOKEN_PUBLICO}/${cesta.ident}/packages`, { method: 'POST', body: JSON.stringify({ package_id: pacote, quantity: 1 }) }); }
      // algumas lojas pedem confirmar a conta antes de pagar
      let auth = [];
      try { auth = (await req(`${API}/accounts/${LOJA.TOKEN_PUBLICO}/baskets/${cesta.ident}/auth?returnUrl=${encodeURIComponent(aqui + '?cesta=' + cesta.ident + '#comprar')}`)) || []; } catch (e) {}
      const links = (Array.isArray(auth) ? auth : (auth.data || [])).flat().filter(l => l && l.url);
      if (links.length && !cesta.username_id) { msg('Confirmando sua conta...'); location.href = links[0].url; return; }
      msg('Abrindo o pagamento...'); abrirCheckout(cesta.ident);
    } catch (e) {
      msg('Não foi possível abrir a compra: ' + e.message + '. Tente de novo ou chame a equipe no Discord.', true);
    } finally { btn.disabled = false; }
  }));

  if (new URLSearchParams(location.search).get('compra') === 'ok') msg('Pagamento recebido! Seu título é ativado no jogo em até 1 minuto (entre no servidor se estiver offline).');
})();
