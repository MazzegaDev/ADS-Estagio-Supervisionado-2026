import RelatorioPacienteController from "../controller/relatorioPaciente.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";
import express from "express";

const auth = new AuthMiddleware();
const ctrl = new RelatorioPacienteController();
const router = express.Router();

router.get("/pacientes", auth.validarToken, (req, res) =>
	ctrl.obterRelatorioPacientes(req, res)
);

export default router;
