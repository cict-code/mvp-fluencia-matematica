import { userInfo } from "node:os";
import { PrismaPg } from "@prisma/adapter-pg";

// Nunca usa a URL do Neon quando o piloto está ativo.
export function pilotEnabled() {
  return (
    !process.env.VERCEL &&
    process.env.NODE_ENV !== "production" &&
    /^\/tmp\/fm-pilot\.[a-zA-Z0-9]{8}$/.test(process.env.PILOT_SOCKET ?? "")
  );
}
export function pilotAdapter() {
  if (!pilotEnabled()) throw new Error("Inicie o ambiente local do piloto.");
  return new PrismaPg({
    host: process.env.PILOT_SOCKET,
    port: 5432,
    database: "fm_pilot",
    user: userInfo().username,
    ssl: false,
  });
}
