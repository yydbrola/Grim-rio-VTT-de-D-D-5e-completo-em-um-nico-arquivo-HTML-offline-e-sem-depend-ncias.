/* Helpers de UI da camada de IA. Renderiza os botões contextuais nos editores do
   mestre respeitando os DOIS PORTÕES:
     Portão 1 (sem config)  → botão NÃO é renderizado.
     Portão 2 (config + switch): OPÇÃO B — se desligado, botão aparece DESABILITADO
       (acinzentado, tooltip "IA desligada"); se ligado, funciona.
   Só texto narrativo. Sempre editável: gera → aceitar/regenerar/descartar. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};
  const AI = () => g.DND.aiProvider;
  const P = () => g.DND.aiPrompts;

  // Botão de IA para um campo. Retorna '' (string vazia) se Portão 1 barra.
  // params: { rotulo, acao } onde acao é um nome de método em App.ia.* + args serializados no data-*.
  function botao(cfgBtn) {
    if (!AI() || !AI().configurada()) return ''; // Portão 1: não existe
    const ligada = AI().ativa();
    const rot = cfgBtn.rotulo || 'Gerar';
    const cls = 'btn-ia-mini' + (ligada ? '' : ' ia-off');
    const dis = ligada ? '' : 'disabled';
    const title = ligada ? 'Gerar com IA' : 'IA desligada — ative nos Ajustes (menu)';
    const data = cfgBtn.onclick ? `onclick="${cfgBtn.onclick}"` : '';
    return `<button type="button" class="${cls}" ${dis} title="${title}" ${data}>&#10024; ${g.DND.ui ? g.DND.ui.esc(rot) : rot}</button>`;
  }

  // Bloco "gerar completo" no topo de um editor. Vazio se Portão 1 barra.
  function gerarCompleto(cfgGc) {
    if (!AI() || !AI().configurada()) return '';
    const ligada = AI().ativa();
    const dis = ligada ? '' : 'disabled';
    const cls = 'gerar-completo-ia' + (ligada ? '' : ' ia-off');
    const title = ligada ? '' : 'title="IA desligada — ative nos Ajustes (menu)"';
    return `<div class="${cls}" ${title}>
      <span class="gc-rot">&#10024; Gerar completo</span>
      <input type="text" id="${cfgGc.inputId}" placeholder="${cfgGc.placeholder || 'descreva a ideia...'}" ${dis}>
      <button type="button" class="btn-ia" ${dis} onclick="${cfgGc.onclick}">Gerar</button>
    </div>`;
  }

  // Estado de "gerando" e resultado, com ações. Injeta abaixo de um <textarea>.
  function _spinner() {
    return '<span class="ia-gerando"><span class="ia-spin"></span> gerando com IA…</span>';
  }

  // Executa uma promessa de geração, gerencia loading/erro, e ao concluir preenche o campo
  // com selo "IA" e ações aceitar/regenerar/descartar.
  async function executar(alvoTextareaId, promiseFn, seloId) {
    const ta = document.getElementById(alvoTextareaId);
    if (!ta) return;
    if (!AI().ativa()) { g.App && g.App.toast && g.App.toast('IA está desligada. Ative nos Ajustes.', 'erro'); return; }
    // marca loading no container do campo
    const cont = ta.closest('.campo-ia') || ta.parentElement;
    let sp = cont.querySelector('.ia-gerando');
    if (!sp) { const d = document.createElement('div'); d.innerHTML = _spinner(); sp = d.firstChild; ta.after(sp); }
    // desabilita botões enquanto gera
    cont.querySelectorAll('.btn-ia-mini,.btn-ia').forEach((b) => b.disabled = true);
    try {
      const texto = await promiseFn();
      ta.value = typeof texto === 'string' ? texto : (texto && texto.valor) || '';
      ta.classList.add('campo-ia-ativo');
      _mostrarSelo(cont, true);
      _mostrarAcoes(cont, ta, alvoTextareaId, promiseFn);
    } catch (e) {
      g.App && g.App.toast && g.App.toast(e.message || 'Falha ao gerar com IA.', 'erro');
    } finally {
      if (sp && sp.remove) sp.remove();
      cont.querySelectorAll('.btn-ia-mini,.btn-ia').forEach((b) => { if (AI().ativa()) b.disabled = false; });
    }
  }

  function _mostrarSelo(cont, on) {
    let selo = cont.querySelector('.selo-ia');
    if (on) {
      if (!selo) {
        const lbl = cont.querySelector('.rotulo, label, .rot');
        if (lbl) { selo = document.createElement('span'); selo.className = 'selo-ia'; selo.innerHTML = '&#10024; IA'; lbl.appendChild(selo); }
      }
    } else if (selo) selo.remove();
  }

  function _mostrarAcoes(cont, ta, id, promiseFn) {
    let acoes = cont.querySelector('.ia-acoes');
    if (acoes) acoes.remove();
    acoes = document.createElement('div');
    acoes.className = 'ia-acoes';
    const bRegen = document.createElement('button'); bRegen.type = 'button'; bRegen.className = 'ia-mini'; bRegen.innerHTML = '&#8635; Regenerar';
    bRegen.onclick = () => executar(id, promiseFn);
    const bOk = document.createElement('button'); bOk.type = 'button'; bOk.className = 'ia-mini ia-ok'; bOk.innerHTML = '&#10003; Aceitar';
    bOk.onclick = () => { ta.classList.remove('campo-ia-ativo'); _mostrarSelo(cont, false); acoes.remove(); ta.dispatchEvent(new Event('change', { bubbles: true })); };
    const bNo = document.createElement('button'); bNo.type = 'button'; bNo.className = 'ia-mini'; bNo.innerHTML = '&#10005; Descartar';
    bNo.onclick = () => { ta.value = ''; ta.classList.remove('campo-ia-ativo'); _mostrarSelo(cont, false); acoes.remove(); ta.dispatchEvent(new Event('change', { bubbles: true })); };
    acoes.appendChild(bRegen); acoes.appendChild(bOk); acoes.appendChild(bNo);
    ta.after(acoes);
  }

  g.DND.aiUI = { botao, gerarCompleto, executar };
})(typeof window !== 'undefined' ? window : globalThis);