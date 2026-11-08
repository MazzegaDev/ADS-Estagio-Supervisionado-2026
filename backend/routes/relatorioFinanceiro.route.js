import RelatorioFinanceiroController from "../controller/relatorioFinanceiro.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";
import express from "express";

const auth = new AuthMiddleware();
const ctrl = new RelatorioFinanceiroController();
const router = express.Router();

router.get("/financeiro/opcoes", auth.validarToken, (req, res) => ctrl.obterOpcoesFiltros(req, res));
router.get("/financeiro", auth.validarToken, (req, res) => ctrl.obterRelatorioFinanceiro(req, res));
router.get("/financeiro/pdf", auth.validarToken, (req, res) => ctrl.exportarPdf(req, res));

export default router;
