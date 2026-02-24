"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const db_1 = require("./db");
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.get("/health", async (_req, res) => {
    try {
        const result = await db_1.pool.query("SELECT 1 as ok");
        res.json({ status: "ok", db: result.rows[0]?.ok === 1 });
    }
    catch (error) {
        res.status(500).json({ status: "error" });
    }
});
const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});
