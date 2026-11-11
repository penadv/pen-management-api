import pino from "pino";

export function createFakeLogger() {
  const lines: string[] = [];
  const logger = pino({ level: "info" }, { write: (line) => lines.push(line) });
  return { logger, lines };
}
