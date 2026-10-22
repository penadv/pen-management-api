import * as z from "zod";
import dotenv from "dotenv";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce
    .number({
      error: () => {
        "The port should be a number!";
      },
    })
    .int()
    .min(1)
    .max(65535)
    .default(3000),
});

dotenv.config();

export const config = envSchema.parse(process.env);
