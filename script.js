/* ═══════════════════════════════════════════
   STOCK OFF — Landing Page JavaScript
═══════════════════════════════════════════ */

// ── Navbar Mobile Toggle ──
const hamburger = document.getElementById('hamburger');
const navLinks  = document.querySelector('.nav-links');

if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

// ── Navbar scroll effect ──
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.style.borderBottomColor = 'rgba(0,166,81,.4)';
  } else {
    navbar.style.borderBottomColor = 'rgba(0,166,81,.2)';
  }
}, { passive: true });

// ── Intersection Observer — fade in elements ──
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll(
  '.servico-card, .testemunho-card, .vantagem-card, .contacto-item, .pillar'
).forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity .5s ease, transform .5s ease';
  observer.observe(el);
});

// ── Smooth scroll para âncoras ──
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ── Contador animado de estatísticas ──
function animateCounter(el, target, suffix = '') {
  const duration = 1800;
  const start = performance.now();
  const isDecimal = target % 1 !== 0;
  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = isDecimal
      ? (eased * target).toFixed(1)
      : Math.round(eased * target);
    el.textContent = current + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.stat-num').forEach(el => {
        const text = el.textContent;
        if (text.includes('285K')) animateCounter(el, 285, 'K');
        else if (text.includes('20+')) animateCounter(el, 20, '+');
      });
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);

// ── Active nav link highlight on scroll ──
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-links a[href^="#"]');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    if (window.scrollY >= section.offsetTop - 100) {
      current = section.getAttribute('id');
    }
  });
  navItems.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) link.classList.add('active');
  });
}, { passive: true });

// ── Formulário de Contacto — envio via mailto: nativo ──
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const nome     = document.getElementById('nome').value.trim();
    const telefone = document.getElementById('telefone').value.trim();
    const email    = document.getElementById('email').value.trim();
    const assunto  = document.getElementById('assunto').value;
    const mensagem = document.getElementById('mensagem').value.trim();

    if (!nome || !email || !assunto || !mensagem) return;

    const subject = encodeURIComponent(`[Stock Off] ${assunto} — ${nome}`);
    const body = encodeURIComponent(
`Nome: ${nome}
Telefone: ${telefone || '(não indicado)'}
Email: ${email}
Assunto: ${assunto}

Mensagem:
${mensagem}

---
Enviado via Landing Page Stock Off`);

    // Abrir cliente de email com mensagem pré-preenchida
    window.location.href = `mailto:h2banho@gmail.com?subject=${subject}&body=${body}`;

    // Mostrar overlay de confirmação
    let overlay = contactForm.querySelector('.form-success-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'form-success-overlay';
      overlay.innerHTML = `
        <div class="success-icon">✅</div>
        <h4>Email pronto a enviar!</h4>
        <p>O seu cliente de email foi aberto com a mensagem pré-preenchida. Clique em <strong>Enviar</strong> para concluir.</p>
        <button onclick="this.closest('.form-success-overlay').classList.remove('visible')" style="margin-top:12px;padding:8px 20px;background:#00A651;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:700;">OK</button>
      `;
      contactForm.style.position = 'relative';
      contactForm.appendChild(overlay);
    }
    overlay.classList.add('visible');
    contactForm.reset();
  });
}


/* ═══════════════════════════════════════════════════════════
   CONFIGURADOR DE COLCHÃO PERSONALIZADO
═══════════════════════════════════════════════════════════ */

// Estado do configurador
const configState = {
  medida: '',
  medidaCustom: '',
  tipo: '',
  firmeza: '',
  tecido: '',
  currentStep: 1
};

// Avançar para o próximo passo
function configNext(fromStep) {
  // Validar seleção atual
  if (fromStep === 1) {
    const medidaSel = document.querySelector('input[name="medida"]:checked');
    if (!medidaSel) {
      shakePanel('step1');
      showConfigError('Por favor selecione uma medida para continuar.');
      return;
    }
    if (medidaSel.value === 'Personalizada') {
      const l = document.getElementById('customLargura').value;
      const c = document.getElementById('customComprimento').value;
      if (!l || !c) {
        shakePanel('step1');
        showConfigError('Por favor indique a largura e o comprimento.');
        return;
      }
      const alt = document.getElementById('customAltura').value;
      configState.medida = `Personalizada: ${l}×${c}cm${alt ? ' Alt:'+alt+'cm' : ''}`;
    } else {
      configState.medida = medidaSel.value;
    }
  }
  if (fromStep === 2) {
    const tipoSel = document.querySelector('input[name="tipo"]:checked');
    if (!tipoSel) { shakePanel('step2'); showConfigError('Por favor selecione o tipo de colchão.'); return; }
    configState.tipo = tipoSel.value;
  }
  if (fromStep === 3) {
    const firmezaSel = document.querySelector('input[name="firmeza"]:checked');
    if (!firmezaSel) { shakePanel('step3'); showConfigError('Por favor selecione a firmeza.'); return; }
    configState.firmeza = firmezaSel.value;
  }
  if (fromStep === 4) {
    const tecidoSel = document.querySelector('input[name="tecido"]:checked');
    if (!tecidoSel) { shakePanel('step4'); showConfigError('Por favor selecione o tecido.'); return; }
    configState.tecido = tecidoSel.value;
    buildResumo();
  }

  const nextStep = fromStep + 1;
  goToStep(nextStep);
}

// Voltar ao passo anterior
function configBack(fromStep) {
  goToStep(fromStep - 1);
}

