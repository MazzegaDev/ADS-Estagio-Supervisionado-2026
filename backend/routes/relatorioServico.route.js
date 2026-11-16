import express from "express";
import AuthMiddleware from "../middleware/auth.middleware.js";
import RelatorioServicoController from "../controller/relatorioServico.controller.js";

const auth = new AuthMiddleware();
const ctrl = new RelatorioServicoController();
const router = express.Router();

router.get("/servicos", auth.validarToken, (req, res) =>
	ctrl.obterRelatorioServicos(req, res),
);
router.get("/servicos/pdf", auth.validarToken, (req, res) =>
	ctrl.exportarPdf(req, res),
);

export default router;
