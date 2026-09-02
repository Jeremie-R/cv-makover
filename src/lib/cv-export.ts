import { cvPlainText, type CvData } from "./cv-data";

const A4 = { w: 210, h: 297 };

/**
 * Renders each A4 page node to a 300-DPI-ish image, then adds an invisible
 * selectable text layer so the exported PDF stays machine (ATS) readable.
 */
export async function exportCvToPdf(
  pages: (HTMLDivElement | null)[],
  cv: CvData,
  fileName = "Jeremie_Roberrini_CV_2026.pdf",
) {
  const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
    import("jspdf"),
    import("html2canvas-pro"),
  ]);

  const nodes = pages.filter((p): p is HTMLDivElement => Boolean(p));
  if (nodes.length === 0) throw new Error("Nothing to export");

  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]!;
    const canvas = await html2canvas(node, {
      scale: 3,
      backgroundColor: "#F1F0EC",
      useCORS: true,
      logging: false,
    });
    if (i > 0) pdf.addPage();
    pdf.addImage(
      canvas.toDataURL("image/jpeg", 0.94),
      "JPEG",
      0,
      0,
      A4.w,
      A4.h,
      undefined,
      "FAST",
    );
  }

  // Invisible text layer on the first page: keeps the CV parseable by ATS.
  pdf.setPage(1);
  pdf.setTextColor(241, 240, 236);
  pdf.setFontSize(1);
  const lines = pdf.splitTextToSize(cvPlainText(cv).replace(/\s+/g, " "), A4.w - 10);
  pdf.text(lines, 5, 5, { renderingMode: "invisible" as never });

  pdf.save(fileName);
}
