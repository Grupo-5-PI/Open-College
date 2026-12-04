var dashPersoModel = require("../models/dashPersoModel");

// Função auxiliar para validar se a chave é de uma dashboard permitida
function validarChave(chave) {
    if (!chave) return true; // Se for null, está válido
    // Verifica se a string começa com "Geral:", "Perfil:", etc.
    return dashPersoModel.DASHBOARDS_PERMITIDAS.some(dashboard => chave.startsWith(dashboard));
}

function getLayout(req, res) {
    var userId = req.params.userId;

    if (!userId) {
        return res.status(400).send("O Usuário está undefined!");
    }

    dashPersoModel.buscarLayout(userId)
        .then(function (resultado) {
            if (resultado.length > 0) {
                res.status(200).json({
                    kpi: resultado[0].kpi,
                    kpi2: resultado[0].kpi2,
                    grafico: resultado[0].grafico,
                    grafico2: resultado[0].grafico2
                });
            } else {
                // Se não achar nada no banco, retorna vazio para o front montar a tela inicial
                res.status(200).json({ kpi: null, kpi2: null, grafico: null, grafico2: null });
            }
        })
        .catch(function (erro) {
            console.error("Erro ao buscar layout:", erro);
            res.status(500).json(erro.sqlMessage);
        });
}

function putLayout(req, res) {
    var userId = req.params.userId;
    var kpi = req.body.kpi || null;
    var kpi2 = req.body.kpi2 || null;
    var grafico = req.body.grafico || null;
    var grafico2 = req.body.grafico2 || null;

    if (!userId) {
        return res.status(400).send("O Usuário está undefined!");
    }

    // 1. Valida se as chaves enviadas são de dashboards permitidas
    if (!validarChave(kpi)) return res.status(400).send("KPI 1 inválido (Dashboard não permitida)");
    if (!validarChave(kpi2)) return res.status(400).send("KPI 2 inválido (Dashboard não permitida)");
    if (!validarChave(grafico)) return res.status(400).send("Gráfico 1 inválido (Dashboard não permitida)");
    if (!validarChave(grafico2)) return res.status(400).send("Gráfico 2 inválido (Dashboard não permitida)");

    // 2. Validação de duplicidade exata
    if (kpi && kpi2 && kpi === kpi2) {
        return res.status(400).send("Não pode repetir o mesmo KPI nos dois slots.");
    }
    if (grafico && grafico2 && grafico === grafico2) {
        return res.status(400).send("Não pode repetir o mesmo Gráfico nos dois slots.");
    }

    // 3. Salva no banco
    dashPersoModel.salvarLayout(userId, kpi, kpi2, grafico, grafico2)
        .then(function () {
            res.status(200).json({ ok: true });
        })
        .catch(function (erro) {
            console.error("Erro ao salvar layout:", erro);
            res.status(500).json(erro.sqlMessage);
        });
}

module.exports = { 
    getLayout, 
    putLayout 
};