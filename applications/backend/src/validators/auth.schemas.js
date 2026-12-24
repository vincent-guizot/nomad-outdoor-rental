const { z } = require("../common/validation/validate");

const registerBody = z
  .object({
    name: z.string().trim().min(2, { error: "Enter your full name" }).max(80),
    email: z
      .email({ error: "Enter a valid email address" })
      .trim()
      .toLowerCase(),
    password: z
      .string()
      .min(8, { error: "Use at least 8 characters" })
      .max(128),
    confirmPassword: z.string().optional(),
    acceptTerms: z.boolean().optional(),
  })
  .refine(
    (v) => v.confirmPassword === undefined || v.confirmPassword === v.password,
    {
      path: ["confirmPassword"],
      error: "Passwords do not match",
    },
  )
  .refine((v) => v.acceptTerms !== false, {
    path: ["acceptTerms"],
    error: "Please accept the terms to continue",
  });

const loginBody = z.object({
  email: z.string().trim().min(1, { error: "Enter your email" }),
  password: z.string().min(1, { error: "Enter your password" }),
});

const updateMeBody = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  avatar: z.string().max(300).nullable().optional(),
});

const refreshBody = z.object({ refreshToken: z.string().min(1).max(1024) });
const logoutBody = z.object({
  refreshToken: z.string().min(1).max(1024).optional(),
});

module.exports = {
  refreshBody,
  logoutBody,
  registerBody,
  loginBody,
  updateMeBody,
};
