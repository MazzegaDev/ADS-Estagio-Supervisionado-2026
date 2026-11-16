import express from "express";
import cookieParser from "cookie-parser";
import "dotenv/config";
import cors from "cors";

import servicoRouter from "./routes/servico.route.js";
import insumoRouter from "./routes/insumo.route.js";
import insumoServicoRouter from "./routes/servicoInsumo.route.js";
import usuarioRouter from "./routes/usuario.route.js";
import profissionalRouter from "./routes/profissional.route.js";
import pacienteRouter from "./routes/paciente.route.js";
import medicamentoRouter from "./routes/medicamento.route.js";
import receitaFinanceiraRouter from "./routes/receitaFinanceira.route.js";
import receitaMedicaRouter from "./routes/receitaMedica.route.js";
import tratamentoRouter from "./routes/tratamento.route.js";
import authRouter from "./routes/auth.route.js";
import agendamentoRouter from "./routes/agendamento.route.js";
import atendimentoRouter from "./routes/atendimento.route.js";
import relatorioAgendamentoRouter from "./routes/relatorioAgendamento.route.js";
import relatorioAtendimentoRouter from "./routes/relatorioAtendimento.route.js";
import relatorioFinanceiroRouter from "./routes/relatorioFinanceiro.route.js";
import relatorioInsumoRouter from "./routes/relatorioInsumo.route.js";
import relatorioPacienteRouter from "./routes/relatorioPaciente.route.js";
import relatorioAvaliacaoRouter from "./routes/relatorioAvaliacao.route.js";
import relatorioEvolucaoRouter from "./routes/relatorioEvolucao.route.js";
import relatorioServicoRouter from "./routes/relatorioServico.route.js";
import logRouter from "./routes/log.route.js";

import avaliacaoRouter from "./routes/avaliacao.route.js";
import diagnosticoRouter from "./routes/diagnostico.route.js";
import evolucaoRouter from "./routes/evolucao.route.js";
import { requestLogger } from "./middleware/logger.middleware.js";

const app = express();
app.use(
	cors({
		credentials: true,
		//Definir o IP da VM
		origin: process.env.FRONTEND_URL || "http://localhost:3000",
		exposedHeaders: ["Content-Disposition"],
	}),
);

app.use(express.json());
app.use(cookieParser());
app.use(requestLogger);

app.use("/avaliacao", avaliacaoRouter);
app.use("/servico", servicoRouter);
app.use("/insumo", insumoRouter);
app.use("/consumo", insumoServicoRouter);
app.use("/usuario", usuarioRouter);
app.use("/profissional", profissionalRouter);
app.use("/paciente", pacienteRouter);
app.use("/medicamento", medicamentoRouter);
app.use("/receita-financeira", receitaFinanceiraRouter);
app.use("/receita-medica", receitaMedicaRouter);
app.use("/tratamento", tratamentoRouter);
app.use("/agendamento", agendamentoRouter);
app.use("/agendamentos", agendamentoRouter);
app.use("/relatorios", relatorioAgendamentoRouter);
app.use("/relatorios", relatorioAtendimentoRouter);
app.use("/relatorios", relatorioFinanceiroRouter);
app.use("/relatorios", relatorioInsumoRouter);
app.use("/relatorios", relatorioPacienteRouter);
app.use("/relatorios", relatorioAvaliacaoRouter);
app.use("/relatorios", relatorioEvolucaoRouter);
app.use("/relatorios", relatorioServicoRouter);
app.use("/logs", logRouter);
app.use("/atendimento", atendimentoRouter);
app.use("/auth", authRouter);
app.use("/diagnostico", diagnosticoRouter);
app.use("/evolucao", evolucaoRouter);
app.get("/health", (req, res, next) => {
	req.url = "/health";
	diagnosticoRouter(req, res, next);
});

// Tratamento de rotas inexistentes (404)
app.use((req, res) => {
	const ts = new Date().toLocaleString("pt-BR", { hour12: false });
	console.warn(`[${ts}] [HTTP 404 NOT FOUND] Requisição não encontrada (${req.method})`);
	res.status(404).json({ msg: "Rota não encontrada no servidor." });
});

// Middleware de tratamento global de exceções não capturadas
app.use((err, req, res, next) => {
	const ts = new Date().toLocaleString("pt-BR", { hour12: false });
	console.error(`[${ts}] [HTTP 500 CRÍTICO] Erro não tratado (${req.method}): ${err?.name || "Error"}`);
	res.status(err.status || 500).json({
		msg: "Erro interno no servidor",
	});
});

export default app;
