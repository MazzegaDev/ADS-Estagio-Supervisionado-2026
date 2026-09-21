import express from "express";
import TratamentoController from "../controller/tratamento.controller.js";

const c = new TratamentoController();
const r = express.Router();

r.post("/", (req, res) => {
	c.cadastrar(req, res);
});

export default r;
