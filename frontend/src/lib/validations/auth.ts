import { z } from 'zod';

export const requestOtpSchema = z.object({
  email: z.string().trim().email('Valid email address is required'),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().email('Valid email address is required'),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'OTP must be a 6-digit number'),
});

export type RequestOtpInput = z.infer<typeof requestOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
