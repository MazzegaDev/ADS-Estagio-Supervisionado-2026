import AuthController from "../controller/auth.controller.js";
import express from "express";
import AuthMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();
const ctrl = new AuthController();
const auht = new AuthMiddleware();

router.get("/", auht.validarToken, (req, res) => {
   ctrl.usuarioLogado(req, res);
})

router.post("/", (req, res) => {
   ctrl.login(req, res);
})

router.post("/cadastro", (req, res) => {
   ctrl.cadastrarPublico(req, res);
})

router.post("/logout", (req, res) => {
   ctrl.logout(req, res);
})

router.post("/recuperar-senha", (req, res) => {
   ctrl.solicitarResetSenha(req, res);
})

router.post("/redefinir-senha", (req, res) => {
   ctrl.redefinirSenha(req, res);
})

export default router;