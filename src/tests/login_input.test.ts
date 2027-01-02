import { expect ,test } from "vitest";
import {loginInputSchema} from "../auth/login-input.js";

test("Valid login inputs returns success true ", () => {
    const dummyUser = {
        user: "test",
        password: "testpass"
    }
    const parseResult = loginInputSchema.safeParse(dummyUser);
    expect(parseResult.success).toBe(true);
})

test("Invalid login inputs returns success false ", () => {
    const dummyUser = {
        user: "",
        password: "testpass"
    }
    const parseResult = loginInputSchema.safeParse(dummyUser);
    expect(parseResult.success).toBe(false);
})