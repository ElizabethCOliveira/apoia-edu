import type {
  DocType,
  DocumentFieldEntry,
  InfoOriginKind,
  PedagogicalDocument,
  SourceRecord,
  Student,
} from '../src/types.ts';

/**
 * Campos dos modelos oficiais (ANEXO II – Estudo de Caso, ANEXO III – PAEE e ANEXO IV – PEI).
 *
 * As chaves são as mesmas que `buildOfficialDocxFromPedagogicalDocument` lê para montar o DOCX.
 * Sem elas, uma minuta nova saía praticamente em branco: o modelo oficial do site não tem
 * colunas "rótulo | valor" que o preenchimento genérico reconhece.
 *
 * Ordem de preenchimento de cada campo (o primeiro que tiver valor vence):
 *   1. versão anterior do mesmo documento (revisada pela equipe, se houver);
 *   2. outro documento oficial do estudante que já registrou a mesma informação;
 *   3. fontes anexadas (ex.: relatos do Forms);
 *   4. perfil pedagógico do estudante.
 * Campo sem nenhuma fonte fica "pendente". Nada é inventado: datas, endereços, contatos e
 * assinaturas só entram se já estiverem registrados em algum documento.
 */

type Resolver =
  | { from: 'doc'; docType: DocType; key: string; sameSubjectOnly?: boolean }
  | { from: 'profile'; get: (s: Student) => string }
  | { from: 'source'; get: (sources: SourceRecord[]) => { value: string; title: string } | null }
  | { from: 'request'; get: (ctx: RequestContext) => string };

interface FieldSpec {
  key: string;
  label: string;
  location: string;
  resolvers: Resolver[];
  /** Campo narrativo: a IA pode sugerir texto quando nenhuma fonte o preencheu. */
  narrative?: boolean;
}

interface RequestContext {
  subject: string;
  bimester: string;
  schoolYear: string;
  curriculumSkills: { skillCode: string; skillDescription: string; sourceTitle: string }[];
}

const profile = (get: (s: Student) => string): Resolver => ({ from: 'profile', get });
const doc = (docType: DocType, key: string, sameSubjectOnly = false): Resolver => ({ from: 'doc', docType, key, sameSubjectOnly });
const req = (get: (ctx: RequestContext) => string): Resolver => ({ from: 'request', get });

const gradeAndClass = (s: Student) => [s.gradeLevel, s.classroom].filter(Boolean).join(' · ');

/** Lê "Rótulo: texto" de uma fonte (ex.: "Relato da família: ..."). */
function sourceLine(pattern: RegExp): Resolver {
  return {
    from: 'source',
    get: (sources) => {
      for (const s of sources) {
        const m = (s.extractedText || '').match(pattern);
        if (m && m[1]?.trim()) return { value: m[1].trim(), title: `${s.title} (v${s.versionNumber})` };
      }
      return null;
    },
  };
}

const EC = 'I - Informações Gerais do Estudante';
const EC_ESTUDANTE = 'III - Informações Coletadas do/ sobre o Estudante';
const EC_ESCOLA = 'IV - Informações Coletadas da/ sobre a Escola';
const EC_FAMILIA = 'V - Informações Coletadas da/ sobre a Família';
const EC_CLINICO = 'V - Acompanhamento Clínico';
const EC_ESP = 'VI - Professor Especializado da Educação Especial';
const EC_FIM = 'VII - Encerramento e Assinaturas';

