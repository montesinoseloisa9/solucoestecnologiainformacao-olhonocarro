/* ==========================================================
   ONC Soluções em TI – Olho no Carro
   script.js – interatividade do site
   ========================================================== */

(function () {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- Utilidades ---------- */
  const DATA_ABERTURA = new Date(2023, 4, 12); // 12/05/2023

  function calcularTempo(desde, ate = new Date()) {
    let anos = ate.getFullYear() - desde.getFullYear();
    let meses = ate.getMonth() - desde.getMonth();
    let dias = ate.getDate() - desde.getDate();

    if (dias < 0) {
      meses -= 1;
      const mesAnterior = new Date(ate.getFullYear(), ate.getMonth(), 0);
      dias += mesAnterior.getDate();
    }
    if (meses < 0) {
      anos -= 1;
      meses += 12;
    }
    return { anos, meses, dias };
  }

  function plural(n, singular, pluralTxt) {
    return n + ' ' + (n === 1 ? singular : pluralTxt);
  }

  /* ---------- Datas dinâmicas ---------- */
  function atualizarDatas() {
    const hoje = new Date();
    const t = calcularTempo(DATA_ABERTURA, hoje);

    const tempoEl = $('#tempoEmpresa');
    if (tempoEl) {
      tempoEl.textContent =
        plural(t.anos, 'ano', 'anos') + ', ' +
        plural(t.meses, 'mês', 'meses') + ' e ' +
        plural(t.dias, 'dia', 'dias');
    }

    const anosEl = $('#anosEmpresa');
    if (anosEl) anosEl.dataset.target = String(t.anos);

    const anoEl = $('#anoAtual');
    if (anoEl) anoEl.textContent = hoje.getFullYear();

    const atualizacaoEl = $('#dataAtualizacao');
    if (atualizacaoEl) {
      atualizacaoEl.textContent = hoje.toLocaleDateString('pt-BR');
    }
  }

  /* ---------- Menu mobile ---------- */
  function initMenu() {
    const burger = $('#hamburger');
    const nav = $('#nav');
    if (!burger || !nav) return;

    const fechar = () => {
      nav.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('no-scroll');
    };

    burger.addEventListener('click', () => {
      const aberto = nav.classList.toggle('open');
      burger.classList.toggle('open', aberto);
      burger.setAttribute('aria-expanded', String(aberto));
      document.body.classList.toggle('no-scroll', aberto);
    });

    $$('a', nav).forEach(a => a.addEventListener('click', fechar));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
  }

  /* ---------- Cabeçalho, progresso e botão topo ---------- */
  function initScrollEffects() {
    const header = $('#header');
    const progress = $('#scrollProgress');
    const toTop = $('#toTop');

    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      const altura = document.documentElement.scrollHeight - window.innerHeight;

      if (header) header.classList.toggle('scrolled', y > 40);
      if (progress) progress.style.width = (altura > 0 ? (y / altura) * 100 : 0) + '%';
      if (toTop) toTop.classList.toggle('show', y > 500);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (toTop) {
      toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }
  }

  /* ---------- Link ativo conforme a seção ---------- */
  function initScrollSpy() {
    const links = $$('.nav__link');
    const secoes = links
      .map(l => $(l.getAttribute('href')))
      .filter(Boolean);

    if (!('IntersectionObserver' in window) || !secoes.length) return;

    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    secoes.forEach(s => obs.observe(s));
  }

  /* ---------- Animações de entrada ---------- */
  function initReveal() {
    const alvos = $$('.card, .step, .feature, .company__item, .stat, .mvv__item, .tech__item, .about__card, .form, .contact__info, .policy');
    alvos.forEach(el => el.classList.add('reveal'));

    if (!('IntersectionObserver' in window)) {
      alvos.forEach(el => el.classList.add('visible'));
      return;
    }

    const obs = new IntersectionObserver((entries, o) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          o.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    alvos.forEach((el, i) => {
      el.style.transitionDelay = (i % 6) * 60 + 'ms';
      obs.observe(el);
    });
  }

  /* ---------- Contadores ---------- */
  function initCounters() {
    const contadores = $$('.counter');
    if (!contadores.length) return;

    const animar = el => {
      const alvo = parseInt(el.dataset.target, 10) || 0;
      const sufixo = el.dataset.suffix || '';
      const duracao = 1400;
      const inicio = performance.now();

      const passo = agora => {
        const p = Math.min((agora - inicio) / duracao, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(alvo * eased) + sufixo;
        if (p < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    };

    if (!('IntersectionObserver' in window)) {
      contadores.forEach(animar);
      return;
    }

    const obs = new IntersectionObserver((entries, o) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animar(entry.target);
          o.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    contadores.forEach(c => obs.observe(c));
  }

  /* ---------- Diferenciais interativos ---------- */
  function initFeatures() {
    const dados = [
      { icone: 'fa-gauge-high', titulo: 'Alto desempenho', texto: 'Aplicações otimizadas para responder rápido, mesmo com grande volume de acessos, garantindo fluidez e produtividade para quem usa.' },
      { icone: 'fa-lock', titulo: 'Segurança de ponta', texto: 'Criptografia, controle de acesso e boas práticas de desenvolvimento seguro protegem suas informações em todas as camadas.' },
      { icone: 'fa-expand', titulo: 'Escalabilidade', texto: 'Arquitetura pensada para crescer junto com o seu negócio, sem retrabalho e sem perder desempenho.' },
      { icone: 'fa-palette', titulo: 'Design moderno', texto: 'Interfaces limpas, responsivas e intuitivas, que funcionam muito bem em computadores, tablets e celulares.' },
      { icone: 'fa-comments', titulo: 'Atendimento próximo', texto: 'Uma equipe acessível, que escuta, orienta e acompanha você em cada etapa, com comunicação clara e objetiva.' },
      { icone: 'fa-arrows-rotate', titulo: 'Evolução contínua', texto: 'Atualizações e melhorias constantes para manter a solução moderna, estável e alinhada às novas necessidades.' }
    ];

    const botoes = $$('.feature');
    const icone = $('#featurePanelIcon');
    const titulo = $('#featurePanelTitle');
    const texto = $('#featurePanelText');
    const painel = $('#featurePanel');
    if (!botoes.length || !painel) return;

    function selecionar(i) {
      const d = dados[i];
      if (!d) return;
      botoes.forEach((b, idx) => b.classList.toggle('active', idx === i));
      icone.innerHTML = '<i class="fa-solid ' + d.icone + '"></i>';
      titulo.textContent = d.titulo;
      texto.textContent = d.texto;
      painel.classList.remove('pop');
      void painel.offsetWidth; // reinicia a animação
      painel.classList.add('pop');
    }

    botoes.forEach((b, i) => b.addEventListener('click', () => selecionar(i)));
    selecionar(0);
  }

  /* ---------- FAQ (acordeão) ---------- */
  function initFaq() {
    const itens = $$('.faq__item');
    itens.forEach(item => {
      const btn = $('.faq__q', item);
      const resp = $('.faq__a', item);
      btn.addEventListener('click', () => {
        const aberto = item.classList.contains('open');

        itens.forEach(o => {
          o.classList.remove('open');
          $('.faq__q', o).setAttribute('aria-expanded', 'false');
          $('.faq__a', o).style.maxHeight = null;
        });

        if (!aberto) {
          item.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
          resp.style.maxHeight = resp.scrollHeight + 'px';
        }
      });
    });
  }

  /* ---------- Política de privacidade: busca e expandir/recolher ---------- */
  function initPrivacy() {
    const lista = $('#privacyList');
    if (!lista) return;

    const itens = $$('.policy', lista);
    const busca = $('#privacySearch');
    const vazio = $('#noResults');

    const normalizar = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    $('#expandAll')?.addEventListener('click', () => itens.forEach(i => { if (!i.hidden) i.open = true; }));
    $('#collapseAll')?.addEventListener('click', () => itens.forEach(i => (i.open = false)));

    if (busca) {
      busca.addEventListener('input', () => {
        const termo = normalizar(busca.value.trim());
        let achou = 0;

        itens.forEach(item => {
          if (!termo) {
            item.hidden = false;
            achou++;
            return;
          }
          const corresponde = normalizar(item.textContent).includes(termo);
          item.hidden = !corresponde;
          if (corresponde) {
            item.open = true;
            achou++;
          }
        });

        if (vazio) vazio.hidden = achou !== 0;
      });
    }

    // Abre o tópico de cookies quando o hash for #privacidade
    if (location.hash === '#privacidade') {
      itens[0].open = true;
    }
  }

  /* ---------- Formulário de contato ---------- */
  function initForm() {
    const form = $('#contactForm');
    if (!form) return;

    const status = $('#formStatus');

    const regras = {
      nome: v => v.trim().length >= 3 || 'Informe seu nome completo.',
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Informe um e-mail válido.',
      telefone: v => v.trim() === '' || v.replace(/\D/g, '').length >= 10 || 'Informe um telefone válido com DDD.',
      assunto: v => v !== '' || 'Selecione um assunto.',
      mensagem: v => v.trim().length >= 10 || 'Escreva ao menos 10 caracteres.'
    };

    function validarCampo(campo) {
      const regra = regras[campo.name];
      if (!regra) return true;
      const resultado = regra(campo.value);
      const erroEl = campo.closest('.field').querySelector('.error');
      const ok = resultado === true;
      campo.classList.toggle('invalid', !ok);
      campo.classList.toggle('valid', ok && campo.value.trim() !== '');
      erroEl.textContent = ok ? '' : resultado;
      return ok;
    }

    // Máscara de telefone
    const tel = $('#telefone');
    tel.addEventListener('input', () => {
      let v = tel.value.replace(/\D/g, '').slice(0, 11);
      if (v.length > 10) v = v.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
      else if (v.length > 6) v = v.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, '($1) $2-$3');
      else if (v.length > 2) v = v.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
      else if (v.length > 0) v = v.replace(/^(\d*)/, '($1');
      tel.value = v;
    });

    $$('input:not([type=checkbox]), select, textarea', form).forEach(campo => {
      campo.addEventListener('blur', () => validarCampo(campo));
      campo.addEventListener('input', () => { if (campo.classList.contains('invalid')) validarCampo(campo); });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      status.className = 'form__status';
      status.textContent = '';

      const campos = $$('input:not([type=checkbox]), select, textarea', form);
      const todosOk = campos.map(validarCampo).every(Boolean);

      const aceite = $('#aceite');
      const aceiteErro = $('#aceiteError');
      aceiteErro.textContent = '';
      if (!aceite.checked) {
        aceiteErro.textContent = 'É necessário aceitar a Política de Privacidade.';
      }

      if (!todosOk || !aceite.checked) {
        status.classList.add('error-msg');
        status.textContent = 'Revise os campos destacados e tente novamente.';
        return;
      }

      // Monta o e-mail (sem back-end, abre o cliente de e-mail do usuário)
      const d = new FormData(form);
      const corpo =
        'Nome: ' + d.get('nome') + '\n' +
        'E-mail: ' + d.get('email') + '\n' +
        'Telefone: ' + (d.get('telefone') || '-') + '\n' +
        'Assunto: ' + d.get('assunto') + '\n\n' +
        d.get('mensagem') + '\n\n' +
        '[Aceite da Política de Privacidade: sim em ' + new Date().toLocaleString('pt-BR') + ']';

      const url = 'mailto:contato@olhonocarro.com.br' +
        '?subject=' + encodeURIComponent('Contato pelo site – ' + d.get('assunto')) +
        '&body=' + encodeURIComponent(corpo);

      status.classList.add('success-msg');
      status.innerHTML = '<i class="fa-solid fa-circle-check"></i> Tudo certo! Abrindo seu aplicativo de e-mail para concluir o envio…';
      window.location.href = url;

      // Evento de conversão para ferramentas de análise (se consentido)
      if (typeof window.gtag === 'function' && preferencias().marketing) {
        window.gtag('event', 'generate_lead', { event_category: 'contato', event_label: d.get('assunto') });
      }

      form.reset();
      $$('.valid, .invalid', form).forEach(c => c.classList.remove('valid', 'invalid'));
    });
  }

  /* ---------- Cookies e consentimento ---------- */
  const CHAVE_COOKIE = 'onc_cookie_prefs_v1';

  function preferencias() {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE_COOKIE));
      if (salvo && typeof salvo === 'object') return salvo;
    } catch (e) { /* ignora */ }
    return { definido: false, analytics: false, marketing: false };
  }

  function salvarPreferencias(analytics, marketing) {
    const dados = { definido: true, analytics: !!analytics, marketing: !!marketing, data: new Date().toISOString() };
    try { localStorage.setItem(CHAVE_COOKIE, JSON.stringify(dados)); } catch (e) { /* ignora */ }
    aplicarConsentimento(dados);
  }

  // Integra com o Google Consent Mode v2 (se o gtag/GTM estiver presente na página)
  function aplicarConsentimento(p) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'update', {
      analytics_storage: p.analytics ? 'granted' : 'denied',
      ad_storage: p.marketing ? 'granted' : 'denied',
      ad_user_data: p.marketing ? 'granted' : 'denied',
      ad_personalization: p.marketing ? 'granted' : 'denied'
    });
    document.dispatchEvent(new CustomEvent('onc:consent', { detail: p }));
  }

  function initCookies() {
    const banner = $('#cookieBanner');
    const modal = $('#cookieModal');
    const prefAnalytics = $('#prefAnalytics');
    const prefMarketing = $('#prefMarketing');
    if (!banner || !modal) return;

    // Estado inicial padrão: negado até haver consentimento
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });

    const atual = preferencias();
    if (atual.definido) {
      aplicarConsentimento(atual);
    } else {
      setTimeout(() => { banner.hidden = false; banner.classList.add('show'); }, 900);
    }

    const esconderBanner = () => {
      banner.classList.remove('show');
      setTimeout(() => (banner.hidden = true), 300);
    };

    const abrirModal = () => {
      const p = preferencias();
      prefAnalytics.checked = !!p.analytics;
      prefMarketing.checked = !!p.marketing;
      modal.hidden = false;
      document.body.classList.add('no-scroll');
      $('#cookieModalClose').focus();
    };

    const fecharModal = () => {
      modal.hidden = true;
      document.body.classList.remove('no-scroll');
    };

    $('#cookieAccept').addEventListener('click', () => { salvarPreferencias(true, true); esconderBanner(); });
    $('#cookieReject').addEventListener('click', () => { salvarPreferencias(false, false); esconderBanner(); });
    $('#cookieCustom').addEventListener('click', abrirModal);
    $('#openCookiePrefs')?.addEventListener('click', abrirModal);
    $('#footerCookieBtn')?.addEventListener('click', abrirModal);
    $('#cookieModalClose').addEventListener('click', fecharModal);

    $('#cookieSave').addEventListener('click', () => {
      salvarPreferencias(prefAnalytics.checked, prefMarketing.checked);
      fecharModal();
      esconderBanner();
    });

    $('#cookieAcceptAll').addEventListener('click', () => {
      salvarPreferencias(true, true);
      fecharModal();
      esconderBanner();
    });

    modal.addEventListener('click', e => { if (e.target === modal) fecharModal(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) fecharModal(); });
  }

  /* ---------- Rolagem suave com compensação do cabeçalho ---------- */
  function initSmoothAnchors() {
    $$('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const id = a.getAttribute('href');
        if (id.length < 2) return;
        const alvo = $(id);
        if (!alvo) return;
        e.preventDefault();
        const topo = alvo.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: topo, behavior: 'smooth' });
        history.replaceState(null, '', id);
      });
    });
  }

  /* ---------- Inicialização ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    atualizarDatas();
    initMenu();
    initScrollEffects();
    initScrollSpy();
    initReveal();
    initCounters();
    initFeatures();
    initFaq();
    initPrivacy();
    initForm();
    initCookies();
    initSmoothAnchors();
  });
})();  
