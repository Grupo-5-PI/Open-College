package teste.com.notificacoesjavamail;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class NotificacaoService {

    private final JdbcTemplate jdbcTemplate;
    private final EmailService emailService;

    public NotificacaoService(
            JdbcTemplate jdbcTemplate,
            EmailService emailService
    ) {
        this.jdbcTemplate = jdbcTemplate;
        this.emailService = emailService;
    }

 public void processarNotificacoes() {

    String sql = """
        SELECT
            u.idUsuario,
            u.nome,
            u.email,
            u.interesse,
            u.interesse2,
            u.interesse3,
            n.idNoticia,
            n.titulo,
            n.descricao,
            n.url,
            n.setor
        FROM tblUsuario u
        CROSS JOIN tblNoticia n
        WHERE n.nota >= 3
        ORDER BY n.dtNoticia DESC
        """;

    jdbcTemplate.query(sql, (rs, rowNum) -> {

        Integer idUsuario = rs.getInt("idUsuario");
        Integer idNoticia = rs.getInt("idNoticia");

        Integer interesse = (Integer) rs.getObject("interesse");
        Integer interesse2 = (Integer) rs.getObject("interesse2");
        Integer interesse3 = (Integer) rs.getObject("interesse3");

        String setor = rs.getString("setor");
        Integer idArea = obterIdArea(setor);

        if (idArea != null &&
            usuarioTemInteresse(interesse, interesse2, interesse3, setor) &&
            !notificacaoExiste(idUsuario, idNoticia)) {

            String conteudo = rs.getString("titulo")
        + " - " + rs.getString("descricao")
        + " Leia mais: " + rs.getString("url");

            if (conteudo.length() > 500) {
             conteudo = conteudo.substring(0, 500);
            }

            registrarNotificacao(
                idUsuario,
                idNoticia,
                idArea,
                conteudo
            );

            System.out.println(
                "Notificação registrada para: " + rs.getString("nome")
            );
        }

        return null;
    });

    enviarNotificacoesPendentes();
}

private boolean usuarioTemInteresse(
        Integer interesse,
        Integer interesse2,
        Integer interesse3,
        String setor
) {
    Integer idArea = switch (setor) {
        case "tecnologia" -> 5;
        case "saude" -> 10;
        case "engenharia" -> 7;
        case "administracao", "direito" -> 8;
        case "comunicacao" -> 4;
        case "design" -> 2;
        case "educacao" -> 6;
        default -> null;
    };

    if (idArea == null) {
        return false;
    }

    return idArea.equals(interesse)
            || idArea.equals(interesse2)
            || idArea.equals(interesse3);
}

private void registrarNotificacao(
        Integer idUsuario,
        Integer idNoticia,
        Integer idArea,
        String conteudo
) {
    String sql = """
        INSERT IGNORE INTO tblAtualizacao
            (idUsuario, idNoticia, idAreaGeral, conteudo, emailEnviado)
        VALUES (?, ?, ?, ?, FALSE)
        """;

    jdbcTemplate.update(
        sql,
        idUsuario,
        idNoticia,
        idArea,
        conteudo
    );
}

private Integer obterIdArea(String setor) {
    return switch (setor) {
        case "tecnologia" -> 5;
        case "saude" -> 10;
        case "engenharia" -> 7;
        case "administracao", "direito" -> 8;
        case "comunicacao" -> 4;
        case "design" -> 2;
        case "educacao" -> 6;
        default -> null;
    };
}

private boolean notificacaoExiste(Integer idUsuario, Integer idNoticia) {
    String sql = """
        SELECT COUNT(*)
        FROM tblAtualizacao
        WHERE idUsuario = ? AND idNoticia = ?
        """;

    Integer quantidade = jdbcTemplate.queryForObject(
        sql,
        Integer.class,
        idUsuario,
        idNoticia
    );

    return quantidade != null && quantidade > 0;
}

private void enviarNotificacoesPendentes() {

    String sql = """
        SELECT
            a.idAtualizacao,
            a.conteudo,
            u.email
        FROM tblAtualizacao a
        JOIN tblUsuario u
            ON a.idUsuario = u.idUsuario
        WHERE a.emailEnviado = FALSE
          AND a.idNoticia IS NOT NULL
        """;

    List<Map<String, Object>> notificacoes =
            jdbcTemplate.queryForList(sql);

    for (Map<String, Object> notificacao : notificacoes) {

        Integer idAtualizacao =
                ((Number) notificacao.get("idAtualizacao")).intValue();

        String email = (String) notificacao.get("email");
        String conteudo = (String) notificacao.get("conteudo");

        try {
            emailService.enviarEmail(
                    email,
                    "Nova atualização - Open College",
                    conteudo
            );

            jdbcTemplate.update(
                    """
                    UPDATE tblAtualizacao
                    SET emailEnviado = TRUE
                    WHERE idAtualizacao = ?
                    """,
                    idAtualizacao
            );

            System.out.println("E-mail enviado para: " + email);

        } catch (Exception e) {
            System.err.println(
                    "Erro ao enviar e-mail para " + email + ": " + e.getMessage()
            );
        }
    }
}


}