const ESTUDO_DE_CASO_FIELDS: FieldSpec[] = [
  { key: 'ec_nome_estudante', label: 'Nome do estudante', location: EC, resolvers: [doc('estudo_de_caso', 'ec_nome_estudante'), doc('paee', 'paee_nome_completo'), profile((s) => s.displayName)] },
  { key: 'ec_data_nascimento', label: 'Data de nascimento', location: EC, resolvers: [doc('estudo_de_caso', 'ec_data_nascimento'), doc('paee', 'paee_data_nascimento')] },
  { key: 'ec_idade', label: 'Idade', location: EC, resolvers: [doc('estudo_de_caso', 'ec_idade'), doc('paee', 'paee_idade')] },
  { key: 'ec_escola', label: 'Escola', location: EC, resolvers: [doc('estudo_de_caso', 'ec_escola'), doc('paee', 'paee_escola'), profile((s) => s.schoolName)] },
  { key: 'ec_ano_serie', label: 'Ano/série', location: EC, resolvers: [profile(gradeAndClass), doc('estudo_de_caso', 'ec_ano_serie')] },
  { key: 'ec_turno', label: 'Turno', location: EC, resolvers: [doc('estudo_de_caso', 'ec_turno'), doc('paee', 'paee_turno')] },
  { key: 'ec_endereco', label: 'Endereço residencial', location: EC, resolvers: [doc('estudo_de_caso', 'ec_endereco')] },
  { key: 'ec_responsaveis', label: 'Responsáveis', location: EC, resolvers: [doc('estudo_de_caso', 'ec_responsaveis')] },
  { key: 'ec_telefone', label: 'Telefone', location: EC, resolvers: [doc('estudo_de_caso', 'ec_telefone')] },
  { key: 'ec_emergencia', label: 'Contato de emergência', location: EC, resolvers: [doc('estudo_de_caso', 'ec_emergencia')] },
  { key: 'ec_elegibilidade', label: 'Elegibilidade aos serviços da Educação Especial', location: EC, resolvers: [doc('estudo_de_caso', 'ec_elegibilidade'), doc('paee', 'paee_elegibilidade')] },
  { key: 'ec_nivel_apoio', label: 'Identificação do Nível de Apoio', location: 'II - Identificação do Nível de Apoio', resolvers: [doc('estudo_de_caso', 'ec_nivel_apoio'), doc('paee', 'paee_nivel_apoio')] },
  { key: 'ec_estudante_q1', label: '1. Relação com a escola e amizades', location: EC_ESTUDANTE, narrative: true, resolvers: [doc('estudo_de_caso', 'ec_estudante_q1'), sourceLine(/Relato do estudante:\s*([^\n]+)/i)] },
  { key: 'ec_estudante_q2', label: '2. Atividades preferidas e mais desafiadoras', location: EC_ESTUDANTE, narrative: true, resolvers: [doc('estudo_de_caso', 'ec_estudante_q2'), profile((s) => s.interests)] },
  { key: 'ec_estudante_q3', label: '3. Expressão de necessidades, desejos e interesses', location: EC_ESTUDANTE, narrative: true, resolvers: [doc('estudo_de_caso', 'ec_estudante_q3'), profile((s) => s.communicationModes)] },
  { key: 'ec_estudante_q4', label: '4. Pedido de ajuda e relação com professores', location: EC_ESTUDANTE, narrative: true, resolvers: [doc('estudo_de_caso', 'ec_estudante_q4'), sourceLine(/Pedido de ajuda:\s*([^\n]+)/i)] },
  { key: 'ec_estudante_q5', label: '5. Satisfação com apoios atuais e desejados', location: EC_ESTUDANTE, narrative: true, resolvers: [doc('estudo_de_caso', 'ec_estudante_q5'), profile((s) => s.accessibilityResources)] },
  { key: 'ec_escola_q1', label: '1. Participação e interação nos espaços escolares', location: EC_ESCOLA, narrative: true, resolvers: [doc('estudo_de_caso', 'ec_escola_q1'), sourceLine(/Relato da equipe[^:]*:\s*([^\n]+)/i)] },
  { key: 'ec_escola_q2', label: '2. Interesses e expectativas observados pelos docentes', location: EC_ESCOLA, narrative: true, resolvers: [doc('estudo_de_caso', 'ec_escola_q2'), profile((s) => s.interests)] },
  { key: 'ec_escola_q3', label: '3. Desempenho escolar, habilidades, potencialidades e desafios', location: EC_ESCOLA, narrative: true, resolvers: [doc('estudo_de_caso', 'ec_escola_q3'), profile((s) => s.strengths)] },
  { key: 'ec_escola_q4', label: '4. Envolvimento afetivo e social da turma', location: EC_ESCOLA, narrative: true, resolvers: [doc('estudo_de_caso', 'ec_escola_q4'), sourceLine(/Rela[cç][aã]o com a turma:\s*([^\n]+)/i)] },
  { key: 'ec_escola_q5', label: '5. Percepção da comunidade escolar sobre a interação', location: EC_ESCOLA, narrative: true, resolvers: [doc('estudo_de_caso', 'ec_escola_q5')] },
  { key: 'ec_escola_q6', label: '6. Barreiras do ambiente escolar', location: EC_ESCOLA, narrative: true, resolvers: [doc('estudo_de_caso', 'ec_escola_q6'), profile((s) => s.barriers)] },
  { key: 'ec_familia_q1', label: '1. Opinião da família sobre a vida escolar', location: EC_FAMILIA, resolvers: [doc('estudo_de_caso', 'ec_familia_q1'), sourceLine(/Opini[aã]o da fam[ií]lia:\s*([^\n]+)/i)] },
  { key: 'ec_familia_q2', label: '2. Envolvimento da família com a escola', location: EC_FAMILIA, resolvers: [doc('estudo_de_caso', 'ec_familia_q2')] },
  { key: 'ec_familia_q3', label: '3. Consciência sobre direitos à educação inclusiva', location: EC_FAMILIA, resolvers: [doc('estudo_de_caso', 'ec_familia_q3')] },
  { key: 'ec_familia_q4', label: '4. Habilidades, necessidades e desafios identificados pela família', location: EC_FAMILIA, resolvers: [doc('estudo_de_caso', 'ec_familia_q4'), sourceLine(/Relato da fam[ií]lia:\s*([^\n]+)/i)] },
  { key: 'ec_familia_q5', label: '5. Expectativas sobre desenvolvimento e escolarização', location: EC_FAMILIA, resolvers: [doc('estudo_de_caso', 'ec_familia_q5'), sourceLine(/Expectativas da fam[ií]lia:\s*([^\n]+)/i)] },
  { key: 'ec_familia_q6', label: '6. Expectativas quanto ao futuro profissional', location: EC_FAMILIA, resolvers: [doc('estudo_de_caso', 'ec_familia_q6')] },
  { key: 'ec_familia_q7', label: '7. Autorregulação emocional e estratégias familiares', location: EC_FAMILIA, resolvers: [doc('estudo_de_caso', 'ec_familia_q7')] },
  { key: 'ec_familia_q8', label: '8. Particularidades do cotidiano', location: EC_FAMILIA, resolvers: [doc('estudo_de_caso', 'ec_familia_q8')] },
  { key: 'ec_familia_q9', label: '9. Acompanhamento clínico ou terapêutico', location: EC_FAMILIA, resolvers: [doc('estudo_de_caso', 'ec_familia_q9')] },
  { key: 'ec_clinico_especialidade', label: '9a) Especialidade', location: EC_CLINICO, resolvers: [doc('estudo_de_caso', 'ec_clinico_especialidade')] },
  { key: 'ec_clinico_profissional', label: '9b) Profissional', location: EC_CLINICO, resolvers: [doc('estudo_de_caso', 'ec_clinico_profissional')] },
  { key: 'ec_clinico_contato', label: '9c) Contato', location: EC_CLINICO, resolvers: [doc('estudo_de_caso', 'ec_clinico_contato')] },
  { key: 'ec_clinico_local', label: '9d) Local', location: EC_CLINICO, resolvers: [doc('estudo_de_caso', 'ec_clinico_local')] },
  { key: 'ec_clinico_horario', label: '9e) Horário', location: EC_CLINICO, resolvers: [doc('estudo_de_caso', 'ec_clinico_horario')] },
  { key: 'ec_clinico_dias', label: '9f) Dias da Semana', location: EC_CLINICO, resolvers: [doc('estudo_de_caso', 'ec_clinico_dias')] },
  { key: 'ec_autoriza_contato', label: 'Autorização de contato com profissionais', location: EC_CLINICO, resolvers: [doc('estudo_de_caso', 'ec_autoriza_contato')] },
  { key: 'ec_autoriza_especificar', label: 'Especificação do contato autorizado', location: EC_CLINICO, resolvers: [doc('estudo_de_caso', 'ec_autoriza_especificar')] },
  { key: 'ec_autoriza_email', label: 'E-mail para contato', location: EC_CLINICO, resolvers: [doc('estudo_de_caso', 'ec_autoriza_email')] },
  { key: 'ec_esp_q1_leitura_escrita', label: '1. Nível de proficiência em leitura e escrita (alfabetização)', location: EC_ESP, narrative: true, resolvers: [doc('estudo_de_caso', 'ec_esp_q1_leitura_escrita'), profile((s) => s.learningLevel)] },
  { key: 'ec_esp_q2_matematica', label: '2. Conhecimento sobre as quatro operações matemáticas', location: EC_ESP, narrative: true, resolvers: [doc('estudo_de_caso', 'ec_esp_q2_matematica'), sourceLine(/Quatro opera[cç][oõ]es:\s*([^\n]+)/i)] },
  { key: 'ec_esp_q3_repetitivos', label: '3. Comportamentos repetitivos ou estereotipados', location: EC_ESP, resolvers: [doc('estudo_de_caso', 'ec_esp_q3_repetitivos')] },
  { key: 'ec_esp_q4_hiperfoco', label: '4. Hiperfoco em tema, atividade, objeto ou pessoa', location: EC_ESP, resolvers: [doc('estudo_de_caso', 'ec_esp_q4_hiperfoco')] },
  { key: 'ec_esp_q5_comunicacao', label: '5. Formas de comunicação na rotina escolar', location: EC_ESP, narrative: true, resolvers: [doc('estudo_de_caso', 'ec_esp_q5_comunicacao'), profile((s) => s.communicationModes)] },
  { key: 'ec_esp_q6_motor', label: '6. Especificidades do desenvolvimento motor', location: EC_ESP, resolvers: [doc('estudo_de_caso', 'ec_esp_q6_motor')] },
  { key: 'ec_esp_q7_acessibilidade', label: '7. Recursos de acessibilidade necessários', location: EC_ESP, narrative: true, resolvers: [doc('estudo_de_caso', 'ec_esp_q7_acessibilidade'), profile((s) => s.accessibilityResources)] },
  { key: 'ec_local_data', label: 'Local e data', location: EC_FIM, resolvers: [] },
  { key: 'ec_diretor_nome', label: 'Diretor Escolar/Diretor de Escola', location: EC_FIM, resolvers: [doc('estudo_de_caso', 'ec_diretor_nome'), doc('paee', 'paee_diretor'), doc('pei', 'pei_diretor')] },
  { key: 'ec_coordenador_nome', label: 'Coordenador de Gestão Pedagógica', location: EC_FIM, resolvers: [doc('estudo_de_caso', 'ec_coordenador_nome'), doc('paee', 'paee_cgpg'), doc('pei', 'pei_coordenador')] },
  { key: 'ec_especialista_nome', label: 'Professor Especializado em Educação Especial', location: EC_FIM, resolvers: [doc('estudo_de_caso', 'ec_especialista_nome')] },
];

