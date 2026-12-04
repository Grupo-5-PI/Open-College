var database = require("../database/config");

// Lista de dashboards válidas
var DASHBOARDS_PERMITIDAS = [
    'Geral:', 
    'Perfil:', 
    'Demanda:', 
    'Região:', 
    'Tendência:'
];

function buscarLayout(idUsuario) {
    var instrucaoSql = `
        SELECT kpi, kpi2, grafico, grafico2 FROM tblDashboardPersonalizado 
        WHERE idUsuario = ${idUsuario};
    `;
    return database.executar(instrucaoSql);
}

function salvarLayout(idUsuario, kpi, kpi2, grafico, grafico2) {
    // Trata valores nulos para o SQL
    var valorKpi = kpi ? `'${kpi}'` : 'NULL';
    var valorKpi2 = kpi2 ? `'${kpi2}'` : 'NULL';
    var valorGrafico = grafico ? `'${grafico}'` : 'NULL';
    var valorGrafico2 = grafico2 ? `'${grafico2}'` : 'NULL';

    // se o idUsuario já existir, ele atualiza os campos
    var instrucaoSql = `
        INSERT INTO tblDashboardPersonalizado (idUsuario, kpi, kpi2, grafico, grafico2) 
        VALUES (${idUsuario}, ${valorKpi}, ${valorKpi2}, ${valorGrafico}, ${valorGrafico2})
        ON DUPLICATE KEY UPDATE 
        kpi = ${valorKpi}, 
        kpi2 = ${valorKpi2}, 
        grafico = ${valorGrafico},
        grafico2 = ${valorGrafico2};
    `;
    
    console.log("Salvando layout no banco: ", instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = { 
    DASHBOARDS_PERMITIDAS, 
    buscarLayout, 
    salvarLayout 
};