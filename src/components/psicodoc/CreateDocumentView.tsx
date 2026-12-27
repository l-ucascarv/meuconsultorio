import React from 'react';
import { DocumentType, ReportData, PrimaryColor, Patient } from '../../types/psicodoc';
import { COLOR_PALETTES, DOC_DEFINITIONS } from '../../constants/psicodoc';
import { Icons } from './Icons';
import { PatientSearchSelect } from './PatientSearchSelect';

interface CreateDocumentViewProps {
  reportData: ReportData;
  setReportData: React.Dispatch<React.SetStateAction<ReportData>>;
  patients: Patient[];
  primaryColor: PrimaryColor;
  onGenerate: () => void;
  onBack: () => void;
}

const TextField = ({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest">{label}</label>
    <input aria-label={label} type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="input-field" />
  </div>
);

const TextArea = ({ label, value, onChange, placeholder, rows = 3 }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; rows?: number }) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest">{label}</label>
    <textarea aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={rows} className="input-field resize-none" />
  </div>
);

const DateField = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest">{label}</label>
    <input aria-label={label} type="date" value={value} onChange={(e) => onChange(e.target.value)} className="input-field" />
  </div>
);

/** Renders type-specific fields per CFP 06/2019 */
const TypeSpecificFields: React.FC<{ reportData: ReportData; setReportData: React.Dispatch<React.SetStateAction<ReportData>> }> = ({ reportData, setReportData }) => {
  const update = (field: keyof ReportData) => (value: string) => setReportData(prev => ({ ...prev, [field]: value }));

  switch (reportData.type) {
    case 'relatorio':
      return (
        <>
          <TextField label="Solicitante / Demandante" value={reportData.solicitor} onChange={update('solicitor')} placeholder="Quem solicitou o relatório" />
          <TextField label="Finalidade" value={reportData.purpose} onChange={update('purpose')} placeholder="Para que será utilizado o relatório" />
          <TextArea label="Descrição da Demanda" value={reportData.demandDescription} onChange={update('demandDescription')} placeholder="Informações referentes à problemática apresentada, motivos, razões e expectativas" rows={4} />
          <TextArea label="Procedimentos Realizados" value={reportData.procedures} onChange={update('procedures')} placeholder="Recursos e instrumentos técnicos utilizados: nº de encontros, pessoas ouvidas, testes aplicados (com registro SATEPSI quando aplicável)" rows={4} />
          <TextArea label="Análise" value={reportData.analysis} onChange={update('analysis')} placeholder="Exposição descritiva fundamentada teoricamente, correlacionando os dados obtidos nos procedimentos" rows={5} />
          <TextArea label="Conclusão" value={reportData.conclusion} onChange={update('conclusion')} placeholder="Síntese dos resultados, encaminhamentos e indicações respondendo à demanda" rows={4} />
        </>
      );

    case 'atestado':
      return (
        <>
          <TextField label="Finalidade do Atestado" value={reportData.purpose} onChange={update('purpose')} placeholder="Para que fim está sendo emitido o atestado" />
          <TextArea label="Estado / Condição Psicológica" value={reportData.demandDescription} onChange={update('demandDescription')} placeholder="Descrição sintética do estado psicológico, condição ou situação (SEM diagnóstico completo)" rows={4} />
          <TextArea label="Conclusão / Afirmação" value={reportData.conclusion} onChange={update('conclusion')} placeholder="Afirmação objetiva sobre a condição atestada" rows={3} />
          <div className="grid grid-cols-2 gap-4">
            <DateField label="Acompanhamento – Início" value={reportData.periodStart || ''} onChange={update('periodStart')} />
            <DateField label="Acompanhamento – Fim" value={reportData.periodEnd || ''} onChange={update('periodEnd')} />
          </div>
          <p className="text-xs text-muted-foreground px-1">O atestado deve resultar de avaliação psicológica. Informe somente a condição fundamentada nos registros e necessária à finalidade. CID só pode ser incluído se fornecido, tecnicamente justificado e com autorização escrita da pessoa atendida.</p>
        </>
      );

    case 'laudo':
      return (
        <>
          <TextField label="Solicitante / Demandante" value={reportData.solicitor} onChange={update('solicitor')} placeholder="Quem solicitou a avaliação pericial" />
          <TextField label="Finalidade da Avaliação" value={reportData.purpose} onChange={update('purpose')} placeholder="Razão específica da avaliação psicológica" />
          <TextArea label="Quesitos a Responder" value={reportData.specificQuestion || ''} onChange={update('specificQuestion')} placeholder="Liste os quesitos formulados pelo solicitante, se houver" rows={3} />
          <TextArea label="Descrição da Demanda Pericial" value={reportData.demandDescription} onChange={update('demandDescription')} placeholder="Descreva o contexto e a problemática da avaliação pericial" rows={4} />
          <TextArea label="Procedimentos Detalhados" value={reportData.procedures} onChange={update('procedures')} placeholder="Descrição detalhada: testes (com registro SATEPSI), entrevistas, observações, número de sessões e datas" rows={5} />
          <TextArea label="Análise Técnica" value={reportData.analysis} onChange={update('analysis')} placeholder="Exposição fundamentada com rigor técnico, referenciando teorias e autores, correlacionando todos os dados obtidos" rows={5} />
          <TextArea label="Conclusão" value={reportData.conclusion} onChange={update('conclusion')} placeholder="Resposta objetiva aos quesitos (quando houver), parecer técnico fundamentado, prognóstico quando pertinente" rows={4} />
        </>
      );

    case 'parecer':
      return (
        <>
          <TextField label="Solicitante" value={reportData.solicitor} onChange={update('solicitor')} placeholder="Quem solicitou o parecer" />
          <TextField label="Finalidade" value={reportData.purpose} onChange={update('purpose')} placeholder="Razão específica da solicitação do parecer" />
          <TextField label="Titulação / Competência do Autor" value={reportData.authorQualification || ''} onChange={update('authorQualification')} placeholder="Formação e competência no assunto do parecer" />
          <TextField label="Questão Focal" value={reportData.specificQuestion || ''} onChange={update('specificQuestion')} placeholder="Qual a questão específica a ser respondida?" />
          <TextArea label="Exposição de Motivos" value={reportData.demandDescription} onChange={update('demandDescription')} placeholder="Apresentação da questão focal que motivou o parecer e seu contexto" rows={4} />
          <TextArea label="Análise Fundamentada" value={reportData.analysis} onChange={update('analysis')} placeholder="Discussão fundamentada do tema com referencial teórico-científico, indicando procedimentos adotados" rows={5} />
          <TextArea label="Conclusão / Resposta" value={reportData.conclusion} onChange={update('conclusion')} placeholder="Resposta DIRETA e OBJETIVA à questão formulada, com posicionamento técnico" rows={4} />
          <p className="text-xs text-muted-foreground px-1">O parecer responde a uma questão técnica e não é resultado de avaliação psicológica ou intervenção. Deve apresentar fundamentação e referências.</p>
        </>
      );

    case 'declaracao':
      return (
        <>
          <TextField label="Finalidade" value={reportData.purpose} onChange={update('purpose')} placeholder="Para que fim está sendo emitida a declaração" />
          <TextArea label="Informações Objetivas Declaradas" value={reportData.demandDescription} onChange={update('demandDescription')} placeholder="Registre APENAS informações objetivas: comparecimento, horários de atendimento, número de sessões realizadas, período de acompanhamento" rows={4} />
          <div className="grid grid-cols-2 gap-4">
            <DateField label="Período – Início" value={reportData.periodStart || ''} onChange={update('periodStart')} />
            <DateField label="Período – Fim" value={reportData.periodEnd || ''} onChange={update('periodEnd')} />
          </div>
          <p className="text-[10px] text-muted-foreground italic px-1">
            Conforme CFP 06/2019, Art. 9º: a declaração não pode conter sintomas, situações ou estados psicológicos. Apenas dados objetivos de comparecimento, acompanhamento, dias e horários.
          </p>
        </>
      );

    default:
      return null;
  }
};

