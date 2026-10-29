import RelatorioAtendimentoController from "../controller/relatorioAtendimento.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";
import express from "express";

const auth = new AuthMiddleware();
const ctrl = new RelatorioAtendimentoController();
const router = express.Router();

router.get("/atendimentos", auth.validarToken, (req, res) =>
	ctrl.obterRelatorioAtendimentos(req, res)
);

router.get("/atendimentos/pdf", auth.validarToken, (req, res) =>
	ctrl.exportarPdf(req, res)
);

export default router;