const PAEE_ID = 'I.1 · Identificação do estudante';
const PAEE_III = 'Seção III · Apoios, Recursos e Serviços';
const PAEE_PLAN = 'Tabela Planejamento Bimestral';
const PAEE_FIM = 'Rodapé · Assinaturas';

const PAEE_FIELDS: FieldSpec[] = [
  { key: 'paee_bimestre', label: 'Bimestre de referência', location: 'Cabeçalho · ANEXO III – PAEE', resolvers: [req((c) => [c.bimester, c.schoolYear && `Ano Letivo ${c.schoolYear}`].filter(Boolean).join(' · ')), doc('paee', 'paee_bimestre')] },
  { key: 'paee_nome_completo', label: 'a) Nome completo', location: PAEE_ID, resolvers: [doc('paee', 'paee_nome_completo'), doc('estudo_de_caso', 'ec_nome_estudante'), profile((s) => s.displayName)] },
  { key: 'paee_data_nascimento', label: 'a) Data de Nascimento', location: PAEE_ID, resolvers: [doc('paee', 'paee_data_nascimento'), doc('estudo_de_caso', 'ec_data_nascimento')] },
  { key: 'paee_idade', label: 'a) Idade', location: PAEE_ID, resolvers: [doc('paee', 'paee_idade'), doc('estudo_de_caso', 'ec_idade')] },
  { key: 'paee_sexo', label: 'a) Sexo', location: PAEE_ID, resolvers: [doc('paee', 'paee_sexo')] },
  { key: 'paee_escola', label: 'b) Escola', location: 'I.1.b · Escolaridade', resolvers: [doc('paee', 'paee_escola'), doc('estudo_de_caso', 'ec_escola'), profile((s) => s.schoolName)] },
  { key: 'paee_ano_turma', label: 'b) Ano/Série/Turma', location: 'I.1.b · Escolaridade', resolvers: [profile(gradeAndClass), doc('paee', 'paee_ano_turma')] },
  { key: 'paee_turno', label: 'b) Turno', location: 'I.1.b · Escolaridade', resolvers: [doc('paee', 'paee_turno'), doc('estudo_de_caso', 'ec_turno')] },
  { key: 'paee_elegibilidade', label: 'c) Estudante elegível aos serviços da educação especial', location: 'I.1.c · Elegibilidade', resolvers: [doc('paee', 'paee_elegibilidade'), doc('estudo_de_caso', 'ec_elegibilidade')] },
  { key: 'paee_nivel_apoio', label: 'd) Nível de apoio', location: 'I.1.d · Nível de apoio', resolvers: [doc('paee', 'paee_nivel_apoio'), doc('estudo_de_caso', 'ec_nivel_apoio')] },
  { key: 'paee_observacoes', label: 'd) Observações', location: 'I.1.d · Nível de apoio', narrative: true, resolvers: [doc('paee', 'paee_observacoes'), profile((s) => s.learningLevel)] },
  { key: 'paee_estudo_de_caso', label: 'II - Informações identificadas no Estudo de Caso', location: 'Seção II', narrative: true, resolvers: [doc('paee', 'paee_estudo_de_caso'), doc('estudo_de_caso', 'ec_escola_q3'), profile((s) => s.latestPedagogicalEval)] },
  { key: 'paee_servicos', label: 'III - Serviços disponibilizados', location: PAEE_III, resolvers: [doc('paee', 'paee_servicos')] },
  { key: 'paee_profissional_apoio', label: 'Serviço de Profissional de Apoio Escolar', location: PAEE_III, resolvers: [doc('paee', 'paee_profissional_apoio')] },
  { key: 'paee_socializacao', label: 'Instrumentos para oportunizar a socialização', location: PAEE_III, narrative: true, resolvers: [doc('paee', 'paee_socializacao')] },
  { key: 'paee_motivos_apoio', label: 'Motivos para indicação do apoio', location: PAEE_III, narrative: true, resolvers: [doc('paee', 'paee_motivos_apoio')] },
  { key: 'paee_habilidades_aee', label: 'Habilidades desenvolvidas no AEE (complementar/suplementar)', location: 'Seção III · AEE', narrative: true, resolvers: [doc('paee', 'paee_habilidades_aee')] },
  { key: 'paee_estrategias_aee', label: 'Estratégias no AEE (Sala de Recursos ou Itinerante)', location: 'Seção III · AEE', narrative: true, resolvers: [doc('paee', 'paee_estrategias_aee'), profile((s) => s.workingStrategies)] },
  { key: 'paee_bimestre_1', label: 'Planejamento · 1° Bimestre', location: PAEE_PLAN, narrative: true, resolvers: [doc('paee', 'paee_bimestre_1')] },
  { key: 'paee_bimestre_2', label: 'Planejamento · 2° Bimestre', location: PAEE_PLAN, narrative: true, resolvers: [doc('paee', 'paee_bimestre_2')] },
  { key: 'paee_bimestre_3', label: 'Planejamento · 3° Bimestre', location: PAEE_PLAN, narrative: true, resolvers: [doc('paee', 'paee_bimestre_3')] },
  { key: 'paee_bimestre_4', label: 'Planejamento · 4° Bimestre', location: PAEE_PLAN, narrative: true, resolvers: [doc('paee', 'paee_bimestre_4')] },
  { key: 'paee_orientacao_regente', label: 'Orientações ao Professor Regente / Componentes Curriculares', location: 'Seção III · Articulação', narrative: true, resolvers: [doc('paee', 'paee_orientacao_regente')] },
  { key: 'paee_orientacao_colaborativo', label: 'Orientações ao Projeto Ensino Colaborativo', location: 'Seção III · Articulação', narrative: true, resolvers: [doc('paee', 'paee_orientacao_colaborativo')] },
  { key: 'paee_orientacao_gestao', label: 'Orientações à Equipe Gestora e Outros Profissionais (GOE, Apoio, Merendeira)', location: 'Seção III · Articulação', narrative: true, resolvers: [doc('paee', 'paee_orientacao_gestao')] },
  { key: 'paee_materiais_adaptados', label: 'Materiais pedagógicos, recursos de acessibilidade e tecnologias assistivas', location: 'Seção III · Recursos', narrative: true, resolvers: [doc('paee', 'paee_materiais_adaptados'), doc('estudo_de_caso', 'ec_esp_q7_acessibilidade'), profile((s) => s.accessibilityResources)] },
  { key: 'paee_pdde_paulista', label: 'Materiais e equipamentos a adquirir via PDDE-Paulista', location: 'Seção III · PDDE-Paulista', resolvers: [doc('paee', 'paee_pdde_paulista')] },
  { key: 'paee_superacao_barreiras', label: 'Medidas da escola para superar barreiras do Estudo de Caso', location: 'Seção III · Barreiras', narrative: true, resolvers: [doc('paee', 'paee_superacao_barreiras')] },
  { key: 'paee_local_data', label: 'Local e data', location: PAEE_FIM, resolvers: [] },
  { key: 'paee_diretor', label: 'Diretor Escolar', location: PAEE_FIM, resolvers: [doc('paee', 'paee_diretor'), doc('estudo_de_caso', 'ec_diretor_nome'), doc('pei', 'pei_diretor')] },
  { key: 'paee_cgpg', label: 'CGPG', location: PAEE_FIM, resolvers: [doc('paee', 'paee_cgpg'), doc('estudo_de_caso', 'ec_coordenador_nome'), doc('pei', 'pei_coordenador')] },
  { key: 'paee_prof_aee_colab', label: 'Professora AEE / Ensino Colaborativo', location: PAEE_FIM, resolvers: [doc('paee', 'paee_prof_aee_colab')] },
  { key: 'paee_regente_1_nome', label: 'Professor(a) Regente 1', location: 'Assinaturas · Regentes', resolvers: [doc('paee', 'paee_regente_1_nome')] },
  { key: 'paee_regente_1_componente', label: 'Componente 1', location: 'Assinaturas · Regentes', resolvers: [doc('paee', 'paee_regente_1_componente')] },
  { key: 'paee_regente_2_nome', label: 'Professor(a) Regente 2', location: 'Assinaturas · Regentes', resolvers: [doc('paee', 'paee_regente_2_nome')] },
  { key: 'paee_regente_2_componente', label: 'Componente 2', location: 'Assinaturas · Regentes', resolvers: [doc('paee', 'paee_regente_2_componente')] },
];

