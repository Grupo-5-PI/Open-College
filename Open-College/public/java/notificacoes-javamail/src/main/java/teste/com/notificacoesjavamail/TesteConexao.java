package teste.com.notificacoesjavamail;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class TesteConexao implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    public TesteConexao(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) {

        String sql = """
            SELECT u.nome, u.email, u.interesses, n.titulo, n.setor
            FROM tblUsuario u
            JOIN tblNoticia n ON u.interesses = CASE
                WHEN n.setor = 'tecnologia' THEN 5
                WHEN n.setor = 'saude' THEN 10
                WHEN n.setor = 'engenharia' THEN 7
                WHEN n.setor = 'administracao' THEN 8
                WHEN n.setor = 'direito' THEN 8
                WHEN n.setor = 'comunicacao' THEN 4
                WHEN n.setor = 'design' THEN 2
                WHEN n.setor = 'educacao' THEN 6
            END
            """;

        jdbcTemplate.query(sql, (rs, rowNum) -> {
            System.out.println("Usuário: " + rs.getString("nome"));
            System.out.println("Email: " + rs.getString("email"));
            System.out.println("Notícia: " + rs.getString("titulo"));
            System.out.println("Setor: " + rs.getString("setor"));
            System.out.println("--------------------------");
            return null;
        });
    }
}