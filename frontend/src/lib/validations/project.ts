import { z } from 'zod';

export const createProjectSchema = z.object({
  projectName: z.string().trim().min(2, 'Project name is required'),
  clientId: z.string().trim().min(1, 'Client is required'),
  projectType: z.string().trim().min(1, 'Project type is required'),
  projectDescription: z.string().trim(),
  projectPriority: z.string().trim().min(1, 'Priority is required'),
  projectStatus: z.string().trim().min(1, 'Status is required'),
  startDate: z.string().trim(),
  deadline: z.string().trim(),
  projectValue: z.string().trim(),
  estimatedCost: z.string().trim(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
