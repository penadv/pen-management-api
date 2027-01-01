import * as z from "zod";

export const loginInputSchema = z.object({
    user: z.string().min(1, "User field should not be blank"),
    password: z.string().min(1, "Password field should not be blank")
});