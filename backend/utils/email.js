import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
	host: process.env.SMTP_HOST,
	port: Number(process.env.SMTP_PORT) || 587,
	secure: false,
	auth: {
		user: process.env.SMTP_USER,
		pass: process.env.SMTP_PASS,
	},
});

export async function enviarEmailRedefinicaoSenha(destinatario, token) {
	const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
	const link = `${frontendUrl}/redefinir-senha?token=${token}`;

	await transporter.sendMail({
		from: `"Clínica SAGE" <${process.env.EMAIL_FROM}>`,
		to: destinatario,
		subject: "Redefinição de senha — Clínica SAGE",
		html: `
      <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; color: #514743;">
        <h2 style="color: #b9827d;">Redefinição de senha</h2>
        <p>Recebemos uma solicitação para redefinir a senha da sua conta.</p>
        <p>Clique no botão abaixo para criar uma nova senha. O link é válido por <strong>1 hora</strong>.</p>
        <a href="${link}"
           style="display:inline-block;margin:16px 0;padding:12px 28px;background:#b9827d;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
          Redefinir senha
        </a>
        <p style="color:#8a7773;font-size:13px;">
          Se você não solicitou isso, ignore este e-mail. Sua senha permanece a mesma.
        </p>
        <hr style="border:none;border-top:1px solid #eadbd7;margin:24px 0;">
        <p style="color:#b49da1;font-size:12px;">Clínica SAGE — Este é um e-mail automático, não responda.</p>
      </div>
    `,
	});
}
