import express from "express";
import DiagnosticoController from "../controller/diagnostico.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";

const auth = new AuthMiddleware();
const ctrl = new DiagnosticoController();
const router = express.Router();

router.get("/health", auth.validarAdmin, (req, res) => ctrl.obterHealthCheck(req, res));
router.get("/ambiente", auth.validarAdmin, (req, res) => ctrl.obterAmbiente(req, res));
router.get("/executar", auth.validarAdmin, (req, res) => ctrl.executarDiagnostico(req, res));

export default router;