// Navegar para um passo
function goToStep(step) {
  // Esconder painel atual
  document.querySelectorAll('.config-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('step' + step).classList.add('active');

  // Atualizar indicadores de passo
  document.querySelectorAll('.config-step').forEach(s => {
    const n = parseInt(s.dataset.step);
    s.classList.remove('active', 'done');
    if (n === step) s.classList.add('active');
    else if (n < step) s.classList.add('done');
  });

  configState.currentStep = step;

  // Scroll suave para o configurador
  const configSection = document.getElementById('configurador');
  if (configSection) {
    const top = configSection.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top, behavior: 'smooth' });
  }
}

// Construir o resumo no passo 5
function buildResumo() {
  const box = document.getElementById('resumoBox');
  if (!box) return;
  box.innerHTML = `
    <h4>🛏️ Configuração do seu colchão</h4>
    <div class="resumo-items">
      <div class="resumo-item">
        <span class="resumo-item-label">Medida</span>
        <span class="resumo-item-value">${configState.medida}</span>
      </div>
      <div class="resumo-item">
        <span class="resumo-item-label">Tipo</span>
        <span class="resumo-item-value">${configState.tipo}</span>
      </div>
      <div class="resumo-item">
        <span class="resumo-item-label">Firmeza</span>
        <span class="resumo-item-value">${configState.firmeza}</span>
      </div>
      <div class="resumo-item">
        <span class="resumo-item-label">Tecido</span>
        <span class="resumo-item-value">${configState.tecido}</span>
      </div>
    </div>
  `;

  // Preencher campo hidden com a configuração completa
  const hidden = document.getElementById('configHidden');
  if (hidden) {
    hidden.value = `Medida: ${configState.medida} | Tipo: ${configState.tipo} | Firmeza: ${configState.firmeza} | Tecido: ${configState.tecido}`;
  }
}

// Shake de erro
function shakePanel(panelId) {
  const panel = document.getElementById(panelId);
  if (!panel) return;
  panel.style.animation = 'none';
  panel.offsetHeight; // reflow
  panel.style.animation = 'shake .4s ease';
}

// Mostrar mensagem de erro inline
function showConfigError(msg) {
  let err = document.querySelector('.config-error-msg');
  if (!err) {
    err = document.createElement('p');
    err.className = 'config-error-msg';
    err.style.cssText = 'color:#ff4444;font-size:13px;margin-top:8px;font-weight:600;';
  }
  const activePanel = document.querySelector('.config-panel.active');
  if (activePanel) {
    const nav = activePanel.querySelector('.config-nav');
    if (nav && !nav.previousElementSibling?.classList.contains('config-error-msg')) {
      nav.parentNode.insertBefore(err, nav);
    }
  }
  err.textContent = msg;
  setTimeout(() => { if (err.parentNode) err.remove(); }, 3000);
}

// Reset completo do configurador
function resetConfigurador() {
  configState.medida = '';
  configState.tipo = '';
  configState.firmeza = '';
  configState.tecido = '';

  // Limpar todas as seleções
  document.querySelectorAll('input[name="medida"], input[name="tipo"], input[name="firmeza"], input[name="tecido"]')
    .forEach(r => r.checked = false);
  document.getElementById('customMedidaFields').style.display = 'none';

  // Esconder success, mostrar form
  const success = document.getElementById('configSuccess');
  const form = document.getElementById('configForm');
  if (success) success.style.display = 'none';
  if (form) { form.style.display = ''; form.reset(); }

  goToStep(1);
}

// Mostrar/esconder campos de medida personalizada
const medidaCustomRadio = document.getElementById('medidaCustomRadio');
if (medidaCustomRadio) {
  document.querySelectorAll('input[name="medida"]').forEach(radio => {
    radio.addEventListener('change', function() {
      const fields = document.getElementById('customMedidaFields');
      if (fields) {
        fields.style.display = this.value === 'Personalizada' ? 'block' : 'none';
      }
    });
  });
}

// Formulário do configurador — envio por email
const configForm = document.getElementById('configForm');
if (configForm) {
  configForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const btn = configForm.querySelector('.btn-submit-config');
    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<span>A enviar...</span>';
    btn.style.opacity = '.7';
    btn.style.pointerEvents = 'none';

    // Montar dados do formulário
    const nome = document.getElementById('cfgNome').value;
    const email = document.getElementById('cfgEmail').value;
    const quantidade = document.getElementById('cfgQuantidade').value;
    const notas = document.getElementById('cfgNota').value;

    const assunto = `Orçamento Colchão Personalizado — ${nome}`;
    const mensagem = `
PEDIDO DE ORÇAMENTO — COLCHÃO PERSONALIZADO
============================================
Nome: ${nome}
Email: ${email}
Quantidade: ${quantidade}

CONFIGURAÇÃO SELECIONADA:
• Medida: ${configState.medida}
• Tipo: ${configState.tipo}
• Firmeza: ${configState.firmeza}
• Tecido: ${configState.tecido}

Notas adicionais: ${notas || '(nenhuma)'}
============================================
Enviado via Configurador de Colchão — Landing Page Stock Off
    `.trim();

    // Envio via mailto: nativo
    const subjectEncoded = encodeURIComponent(assunto);
    const bodyEncoded = encodeURIComponent(mensagem);
    window.location.href = `mailto:h2banho@gmail.com?subject=${subjectEncoded}&body=${bodyEncoded}`;

    // Mostrar ecrã de sucesso
    configForm.style.display = 'none';
    const success = document.getElementById('configSuccess');
    const emailSpan = document.getElementById('successEmail');
    if (emailSpan) emailSpan.textContent = email;
    if (success) success.style.display = 'block';

    btn.innerHTML = originalHTML;
    btn.style.opacity = '1';
    btn.style.pointerEvents = 'auto';
  });
}

// Animação shake (CSS inline)
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-8px); }
  40% { transform: translateX(8px); }
  60% { transform: translateX(-5px); }
  80% { transform: translateX(5px); }
}
`;
document.head.appendChild(shakeStyle);
