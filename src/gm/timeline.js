/* Timeline de save points (§17): snapshots manuais/auto, restore com
   confirmação + autosnapshot + undo zerado, branching visual, comparação. */
(function (g) {
  'use strict';
  if (typeof document === 'undefined') return;
  g.DND = g.DND || {};
  const U = () => g.DND.ui;

  function resumoEstado(estado) {
    return {
      personagens: (estado.personagens || []).length,
      npcs: (estado.npcs || []).length,
      mapas: (estado.mapas || []).length,
      missoes: (estado.missoes || []).length,
      diario: (estado.diario || []).length,
      sessao: estado.meta ? estado.meta.sessaoAtual : 0,
    };
  }

  g.DND.telas = g.DND.telas || {};
  g.DND.telas.timeline = {
    titulo: 'Timeline',
    render(el, App) {
      const { esc } = U();
      if (App.state.papel === 'jogador') {
        el.innerHTML = U().estadoVazio(icon('lock'), 'Visão do mestre', 'Alterne para o papel de Mestre para acessar os save points.');
        return;
      }
      const c = App.state.campanha;
      const sps = (c.savePoints || []).slice().sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
      el.innerHTML = `
        <div class="linha" style="justify-content:space-between;margin-bottom:12px">
          <h1>${icon('hourglass')} Timeline da campanha</h1>
          <button class="btn btn-primary" id="tl-novo">${icon('pin')} Criar save point</button>
        </div>
        <p class="ajuda-inline" style="margin-bottom:16px">Um save point congela a campanha inteira. Restaurar cria um snapshot de segurança do agora, zera o desfazer e abre um ramo novo na história. ${U().tip('Crie um ao fim de cada sessão. Pontos automáticos aparecem em azul.')}</p>
        ${!sps.length ? U().estadoVazio(icon('hourglass'), 'Nenhum save point ainda', 'Crie o primeiro ao fim da sessão — ou agora, como marco inicial.', `<button class="btn" onclick="document.getElementById('tl-novo').click()">${icon('pin')} Criar agora</button>`) : `
        <div class="timeline">
          ${sps.map((sp) => `
            <div class="timeline-item ${sp.tipo === 'auto' || sp.parentId ? 'branch' : ''}">
              <div class="card">
                <div class="card-titulo">
                  <span><b>${esc(sp.rotulo)}</b> <span class="badge">${sp.tipo === 'auto' ? 'auto' : 'manual'}</span>${sp.parentId ? ' <span class="badge" title="ramificação">⑂ ramo</span>' : ''}</span>
                  <span style="color:var(--ink-faint);font-size:.8rem">${esc(new Date(sp.timestamp).toLocaleString('pt-BR'))} · sessão ${sp.sessao || 0}</span>
                </div>
                ${sp.nota ? `<p style="font-size:.88rem">${esc(sp.nota)}</p>` : ''}
                <div class="linha">
                  <button class="btn btn-sm" data-restaurar="${sp.id}">${icon('restore')} Restaurar</button>
                  <button class="btn btn-sm" data-comparar="${sp.id}">${icon('search')} Comparar com agora</button>
                  <button class="btn btn-sm btn-ghost btn-danger" data-apagar="${sp.id}">${icon('trash', { label: 'Apagar' })}</button>
                </div>
              </div>
            </div>`).join('')}
        </div>`}`;

      el.querySelector('#tl-novo').onclick = () => {
        App.modal(`
          <div class="modal-titulo"><h2>${icon('pin')} Novo save point</h2></div>
          <label class="campo"><span class="rotulo">Rótulo</span><input type="text" id="sp-rotulo" placeholder="Fim da sessão 3 — antes do dragão"></label>
          <label class="campo"><span class="rotulo">Nota (opcional)</span><textarea id="sp-nota" placeholder="O grupo aceitou o pacto do barão..."></textarea></label>
          <div class="linha" style="justify-content:flex-end">
            <button class="btn" onclick="App.fecharModal()">Cancelar</button>
            <button class="btn btn-primary" id="sp-ok">Criar</button>
          </div>`, (m) => {
          m.querySelector('#sp-ok').onclick = () => {
            const rotulo = m.querySelector('#sp-rotulo').value.trim() || 'Save point';
            const nota = m.querySelector('#sp-nota').value.trim();
            App.fecharModal();
            App.commit('Criar save point', (cc) => {
              const sp = g.DND.snapshots.criar(cc, rotulo, 'manual', null);
              sp.nota = nota;
              cc.savePoints.push(sp);
            });
            App.toast(icon('pin') + ' Save point criado.', 'ok');
          };
        });
      };
      el.querySelectorAll('[data-restaurar]').forEach((b) => {
        b.onclick = () => {
          const sp = c.savePoints.find((x) => x.id === b.dataset.restaurar);
          App.confirmar('Restaurar save point',
            `Voltar a campanha inteira para "${sp.rotulo}"? Um snapshot de segurança do estado atual será criado e o histórico de desfazer será zerado.`,
            () => {
              const ok = g.DND.snapshots.restaurarComSeguranca(App, sp.id);
              if (ok) {
                g.DND.storage.autosave(App.state.campanha);
                App.toast(icon('restore') + ' Campanha restaurada para "' + U().esc(sp.rotulo) + '". Snapshot de segurança criado.', 'ok');
                App.renderConteudo();
              } else {
                App.toast('Falha ao restaurar este save point.', 'erro');
              }
            }, 'Restaurar');
        };
      });
      el.querySelectorAll('[data-comparar]').forEach((b) => {
        b.onclick = () => {
          const sp = c.savePoints.find((x) => x.id === b.dataset.comparar);
          const antes = g.DND.snapshots.materializar(sp, c.savePoints);
          if (!antes) { App.toast('Não foi possível ler este save point.', 'erro'); return; }
          const rA = resumoEstado(antes), rB = resumoEstado(c);
          const linhas = Object.keys(rA).map((k) => {
            const dif = rB[k] - rA[k];
            return `<tr><td>${k}</td><td>${rA[k]}</td><td>${rB[k]}</td><td>${dif === 0 ? '=' : (dif > 0 ? '+' + dif : dif)}</td></tr>`;
          }).join('');
          App.drawer('Comparação', `
            <p><b>${U().esc(sp.rotulo)}</b> × agora</p>
            <table class="tabela"><thead><tr><th></th><th>save point</th><th>agora</th><th>Δ</th></tr></thead><tbody>${linhas}</tbody></table>
            <p class="ajuda-inline" style="margin-top:8px">Comparação por contagem de entidades — o suficiente para saber "o que mudou desde então".</p>`);
        };
      });
      el.querySelectorAll('[data-apagar]').forEach((b) => {
        b.onclick = () => {
          const sp = c.savePoints.find((x) => x.id === b.dataset.apagar);
          App.confirmar('Apagar save point', `Apagar "${sp.rotulo}" para sempre? Ramos que dependem dele continuam restauráveis (guardam a própria base).`, () => {
            App.commit('Apagar save point', (cc) => {
              cc.savePoints = cc.savePoints.filter((x) => x.id !== sp.id);
            });
          }, 'Apagar');
        };
      });
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
