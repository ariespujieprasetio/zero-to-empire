import { z } from "zod";
export const vehicleKinds = [
  "bicycle",
  "scooter",
  "motorcycle",
  "car",
  "van",
] as const;
export type VehicleKind = (typeof vehicleKinds)[number];
export const homeKinds = ["townhouse", "apartment"] as const;
export type HomeKind = (typeof homeKinds)[number];
const condition = z.number().min(0).max(100);
const day = z.number().int().min(-1).max(1000000);
const resident = z.string().regex(/^resident-([0-9]|[12][0-9])$/);
const ownedHome = z.object({
  condition,
  supplies: z.number().int().min(0).max(30),
  lastRest: day,
  lastCare: day,
});
const vehicle = z.object({
  x: z.number().min(-28).max(98),
  z: z.number().min(-28).max(28),
  region: z.enum(["town", "harbor"]),
  heading: z.number().min(-Math.PI).max(Math.PI),
  fuel: condition,
  condition,
  distance: z.number().min(0).max(1e9),
});
export const progressionSchema = z.object({
  revision: z.number().int().min(0).max(100000),
  region: z.enum(["town", "harbor", "home"]),
  interior: z.enum(homeKinds).nullable(),
  visitedHarbor: z.boolean(),
  homes: z.object({
    townhouse: ownedHome.optional(),
    apartment: ownedHome.optional(),
  }),
  vehicles: z.object({
    bicycle: vehicle.optional(),
    scooter: vehicle.optional(),
    motorcycle: vehicle.optional(),
    car: vehicle.optional(),
    van: vehicle.optional(),
  }),
  driving: z.enum(vehicleKinds).nullable(),
  partner: z
    .object({ id: resident, since: day, married: z.boolean(), marriedDay: day })
    .nullable(),
  child: z.boolean(),
  familyDay: day,
  socialDays: z.record(resident, day),
});
export type Progression = z.infer<typeof progressionSchema>;
