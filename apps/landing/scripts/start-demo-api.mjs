// Starts a throwaway API for the screenshots: port 4100, its own SQLite file, the seeded demo society, and the
// documents given a file (see README.md). It never touches the development database or ports 3000/4000.
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const apiDir = resolve(dirname(fileURLToPath(import.meta.url)), "../../api");
const databaseFile = "landing-shots.db";
for (const suffix of ["", "-journal"]) rmSync(join(apiDir, "prisma", databaseFile + suffix), { force: true });

// Absolute on purpose: Prisma resolves a relative SQLite path against the schema for migrations but against the working directory for the client
const databaseUrl = `file:${join(apiDir, "prisma", databaseFile).replaceAll("\\", "/")}`;

const env = {
  ...process.env,
  NODE_ENV: "test",
  PORT: "4100",
  LOG_LEVEL: "warn",
  DATABASE_URL: databaseUrl,
  JWT_SECRET: "landing-shots-secret-landing-shots-secret-1234",
  CORS_ORIGINS: "http://localhost:3200",
  RATE_LIMIT_MAX: "100000",
  AUTH_RATE_LIMIT_MAX: "100000",
  SCHEDULER_ENABLED: "false",
  STORAGE_DIR: mkdtempSync(join(tmpdir(), "suiteasd-shots-")),
};
delete env.RESEND_API_KEY;

const run = (command, args, options = {}) => execFileSync(command, args, { cwd: apiDir, env, stdio: "inherit", shell: true, ...options });
run("npx", ["prisma", "migrate", "deploy"]);
run("npx", ["tsx", "prisma/seed/index.ts"]);
run("node", [join(dirname(fileURLToPath(import.meta.url)), "curate-demo.mjs")], {
  env,
});

const server = spawn("npx", ["tsx", "src/server.ts"], { cwd: apiDir, env, stdio: "inherit", shell: true });
process.on("SIGTERM", () => server.kill());
process.on("SIGINT", () => server.kill());
server.on("exit", (code) => process.exit(code ?? 0));
