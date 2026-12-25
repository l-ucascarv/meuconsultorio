// CFP 06/2019 and Manual Orientativo CFP (2025), sections 4 and document models.
export type DocumentKind = 'relatorio' | 'atestado' | 'laudo' | 'parecer' | 'declaracao';
export const requiresValidity = (type: DocumentKind) => ['relatorio', 'atestado', 'laudo'].includes(type);
export const requiresReferences = (type: DocumentKind) => ['laudo', 'parecer'].includes(type);

export const CURRENT_DOCUMENT_GUIDELINES = `BASE NORMATIVA VERIFICADA: Resolução CFP nº 06/2019; Manual Orientativo de Registro e Elaboração de Documentos Psicológicos (CFP, 2025); Resolução CFP nº 31/2022 para avaliação psicológica.
O manual é orientativo e não substitui a resolução. Não alegue certificação automática de conformidade.
RELATÓRIO: identificação, descrição da demanda, procedimento, análise e conclusão. Procedimento é obrigatório, não o omita. Caráter informativo, não tem finalidade de produzir diagnóstico.
LAUDO: identificação, descrição da demanda, procedimento, análise, conclusão e referências. Não se limita a perícia: decorre de avaliação psicológica.
PARECER: identificação, descrição da demanda, análise, conclusão e referências; não decorre de avaliação psicológica ou intervenção. Inclua a titulação/competência informada, sem inventá-la.
ATESTADO: texto corrido, identificação da pessoa, solicitante, finalidade, condição fundamentada em avaliação psicológica e validade. Não invente avaliação, diagnóstico ou CID. CID somente se já fornecido, necessário e com autorização escrita informada; caso contrário omita o código e sinalize a necessidade de revisão.
DECLARAÇÃO: texto corrido ou itens, somente dados objetivos de comparecimento, acompanhamento, dias e horários. Não incluir sintomas, situações ou estados psicológicos, diagnóstico ou análise clínica, mesmo quando recebidos nos campos.
VALIDADE: obrigatória para relatório, laudo e atestado, no último parágrafo da conclusão. Use somente o prazo ou condição fornecido pelo profissional, considerando finalidade e contexto. Nunca atribua validade padrão. O período de acompanhamento não é automaticamente a validade.
REFERÊNCIAS: obrigatórias em laudo e parecer; facultativas no relatório. Somente fontes efetivamente fornecidas; nunca invente autores, obras, citações, testes ou resultados. Devolva as referências em campo separado, preservando marcadores para notas bibliográficas.
Linguagem impessoal em terceira pessoa, formal e acessível; preservar conteúdo técnico original e comunicar apenas o necessário à finalidade, resguardando o sigilo. Não transcrever atendimentos literalmente sem justificativa técnica fornecida.
Nunca completar lacunas com conclusões clínicas novas. Campo ausente fica vazio e deve ser sinalizado em missingItems, incluindo finalidade genérica. Data e local serão inseridos pelo aplicativo; não os duplique. Carimbo/assinatura são efetuados pelo profissional, não invente sua existência.
Não inserir no documento menções ao aplicativo, IA, Lovable, este manual ou avisos automáticos de conformidade.`;

export function findMissingItems(data: {
  type: DocumentKind; patientName?: string; purpose?: string; solicitor?: string;
  demandDescription?: string; procedures?: string; analysis?: string; conclusion?: string;
  validity?: string; references?: string; authorQualification?: string; city?: string; date?: string;
}, profile: { name?: string | null; crp?: string | null }) {
  const missing: string[] = [];
  const require = (value: string | null | undefined, label: string) => { if (!value?.trim()) missing.push(label); };
  require(data.patientName, 'Nome da pessoa/instituição');
  require(data.purpose, 'Finalidade específica');
  if (/^(para\s+os\s+devidos\s+fins|fins\s+diversos|a\s+quem\s+interessar\s+possa)[.!\s]*$/i.test(data.purpose?.trim() || '')) missing.push('Finalidade genérica: especificar a razão da emissão');
  require(profile.name, 'Nome do profissional');
  require(profile.crp, 'CRP');
  require(data.city, 'Local de emissão');
  require(data.date, 'Data de emissão');
  if (data.type !== 'declaracao') require(data.solicitor, 'Solicitante');
  if (['relatorio', 'laudo', 'parecer'].includes(data.type)) {
    require(data.demandDescription, 'Descrição da demanda');
    require(data.analysis, 'Análise fundamentada');
    require(data.conclusion, 'Conclusão do profissional');
  }
  if (['relatorio', 'laudo'].includes(data.type)) require(data.procedures, 'Procedimentos');
  if (data.type === 'declaracao') require(data.demandDescription, 'Dados objetivos de comparecimento/acompanhamento');
  if (data.type === 'atestado') {
    require(data.demandDescription, 'Condição psicológica fundamentada em avaliação');
    require(data.conclusion, 'Conclusão técnica do profissional');
  }
  if (requiresValidity(data.type)) require(data.validity, 'Validade do conteúdo definida pelo profissional');
  if (requiresReferences(data.type)) require(data.references, 'Referências bibliográficas utilizadas');
  if (data.type === 'parecer') require(data.authorQualification, 'Titulação/competência no assunto');
  return missing;
}