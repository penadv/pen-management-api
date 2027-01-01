import * as z from "zod";

export const loginInputSchema = z.object({
    user: z.string().min(1, "This field should not be blank"),
    password: z.string().min(1, "This field should not be blank")
});