const PEI_ID = 'ANEXO IV – PEI · Identificação';

const PEI_FIELDS: FieldSpec[] = [
  { key: 'pei_estudante', label: 'Nome do estudante', location: PEI_ID, resolvers: [doc('pei', 'pei_estudante'), doc('paee', 'paee_nome_completo'), doc('estudo_de_caso', 'ec_nome_estudante'), profile((s) => s.displayName)] },
  { key: 'pei_professor_regente', label: 'Nome do Professor Regente', location: PEI_ID, resolvers: [doc('pei', 'pei_professor_regente', true)] },
  { key: 'pei_componente', label: 'Componente Curricular', location: PEI_ID, resolvers: [req((c) => c.subject)] },
  { key: 'pei_serie', label: 'Série', location: PEI_ID, resolvers: [profile(gradeAndClass), doc('pei', 'pei_serie')] },
  { key: 'pei_periodo', label: 'Período (Bimestre)', location: PEI_ID, resolvers: [req((c) => c.bimester)] },
  { key: 'pei_ensino_colaborativo', label: 'Professor Especializado · Ensino Colaborativo', location: 'ANEXO IV – PEI · Educação Especial', resolvers: [doc('pei', 'pei_ensino_colaborativo')] },
  { key: 'pei_aee', label: 'Professor Especializado · AEE', location: 'ANEXO IV – PEI · Educação Especial', resolvers: [doc('pei', 'pei_aee'), doc('estudo_de_caso', 'ec_especialista_nome')] },
  {
    key: 'pei_habilidades',
    label: 'Habilidades do Currículo da Rede Estadual Paulista',
    location: 'ANEXO IV – PEI · Quadro Curricular',
    resolvers: [
      req((c) => c.curriculumSkills.map((k) => `(${k.skillCode}) ${k.skillDescription}`).join('\n')),
      doc('pei', 'pei_habilidades', true),
    ],
  },
  { key: 'pei_conteudos', label: 'Conteúdos do Bimestre', location: 'ANEXO IV – PEI · Quadro Curricular', narrative: true, resolvers: [sourceLine(/Conte[uú]dos do bimestre:\s*([^\n]+)/i), doc('pei', 'pei_conteudos', true)] },
  { key: 'pei_estrategias', label: 'Estratégias e Intervenções Pedagógicas', location: 'ANEXO IV – PEI · Acesso e Participação', narrative: true, resolvers: [doc('pei', 'pei_estrategias', true), doc('paee', 'paee_estrategias_aee'), profile((s) => s.workingStrategies)] },
  { key: 'pei_recursos_acessibilidade', label: 'Recursos de Acessibilidade', location: 'ANEXO IV – PEI · Acesso e Participação', narrative: true, resolvers: [doc('pei', 'pei_recursos_acessibilidade', true), doc('paee', 'paee_materiais_adaptados'), profile((s) => s.accessibilityResources)] },
  { key: 'pei_instrumentos_acompanhamento', label: 'Instrumentos de acompanhamento inclusivo e individualizado', location: 'ANEXO IV – PEI · Avaliação', narrative: true, resolvers: [doc('pei', 'pei_instrumentos_acompanhamento', true)] },
  { key: 'pei_materiais_complementares', label: 'Vídeos, livros, jogos, exercícios ou atividades indicadas', location: 'ANEXO IV – PEI · Apoio e Fortalecimento', narrative: true, resolvers: [doc('pei', 'pei_materiais_complementares', true)] },
  { key: 'pei_local_data', label: 'Local e data', location: 'ANEXO IV – PEI · Encerramento', resolvers: [] },
  { key: 'pei_diretor', label: 'Diretor Escolar/Diretor de Escola', location: 'ANEXO IV – PEI · Assinaturas', resolvers: [doc('pei', 'pei_diretor'), doc('paee', 'paee_diretor'), doc('estudo_de_caso', 'ec_diretor_nome')] },
  { key: 'pei_coordenador', label: 'Coordenador de Gestão Pedagógica', location: 'ANEXO IV – PEI · Assinaturas', resolvers: [doc('pei', 'pei_coordenador'), doc('paee', 'paee_cgpg'), doc('estudo_de_caso', 'ec_coordenador_nome')] },
];

