var dashPersoModel = require("../models/dashPersoModel");

function validarChave(chave) {
    if (!chave) return true;
    return dashPersoModel.DASHBOARDS_PERMITIDAS.some(dashboard => chave.startsWith(dashboard));
}

function criarNovaDashboard(req, res) {
    var idUsuario = req.body.idUsuario;
    var nomeDash = req.body.nomeDash;
    var kpi = req.body.kpi || null;
    var kpi2 = req.body.kpi2 || null;
    var grafico = req.body.grafico || null;
    var grafico2 = req.body.grafico2 || null;

    if (!idUsuario || !nomeDash) {
        return res.status(400).send("ID do usuário e Nome da Dashboard são obrigatórios.");
    }

    if (!validarChave(kpi)) return res.status(400).send("KPI 1 inválido");
    if (!validarChave(kpi2)) return res.status(400).send("KPI 2 inválido");
    if (!validarChave(grafico)) return res.status(400).send("Gráfico 1 inválido");
    if (!validarChave(grafico2)) return res.status(400).send("Gráfico 2 inválido");

    dashPersoModel.criarDashboard(idUsuario, nomeDash, kpi, kpi2, grafico, grafico2)
        .then(() => res.status(201).json({ ok: true }))
        .catch(erro => {
            console.error("Erro ao criar dashboard:", erro);
            res.status(500).json(erro.sqlMessage);
        });
}

function listarDashboards(req, res) {
    var idUsuario = req.params.idUsuario;
    dashPersoModel.buscarDashboardsDoUsuario(idUsuario)
        .then(resultado => res.status(200).json(resultado))
        .catch(erro => {
            console.error("Erro ao listar dashboards:", erro);
            res.status(500).json(erro.sqlMessage);
        });
}

function getDashboardPorId(req, res) {
    var idDash = req.params.idDash;
    dashPersoModel.buscarDashboardPorId(idDash)
        .then(resultado => {
            if (resultado.length > 0) res.status(200).json(resultado[0]);
            else res.status(404).send("Dashboard não encontrada.");
        })
        .catch(erro => {
            console.error("Erro ao buscar dashboard por ID:", erro);
            res.status(500).json(erro.sqlMessage);
        });
}

function atualizarDashboard(req, res) {
    var idDash = req.params.idDash;
    var kpi = req.body.kpi || null;
    var kpi2 = req.body.kpi2 || null;
    var grafico = req.body.grafico || null;
    var grafico2 = req.body.grafico2 || null;

    if (!validarChave(kpi) || !validarChave(kpi2) || !validarChave(grafico) || !validarChave(grafico2)) {
        return res.status(400).send("Chave inválida.");
    }

    dashPersoModel.atualizarDashboard(idDash, kpi, kpi2, grafico, grafico2)
        .then(() => res.status(200).json({ ok: true }))
        .catch(erro => {
            console.error("Erro ao atualizar dashboard:", erro);
            res.status(500).json(erro.sqlMessage);
        });
}

module.exports = { 
    criarNovaDashboard, 
    listarDashboards, 
    getDashboardPorId,
    atualizarDashboard 
};