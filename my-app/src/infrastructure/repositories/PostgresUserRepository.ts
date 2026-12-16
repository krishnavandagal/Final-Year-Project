import { AuthUserRecord } from "@/domain/entities/AuthUser";
import { IUserRepository } from "@/domain/repositories/IUserRepository";
import { query } from "@/infrastructure/database/dbClient";

interface UserJoinedRow {
  user_id: string;
  employee_id: string;
  full_name: string;
  email: string;
  password_hash: string;
  role_id: string;
  role_name: string;
  department_id: string;
  department_name: string;
  email_verified: boolean;
  is_active: boolean;
}

const USER_SELECT_BASE = `
  SELECT
    u.user_id::text AS user_id,
    u.employee_id,
    u.full_name,
    u.email,
    u.password_hash,
    u.role_id::text AS role_id,
    r.role_name,
    u.department_id::text AS department_id,
    d.department_name,
    u.email_verified,
    u.is_active
  FROM users u
  INNER JOIN roles r ON r.role_id = u.role_id
  INNER JOIN departments d ON d.department_id = u.department_id
`;

function mapUserRow(row: UserJoinedRow): AuthUserRecord {
  return {
    userId: row.user_id,
    employeeId: row.employee_id,
    fullName: row.full_name,
    email: row.email,
    passwordHash: row.password_hash,
    roleId: row.role_id,
    roleName: row.role_name,
    departmentId: row.department_id,
    departmentName: row.department_name,
    emailVerified: row.email_verified,
    isActive: row.is_active,
  };
}

/**
 * PostgreSQL implementation of IUserRepository using parameterized queries.
 */
export class PostgresUserRepository implements IUserRepository {
  private async findOne(whereClause: string, value: string): Promise<AuthUserRecord | null> {
    const result = await query<UserJoinedRow>(
      `${USER_SELECT_BASE} ${whereClause} LIMIT 1`,
      [value]
    );

    const row = result.rows[0];
    return row ? mapUserRow(row) : null;
  }

  public findByEmployeeId(employeeId: string): Promise<AuthUserRecord | null> {
    return this.findOne("WHERE LOWER(u.employee_id) = LOWER($1)", employeeId.trim());
  }

  public findByEmail(email: string): Promise<AuthUserRecord | null> {
    return this.findOne("WHERE LOWER(u.email) = LOWER($1)", email.trim());
  }

  public findById(userId: string): Promise<AuthUserRecord | null> {
    return this.findOne("WHERE u.user_id = $1::bigint", userId);
  }
}
