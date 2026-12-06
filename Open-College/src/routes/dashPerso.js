var express = require("express");
var router = express.Router();

var dashPersoController = require("../controllers/dashPersoController");

router.post("/salvar", function (req, res) {
    dashPersoController.criarNovaDashboard(req, res);
});

router.get("/salvas/:idUsuario", function (req, res) {
    dashPersoController.listarDashboards(req, res);
});

router.get("/salva/:idDash", function (req, res) {
    dashPersoController.getDashboardPorId(req, res);
});

router.put("/atualizar/:idDash", function (req, res) {
    dashPersoController.atualizarDashboard(req, res);
});

module.exports = router;