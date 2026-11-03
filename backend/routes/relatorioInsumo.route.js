import RelatorioInsumoController from "../controller/relatorioInsumo.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";
import express from "express";

const auth = new AuthMiddleware();
const ctrl = new RelatorioInsumoController();
const router = express.Router();

router.get("/insumos", auth.validarToken, (req, res) => ctrl.obterRelatorioInsumos(req, res));
router.get("/insumos/pdf", auth.validarToken, (req, res) => ctrl.exportarPdf(req, res));

export default router;
