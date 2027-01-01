import type { Pool } from "pg";

export class UserRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async findByIdentifier(identifier: string) {
    const isUserFoundByEmail = await this.pool.query(
      "SELECT * from users where email = $1",
      [identifier],
    );
    if (isUserFoundByEmail) return isUserFoundByEmail;

    const isUserFoundByPhoneNumber = await this.pool.query(
      "SELECT * from users where phone_number = $1",
      [identifier],
    );
    if (isUserFoundByPhoneNumber) return isUserFoundByPhoneNumber;

    return null;
  }
}
