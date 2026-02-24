"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pool = void 0;
const pg_1 = require("pg");
const zod_1 = require("zod");
const envSchema = zod_1.z.object({
    DATABASE_URL: zod_1.z.string().min(1)
});
const env = envSchema.parse(process.env);
exports.pool = new pg_1.Pool({
    connectionString: env.DATABASE_URL
});
