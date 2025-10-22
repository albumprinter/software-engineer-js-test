import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { downloadFileInBrowser } from "./downloadFileInBrowser";

describe("downloadFileInBrowser", () => {
  // Mock elements and browser APIs
  const mockUrl = "blob:https://example.com/mock-blob";
  const mockLink = {
    href: "",
    download: "",
    click: vi.fn(),
  };

  beforeEach(() => {
    // Mock document.createElement
    document.createElement = vi.fn().mockImplementation(() => mockLink);

    // Mock URL.createObjectURL
    URL.createObjectURL = vi.fn().mockReturnValue(mockUrl);

    // Mock URL.revokeObjectURL
    URL.revokeObjectURL = vi.fn();

    // Mock Blob constructor
    global.Blob = vi.fn().mockImplementation((content, options) => ({
      content,
      options,
    }));
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("should create a blob with the correct content and MIME type", () => {
    const testData = "test data";
    const filename = "test.txt";
    const mimeType = "text/plain";

    downloadFileInBrowser(testData, filename, mimeType);

    expect(global.Blob).toHaveBeenCalledWith([testData], { type: mimeType });
  });

  it("should use default MIME type when not specified", () => {
    const testData = "test data";
    const filename = "test.json";

    downloadFileInBrowser(testData, filename);

    expect(global.Blob).toHaveBeenCalledWith([testData], {
      type: "application/json",
    });
  });

  it("should create object URL, download file, and then revoke URL", () => {
    const testData = "test data";
    const filename = "test.txt";

    downloadFileInBrowser(testData, filename);

    // Check if URL was created
    expect(URL.createObjectURL).toHaveBeenCalled();

    // Check if link was properly configured
    expect(mockLink.href).toBe(mockUrl);
    expect(mockLink.download).toBe(filename);
    expect(mockLink.click).toHaveBeenCalled();

    // Check if URL was revoked
    expect(URL.revokeObjectURL).toHaveBeenCalledWith(mockUrl);
  });

  it("should handle object data correctly", () => {
    const testObject = { key: "value" };
    const filename = "test.json";

    downloadFileInBrowser(testObject, filename);

    expect(global.Blob).toHaveBeenCalledWith([testObject], {
      type: "application/json",
    });
  });
});
