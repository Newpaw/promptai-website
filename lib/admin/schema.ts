import { z } from "zod";

export const adminLoginSchema = z.object({
  username: z.string().min(1).max(120),
  password: z.string().min(1).max(300)
});

export const adminCredentialsUpdateSchema = z.object({
  currentPassword: z.string().min(1).max(300),
  username: z.string().min(2).max(120),
  newPassword: z.string().min(12).max(300)
});