export function officialFieldSpecs(docType: DocType): FieldSpec[] {
  return docType === 'estudo_de_caso' ? ESTUDO_DE_CASO_FIELDS : docType === 'paee' ? PAEE_FIELDS : PEI_FIELDS;
}

/** Chaves narrativas que a IA pode sugerir quando ficaram pendentes. Dados factuais nunca. */
export function aiSuggestableKeys(docType: DocType): string[] {
  return officialFieldSpecs(docType)
    .filter((f) => f.narrative)
    .map((f) => f.key);
}

const normalizeSubject = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase();

/**
 * Documentos anteriores do estudante, do mais confiável para o menos: revisados pela equipe primeiro,
 * depois a versão mais nova. Só entram documentos que já usam o modelo oficial (campos com chave oficial).
 */
export function rankPriorDocuments(priorDocuments: PedagogicalDocument[], docType: DocType): PedagogicalDocument[] {
  const prefix = docType === 'estudo_de_caso' ? 'ec_' : docType === 'paee' ? 'paee_' : 'pei_';
  return priorDocuments
    .filter((d) => d.docType === docType && (d.content?.fields || []).some((f) => f.fieldKey.startsWith(prefix)))
    .sort((a, b) => {
      const ar = a.status === 'revisada_pela_equipe' ? 1 : 0;
      const br = b.status === 'revisada_pela_equipe' ? 1 : 0;
      if (ar !== br) return br - ar;
      return (b.versionNumber || 0) - (a.versionNumber || 0);
    });
}

