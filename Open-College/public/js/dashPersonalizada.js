Chart.register(ChartDataLabels);

// =========================================================
// CATÁLOGO DE WIDGETS: Define as opções que aparecem no popup
// =========================================================
const ORDEM_DASHBOARDS = ['Geral', 'Perfil', 'Demanda', 'Região', 'Tendência'];

const CATALOGO = {
    kpis: [
        { id: 'Geral:kpi_total_matriculas', nome: 'Total de Matrículas', dash: 'Geral', perfis: ['Investidor'] },
        { id: 'Geral:kpi_total_concluintes', nome: 'Total de Concluintes', dash: 'Geral', perfis: ['Investidor'] },
        { id: 'Geral:kpi_modalidade_mais_procurada', nome: 'Modalidade Mais Procurada', dash: 'Geral', perfis: ['Investidor'] },
        { id: 'Geral:kpi_periodo_mais_procurado', nome: 'Período Mais Procurado', dash: 'Geral', perfis: ['Investidor'] },
        { id: 'Geral:kpi_area_mais_procurada', nome: 'Área Mais Procurada', dash: 'Geral', perfis: ['Investidor'] },
        { id: 'Geral:kpi_tipo_graduacao_mais_procurada', nome: 'Graduação Mais Procurada', dash: 'Geral', perfis: ['Investidor'] },
        { id: 'Região:kpi_regiao_modalidade', nome: 'Modalidade (Região)', dash: 'Região', perfis: ['Investidor', 'Gerente de Marketing'] },
        { id: 'Região:kpi_regiao_curso', nome: 'Curso Mais Procurado (Região)', dash: 'Região', perfis: ['Investidor', 'Gerente de Marketing'] },
        { id: 'Região:kpi_regiao_area', nome: 'Área Mais Procurada (Região)', dash: 'Região', perfis: ['Investidor', 'Gerente de Marketing'] },
        { id: 'Tendência:kpi_tendencia_matriculas', nome: 'Crescimento de Matrículas', dash: 'Tendência', perfis: ['Investidor'] },
        { id: 'Tendência:kpi_tendencia_crescimento_medio', nome: 'Crescimento Médio Anual', dash: 'Tendência', perfis: ['Investidor'] },
        { id: 'Demanda:atualizarKpiOcupacao', nome: 'Taxa de Ocupação Geral', dash: 'Demanda', perfis: ['Investidor'] },
        { id: 'Demanda:atualizarKpiCursoMaisProcurado', nome: 'Top 5 Cursos Mais Procurados', dash: 'Demanda', perfis: ['Investidor'] },
        { id: 'Demanda:atualizarKpiCursoMenosProcurado', nome: 'Top 5 Cursos Menos Procurados', dash: 'Demanda', perfis: ['Investidor'] }
    ],
    graficos: [
        { id: 'Geral:grafico_graduacao_mais_procurada', nome: 'Graduações Mais Procuradas', dash: 'Geral', perfis: ['Investidor'] },
        { id: 'Geral:grafico_area_geral_matricula', nome: 'Área Geral por Matrículas', dash: 'Geral', perfis: ['Investidor'] },
        { id: 'Geral:grafico_modalidade_mais_procurada', nome: 'Modalidade Mais Procurada Por Ano', dash: 'Geral', perfis: ['Investidor'] },
        { id: 'Região:grafico-alunos-area', nome: 'Alunos por Área (Região)', dash: 'Região', perfis: ['Investidor', 'Gerente de Marketing'] },
        { id: 'Região:grafico-ingressantes-regiao', nome: 'Ingressantes por Região', dash: 'Região', perfis: ['Investidor', 'Gerente de Marketing'] },
        { id: 'Tendência:grafico-crescimento-graduacao', nome: 'Crescimento por Graduação', dash: 'Tendência', perfis: ['Investidor'] },
        { id: 'Tendência:grafico-evo-matricula-mod', nome: 'Evolução Matrícula por Modalidade', dash: 'Tendência', perfis: ['Investidor'] },
        { id: 'Tendência:tabela_crescimento_cursos', nome: 'Tabela Crescimento de Cursos', dash: 'Tendência', perfis: ['Investidor'] },
        { id: 'Perfil:atualizarGenero', nome: 'Distribuição por Gênero', dash: 'Perfil', perfis: ['Investidor', 'Gerente de Marketing'] },
        { id: 'Perfil:atualizarRede', nome: 'Ingressantes: Pública x Privada', dash: 'Perfil', perfis: ['Investidor', 'Gerente de Marketing'] },
        { id: 'Perfil:atualizarPerfil', nome: 'Distribuição por Faixa Etária', dash: 'Perfil', perfis: ['Investidor', 'Gerente de Marketing'] },
        { id: 'Demanda:atualizarMatriculasDoCurso', nome: 'Matrículas por Área', dash: 'Demanda', perfis: ['Investidor'] },
        { id: 'Demanda:atualizarTaxaOcupacaoPorArea', nome: 'Taxa de Ocupação por Área', dash: 'Demanda', perfis: ['Investidor'] },
        { id: 'Demanda:atualizarPeriodoMaisProcuradoPorCurso', nome: 'Período por Curso', dash: 'Demanda', perfis: ['Investidor'] }
    ]
};

