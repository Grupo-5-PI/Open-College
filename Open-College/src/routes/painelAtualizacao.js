var express = require("express");
var router = express.Router();

var painelAtualizacaoController = require("../controllers/painelAtualizacaoController");

router.get("/buscarNoticias/:idUsuario", function (req, res) {
    painelAtualizacaoController.buscarNoticias(req, res);
});

router.put("/avaliarNoticia", function (req, res) {
    painelAtualizacaoController.avaliarNoticia(req, res);
});

router.get("/buscarInteresses/:idUsuario", function (req, res) {
    painelAtualizacaoController.buscarInteresses(req, res);
});

router.put("/atualizarInteresses", function (req, res) {
    painelAtualizacaoController.atualizarInteresses(req, res);
});

router.delete("/removerInteresses/:idUsuario", function (req, res) {
    painelAtualizacaoController.removerInteresses(req, res);
});

// Histórico de notificações do usuário
router.get("/buscarHistoricoNotificacoes/:idUsuario", function (req, res) {
    painelAtualizacaoController.buscarHistoricoNotificacoes(req, res);
});

module.exports = router;