function valueFromDocs(
  ranked: PedagogicalDocument[],
  key: string,
  subject: string,
  sameSubjectOnly: boolean
): { value: string; doc: PedagogicalDocument } | null {
  for (const d of ranked) {
    if (sameSubjectOnly && normalizeSubject(d.subject || '') !== normalizeSubject(subject)) continue;
    const f = (d.content?.fields || []).find((x) => x.fieldKey === key);
    const v = String(f?.value || '').trim();
    if (v) return { value: v, doc: d };
  }
  return null;
}

const docTypeLabel = (t: DocType) => (t === 'estudo_de_caso' ? 'Estudo de Caso' : t === 'paee' ? 'PAEE' : 'PEI');

export function buildOfficialDocumentFields(params: {
  docType: DocType;
  student: Student;
  sources: SourceRecord[];
  priorDocuments: PedagogicalDocument[];
  subject: string;
  bimester: string;
  schoolYear: string;
  curriculumSkills?: RequestContext['curriculumSkills'];
}): DocumentFieldEntry[] {
  const { docType, student, priorDocuments, subject, bimester, schoolYear } = params;
  const sources = sourcesForPeriod(params.sources, subject, bimester);
  const ctx: RequestContext = { subject, bimester, schoolYear, curriculumSkills: params.curriculumSkills || [] };
  const rankedByType: Record<DocType, PedagogicalDocument[]> = {
    estudo_de_caso: rankPriorDocuments(priorDocuments, 'estudo_de_caso'),
    paee: rankPriorDocuments(priorDocuments, 'paee'),
    pei: rankPriorDocuments(priorDocuments, 'pei'),
  };

  return officialFieldSpecs(docType).map((spec) => {
    for (const r of spec.resolvers) {
      if (r.from === 'doc') {
        const hit = valueFromDocs(rankedByType[r.docType], r.key, subject, Boolean(r.sameSubjectOnly));
        if (hit) {
          const sameType = r.docType === docType;
          return entry(spec, hit.value, 'informacao_documentada', `${hit.doc.title} (v${hit.doc.versionNumber})`, sameType
            ? 'Trazido da versão anterior deste documento. Confira se continua atual.'
            : `Já registrado no ${docTypeLabel(r.docType)} do estudante. Confira se continua atual.`);
        }
      } else if (r.from === 'source') {
        const hit = r.get(sources);
        if (hit) {
          return entry(spec, hit.value, 'relato_identificado', hit.title, 'Relato identificado na fonte anexada.');
        }
      } else if (r.from === 'request') {
        const v = r.get(ctx).trim();
        if (v) return entry(spec, v, 'informacao_documentada', 'Dados informados na elaboração', 'Informado pelo(a) professor(a) ao elaborar o documento.');
      } else {
        const v = String(r.get(student) || '').trim();
        if (v) return entry(spec, v, 'informacao_documentada', 'Perfil pedagógico do estudante', 'Preenchido com o perfil pedagógico cadastrado.');
      }
    }
    return {
      fieldKey: spec.key,
      label: spec.label,
      location: spec.location,
      value: '',
      originKind: 'informacao_documentada' as InfoOriginKind,
      originReference: 'Sem fonte suficiente',
      status: 'pendente' as const,
      statusReason: /local_data$/.test(spec.key)
        ? 'Local e data são confirmados pela equipe na assinatura.'
        : 'Nenhuma fonte registra esta informação. Preencha ou confirme com a equipe escolar.',
    };
  });
}