// Estado global
let layout = { kpi: null, kpi2: null, grafico: null, grafico2: null };
let secaoAtual = 'kpis';
let slotAtual = 1;
let dashEscolhida = '';
let filtrosEscolhidos = {};

// =========================================================
// SALVA A NOVA DASHBOARD OU ATUALIZAR EXISTENTE
// =========================================================
async function salvarLayout(event) {
    if (!event || event.type !== 'click') return;

    const urlParams = new URLSearchParams(window.location.search);
    let idDash = urlParams.get('id'); // Verifica se já está numa aba

    let btn = event.target;
    btn.disabled = true;
    btn.style.pointerEvents = 'none';
    btn.innerText = "SALVANDO..."; 

    try {
        if (idDash) {
            // ATUALIZAR ABA EXISTENTE
            let res = await fetch(`/dashboard/atualizar/${idDash}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(layout)
            });

            if (res.status === 200) {
                alert("Dashboard atualizada com sucesso!");
                window.location.reload();
            } else {
                alert("Erro ao atualizar: " + await res.text());
                btn.disabled = false; btn.style.pointerEvents = 'auto'; btn.innerText = "SALVAR";
            }
        } else {
            // CRIAR NOVA ABA
            let nomeDash = prompt("Dê um nome para esta Dashboard (ex: Minha Visão 2024):");
            if (!nomeDash) {
                btn.disabled = false; btn.style.pointerEvents = 'auto'; btn.innerText = "SALVAR";
                return;
            }

            let dadosParaSalvar = {
                idUsuario: sessionStorage.ID_USUARIO,
                nomeDash: nomeDash,
                kpi: layout.kpi,
                kpi2: layout.kpi2,
                grafico: layout.grafico,
                grafico2: layout.grafico2
            };

            let res = await fetch(`/dashboard/salvar`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dadosParaSalvar)
            });

            if (res.status === 201) {
                alert(`Dashboard "${nomeDash}" criada com sucesso!`);
                window.location.reload();
            } else {
                alert("Erro ao salvar: " + await res.text());
                btn.disabled = false; btn.style.pointerEvents = 'auto'; btn.innerText = "SALVAR";
            }
        }
    } catch (erro) {
        alert("Erro de rede.");
        btn.disabled = false; btn.style.pointerEvents = 'auto'; btn.innerText = "SALVAR";
    }
}

// =========================================================
// POPUP DE 3 PASSOS
// =========================================================
function abrirPopupEscolha(secao, slot) {
    secaoAtual = secao;
    slotAtual = slot;
    dashEscolhida = '';
    filtrosEscolhidos = {};

    let modal = document.getElementById('popup_escolher_widget');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'popup_escolher_widget';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-card" style="max-width: 600px;">
                <h3 id="popup_titulo"></h3>
                <div id="popup_conteudo" class="modal-lista-opcoes"></div>
                <div class="modal-acoes">
                    <button class="btn-cancelar" onclick="fecharPopupDash()">Cancelar</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    document.getElementById('popup_titulo').innerText = secao === 'kpis' ? `Configurar KPI ${slot}` : `Configurar Gráfico ${slot}`;
    modal.classList.add('ativo');
    renderizarPasso1();
}

function renderizarPasso1() {
    let container = document.getElementById('popup_conteudo');
    container.innerHTML = '<p style="margin-bottom:10px; font-weight:bold;">1. Escolha a Dashboard:</p>';
    let perfil = sessionStorage.TIPO_USUARIO;
    
    // Filtra as disponíveis e ordena conforme a ORDEM_DASHBOARDS
    let todasDisponiveis = [...new Set(CATALOGO[secaoAtual].filter(w => w.perfis.includes(perfil)).map(w => w.dash))];
    let dashboardsOrdenadas = ORDEM_DASHBOARDS.filter(d => todasDisponiveis.includes(d));

    dashboardsOrdenadas.forEach(dash => {
        let btn = document.createElement('button');
        btn.className = 'btn-opcao-modal';
        btn.innerText = dash;
        btn.style.marginBottom = '8px';
        btn.onclick = () => { dashEscolhida = dash; renderizarPasso2(); };
        container.appendChild(btn);
    });
}

function renderizarPasso2() {
    let container = document.getElementById('popup_conteudo');
    container.innerHTML = `<p style="font-weight:600; margin-bottom:12px; color:#333;">2. Filtros para ${dashEscolhida}:</p>`;
    
    let divFiltros = document.createElement('div');
    divFiltros.className = 'popup-filtros-container';

    
    let selectAno = (id, selecionado = 2022) => {
        let html = `<select id="${id}" class="input-popup">`;
        for (let i = 2024; i >= 2019; i--) {
            html += `<option value="${i}" ${i == selecionado ? 'selected' : ''}>${i}</option>`;
        }
        html += `</select>`;
        return html;
    };

    if (dashEscolhida === 'Tendência') {
        divFiltros.innerHTML = `
            <div class="popup-filtros-grupo">
                <label>Início:</label>
                ${selectAno('f_ano_inicio', 2019)}
            </div>
            <div class="popup-filtros-grupo">
                <label>Fim:</label>
                ${selectAno('f_ano_fim', 2024)}
            </div>
        `;
    } else if (dashEscolhida === 'Região') {
        divFiltros.innerHTML = `
            <div class="popup-filtros-grupo">
                <label>Ano:</label>
                ${selectAno('f_ano', 2022)}
            </div>
            <div class="popup-filtros-grupo">
                <label>UF:</label>
                <select id="f_uf" class="input-popup">
                    <option value="AC">Acre</option><option value="AL">Alagoas</option><option value="AP">Amapá</option>
                    <option value="AM">Amazonas</option><option value="BA">Bahia</option><option value="CE">Ceará</option>
                    <option value="DF">Distrito Federal</option><option value="ES">Espírito Santo</option><option value="GO">Goiás</option>
                    <option value="MA">Maranhão</option><option value="MT">Mato Grosso</option><option value="MS">Mato Grosso do Sul</option>
                    <option value="MG">Minas Gerais</option><option value="PA">Pará</option><option value="PB">Paraíba</option>
                    <option value="PR">Paraná</option><option value="PE">Pernambuco</option><option value="PI">Piauí</option>
                    <option value="RJ">Rio de Janeiro</option><option value="RN">Rio Grande do Norte</option><option value="RS">Rio Grande do Sul</option>
                    <option value="RO">Rondônia</option><option value="RR">Roraima</option><option value="SC">Santa Catarina</option>
                    <option value="SP">São Paulo</option><option value="SE">Sergipe</option><option value="TO">Tocantins</option>
                </select>
            </div>
        `;
    } else {
        divFiltros.innerHTML = `
            <div class="popup-filtros-grupo">
                <label>Ano:</label>
                ${selectAno('f_ano', 2022)}
            </div>
        `;
    }
    container.appendChild(divFiltros);

    let btnProximo = document.createElement('button');
    btnProximo.innerText = 'Próximo: Escolher Item';
    btnProximo.className = 'btn-proximo-passo'; 
    btnProximo.onclick = () => {
        if (dashEscolhida === 'Tendência') filtrosEscolhidos = { anoInicio: document.getElementById('f_ano_inicio').value, anoFim: document.getElementById('f_ano_fim').value };
        else if (dashEscolhida === 'Região') filtrosEscolhidos = { ano: document.getElementById('f_ano').value, uf: document.getElementById('f_uf').value };
        else filtrosEscolhidos = { ano: document.getElementById('f_ano').value };
        renderizarPasso3();
    };
    container.appendChild(btnProximo);
}

function renderizarPasso3() {
    let container = document.getElementById('popup_conteudo');
    container.innerHTML = `<p style="margin-bottom:10px; font-weight:bold;">3. Escolha o KPI/Gráfico:</p>`;

    let itensDisponiveis = CATALOGO[secaoAtual].filter(w => w.dash === dashEscolhida);
    let idDoOutroSlot = (secaoAtual === 'kpis') ? (slotAtual === 1 ? layout.kpi2 : layout.kpi) : (slotAtual === 1 ? layout.grafico2 : layout.grafico);

    itensDisponiveis.forEach(widget => {
        let btn = document.createElement('button');
        btn.className = 'btn-opcao-modal'; btn.innerText = widget.nome; btn.style.marginBottom = '8px';

        let filtrosString = Object.entries(filtrosEscolhidos).map(([k, v]) => `${k}=${v}`).join('|');
        let stringCompleta = `${widget.id}|${filtrosString}`;

        if (stringCompleta === idDoOutroSlot) {
            btn.disabled = true; btn.style.opacity = '0.5'; btn.innerText += ' (Já escolhido)';
        }

        btn.onclick = () => {
            if (secaoAtual === 'kpis') {
                if (slotAtual === 1) layout.kpi = stringCompleta; else layout.kpi2 = stringCompleta;
            } else {
                if (slotAtual === 1) layout.grafico = stringCompleta; else layout.grafico2 = stringCompleta;
            }
            renderizarTudo(); 
            fecharPopupDash();
        };
        container.appendChild(btn);
    });
}

function fecharPopupDash() {
    let modal = document.getElementById('popup_escolher_widget');
    if (modal) modal.classList.remove('ativo');
}


// RENDERIZAÇÃO DOS CARDS NA TELA
function renderizarSlot(containerHtml, stringCompleta, secao) {
    if (!containerHtml) return;
    let botaoOriginal = containerHtml.querySelector(secao === 'kpis' ? '.botao-kpis' : '.botao-graficos');

    let widgetsAntigos = containerHtml.querySelectorAll('.widget-inner');
    for (let widget of widgetsAntigos) {
        let body = widget.querySelector('.widget-body');
        if (body && body._chart) { try { body._chart.destroy(); } catch (e) { } body._chart = null; }
        widget.remove();
    }

    if (!stringCompleta) { if (botaoOriginal) botaoOriginal.style.display = 'flex'; return; }

    let partes = stringCompleta.split('|');
    let idWidget = partes[0];
    let filtros = {};
    for (let i = 1; i < partes.length; i++) {
        let par = partes[i].split('=');
        filtros[par[0]] = par[1];
    }

    let widgetDef = CATALOGO[secao].find(w => w.id === idWidget);
    if (!widgetDef) { if (botaoOriginal) botaoOriginal.style.display = 'flex'; return; }

    if (botaoOriginal) botaoOriginal.style.display = 'none';

    let cardHtml = document.createElement('div');
    cardHtml.className = 'widget-inner';
    cardHtml.innerHTML = `
        <div class="widget-titulo">${widgetDef.nome}</div>
        <button class="widget-remover" title="Remover">×</button>
        <div class="widget-body" style="display:flex; flex-direction:column; align-items:center; justify-content:center; position:relative; width: 100%; height: 100%;"></div>
    `;

    // Alert do Botão excluir
    cardHtml.querySelector('.widget-remover').onclick = function () {
        if (confirm("Deseja remover este card? Para que a alteração seja salva no sistema, você precisará clicar no botão SALVAR depois.")) {
            if (secao === 'kpis') { if (layout.kpi === stringCompleta) layout.kpi = null; else layout.kpi2 = null; }
            else { if (layout.grafico === stringCompleta) layout.grafico = null; else layout.grafico2 = null; }
            renderizarTudo();
        }
    };

    containerHtml.appendChild(cardHtml);
    let containerBody = cardHtml.querySelector('.widget-body');
    
    renderizarComponente(widgetDef, containerBody, filtros);
}

function renderizarTudo() {
    let kpiSlots = document.querySelectorAll('.grid-cards-personalizado');
    let graficoSlots = document.querySelectorAll('.container-graficos-personalizado');
    
    if (kpiSlots.length >= 2) {
        renderizarSlot(kpiSlots[0], layout.kpi, 'kpis');
        renderizarSlot(kpiSlots[1], layout.kpi2, 'kpis');
    }
    if (graficoSlots.length >= 2) {
        renderizarSlot(graficoSlots[0], layout.grafico, 'graficos');
        renderizarSlot(graficoSlots[1], layout.grafico2, 'graficos');
    }
}

async function renderizarComponente(widget, containerBody, filtros) {
    let ano = filtros.ano || '2022';
    containerBody.innerHTML = `<span style="color: gray;">Carregando...</span>`;

    try {
         // BLOCO 1: ROTAS UNIFICADAS (GERAL, REGIÃO E TENDÊNCIA)
        if (widget.dash === 'Geral' || widget.dash === 'Região' || widget.dash === 'Tendência') {
            let parametros = { dashboardParam: widget.dash, kpiParam: widget.id.split(':')[1], graficoParam: widget.id.split(':')[1], anoParam: ano };
            if (widget.dash === 'Região') parametros.regiaoParam = filtros.uf;
            if (widget.dash === 'Tendência') { parametros.anoParam = filtros.anoInicio; parametros.anoFimParam = filtros.anoFim; }

            let rota = widget.id.includes('grafico') || widget.id.includes('tabela') ? 'buscarDadosGrafico' : 'buscarDadosKpi';
            let res = await fetch(`/dashboard/${rota}/${encodeURIComponent(JSON.stringify(parametros))}`);
            
            if (res.status === 204) {
                containerBody.innerHTML = '<p style="color: gray; font-size: 14px; text-align: center;">Sem dados para este filtro.</p>';
                return;
            }
            if (res.status !== 200) throw new Error("Status " + res.status);

            let texto = await res.text();
            if (!texto) {
                containerBody.innerHTML = '<p style="color: gray; font-size: 14px; text-align: center;">Sem dados para este filtro.</p>';
                return;
            }
            let dados = JSON.parse(texto);

            containerBody.innerHTML = '';

            if (rota === 'buscarDadosGrafico') {
                let canvas = document.createElement('canvas');
                containerBody.appendChild(canvas);
                let chartConfig = { type: 'bar', data: { labels: [], datasets: [{ data: [], backgroundColor: '#4a7ff7' }] }, options: { responsive: true, maintainAspectRatio: false } };

                if (widget.id === 'Geral:grafico_area_geral_matricula') {
                    chartConfig.data.labels = dados.map(d => d.areaGeral);
                    chartConfig.data.datasets[0].data = dados.map(d => d.totalMatriculas);
                    chartConfig.data.datasets[0].backgroundColor = '#3cc027';
                } else if (widget.id === 'Geral:grafico_graduacao_mais_procurada') {
                    chartConfig.type = 'bar'; chartConfig.options.indexAxis = 'y';
                    chartConfig.data.labels = dados.map(d => d.nome);
                    chartConfig.data.datasets[0].data = dados.map(d => d.totalMatriculas);
                } else if (widget.id === 'Geral:grafico_modalidade_mais_procurada') {
                    chartConfig.data.labels = dados.map(d => d.ano);
                    chartConfig.data.datasets[0].label = 'Presencial';
                    chartConfig.data.datasets[0].data = dados.filter(d => d.modalidade === 'Presencial').map(d => d.totalMatriculas);
                    chartConfig.data.datasets.push({ label: 'EAD', data: dados.filter(d => d.modalidade === 'EAD').map(d => d.totalMatriculas), backgroundColor: '#f3b86b' });
                } else if (widget.id === 'Região:grafico-alunos-area') {
                    chartConfig.data.labels = dados.map(d => d.municipio);
                    chartConfig.data.datasets[0].data = dados.map(d => d.totalMatriculas);
                } else if (widget.id === 'Região:grafico-ingressantes-regiao') {
                    chartConfig.type = 'line';
                    chartConfig.data.labels = dados.map(d => d.sigla);
                    chartConfig.data.datasets[0].data = dados.map(d => d.totalIngressantes);
                } else if (widget.id === 'Tendência:grafico-evo-matricula-mod') {
                    chartConfig.data.labels = dados.map(d => d.tipoModalidadeEnsino === 1 ? 'Presencial' : 'EAD');
                    chartConfig.data.datasets[0].label = `Início (${filtros.anoInicio})`;
                    chartConfig.data.datasets[0].data = dados.map(d => d.totalMatriculasAnoInicio);
                    chartConfig.data.datasets.push({ label: `Fim (${filtros.anoFim})`, data: dados.map(d => d.totalMatriculasAnoFim), backgroundColor: '#ae8df5' });
                } else {
                    chartConfig.data.labels = dados.map(d => d.nomeCurso || d.nomeArea || 'Item');
                    chartConfig.data.datasets[0].data = dados.map(d => d.percentualCrescimento || d.totalMatriculas || 0);
                }
                containerBody._chart = new Chart(canvas, chartConfig);
            } 
            else {
                if (widget.id === 'Geral:kpi_total_matriculas') containerBody.innerHTML = `<span class="card-titulo">Matrículas</span><strong class="card-valor">${Number(dados.totalMatriculas).toLocaleString('pt-BR')}</strong>`;
                else if (widget.id === 'Geral:kpi_total_concluintes') containerBody.innerHTML = `<span class="card-titulo">Concluintes</span><strong class="card-valor">${Number(dados.totalConcluintes).toLocaleString('pt-BR')}</strong>`;
                else if (widget.id === 'Geral:kpi_modalidade_mais_procurada') containerBody.innerHTML = `<span class="card-titulo">Modalidade</span><strong class="card-valor">${dados.modalidade}</strong>`;
                else if (widget.id === 'Geral:kpi_periodo_mais_procurado') containerBody.innerHTML = `<span class="card-titulo">Período</span><strong class="card-valor">${dados.periodo}</strong>`;
                else if (widget.id === 'Geral:kpi_area_mais_procurada') containerBody.innerHTML = `<span class="card-titulo">Área</span><strong class="card-valor" style="font-size:20px;">${dados.areaGeral}</strong>`;
                else if (widget.id === 'Geral:kpi_tipo_graduacao_mais_procurada') containerBody.innerHTML = `<span class="card-titulo">Graduação</span><strong class="card-valor">${dados.tipoGrauAcademico}</strong>`;
                else if (widget.id === 'Região:kpi_regiao_area') containerBody.innerHTML = `<span class="card-titulo">Área (${filtros.uf})</span><strong class="card-valor" style="font-size:20px;">${dados[0].nomeAreaAtual}</strong>`;
                else if (widget.id === 'Região:kpi_regiao_curso') containerBody.innerHTML = `<span class="card-titulo">Curso (${filtros.uf})</span><strong class="card-valor" style="font-size:20px;">${dados[0].nomeCursoAtual}</strong>`;
                else if (widget.id === 'Região:kpi_regiao_modalidade') containerBody.innerHTML = `<span class="card-titulo">Modalidade (${filtros.uf})</span><strong class="card-valor" style="font-size:20px;">${dados[0].modalidadeAtual}</strong>`;
                else if (widget.id === 'Tendência:kpi_tendencia_matriculas') containerBody.innerHTML = `<span class="card-titulo">Crescimento</span><strong class="card-valor">${dados[0].percentualCrescimento}%</strong>`;
                else if (widget.id === 'Tendência:kpi_tendencia_crescimento_medio') containerBody.innerHTML = `<span class="card-titulo">Cresc. Médio/Ano</span><strong class="card-valor">${dados[0].crescimentoMedioAnual}%</strong>`;
            }
        } 

         // BLOCO 2: ROTAS DEDICADAS (PERFIL E DEMANDA)
        else {
            let rota = widget.id.split(':')[1];
            let res = await fetch(`/dashboard/${rota}?ano=${ano}`);
            
            if (!res.ok) throw new Error("Status " + res.status);
            
            let texto = await res.text();
            if (!texto) {
                containerBody.innerHTML = '<p style="color: gray; font-size: 14px; text-align: center;">Sem dados para este ano.</p>';
                return;
            }
            let dados = JSON.parse(texto);
            containerBody.innerHTML = '';

            if (widget.id === 'Demanda:atualizarKpiOcupacao') {
                containerBody.innerHTML = `<span class="card-titulo">Ocupação</span><strong class="card-valor">${dados[0].taxaOcupacao}%</strong>`;
            } else if (widget.id === 'Demanda:atualizarKpiCursoMaisProcurado') {
                let html = `<span class="card-titulo">Top 5+</span><div style="display:flex;flex-direction:column;gap:4px;margin-top:8px;">`;
                dados.forEach(d => html += `<strong style="font-size:14px;">${d.nomeCurso}</strong>`); html += `</div>`;
                containerBody.innerHTML = html;
            } else if (widget.id === 'Demanda:atualizarKpiCursoMenosProcurado') {
                let html = `<span class="card-titulo">Top 5-</span><div style="display:flex;flex-direction:column;gap:4px;margin-top:8px;">`;
                dados.forEach(d => html += `<strong style="font-size:14px;">${d.nomeCurso}</strong>`); html += `</div>`;
                containerBody.innerHTML = html;
            } else {
                let canvas = document.createElement('canvas');
                containerBody.appendChild(canvas);
                let type = 'bar', labels = [], val1 = [];
                let bgColors = ['#4a7ff7', '#ae8df5', '#f3b86b', '#3cc027', '#ff5555', '#ffde59', '#e978c4'];

                if (widget.id === 'Perfil:atualizarGenero') { type = 'pie'; labels = ['Fem', 'Masc']; val1 = [dados[0].porcentagemFeminina, dados[0].porcentagemMasculina]; }
                else if (widget.id === 'Perfil:atualizarRede') { type = 'pie'; labels = ['Pública', 'Privada']; val1 = [dados[0].porcentagemPublica, dados[0].porcentagemPrivada]; }
                else if (widget.id === 'Perfil:atualizarPerfil') { labels = ['18-24','25-29','30-34','35-39','40-49','50-59','60+']; val1 = [dados[0].qtdMatricula1824, dados[0].qtdMatricula2529, dados[0].qtdMatricula3034, dados[0].qtdMatricula3539, dados[0].qtdMatricula4049, dados[0].qtdMatricula5059, dados[0].qtdMatricula60Mais]; }
                else if (widget.id === 'Demanda:atualizarMatriculasDoCurso') { labels = dados.map(d => d.nomeArea); val1 = dados.map(d => d.porcentagemMatriculas); }
                else if (widget.id === 'Demanda:atualizarTaxaOcupacaoPorArea') { labels = dados.map(d => d.areaCurso); val1 = dados.map(d => d.ocupacao); }
                else if (widget.id === 'Demanda:atualizarPeriodoMaisProcuradoPorCurso') {
                    labels = dados.map(d => d.nome);
                    val1 = dados.map(d => Number(d.vagasDiurno));
                    let val2 = dados.map(d => Number(d.vagasNoturno));
                    let chart = new Chart(canvas, { type: 'bar', data: { labels: labels, datasets: [{label: 'Diurno', data: val1, backgroundColor: '#4a7ff7'}, {label: 'Noturno', data: val2, backgroundColor: '#ae8df5'}] }, options: { responsive: true, maintainAspectRatio: false } });
                    containerBody._chart = chart; return;
                }

                containerBody._chart = new Chart(canvas, {
                    type: type,
                    data: { labels: labels, datasets: [{ data: val1, backgroundColor: bgColors }] },
                    options: { responsive: true, maintainAspectRatio: false }
                });
            }
        }
    } catch (erro) {
        console.error("Erro detalhado:", erro);
        containerBody.innerHTML = '<p style="color:gray;font-size:12px;text-align:center;">Sem dados para este filtro.</p>';
    }
}

// INICIALIZAÇÃO
window.addEventListener('load', async function () {
    let imgUsuario = document.getElementById('imgUsuario');
    if (imgUsuario && sessionStorage.FOTO_USUARIO) imgUsuario.src = sessionStorage.FOTO_USUARIO;

    const urlParams = new URLSearchParams(window.location.search);
    let idDash = urlParams.get('id');

    if (idDash) {
        try {
            let res = await fetch(`/dashboard/salva/${idDash}`);
            if (res.status === 200) {
                let dados = await res.json();
                layout.kpi = dados.kpi;
                layout.kpi2 = dados.kpi2;
                layout.grafico = dados.grafico;
                layout.grafico2 = dados.grafico2;
                
                document.querySelector('.nav-dash p').innerText = `Dashboard - ${dados.nomeDash}`;
                renderizarTudo();
            }
        } catch (erro) {
            console.error("Erro ao carregar a aba:", erro);
        }
    }
});