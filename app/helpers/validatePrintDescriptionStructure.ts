import { z } from "zod";
import { TPrintDescription } from "@/types";

// Define Zod schema for TPrintDescription
const TPrintDescriptionSchema = z.object({
  canvas: z.object({
    width: z.number(),
    height: z.number(),
    photo: z
      .object({
        id: z.string(),
        src: z.string(),
        width: z.number(),
        height: z.number(),
        x: z.number(),
        y: z.number(),
      })
      .nullable(),
  }),
});

/**
 * Validates if the provided data has a valid TPrintDescription structure using Zod
 * @param data Object to validate
 * @returns An object with validation result and optional error message
 */
export function validatePrintDescriptionStructure(data: unknown): {
  valid: boolean;
  error?: string;
} {
  const result = TPrintDescriptionSchema.safeParse(data);

  if (!result.success) {
    // Extract the first error message for simplicity
    const formattedError = result.error.issues[0];
    return {
      valid: false,
      error: `${formattedError.path.join(".")}: ${formattedError.message}`,
    };
  }

  return { valid: true };
}
