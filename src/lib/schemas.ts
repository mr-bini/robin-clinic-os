import { z } from "zod";

export const RegisterPatientSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: z.string().min(6, "Valid phone number is required"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  age: z.string().min(1, "Age is required"),
});
