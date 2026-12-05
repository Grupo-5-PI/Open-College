var database = require("../database/config");


function buscarNoticias() {

    var instrucaoSql = `
    SELECT 
        idNoticia,
        titulo,
        descricao,
        url,
        DATE_FORMAT(dtNoticia, '%d/%m/%Y %H:%i') AS dtNoticiaFormatada,
        dtNoticia,
        setor,
        nota
    FROM tblNoticia
    WHERE dtNoticia >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    ORDER BY nota DESC, dtNoticia DESC
    LIMIT 10;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function avaliarNoticia(idNoticia, delta) {
    var instrucaoSql = `
        UPDATE tblNoticia
        SET nota = COALESCE(nota, 0) + (${delta})
        WHERE idNoticia = ${idNoticia};
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}


function atualizarInteresse(interesse, idUsuario) {
const mapaAreas = {
        agricultura: 1,
        artes: 2,
        exatas: 3,
        humanidades: 4,
        tecnologia: 5,
        educacao: 6,
        engenharia: 7,
        administracao: 8,
        basicos: 9,
        saude: 10
    }

    const filtroNoticias = {
        tecnologia: "setor = 'tecnologia'",
        saude: "setor = 'saude'",
        engenharia: "setor = 'engenharia'",
        educacao: "setor = 'educacao'",
        administracao: "setor IN ('administracao', 'direito')",
        humanidades: "setor = 'comunicacao'",
        artes: "setor = 'design'",
        basicos: "setor = 'geral'",
        agricultura: "titulo LIKE '%agro%' OR titulo LIKE '%agricultura%' OR descricao LIKE '%agro%'",
        exatas: "titulo LIKE '%matemática%' OR titulo LIKE '%dados%' OR descricao LIKE '%estatística%'"
    }

    const idAreaGeral = mapaAreas[interesse] 
    const condicaoWhere = filtroNoticias[interesse]

    if (!idAreaGeral || !condicaoWhere) {
        return Promise.reject({ sqlMessage: "Área de interesse inválida." });
    }

    var sqlNoticia = `
        UPDATE tblNoticia
        SET nota = COALESCE(nota, 0) + 5
        WHERE ${condicaoWhere};
    `

    console.log("Executando a instrução SQL: \n" + sqlNoticia)

    if (idUsuario != undefined && idUsuario !== "" && !isNaN(Number(idUsuario))) {
        var sqlUsuario = `
            UPDATE tblUsuario
            SET idAreaGeral = ${idAreaGeral}
            WHERE idUsuario = ${Number(idUsuario)};
        `;
        console.log("Executando a instrução SQL: \n" + sqlUsuario)

        return database.executar(sqlNoticia).then(function () {
            return database.executar(sqlUsuario)
        })
    }

    return database.executar(sqlNoticia)
}


module.exports = {
    buscarNoticias,
    avaliarNoticia,
    atualizarInteresse
}
