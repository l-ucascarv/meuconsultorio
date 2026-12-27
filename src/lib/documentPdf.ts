import { jsPDF } from 'jspdf';
import type { GeneratedReport, ReportData, PsychologistInfo } from '@/types/psicodoc';
import { documentSections } from './documentSections';

export function documentDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function createDocumentPdf(doc: GeneratedReport, data: ReportData, professional: PsychologistInfo) {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const left = 30, width = 160, bottom = 277;
  let y = 30;
  const ensure = (height: number) => { if (y + height > bottom) { pdf.addPage(); y = 30; } };
  const text = (value: string, bold = false, size = 12) => {
    pdf.setFont('times', bold ? 'bold' : 'normal'); pdf.setFontSize(size);
    const leading = size * 0.3528 * 1.5;
    for (const paragraph of value.split('\n')) {
      const indent = !bold && size === 12 ? 12.5 : 0;
      const words = paragraph.split(/\s+/).filter(Boolean);
      if (!words.length) { ensure(leading); y += leading; continue; }
      let first = true;
      while (words.length) {
        const available = width - (first ? indent : 0);
        let line = words.shift()!;
        while (words.length && pdf.getTextWidth(`${line} ${words[0]}`) <= available) line += ` ${words.shift()}`;
        const wrapped: string[] = pdf.splitTextToSize(line, available);
        for (const part of wrapped) {
          ensure(leading);
          pdf.text(part, left + (first ? indent : 0), y, { align: words.length && !bold ? 'justify' : 'left', maxWidth: available });
          y += leading;
          first = false;
        }
      }
    }
    y += 4;
  };
  pdf.setFont('times', 'bold'); pdf.setFontSize(12);
  const titleLines: string[] = pdf.splitTextToSize(doc.title, width);
  pdf.text(titleLines, 110, y, { align: 'center' }); y += titleLines.length * 6.35 + 8;
  const sections = documentSections(data.type, doc);
  const references = sections.filter(s => s.label === 'Referências Bibliográficas');
  for (const section of sections.filter(s => s.label !== 'Referências Bibliográficas')) {
    if (section.label) { ensure(20); text(section.label, true); }
    text(section.content);
  }
  ensure(48);
  text(`${data.city}, ${documentDate(data.date)}`);
  y += 12; pdf.line(65, y, 155, y); y += 6;
  text(professional.name, true); text(`CRP: ${professional.crp}`);
  if (professional.specialty) text(professional.specialty);
  text('Espaço para carimbo e assinatura', false, 10);
  for (const ref of references) {
    pdf.setFont('times', 'normal'); pdf.setFontSize(10);
    const lines: string[] = pdf.splitTextToSize(ref.content, width);
    const height = (lines.length + 2) * 5.3;
    ensure(height);
    if (height < 210) y = Math.max(y, bottom - height);
    pdf.line(left, y, left + 55, y); y += 6;
    text('Referências Bibliográficas — notas bibliográficas', true, 10);
    text(ref.content, false, 10);
  }
  if (doc.missingItems?.trim()) { ensure(25); text('[Itens ausentes para revisão]', true); text(doc.missingItems); }
  const total = pdf.getNumberOfPages();
  if (total > 1) for (let page = 1; page <= total; page++) {
    pdf.setPage(page); pdf.setFont('times', 'normal'); pdf.setFontSize(10);
    pdf.text(`${page}/${total}`, 190, 287, { align: 'right' });
  }
  return pdf;
}

export function downloadDocumentBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a'); link.href = url; link.download = filename;
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
