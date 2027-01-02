import type { Pool } from "pg";

export type UserRow = {
  id: number;
  serial: number;
  password: string;
  user_status: string;
  is_active: boolean;
  workflow_role: string;
  extra_roles: string[];
  is_superuser: boolean;
};

export interface UserFinder {
  findByIdentifier(identifier: string): Promise<UserRow | null>;
}

export class UserRepository implements UserFinder {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async findByIdentifier(identifier: string) {
    const searchByEmail = await this.pool.query<UserRow>(
      "SELECT id, serial, password, user_status, is_active, workflow_role, extra_roles, is_superuser from custom_user where email = $1",
      [identifier],
    );
    const isUserFoundByEmail = searchByEmail.rows[0] ?? null;
    if (isUserFoundByEmail) return isUserFoundByEmail;

    const searchByPhone = await this.pool.query<UserRow>(
      "SELECT id, serial, password, user_status, is_active, workflow_role, extra_roles, is_superuser from custom_user where phone_number = $1",
      [identifier],
    );
    const isUserFoundByPhone = searchByPhone.rows[0] ?? null;
    if (isUserFoundByPhone) return isUserFoundByPhone;

    return null;
  }
}
