with open('script.js', 'r', encoding='utf-8') as f:
    content = f.read()

marker = 'CONFIGURADOR DE COLCH'
idx = content.find(marker)
start = content.rfind('/*', 0, idx)
before = content[:start]

new_config = '''/* ═══════════════════════════════════════════════════════════
   CONFIGURADOR TÉCNICO DE COLCHÃO — 10 PASSOS
═══════════════════════════════════════════════════════════ */

(function() {
  const TOTAL_STEPS = 10;

  function updateProgress(step) {
    const label = document.getElementById('so-step-current');
    const fill  = document.getElementById('so-progress-fill');
    if (label) label.textContent = step;
    if (fill)  fill.style.width = ((step / TOTAL_STEPS) * 100) + '%';
  }

  function showStep(step) {
    document.querySelectorAll('.so-step').forEach(el => {
      el.classList.remove('is-active');
      el.style.display = 'none';
    });
    const target = document.querySelector('.so-step[data-step="' + step + '"]');
    if (target) {
      target.style.display = 'block';
      target.classList.add('is-active');
    }
    updateProgress(step);
    const section = document.getElementById('configurador');
    if (section) {
      const top = section.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }

  function showError(stepEl, msg) {
    let err = stepEl.querySelector('.so-error-msg');
    if (!err) {
      err = document.createElement('p');
      err.className = 'so-error-msg';
      err.style.cssText = 'color:#ff4444;font-size:13px;margin-top:8px;font-weight:600;';
      const nav = stepEl.querySelector('.so-configurator__nav');
      if (nav) nav.parentNode.insertBefore(err, nav);
    }
    err.textContent = msg;
    stepEl.style.animation = 'none';
    stepEl.offsetHeight;
    stepEl.style.animation = 'soShake .4s ease';
    setTimeout(() => { if (err.parentNode) err.remove(); }, 3000);
  }

  function validateStep(step) {
    const stepEl = document.querySelector('.so-step[data-step="' + step + '"]');
    if (!stepEl) return true;
    const validations = {
      1:  { name: 'uso',          msg: 'Por favor selecione onde será utilizado.' },
      2:  { name: 'utilizadores', msg: 'Por favor selecione o número de utilizadores.', extra: 'so-peso' },
      3:  { name: 'posicao',      msg: 'Por favor selecione a posição de sono.' },
      4:  { name: 'firmeza',      msg: 'Por favor selecione a firmeza pretendida.' },
      5:  { name: 'altura',       msg: 'Por favor selecione a altura pretendida.' },
      6:  { name: 'tecido',       msg: 'Por favor selecione o tecido.' },
      7:  { name: 'base',         msg: 'Por favor selecione onde será colocado.' },
      8:  { fields: ['so-comprimento', 'so-largura'], msg: 'Por favor indique o comprimento e a largura.' },
      9:  { name: 'nivelTecnico', msg: 'Por favor selecione o nível técnico.' },
      10: { fields: ['so-nome', 'so-email'], msg: 'Por favor preencha o nome e o email.' }
    };
    const v = validations[step];
    if (!v) return true;
    if (v.name) {
      const sel = stepEl.querySelector('input[name="' + v.name + '"]:checked');
      if (!sel) { showError(stepEl, v.msg); return false; }
      if (v.extra) {
        const extra = document.getElementById(v.extra);
        if (extra && !extra.value) { showError(stepEl, 'Por favor indique o peso aproximado.'); return false; }
      }
    }
    if (v.fields) {
      for (const fid of v.fields) {
        const f = document.getElementById(fid);
        if (!f || !f.value.trim()) { showError(stepEl, v.msg); return false; }
      }
    }
    return true;
  }

  function collectData() {
    const get = (name) => {
      const el = document.querySelector('input[name="' + name + '"]:checked');
      return el ? el.value : '(não indicado)';
    };
    const val = (id) => {
      const el = document.getElementById(id);
      return el ? el.value.trim() : '';
    };
    return {
      uso:          get('uso'),
      utilizadores: get('utilizadores'),
      peso:         val('so-peso') + ' kg',
      posicao:      get('posicao'),
      firmeza:      get('firmeza'),
      altura:       get('altura'),
      tecido:       get('tecido'),
      base:         get('base'),
      comprimento:  val('so-comprimento') + ' cm',
      largura:      val('so-largura') + ' cm',
      nivelTecnico: get('nivelTecnico'),
      capaPremium:  document.querySelector('input[name="capaPremium"]:checked') ? 'Sim' : 'Não',
      producao:     get('producao'),
      nome:         val('so-nome'),
      email:        val('so-email'),
      notas:        val('so-notas')
    };
  }

  function submitConfigurador() {
    const d = collectData();
    const lines = [
      'CONFIGURAÇÃO TÉCNICA DE COLCHÃO — STOCK OFF',
      '================================================',
      'Cliente: ' + d.nome,
      'Email: ' + d.email,
      '',
      'DETALHES TÉCNICOS:',
      '• Utilização: ' + d.uso,
      '• Utilizadores: ' + d.utilizadores,
      '• Peso aproximado: ' + d.peso,
      '• Posição de sono: ' + d.posicao,
      '• Firmeza: ' + d.firmeza,
      '• Altura: ' + d.altura,
      '• Tecido do tampo: ' + d.tecido,
      '• Base / suporte: ' + d.base,
      '',
      'MEDIDAS REAIS (do estrado):',
      '• Comprimento: ' + d.comprimento,
      '• Largura: ' + d.largura,
      '',
      'NÍVEL TÉCNICO: ' + d.nivelTecnico,
      'Capa premium: ' + d.capaPremium,
      'Prazo de fabrico: ' + d.producao,
      '',
      'Notas adicionais: ' + (d.notas || '(nenhuma)'),
      '================================================',
      'Enviado via Configurador Técnico — Landing Page Stock Off'
    ];
    const subject = encodeURIComponent('Configuração Técnica Colchão — ' + d.nome);
    const body    = encodeURIComponent(lines.join('\\n'));
    window.location.href = 'mailto:h2banho@gmail.com?subject=' + subject + '&body=' + body;

    document.querySelectorAll('.so-step').forEach(el => { el.style.display = 'none'; });
    const successStep = document.querySelector('.so-step[data-step="success"]');
    if (successStep) successStep.style.display = 'block';
    const fill = document.getElementById('so-progress-fill');
    if (fill) fill.style.width = '100%';
    const label = document.getElementById('so-step-current');
    if (label) label.textContent = '10';
  }

  function initConfigurador() {
    const form = document.getElementById('so-configurator-form');
    if (!form) return;

    showStep(1);

    const btn1 = document.getElementById('so-next-btn-1');
    if (btn1) btn1.addEventListener('click', () => { if (validateStep(1)) showStep(2); });

    form.querySelectorAll('[data-next]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextStep = parseInt(btn.dataset.next);
        if (validateStep(nextStep - 1)) showStep(nextStep);
      });
    });

    form.querySelectorAll('[data-prev]').forEach(btn => {
      btn.addEventListener('click', () => showStep(parseInt(btn.dataset.prev)));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (validateStep(10)) submitConfigurador();
    });

    const resetBtn = document.getElementById('so-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        form.reset();
        const successStep = document.querySelector('.so-step[data-step="success"]');
        if (successStep) successStep.style.display = 'none';
        showStep(1);
      });
    }

    form.querySelectorAll('input[name="uso"]').forEach(radio => {
      radio.addEventListener('change', () => {
        const cond = document.querySelector('.so-option-card--conditional[data-only-use]');
        if (cond) cond.style.display = radio.value === cond.dataset.onlyUse ? 'block' : 'none';
      });
    });
    const cond15 = document.querySelector('.so-option-card--conditional');
    if (cond15) cond15.style.display = 'none';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initConfigurador);
  } else {
    initConfigurador();
  }

  const shakeStyle = document.createElement('style');
  shakeStyle.textContent = '@keyframes soShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}}';
  document.head.appendChild(shakeStyle);

})();
'''

new_content = before + new_config
with open('script.js', 'w', encoding='utf-8') as f:
    f.write(new_content)

print("OK! Tamanho:", len(new_content))