export const CreateDocumentView: React.FC<CreateDocumentViewProps> = ({
  reportData,
  setReportData,
  patients,
  primaryColor,
  onGenerate,
  onBack,
}) => {
  const palette = COLOR_PALETTES[primaryColor];
  const docTypes: DocumentType[] = ['relatorio', 'atestado', 'laudo', 'parecer', 'declaracao'];

  const handlePatientSelect = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    if (patient) {
      setReportData(prev => ({ ...prev, patientId: patient.id, patientName: patient.name }));
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-4 page-enter">
      {/* Header */}
      <header className="flex items-center gap-4 px-2">
        <button onClick={onBack} className="p-2 rounded-xl bg-muted active-touch">
          <Icons.ArrowLeft />
        </button>
        <h2 className="text-2xl md:text-3xl font-black">Novo Documento</h2>
      </header>

      {/* Document Type Selection */}
      <div className="space-y-3">
        <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest">Tipo de Documento</label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {docTypes.map((type) => (
            <button
              key={type}
              onClick={() => setReportData(prev => ({ ...prev, type }))}
              className={`p-4 rounded-xl border-2 text-left transition-all active-touch ${
                reportData.type === type ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
              }`}
              style={reportData.type === type ? { borderColor: palette.hex, background: `${palette.hex}10` } : {}}
            >
              <p className="font-black text-sm">{DOC_DEFINITIONS[type].label}</p>
              <p className="text-[10px] text-muted-foreground mt-1">{DOC_DEFINITIONS[type].description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Patient Selection */}
      {patients.length > 0 && (
        <div className="space-y-3">
          <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest">Selecionar Paciente</label>
          <PatientSearchSelect
            patients={patients}
            selectedPatient={reportData.patientId || ''}
            onSelect={(id) => handlePatientSelect(id)}
            palette={palette}
            placeholder="Buscar paciente..."
            allowEmpty
            emptyLabel="Digitar manualmente"
          />
        </div>
      )}

      {/* Patient Name (always shown) */}
      <TextField
        label="Nome do Paciente / Interessado"
        value={reportData.patientName}
        onChange={(v) => setReportData(prev => ({ ...prev, patientName: v }))}
        placeholder="Nome completo"
      />

      {/* Type-specific fields */}
      <div className="space-y-4">
        <TypeSpecificFields reportData={reportData} setReportData={setReportData} />
        {['relatorio', 'atestado', 'laudo'].includes(reportData.type) && (
          <TextArea label="Validade do Conteúdo" value={reportData.validity || ''}
            onChange={(v) => setReportData(prev => ({ ...prev, validity: v }))}
            placeholder="Prazo ou condição de validade definido por você, considerando a finalidade e o contexto; não há prazo padrão" />
        )}
        {['relatorio', 'laudo', 'parecer'].includes(reportData.type) && (
          <TextArea label={reportData.type === 'relatorio' ? 'Referências Bibliográficas (se utilizadas)' : 'Referências Bibliográficas'}
            value={reportData.references || ''} onChange={(v) => setReportData(prev => ({ ...prev, references: v }))}
            placeholder="Informe somente as fontes efetivamente utilizadas; referências não serão inventadas" />
        )}
      </div>

      <aside className="rounded-xl border border-border bg-muted/40 p-4 text-xs text-muted-foreground space-y-2">
        <p className="font-bold text-foreground">Revisão profissional antes da emissão</p>
        <p>O texto será organizado conforme a modalidade, preservando o conteúdo informado. Confira finalidade, fundamentação, sigilo, validade e itens ausentes antes de assinar.</p>
        <p>Para relatório e laudo, realize a entrevista devolutiva e registre a entrega. Documentos físicos exigem páginas numeradas, rubricas até a penúltima página e assinatura na última.</p>
        <a className="text-primary underline" href="https://site.cfp.org.br/wp-content/uploads/2025/11/Manual_Orientativo.pdf" target="_blank" rel="noopener noreferrer">Consultar manual oficial do CFP (2025)</a>
      </aside>

      {/* City and Date (always shown) */}
      <div className="grid grid-cols-2 gap-4">
        <TextField label="Cidade" value={reportData.city} onChange={(v) => setReportData(prev => ({ ...prev, city: v }))} placeholder="Cidade" />
        <DateField label="Data" value={reportData.date} onChange={(v) => setReportData(prev => ({ ...prev, date: v }))} />
      </div>

      {/* Generate Button */}
      <button onClick={onGenerate} className="btn-primary w-full flex items-center justify-center gap-3" style={{ background: palette.hex }}>
        <Icons.Brain />
        <span>Gerar Documento com IA</span>
      </button>
    </div>
  );
};

export default CreateDocumentView;
