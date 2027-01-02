import type { UserFinder } from "../repository/UserRepository.js";
import { verifyDjangoPassword } from "./django-password.js";

type AuthResult =
  | { kind: "ok"; user: AuthenticatedUser }
  | { kind: "invalid" }
  | { kind: "inactive" };

type AuthenticatedUser = {
  id: number;
  serial: number;
  user_status: string;
  workflow_role: string;
  extra_roles: string[];
  is_superuser: boolean;
};

export async function authenticate(
  userfinder: UserFinder,
  identifier: string,
  password: string,
): Promise<AuthResult> {
  const user = await userfinder.findByIdentifier(identifier);
  if (!user) {
    const dummyHash =
      "pbkdf2_sha256$600000$659zaTkArlluLSqB8pDM97$" + "x".repeat(44);
    await verifyDjangoPassword(password, dummyHash);
    return { kind: "invalid" };
  }

  const isPasswordCorrect = await verifyDjangoPassword(password, user.password);
  if (!isPasswordCorrect) return { kind: "invalid" };

  if (!user.is_active) return { kind: "inactive" };

  return {
    kind: "ok",
    user: {
      id: user.id,
      serial: user.serial,
      user_status: user.user_status,
      workflow_role: user.workflow_role,
      extra_roles: user.extra_roles,
      is_superuser: user.is_superuser,
    },
  };
}
