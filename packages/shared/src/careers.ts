import { z } from "zod";
export const professionSchema = z.enum([
  "barista",
  "warehouse",
  "sales",
  "cashier",
]);
export type Profession = z.infer<typeof professionSchema>;
const progress = z.object({
  shifts: z.number().int().min(0).max(10000),
  mastery: z.number().int().min(0).max(10000),
  strikes: z.number().int().min(0).max(2),
});
export const careersSchema = z.object({
  serial: z.number().int().min(0).max(10000),
  employed: professionSchema.nullable(),
  progress: z.object({
    barista: progress,
    warehouse: progress,
    sales: progress,
    cashier: progress,
  }),
  active: z
    .object({
      profession: professionSchema,
      id: z.number().int().min(1).max(10000),
      step: z.number().int().min(0).max(3),
      mistakes: z.number().int().min(0).max(3),
      automatic: z.boolean(),
    })
    .nullable(),
  last: z
    .object({
      profession: professionSchema,
      wage: z.number().int().min(0).max(1e9),
      correct: z.number().int().min(0).max(3),
      dismissed: z.boolean(),
    })
    .nullable(),
});
