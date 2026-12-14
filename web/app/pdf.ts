import type { Lesson } from "./study";
export async function readPDF(file: File): Promise<Lesson> {
  if (file.size > 15 * 1024 * 1024) throw Error("Choose a PDF under 15 MB.");
  const pdf = await import("pdfjs-dist");
  pdf.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const data = await file.arrayBuffer();
  const task = pdf.getDocument({ data });
  try {
    const doc = await task.promise;
    if (doc.numPages > 300)
      throw Error("Choose a document with 300 pages or fewer.");
    const pages: string[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      pages.push(
        content.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" ")
          .trim(),
      );
      page.cleanup();
    }
    if (!pages.some(Boolean))
      throw Error(
        "No readable text. Please choose a text PDF instead of a scan.",
      );
    return {
      id: "pdf",
      title: file.name,
      level: "Local PDF · This tab only",
      pages,
    };
  } finally {
    await task.destroy();
  }
}