function entry(
  spec: FieldSpec,
  value: string,
  originKind: InfoOriginKind,
  originReference: string,
  statusReason: string
): DocumentFieldEntry {
  return {
    fieldKey: spec.key,
    label: spec.label,
    location: spec.location,
    value,
    originKind,
    originReference,
    status: 'preenchido',
    statusReason,
  };
}

/** Aplica sugestões da IA só em campos narrativos ainda pendentes. */
export function applyAiFieldSuggestions(
  docType: DocType,
  fields: DocumentFieldEntry[],
  suggestions: unknown
): DocumentFieldEntry[] {
  if (!Array.isArray(suggestions)) return fields;
  const allowed = new Set(aiSuggestableKeys(docType));
  const byKey = new Map<string, string>();
  for (const s of suggestions as any[]) {
    const key = String(s?.fieldKey || '').trim();
    const value = String(s?.value || '').trim();
    if (key && value && allowed.has(key) && !byKey.has(key)) byKey.set(key, value.slice(0, 1200));
  }
  return fields.map((f) =>
    f.status === 'pendente' && byKey.has(f.fieldKey)
      ? {
          ...f,
          value: byKey.get(f.fieldKey)!,
          originKind: 'sugestao_pedagogica' as InfoOriginKind,
          originReference: 'Sugestão da IA a partir das fontes do estudante',
          status: 'preenchido' as const,
          statusReason: 'Sugestão para revisão: a equipe confirma ou ajusta antes de aprovar.',
          reportedBy: 'ia_revisao' as const,
        }
      : f
  );
}

