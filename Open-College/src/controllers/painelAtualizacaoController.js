var painelAtualizacaoModel = require("../models/painelAtualizacaoModel");


// ================= BUSCAR NOTÍCIAS =================

function buscarNoticias(req, res) {
    var idUsuario = req.params.idUsuario;

    painelAtualizacaoModel.buscarNoticias(idUsuario)
        .then(function (resultado) {
            if (!resultado || resultado.length === 0) {
                return res.status(200).json([]);
            }

            res.status(200).json(resultado);
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro.sqlMessage);
        });
}


// ================= AVALIAR NOTÍCIA =================

function avaliarNoticia(req, res) {
    var idNoticia = req.body.idNoticia;
    var delta = Number(req.body.delta);

    if (idNoticia == undefined) {
        return res.status(400).send("O idNoticia está undefined!");
    }

    if (delta !== 1 && delta !== -1) {
        return res.status(400).send("Valor de avaliação inválido!");
    }

    painelAtualizacaoModel.avaliarNoticia(idNoticia, delta)
        .then(function (resultado) {
            res.status(200).json(resultado);
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro.sqlMessage);
        });
}


// ================= BUSCAR INTERESSES =================

function buscarInteresses(req, res) {
    const idUsuario = Number(req.params.idUsuario);

    if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
        return res.status(400).send("ID de usuário inválido.");
    }

    painelAtualizacaoModel.buscarInteresses(idUsuario)
        .then(function (resultado) {
            if (resultado.length === 0) {
                return res.status(404).send("Usuário não encontrado.");
            }

            res.status(200).json(resultado[0]);
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro.sqlMessage);
        });
}


// ================= ATUALIZAR INTERESSES =================

function atualizarInteresses(req, res) {
    const idUsuario = Number(req.body.idUsuario);
    const interesses = req.body.interesses;

    if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
        return res.status(400).send("ID de usuário inválido.");
    }

    if (!Array.isArray(interesses) ||
        interesses.length < 1 ||
        interesses.length > 3) {
        return res.status(400).send("Selecione de 1 a 3 interesses.");
    }

    const interessesValidos = interesses.every(function (id) {
        return Number.isInteger(Number(id)) &&
            Number(id) >= 1 &&
            Number(id) <= 10;
    });

    if (!interessesValidos) {
        return res.status(400).send("Existem interesses inválidos.");
    }

    const interessesNumericos = interesses.map(Number);

    if (new Set(interessesNumericos).size !== interessesNumericos.length) {
        return res.status(400).send("Não é permitido repetir interesses.");
    }

    painelAtualizacaoModel.atualizarInteresses(
        idUsuario,
        interessesNumericos
    )
        .then(function (resultado) {
            if (resultado.affectedRows === 0) {
                return res.status(404).send("Usuário não encontrado.");
            }

            res.status(200).json({
                mensagem: "Interesses atualizados com sucesso!"
            });
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro.sqlMessage);
        });
}


// ================= REMOVER INTERESSES =================

function removerInteresses(req, res) {
    const idUsuario = Number(req.params.idUsuario);

    if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
        return res.status(400).send("ID de usuário inválido.");
    }

    painelAtualizacaoModel.removerInteresses(idUsuario)
        .then(function (resultado) {
            if (resultado.affectedRows === 0) {
                return res.status(404).send("Usuário não encontrado.");
            }

            res.status(200).json({
                mensagem: "Interesses removidos com sucesso!"
            });
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro.sqlMessage);
        });
}


// ================= HISTÓRICO DE NOTIFICAÇÕES =================

function buscarHistoricoNotificacoes(req, res) {
    const idUsuario = Number(req.params.idUsuario);

    if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
        return res.status(400).send("ID de usuário inválido.");
    }

    painelAtualizacaoModel.buscarHistoricoNotificacoes(idUsuario)
        .then(function (resultado) {
            if (!resultado || resultado.length === 0) {
                return res.status(200).json([]);
            }

            res.status(200).json(resultado);
        })
        .catch(function (erro) {
            console.log("Erro ao buscar histórico:", erro);
            res.status(500).json(erro.sqlMessage);
        });
}


// ================= EXPORTAÇÕES =================

module.exports = {
    buscarNoticias,
    avaliarNoticia,
    buscarInteresses,
    atualizarInteresses,
    removerInteresses,
    buscarHistoricoNotificacoes
};