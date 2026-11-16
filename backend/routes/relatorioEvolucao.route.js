import express from "express";
import AuthMiddleware from "../middleware/auth.middleware.js";
import RelatorioEvolucaoController from "../controller/relatorioEvolucao.controller.js";

const auth = new AuthMiddleware();
const ctrl = new RelatorioEvolucaoController();
const router = express.Router();

router.get("/evolucoes/pdf", auth.validarToken, (req, res) =>
	ctrl.exportarPdf(req, res),
);

router.get("/evolucoes", auth.validarToken, (req, res) =>
	ctrl.obterRelatorioEvolucao(req, res),
);

export default router;
