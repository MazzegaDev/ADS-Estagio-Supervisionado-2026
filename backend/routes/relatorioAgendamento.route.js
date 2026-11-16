import RelatorioAgendamentoController from "../controller/relatorioAgendamento.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";
import express from "express";

const auth = new AuthMiddleware();
const ctrl = new RelatorioAgendamentoController();
const router = express.Router();

router.get("/agendamentos/pdf", auth.validarToken, (req, res) =>
    ctrl.exportarPdf(req, res)
);

router.get("/agendamentos", auth.validarToken, (req, res) =>
    ctrl.obterRelatorioAgendamentos(req, res)
);

export default router;
