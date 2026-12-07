
package teste.com.notificacoesjavamail;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class EmailController {

    private final EmailService emailService;

    public EmailController(EmailService emailService) {
        this.emailService = emailService;
    }

    @GetMapping("/enviar-email")
    public String enviarEmail(@RequestParam String destinatario) {

        emailService.enviarEmail(
                destinatario,
                "Teste de notificacao - Open College",
                "O envio de e-mails pelo Open College esta funcionando!"
        );

        return "E-mail enviado com sucesso para " + destinatario;
    }
}