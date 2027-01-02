import { expect, test } from "vitest";
import { authenticate } from "../auth/authenticate.js";
import type { UserFinder, UserRow } from "../repository/UserRepository.js";

let dummyUser = {
  id: 1,
  email: "test@gmail.com",
  phone_number: "07000",
  password:
    "pbkdf2_sha256$600000$659zaTkArlluLSqB8pDM97$0TzR0rq4H9VmWcFqeENZYVtf6l0rBB1Fi3rDsTT/TP0=",
  serial: 123,
  user_status: "active",
  is_active: true,
  workflow_role: "hr",
  extra_roles: [],
  is_superuser: false,
};

class DummyUserFinder implements UserFinder {
  async findByIdentifier(identifier: string): Promise<UserRow | null> {
    return new Promise((resolve) => {
      if (
        dummyUser.email === identifier ||
        dummyUser.phone_number === identifier
      ) {
        resolve({
          id: dummyUser.id,
          serial: dummyUser.serial,
          password: dummyUser.password,
          user_status: dummyUser.user_status,
          is_active: dummyUser.is_active,
          workflow_role: dummyUser.workflow_role,
          extra_roles: dummyUser.extra_roles,
          is_superuser: dummyUser.is_superuser,
        });
      }

      resolve(null);
    });
  }
}

const dummyUserFinder = new DummyUserFinder();

test("Valid user identifier and password return ok with user object", async () => {
  const isAnthenticated = await authenticate(
    dummyUserFinder,
    "test@gmail.com",
    "some-test-password",
  );
  expect(isAnthenticated).toEqual({
    kind: "ok",
    user: {
      id: dummyUser.id,
      serial: dummyUser.serial,
      user_status: dummyUser.user_status,
      workflow_role: dummyUser.workflow_role,
      extra_roles: dummyUser.extra_roles,
      is_superuser: dummyUser.is_superuser,
    },
  });
});

test("Invalid password returns invalid without any user object", async () => {
  const isAnthenticated = await authenticate(
    dummyUserFinder,
    "test@gmail.com",
    "wrong-password",
  );
  expect(isAnthenticated).toEqual({
    kind: "invalid",
  });
});

test("Not found user returns invalid without any user object", async () => {
  const isAnthenticated = await authenticate(
    dummyUserFinder,
    "test11",
    "some-test-password",
  );
  expect(isAnthenticated).toEqual({
    kind: "invalid",
  });
});

test("Inactive user returns inactive without any user object", async () => {
    dummyUser = {
        ...dummyUser,
        is_active: false
    }
  const isAnthenticated = await authenticate(
    dummyUserFinder,
    "test@gmail.com",
    "some-test-password",
  );
  expect(isAnthenticated).toEqual({
    kind: "inactive",
  });
});

test("Inactive user returns inactive without any user object", async () => {
    dummyUser = {
        ...dummyUser,
        is_active: false
    }
  const isAnthenticated = await authenticate(
    dummyUserFinder,
    "test@gmail.com",
    "some-test-password",
  );
  expect(isAnthenticated).toEqual({
    kind: "inactive",
  });
});

test("Inactive user returns invalid in case of wrong password without any user object", async () => {
    dummyUser = {
        ...dummyUser,
        is_active: false
    }
  const isAnthenticated = await authenticate(
    dummyUserFinder,
    "test@gmail.com",
    "wrong-password",
  );
  expect(isAnthenticated).toEqual({
    kind: "invalid",
  });
});
