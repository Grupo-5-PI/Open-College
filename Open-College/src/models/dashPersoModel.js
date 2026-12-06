var database = require("../database/config");

// Lista de dashboards válidas
var DASHBOARDS_PERMITIDAS = [
    'Geral:', 
    'Perfil:', 
    'Demanda:', 
    'Região:', 
    'Tendência:'
];

function criarDashboard(idUsuario, nomeDash, kpi, kpi2, grafico, grafico2) {
    var valorKpi = kpi ? `'${kpi}'` : 'NULL';
    var valorKpi2 = kpi2 ? `'${kpi2}'` : 'NULL';
    var valorGrafico = grafico ? `'${grafico}'` : 'NULL';
    var valorGrafico2 = grafico2 ? `'${grafico2}'` : 'NULL';

    var instrucaoSql = `
        INSERT INTO tblDashboardPersonalizado (idUsuario, nomeDash, kpi, kpi2, grafico, grafico2) 
        VALUES (${idUsuario}, '${nomeDash}', ${valorKpi}, ${valorKpi2}, ${valorGrafico}, ${valorGrafico2});
    `;
    console.log("Criando nova dashboard:", instrucaoSql);
    return database.executar(instrucaoSql);
}

function buscarDashboardsDoUsuario(idUsuario) {
    var instrucaoSql = `
        SELECT idDash, nomeDash FROM tblDashboardPersonalizado 
        WHERE idUsuario = ${idUsuario} ORDER BY idDash ASC;
    `;
    return database.executar(instrucaoSql);
}

function buscarDashboardPorId(idDash) {
    var instrucaoSql = `
        SELECT kpi, kpi2, grafico, grafico2, nomeDash FROM tblDashboardPersonalizado 
        WHERE idDash = ${idDash};
    `;
    return database.executar(instrucaoSql);
}

function atualizarDashboard(idDash, kpi, kpi2, grafico, grafico2) {
    var valorKpi = kpi ? `'${kpi}'` : 'NULL';
    var valorKpi2 = kpi2 ? `'${kpi2}'` : 'NULL';
    var valorGrafico = grafico ? `'${grafico}'` : 'NULL';
    var valorGrafico2 = grafico2 ? `'${grafico2}'` : 'NULL';

    var instrucaoSql = `
        UPDATE tblDashboardPersonalizado 
        SET kpi = ${valorKpi}, kpi2 = ${valorKpi2}, grafico = ${valorGrafico}, grafico2 = ${valorGrafico2}
        WHERE idDash = ${idDash};
    `;
    console.log("Atualizando dashboard:", instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = { 
    DASHBOARDS_PERMITIDAS, 
    criarDashboard, 
    buscarDashboardsDoUsuario, 
    buscarDashboardPorId,
    atualizarDashboard
};