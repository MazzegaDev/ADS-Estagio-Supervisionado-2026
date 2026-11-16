import express from "express";
import AuthMiddleware from "../middleware/auth.middleware.js";
import RelatorioAvaliacaoController from "../controller/relatorioAvaliacao.controller.js";

const auth = new AuthMiddleware();
const ctrl = new RelatorioAvaliacaoController();
const router = express.Router();

router.get("/avaliacoes/pdf", auth.validarToken, (req, res) =>
	ctrl.exportarPdf(req, res),
);

router.get("/avaliacoes", auth.validarToken, (req, res) =>
	ctrl.obterRelatorioAvaliacao(req, res),
);

export default router;
