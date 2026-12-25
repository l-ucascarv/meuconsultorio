import type { DocumentType, GeneratedReport } from '@/types/psicodoc';

export function documentSections(type: DocumentType, doc: GeneratedReport) {
  const continuous = type === 'atestado' || type === 'declaracao';
  const items = continuous
    ? [{ label: '', content: doc.identification }, { label: '', content: doc.conclusion }]
    : [
        { label: 'Identificação', content: doc.identification },
        { label: 'Descrição da Demanda', content: doc.demand },
        ...(['relatorio', 'laudo'].includes(type) ? [{ label: 'Procedimento', content: doc.procedure }] : []),
        { label: 'Análise', content: doc.analysis },
        { label: 'Conclusão', content: doc.conclusion },
      ];
  const sections = items.filter(item => item.content?.trim()).map((item, i) => ({
    label: continuous ? '' : `${i + 1}. ${item.label}`, content: item.content || '',
  }));
  if (doc.validity?.trim() && ['atestado', 'relatorio', 'laudo'].includes(type)) {
    sections.push({ label: '', content: `Validade do conteúdo: ${doc.validity}` });
  }
  if (doc.references?.trim() && !continuous) sections.push({ label: 'Referências Bibliográficas', content: doc.references });
  return sections;
}

export function documentBodyText(type: DocumentType, doc: GeneratedReport) {
  return documentSections(type, doc).map(section => [section.label, section.content].filter(Boolean).join('\n')).join('\n\n')
    + (doc.missingItems?.trim() ? `\n\n[Itens ausentes para revisão]\n${doc.missingItems}` : '');
}

export function escapeDocumentHtml(value: string = '') {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
}