/** Evidência do que o estudante já faz no componente, para escrever o objetivo do PEI. */
export function subjectEvidence(subject: string, fields: DocumentFieldEntry[], priorDocuments: PedagogicalDocument[]): string {
  const subj = normalizeSubject(subject);
  const key = /matem/.test(subj)
    ? 'ec_esp_q2_matematica'
    : /portugu|linguagem|leitura|alfabetiz/.test(subj)
    ? 'ec_esp_q1_leitura_escrita'
    : 'ec_escola_q3';
  const ec = rankPriorDocuments(priorDocuments, 'estudo_de_caso');
  const fromEc = valueFromDocs(ec, key, subject, false);
  if (fromEc) return fromEc.value;
  return String(fields.find((f) => f.fieldKey === key)?.value || '').trim();
}

const norm = (v: string | null | undefined) =>
  String(v || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

/**
 * Mantém só o currículo do componente e do bimestre pedidos. Outras fontes (escuta, relatórios)
 * passam sem filtro. Currículo de outro componente ou bimestre nunca entra: sem currículo do
 * período, as habilidades ficam pendentes até o professor enviar o currículo certo.
 */
export function sourcesForPeriod(sources: SourceRecord[], subject: string, bimester: string): SourceRecord[] {
  const curricular = sources.filter((s) => s.sourceKind === 'fonte_curricular');
  if (curricular.length === 0) return sources;
  const matches = (s: SourceRecord) => {
    const subj = norm(s.subject);
    const bim = norm(s.bimester);
    const subjOk = !subject || !subj || subj === 'geral' || subj === norm(subject);
    const bimOk = !bimester || !bim || bim === norm(bimester);
    return subjOk && bimOk;
  };
  const kept = curricular.filter(matches);
  return sources.filter((s) => s.sourceKind !== 'fonte_curricular' || kept.includes(s));
}
