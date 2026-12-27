import { describe, expect, it } from 'vitest';
import { findMissingItems, requiresValidity, requiresReferences } from '../../supabase/functions/generate-document/document-rules';
import { documentSections, documentBodyText, escapeDocumentHtml } from '@/lib/documentSections';
import { createDocumentPdf, documentDate } from '@/lib/documentPdf';
import type { ReportData, GeneratedReport, PsychologistInfo } from '@/types/psicodoc';

const data: ReportData = { id: 'test', type: 'relatorio', patientName: 'Pessoa Fictícia', solicitor: 'Solicitante', purpose: 'Informar acompanhamento à escola', demandDescription: 'Demanda', procedures: 'Entrevistas', analysis: 'Análise', conclusion: 'Conclusão', validity: '30 dias', references: 'Fonte fornecida', authorQualification: 'Especialista', city: 'São Paulo', date: '2026-12-27' };
const professional: PsychologistInfo = { name: 'Profissional Fictícia', crp: '06/12345', primaryColor: 'indigo', theme: 'light', plan: 'mensal' };
const doc: GeneratedReport = { title: 'RELATÓRIO PSICOLÓGICO', identification: 'Identificação', demand: 'Demanda', procedure: 'Entrevistas', analysis: 'Análise', conclusion: 'Conclusão', validity: '30 dias', references: 'Fonte fornecida' };

describe('Regras documentais', () => {
  it.each(['relatorio', 'laudo', 'atestado'] as const)('%s exige validade do profissional', type => {
    expect(requiresValidity(type)).toBe(true);
    expect(findMissingItems({ ...data, type, validity: '' }, professional)).toContain('Validade do conteúdo definida pelo profissional');
  });
  it.each(['laudo', 'parecer'] as const)('%s exige referências fornecidas', type => {
    expect(requiresReferences(type)).toBe(true);
    expect(findMissingItems({ ...data, type, references: '' }, professional)).toContain('Referências bibliográficas utilizadas');
  });
  it('relatório exige procedimento e não exige referências', () => {
    expect(findMissingItems({ ...data, procedures: '', references: '' }, professional)).toEqual(['Procedimentos']);
  });
  it('parecer exige competência no assunto e não procedimento', () => {
    expect(findMissingItems({ ...data, type: 'parecer', procedures: '', authorQualification: '' }, professional)).toEqual(['Titulação/competência no assunto']);
  });
  it('sinaliza finalidade genérica sem inventar nova finalidade', () => {
    expect(findMissingItems({ ...data, purpose: 'Para os devidos fins.' }, professional)).toContain('Finalidade genérica: especificar a razão da emissão');
  });
  it('declaração não exibe seções clínicas ou validade', () => {
    const sections = documentSections('declaracao', doc);
    expect(sections).toEqual([{ label: '', content: 'Identificação' }, { label: '', content: 'Conclusão' }]);
  });
  it('atestado permanece texto corrido com validade ao final', () => {
    expect(documentSections('atestado', doc)).toEqual([{ label: '', content: 'Identificação' }, { label: '', content: 'Conclusão' }, { label: '', content: 'Validade do conteúdo: 30 dias' }]);
  });
  it('relatório preserva ordem, validade e referências', () => {
    expect(documentSections('relatorio', doc).map(s => s.label)).toEqual(['1. Identificação', '2. Descrição da Demanda', '3. Procedimento', '4. Análise', '5. Conclusão', '', 'Referências Bibliográficas']);
  });
  it('parecer não recebe procedimento de avaliação', () => {
    expect(documentSections('parecer', doc).map(s => s.label)).toEqual(['1. Identificação', '2. Descrição da Demanda', '3. Análise', '4. Conclusão', 'Referências Bibliográficas']);
  });
  it('preserva itens ausentes no texto exportado', () => {
    expect(documentBodyText('relatorio', { ...doc, missingItems: 'CRP' })).toContain('[Itens ausentes para revisão]\nCRP');
  });
  it('não interpreta texto do profissional como HTML', () => {
    expect(escapeDocumentHtml('<script>"a" & b</script>')).toBe('&lt;script&gt;&quot;a&quot; &amp; b&lt;/script&gt;');
  });
  it('não desloca a data de emissão', () => {
    expect(documentDate('2026-12-27')).toBe('27 de dezembro de 2026');
  });
  it('numera todas as páginas de documento longo no formato fracionado', () => {
    const pdf = createDocumentPdf({ ...doc, analysis: 'Texto de análise fornecido. '.repeat(600) }, data, professional);
    const total = pdf.getNumberOfPages();
    expect(total).toBeGreaterThan(1);
    const content = pdf.output();
    for (let i = 1; i <= total; i++) expect(content).toContain(`(${i}/${total})`);
    expect(content).toContain('Fonte fornecida');
    expect(content).not.toContain('Lovable');
  });
});
