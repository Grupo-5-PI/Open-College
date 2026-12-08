var database = require("../database/config");

// ================= BUSCAR NOTÍCIAS =================


function buscarNoticias(idUsuario) {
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
        WHERE fkUsuario = ?
          AND dtNoticia >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        ORDER BY nota DESC, dtNoticia DESC
        LIMIT 10;
    `;

    return database.executar(instrucaoSql, [idUsuario]);
}



// ================= AVALIAR NOTÍCIA =================

function avaliarNoticia(idNoticia, delta) {
    var instrucaoSql = `
        UPDATE tblNoticia
        SET nota = COALESCE(nota, 0) + ?
        WHERE idNoticia = ?;
    `;

    return database.executar(instrucaoSql, [delta, idNoticia]);
}


// ================= BUSCAR INTERESSES =================

function buscarInteresses(idUsuario) {
    var instrucaoSql = `
        SELECT interesse, interesse2, interesse3
        FROM tblUsuario
        WHERE idUsuario = ?;
    `;

    return database.executar(instrucaoSql, [idUsuario]);
}


// ================= ATUALIZAR INTERESSES =================

function atualizarInteresses(idUsuario, interesses) {
    var instrucaoSql = `
        UPDATE tblUsuario
        SET interesse = ?,
            interesse2 = ?,
            interesse3 = ?
        WHERE idUsuario = ?;
    `;

    return database.executar(instrucaoSql, [
        interesses[0] || null,
        interesses[1] || null,
        interesses[2] || null,
        idUsuario
    ]);
}


// ================= REMOVER INTERESSES =================

function removerInteresses(idUsuario) {
    var instrucaoSql = `
        UPDATE tblUsuario
        SET interesse = NULL,
            interesse2 = NULL,
            interesse3 = NULL
        WHERE idUsuario = ?;
    `;

    return database.executar(instrucaoSql, [idUsuario]);
}


// ================= HISTÓRICO DE NOTIFICAÇÕES =================

function buscarHistoricoNotificacoes(idUsuario) {
    var instrucaoSql = `
        SELECT
            a.idAtualizacao,
            a.conteudo,
            DATE_FORMAT(a.dataHora, '%d/%m/%Y %H:%i') AS dataHoraFormatada,
            a.dataHora,
            n.titulo,
            n.url,
            ag.nome AS nomeArea,
            c.nome AS nomeCurso
        FROM tblAtualizacao a
        LEFT JOIN tblNoticia n
            ON a.idNoticia = n.idNoticia
        LEFT JOIN tblAreaGeral ag
            ON a.idAreaGeral = ag.idAreaGeral
        LEFT JOIN tblCurso c
            ON a.idCurso = c.idCurso
        WHERE a.idUsuario = ?
          AND a.emailEnviado = TRUE
        ORDER BY a.dataHora DESC;
    `;

    return database.executar(instrucaoSql, [idUsuario]);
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