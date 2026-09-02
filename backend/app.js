import express from "express";
import cookieParser from "cookie-parser";
import "dotenv/config";

import servicoRouter from "./routes/servico.route.js";
import insumoRouter from "./routes/insumo.route.js";

const app = express();
app.use(express.json());

app.use("/servico", servicoRouter);
app.use("/insumo", insumoRouter);

app.use(cookieParser());

export default app;
