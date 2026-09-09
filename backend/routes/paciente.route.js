import PacienteController from "../controller/paciente.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";
import express from "express";

const auth = new AuthMiddleware();
const ctrl = new PacienteController();
const router = express.Router();

router.post("/", auth.validarToken, (req, res) => ctrl.cadastrar(req, res));
router.get("/", auth.validarToken, (req, res) => ctrl.consultar(req, res));
router.get("/:id", auth.validarToken, (req, res) => ctrl.consultarPorId(req, res));
router.put("/", auth.validarToken, (req, res) => ctrl.atualizar(req, res));
router.delete("/:id", auth.validarToken, (req, res) => ctrl.deletar(req, res));

export default router;
