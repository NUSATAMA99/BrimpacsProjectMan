import { z } from 'zod';

export const createUserSchema = z.object({
  email: z.string().trim().email('Valid email address is required'),
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters'),
  roleKey: z.string().trim().min(1, 'Role is required'),
  departmentId: z.string().trim(),
  status: z.string().trim().min(1, 'Status is required'),
  phone: z.string().trim(),
});

export const updateUserSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').optional(),
  roleKey: z.string().trim().min(1, 'Role is required').optional(),
  departmentId: z.string().trim().optional(),
  status: z.string().trim().min(1, 'Status is required').optional(),
  phone: z.string().trim().optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
