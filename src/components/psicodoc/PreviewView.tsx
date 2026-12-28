import React, { useState, useRef } from 'react';
import { GeneratedReport, PsychologistInfo, ReportData } from '../../types/psicodoc';
import { COLOR_PALETTES, DOC_DEFINITIONS } from '../../constants/psicodoc';
import { Icons } from './Icons';
import { toast } from 'sonner';
import { documentSections, documentBodyText, escapeDocumentHtml } from '@/lib/documentSections';
import { createDocumentPdf, documentDate, downloadDocumentBlob } from '@/lib/documentPdf';

interface PreviewViewProps {
  generatedDoc: GeneratedReport;
  reportData: ReportData;
  psychoInfo: PsychologistInfo;
  onBack: () => void;
  onSave: () => void;
}

export const PreviewView: React.FC<PreviewViewProps> = ({
  generatedDoc,
  reportData,
  psychoInfo,
  onBack,
  onSave,
}) => {
  const palette = COLOR_PALETTES[psychoInfo.primaryColor];
  const documentRef = useRef<HTMLDivElement>(null);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  const handlePrint = () => {
    setShowPrintModal(false);
    setTimeout(() => {
      window.print();
    }, 300);
  };

  const handleDownloadTxt = () => {
    const content = generateTextContent();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    downloadDocumentBlob(blob, `${DOC_DEFINITIONS[reportData.type].label} - ${reportData.patientName}.txt`);
    toast.success('Documento baixado com sucesso!');
    setShowSaveModal(false);
  };

  const handleDownloadHtml = () => {
    if (!documentRef.current) return;
    
    const esc = escapeDocumentHtml;
    const htmlContent = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(generatedDoc.title || DOC_DEFINITIONS[reportData.type].label)}</title>
  <style>
    /* Formatação ABNT (NBR 14724) */
    @page { size: A4; margin: 3cm 2cm 2cm 3cm; }
    body {
      font-family: 'Times New Roman', Times, serif;
      font-size: 12pt;
      line-height: 1.5;
      color: #000;
      background: #fff;
      max-width: 16cm;
      margin: 3cm auto 2cm auto;
      padding: 0;
      text-align: justify;
    }
    h1 {
      text-align: center;
      font-size: 12pt;
      font-weight: bold;
      text-transform: uppercase;
      margin: 0 0 24pt 0;
      line-height: 1.5;
    }
    h2 {
      font-size: 12pt;
      font-weight: bold;
      text-transform: uppercase;
      text-align: left;
      margin: 18pt 0 12pt 0;
    }
    .content {
      white-space: pre-wrap;
      text-align: justify;
      text-indent: 1.25cm;
      line-height: 1.5;
      margin: 0 0 12pt 0;
    }
    .footer { margin-top: 36pt; text-align: center; }
    .footer p { margin: 0; line-height: 1.5; }
    .signature { width: 7cm; border-top: 1px solid #000; margin: 48pt auto 6pt; }
    @media print { body { margin: 0; padding: 0; max-width: none; } }
  </style>
</head>
<body>
  <h1>${esc(generatedDoc.title || DOC_DEFINITIONS[reportData.type].label)}</h1>
  
  
  ${documentSections(reportData.type, generatedDoc).map(section => `${section.label ? `<h2>${esc(section.label)}</h2>` : ''}<div class="content">${esc(section.content)}</div>`).join('\n')}
  ${generatedDoc.missingItems?.trim() ? `<h2>[Itens ausentes para revisão]</h2><div class="content">${esc(generatedDoc.missingItems)}</div>` : ''}

  <div class="footer">
    <p>${esc(reportData.city)}, ${documentDate(reportData.date)}</p>
    <div class="signature"></div>
    <p><strong>${esc(psychoInfo.name)}</strong></p>
    <p>${esc(psychoInfo.specialty || '')}</p>
    <p>CRP: ${esc(psychoInfo.crp)}</p>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    downloadDocumentBlob(blob, `${DOC_DEFINITIONS[reportData.type].label} - ${reportData.patientName}.html`);
    toast.success('Documento HTML baixado!');
    setShowSaveModal(false);
  };

  const generateTextContent = () => [
    generatedDoc.title || DOC_DEFINITIONS[reportData.type].label,
    documentBodyText(reportData.type, generatedDoc),
    `${reportData.city}, ${documentDate(reportData.date)}`,
    psychoInfo.name, psychoInfo.specialty || '', `CRP: ${psychoInfo.crp}`,
  ].filter(Boolean).join('\n\n');

  const handleDownloadPdf = () => {
    try {
      const pdf = createDocumentPdf(generatedDoc, reportData, psychoInfo);
      downloadDocumentBlob(pdf.output('blob'), `${DOC_DEFINITIONS[reportData.type].label} - ${reportData.patientName}.pdf`);
      setShowSaveModal(false);
      toast.success('Documento PDF baixado!');
    } catch { toast.error('Não foi possível preparar o PDF. Tente novamente.'); }
  };

  const handleCopyToClipboard = async () => {
    const content = generateTextContent();
    try {
      await navigator.clipboard.writeText(content);
      toast.success('Documento copiado para a área de transferência!');
      setShowShareModal(false);
    } catch {
      toast.error('Erro ao copiar documento');
    }
  };

  const handleSaveAndClose = () => {
    onSave();
    toast.success('Documento salvo no histórico!');
  };

  return (
    <div className="max-w-4xl mx-auto py-4 page-enter overflow-x-hidden">
      {/* Action Bar */}
      <div className="no-print flex items-center justify-between gap-4 mb-6 px-2">
        <button 
          onClick={onBack}
          aria-label="Voltar para edição" className="icon-button bg-muted active-touch"
        >
          <Icons.ArrowLeft />
        </button>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowShareModal(true)}
            aria-label="Compartilhar documento" className="icon-button bg-muted active-touch flex items-center gap-2"
            title="Compartilhar"
          >
            <Icons.Share />
          </button>
          
          <button
            onClick={() => setShowPrintModal(true)}
            aria-label="Imprimir documento" className="icon-button bg-muted active-touch flex items-center gap-2"
          >
            <Icons.Printer />
            <span className="hidden md:inline font-bold text-sm">Imprimir</span>
          </button>
          
          <button
            onClick={() => setShowSaveModal(true)}
            aria-label="Baixar documento" className="icon-button bg-muted active-touch flex items-center gap-2"
          >
            <Icons.Download />
            <span className="hidden md:inline font-bold text-sm">Baixar</span>
          </button>
          
          <button
            onClick={handleSaveAndClose}
            aria-label="Salvar documento" className="icon-button px-3 rounded-xl text-white active-touch flex items-center gap-2"
            style={{ background: palette.hex }}
          >
            <Icons.Check />
            <span className="hidden md:inline font-bold text-sm">Salvar</span>
          </button>
        </div>
      </div>

      {/* Document Preview */}
      <div 
        ref={documentRef}
        className="print-document bg-white text-black rounded-2xl shadow-elevation-lg border border-border p-4 sm:p-6 md:p-12" style={{ fontFamily: '"Times New Roman", Times, serif', fontSize: '12pt', lineHeight: 1.5 }}
      >
        {/* Header */}
        <div className="text-center mb-8 border-b border-border pb-8">
          <h1 className="text-base font-bold uppercase mb-2">
            {generatedDoc.title || DOC_DEFINITIONS[reportData.type].label}
          </h1>
        </div>

        {/* Content Sections */}
        <div className="space-y-6 text-justify">
          {documentSections(reportData.type, generatedDoc).map((section, i) => (
            <section key={i}>
              {section.label && <h2 className="font-bold uppercase mb-3">{section.label}</h2>}
              <div className="whitespace-pre-wrap">{section.content}</div>
            </section>
          ))}

          {generatedDoc.missingItems && generatedDoc.missingItems.trim() && (
            <section className="mt-6 p-4 border border-dashed border-amber-500/60 rounded-xl bg-amber-50/40">
              <h2 className="font-black uppercase text-xs tracking-widest text-amber-700 mb-3">
                [Itens ausentes para revisão]
              </h2>
              <div className="whitespace-pre-wrap text-sm">{generatedDoc.missingItems}</div>
            </section>
          )}
        </div>

        {/* Footer / Signature */}
        <div className="mt-12 pt-8 border-t border-border text-center">
          <p className="text-sm mb-2">
            {reportData.city}, {documentDate(reportData.date)}
          </p>
          
          <div className="mt-8 inline-block">
            <div className="border-t border-foreground w-64 mx-auto mb-2" />
            <p className="font-bold">{psychoInfo.name}</p>
            <p className="text-sm text-muted-foreground">{psychoInfo.specialty}</p>
            <p className="text-sm text-muted-foreground">CRP: {psychoInfo.crp}</p>
          </div>
        </div>
      </div>

      {/* Download Options Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4 pb-20 md:pb-4">
          <div className="bg-card rounded-t-3xl md:rounded-3xl w-full max-w-md p-6 animate-slide-up max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black">Baixar Documento</h3>
              <button 
                onClick={() => setShowSaveModal(false)}
                className="p-2 rounded-full hover:bg-muted"
              >
                <Icons.X />
              </button>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleDownloadTxt}
                className="w-full p-4 rounded-xl border-2 border-border hover:border-primary/50 flex items-center gap-4 active-touch transition-all"
              >
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: `${palette.hex}15`, color: palette.hex }}
                >
                  <Icons.FileText />
                </div>
                <div className="text-left">
                  <p className="font-black">Texto (.txt)</p>
                  <p className="text-xs text-muted-foreground">Formato simples, compatível com qualquer editor</p>
                </div>
              </button>

              <button
                onClick={handleDownloadHtml}
                className="w-full p-4 rounded-xl border-2 border-border hover:border-primary/50 flex items-center gap-4 active-touch transition-all"
              >
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: `${palette.hex}15`, color: palette.hex }}
                >
                  <Icons.File />
                </div>
                <div className="text-left">
                  <p className="font-black">HTML Formatado</p>
                  <p className="text-xs text-muted-foreground">Com formatação profissional, pronto para impressão</p>
                </div>
              </button>

              <button
                onClick={handleDownloadPdf}
                className="w-full p-4 rounded-xl border-2 border-border hover:border-primary/50 flex items-center gap-4 active-touch transition-all"
              >
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: `${palette.hex}15`, color: palette.hex }}
                >
                  <Icons.Printer />
                </div>
                <div className="text-left">
                  <p className="font-black">PDF (.pdf)</p>
                  <p className="text-xs text-muted-foreground">Arquivo A4 com numeração de páginas e notas bibliográficas</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Print Confirmation Modal */}
      {showPrintModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-3xl w-full max-w-sm p-6 animate-slide-up">
            <div className="flex items-center justify-center w-16 h-16 rounded-full mx-auto mb-4" style={{ background: `${palette.hex}15` }}>
              <div style={{ color: palette.hex }}>
                <Icons.Printer />
              </div>
            </div>
            <h3 className="text-xl font-black text-center mb-2">Imprimir Documento</h3>
            <p className="text-sm text-muted-foreground text-center mb-6">
              Para salvar como PDF, selecione "Salvar como PDF" nas opções de destino da impressora.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowPrintModal(false)}
                className="flex-1 py-3 rounded-xl font-bold bg-muted active-touch"
              >
                Cancelar
              </button>
              <button
                onClick={handlePrint}
                className="flex-1 py-3 rounded-xl font-bold text-white active-touch"
                style={{ background: palette.hex }}
              >
                Imprimir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4 pb-20 md:pb-4">
          <div className="bg-card rounded-t-3xl md:rounded-3xl w-full max-w-md p-6 animate-slide-up max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black">Compartilhar</h3>
              <button 
                onClick={() => setShowShareModal(false)}
                className="p-2 rounded-full hover:bg-muted"
              >
                <Icons.X />
              </button>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleCopyToClipboard}
                className="w-full p-4 rounded-xl border-2 border-border hover:border-primary/50 flex items-center gap-4 active-touch transition-all"
              >
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: `${palette.hex}15`, color: palette.hex }}
                >
                  <Icons.Copy />
                </div>
                <div className="text-left">
                  <p className="font-black">Copiar Texto</p>
                  <p className="text-xs text-muted-foreground">Copiar conteúdo para área de transferência</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PreviewView;