export const supportedUploadTypes = ["PDF GDDs", "DOCX specifications", "GitHub repositories", "ZIP builds"];

export function getUploadKind(fileName: string) {
  const extension = fileName.split(".").pop()?.toLowerCase();

  if (extension === "pdf") return "GDD";
  if (extension === "docx") return "Specification";
  if (extension === "zip") return "Build";
  return "Design source";
}
