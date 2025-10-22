/**
 * Downloads data as a file with the specified filename and MIME type
 * @param data The data to download (object for JSON or string for other formats)
 * @param filename The name to give the downloaded file
 * @param mimeType The MIME type of the file (defaults to "application/json")
 */
export function downloadFileInBrowser(
  data: any,
  filename: string,
  mimeType: string = "application/json",
): void {
  // For JSON data, convert to string if it's not already a string
  const blob = new Blob([data], { type: mimeType });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}
