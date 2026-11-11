import type { Pool } from "pg";

export interface HealthChecker {
  ping(): Promise<void>;
}

export class HealthRepository implements HealthChecker {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async ping() {
    await this.pool.query("SELECT 1");
  }
}
