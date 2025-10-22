import { describe, expect, it } from "vitest";
import { validatePrintDescriptionStructure } from "./validatePrintDescriptionStructure";

describe("validatePrintDescriptionStructure", () => {
  it("should validate a correct print description", () => {
    const validInput = {
      canvas: {
        width: 1000,
        height: 800,
        photo: {
          id: "photo1",
          src: "data:image/jpeg;base64,/9j/4AAQSkZJRg==",
          width: 500,
          height: 400,
          x: 50,
          y: 75,
        },
      },
    };

    const result = validatePrintDescriptionStructure(validInput);
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it("should invalidate incorrect print description", () => {
    const invalidInput = {
      canvas: {
        width: "1000", // should be number
        height: 800,
        photo: {
          id: "photo1",
          src: "data:image/jpeg;base64,/9j/4AAQSkZJRg==",
          width: 500,
          height: 400,
          x: 50,
          y: 75,
        },
      },
    };

    const result = validatePrintDescriptionStructure(invalidInput);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("width");
  });
});
