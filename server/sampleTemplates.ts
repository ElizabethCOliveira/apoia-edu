import ExcelJS from 'exceljs';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import type { PedagogicalDocument, Student } from '../src/types.ts';

function tableBorder() {
  return {
    top: { style: BorderStyle.SINGLE, size: 6, color: '334155' },
    bottom: { style: BorderStyle.SINGLE, size: 6, color: '334155' },
    left: { style: BorderStyle.SINGLE, size: 6, color: '334155' },
    right: { style: BorderStyle.SINGLE, size: 6, color: '334155' },
  };
}

function headerShading() {
  return {
    type: ShadingType.CLEAR,
    color: 'auto',
    fill: 'E2EFDA',
  };
}

function cellMargins() {
  return {
    top: 80,
    bottom: 80,
    left: 120,
    right: 120,
  };
}

function checkboxMark(checked?: boolean): string {
  return checked ? '( X )' : '(   )';
}

function multilineParagraphs(text: string | undefined, emptyLines = 3): Paragraph[] {
  const clean = String(text || '').trim();
  if (!clean) {
    return Array.from({ length: emptyLines }, () =>
      new Paragraph({
        spacing: { after: 120 },
        children: [new TextRun({ text: ' ', size: 22 })],
      })
    );
  }
  return clean
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map(
      (line) =>
        new Paragraph({
          spacing: { after: 100 },
          children: [new TextRun({ text: line, size: 21, font: 'Calibri' })],
        })
    );
}

// ==================== ANEXO IV — PEI (MODELO OFICIAL) ====================

export interface OfficialPeiTemplateData {
  schoolHeader?: string;
  studentName?: string;
  regentTeacherName?: string;
  subject?: string;
  gradeLevel?: string;
  bimester?: '1' | '2' | '3' | '4' | '';
  collaborativeTeacher?: string;
  aeeTeacher?: string;
  skillsText?: string;
  contentsText?: string;
  pedagogicalStrategies?: string;
  accessibilityResources?: string;
  monitoringInstruments?: string;
  recommendedActivitiesAndMedia?: string;
  locationAndDate?: string;
  directorName?: string;
  coordinatorName?: string;
  regentDiscipline?: string;
}

export async function buildOfficialPeiDocx(data?: Partial<OfficialPeiTemplateData>): Promise<Buffer> {
  const d = data || {};
  const isBlank = !d.studentName;
  const b1 = d.bimester === '1';
  const b2 = d.bimester === '2';
  const b3 = d.bimester === '3';
  const b4 = d.bimester === '4';

  const doc = new Document({
    sections: [
      {
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: 'SECRETARIA DE EDUCAÇÃO', bold: true, size: 22, font: 'Calibri' })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: 'UNIDADE REGIONAL DE ENSINO', bold: true, size: 20, font: 'Calibri' })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 40, after: 80 },
                children: [
                  new TextRun({
                    text: d.schoolHeader || 'TIMBRE DA UNIDADE ESCOLAR',
                    bold: !isBlank,
                    size: 20,
                    color: isBlank ? 'C00000' : '0B1E3B',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: isBlank
                      ? 'Anexo IV – Modelo Oficial de PEI · ApoIA.Edu'
                      : 'Anexo IV – Plano Educacional Individualizado (PEI) · Dados fictícios de demonstração',
                    size: 16,
                    color: '64748B',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 60, after: 220 },
            children: [
              new TextRun({
                text: 'ANEXO IV – PLANO EDUCACIONAL INDIVIDUALIZADO – PEI',
                bold: true,
                size: 24,
                font: 'Calibri',
              }),
            ],
          }),

          // Bloco 1: Identificação
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    columnSpan: 2,
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Nome do estudante: ', bold: true, size: 21, font: 'Calibri' }),
                          new TextRun({ text: d.studentName || '', size: 21, font: 'Calibri' }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    columnSpan: 2,
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Nome do Professor Regente: ', bold: true, size: 21, font: 'Calibri' }),
                          new TextRun({ text: d.regentTeacherName || '', size: 21, font: 'Calibri' }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 58, type: WidthType.PERCENTAGE },
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Componente Curricular: ', bold: true, size: 21, font: 'Calibri' }),
                          new TextRun({ text: d.subject || '', size: 21, font: 'Calibri' }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 42, type: WidthType.PERCENTAGE },
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Série: ', bold: true, size: 21, font: 'Calibri' }),
                          new TextRun({ text: d.gradeLevel || '', size: 21, font: 'Calibri' }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    columnSpan: 2,
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Período: ', bold: true, size: 21, font: 'Calibri' }),
                          new TextRun({
                            text: `${checkboxMark(b1)} 1° Bimestre   ${checkboxMark(b2)} 2° Bimestre   ${checkboxMark(b3)} 3° Bimestre   ${checkboxMark(b4)} 4° Bimestre`,
                            size: 21,
                            font: 'Calibri',
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 160, after: 0 }, children: [] }),

          // Bloco 2: Professor Especializado
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    columnSpan: 2,
                    borders: tableBorder(),
                    shading: headerShading(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({
                            text: 'Nome do Professor Especializado da Educação Especial',
                            bold: true,
                            size: 21,
                            font: 'Calibri',
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 52, type: WidthType.PERCENTAGE },
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        spacing: { after: isBlank ? 220 : 60 },
                        children: [
                          new TextRun({ text: 'Ensino Colaborativo: ', bold: true, size: 21, font: 'Calibri' }),
                          new TextRun({ text: d.collaborativeTeacher || '', size: 21, font: 'Calibri' }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 48, type: WidthType.PERCENTAGE },
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        spacing: { after: isBlank ? 220 : 60 },
                        children: [
                          new TextRun({ text: 'AEE: ', bold: true, size: 21, font: 'Calibri' }),
                          new TextRun({ text: d.aeeTeacher || '', size: 21, font: 'Calibri' }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          // Bloco 3: Habilidades e Conteúdos
          new Paragraph({
            spacing: { before: 220, after: 100 },
            children: [
              new TextRun({
                text: 'Quais conteúdos e habilidades do Currículo da Rede Estadual Paulista serão desenvolvidos no bimestre?',
                bold: true,
                size: 21,
                font: 'Calibri',
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    borders: tableBorder(),
                    shading: headerShading(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: 'Habilidades', bold: true, size: 21, font: 'Calibri' })],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    borders: tableBorder(),
                    shading: headerShading(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: 'Conteúdos', bold: true, size: 21, font: 'Calibri' })],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: multilineParagraphs(d.skillsText, 7),
                  }),
                  new TableCell({
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: multilineParagraphs(d.contentsText, 7),
                  }),
                ],
              }),
            ],
          }),

          // Bloco 4: Estratégias e Recursos
          new Paragraph({
            spacing: { before: 220, after: 120 },
            children: [
              new TextRun({
                text: 'Quais estratégias, intervenções pedagógicas e recursos de acessibilidade serão utilizados para favorecer o acesso, a participação e a aprendizagem do estudante?',
                bold: true,
                size: 21,
                font: 'Calibri',
              }),
            ],
          }),
          new Paragraph({
            spacing: { before: 80, after: 60 },
            children: [new TextRun({ text: 'Estratégias e Intervenções Pedagógicas:', bold: true, size: 21, font: 'Calibri' })],
          }),
          ...multilineParagraphs(d.pedagogicalStrategies, 4),

          new Paragraph({
            spacing: { before: 120, after: 60 },
            children: [new TextRun({ text: 'Recursos de Acessibilidade:', bold: true, size: 21, font: 'Calibri' })],
          }),
          ...multilineParagraphs(d.accessibilityResources, 4),

          // Bloco 5: Instrumentos de acompanhamento
          new Paragraph({
            spacing: { before: 220, after: 80 },
            children: [
              new TextRun({
                text: 'Quais instrumentos serão utilizados para acompanhar o aprendizado do estudante de forma inclusiva e individualizada?',
                bold: true,
                size: 21,
                font: 'Calibri',
              }),
            ],
          }),
          ...multilineParagraphs(d.monitoringInstruments, 5),

          // Bloco 6: Vídeos, livros, jogos, exercícios
          new Paragraph({
            spacing: { before: 200, after: 80 },
            children: [
              new TextRun({
                text: 'Quais vídeos, livros, jogos, exercícios ou outras atividades podem ser indicados para apoiar, complementar, suplementar e fortalecer o aprendizado do estudante neste componente curricular, considerando suas potencialidades, especificidades e ritmo de aprendizagem?',
                bold: true,
                size: 21,
                font: 'Calibri',
              }),
            ],
          }),
          ...multilineParagraphs(d.recommendedActivitiesAndMedia, 5),

          // Data e Local
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 280, after: 280 },
            children: [
              new TextRun({
                text: d.locationAndDate || 'Município/UF, (dia) de (mês) de 2026.',
                size: 21,
                font: 'Calibri',
              }),
            ],
          }),

          // Assinaturas
          ...[
            {
              label: 'Nome, Carimbo e Assinatura do Diretor Escolar/Diretor de Escola',
              filled: d.directorName,
            },
            {
              label: 'Nome e Assinatura do Coordenador de Gestão Pedagógica',
              filled: d.coordinatorName,
            },
            {
              label: 'Nome e Assinatura do Professor Especializado de AEE',
              filled: d.aeeTeacher,
            },
            {
              label: 'Nome e Assinatura do Professor Especializado do Projeto Ensino Colaborativo',
              filled: d.collaborativeTeacher,
            },
            {
              label: `Nome do Professor Regente${d.regentDiscipline ? ` · Disciplina: ${d.regentDiscipline}` : '\nDisciplina'}`,
              filled: d.regentTeacherName,
            },
          ].flatMap((sig) => [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 220, after: 40 },
              children: [
                new TextRun({
                  text: '____________________________________________________________________',
                  size: 20,
                  font: 'Calibri',
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 60 },
              children: [
                new TextRun({
                  text: sig.filled ? `${sig.filled} — ${sig.label}` : sig.label,
                  bold: true,
                  size: 19,
                  font: 'Calibri',
                }),
              ],
            }),
          ]),
        ],
      },
    ],
  });

  return Packer.toBuffer(doc);
}

export async function buildSamplePeiTemplateDocx(): Promise<Buffer> {
  return buildOfficialPeiDocx();
}

// ==================== ANEXO III — PAEE (MODELO OFICIAL) ====================

export interface OfficialPaeeTemplateData {
  schoolHeader?: string;
  bimesterLabel?: string;
  fullName?: string;
  birthDate?: string;
  age?: string;
  sex?: 'feminino' | 'masculino' | '';
  schoolName?: string;
  gradeAndClass?: string;
  shift?: 'manha' | 'tarde' | 'noite' | 'integral' | '';
  eligibility?: {
    deficienciaIntelectual?: boolean;
    deficienciaVisual?: boolean;
    deficienciaFisica?: boolean;
    deficienciaAuditivaSurdez?: boolean;
    surdocegueira?: boolean;
    deficienciaMultipla?: boolean;
    altasHabilidades?: boolean;
    tea?: boolean;
  };
  supportLevel?: '1' | '2' | '3' | '';
  studentObservations?: string;
  caseStudyFindings?: string;
  services?: {
    recursosPedagogicosTa?: boolean;
    professorLibras?: boolean;
    professorInstrutorMediador?: boolean;
    profissionalApoioEscolar?: 'sim' | 'nao' | '';
    alimentacao?: boolean;
    higiene?: boolean;
    locomocao?: boolean;
    autocuidado?: boolean;
    mediacaoAtividades?: boolean;
    suporteComunicacaoInteracao?: boolean;
  };
  socializationInstruments?: string;
  supportJustification?: string;
  aeeSkills?: string;
  aeeStrategies?: string;
  bimesterPlan1?: string;
  bimesterPlan2?: string;
  bimesterPlan3?: string;
  bimesterPlan4?: string;
  regentTeacherGuidance?: string;
  collaborativeTeachingGuidance?: string;
  schoolTeamGuidance?: string;
  adaptedMaterialsAndTa?: string;
  pddeAcquisitionItems?: string;
  schoolBarrierRemovalMeasures?: string;
  locationAndDate?: string;
  directorName?: string;
  cgpgName?: string;
  aeeAndCollabTeacherName?: string;
  regent1Name?: string;
  regent1Subject?: string;
  regent2Name?: string;
  regent2Subject?: string;
}

export async function buildOfficialPaeeDocx(data?: Partial<OfficialPaeeTemplateData>): Promise<Buffer> {
  const d = data || {};
  const isBlank = !d.fullName;
  const el = d.eligibility || {};
  const sv = d.services || {};

  const doc = new Document({
    sections: [
      {
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 60 },
                children: [
                  new TextRun({
                    text: d.schoolHeader || 'TIMBRE DA UNIDADE ESCOLAR',
                    bold: true,
                    size: 20,
                    color: isBlank ? 'C00000' : '0B1E3B',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: isBlank
                      ? 'Anexo III – Modelo Oficial de PAEE · ApoIA.Edu'
                      : 'Anexo III – Plano de Atendimento Educacional Especializado (PAEE) · Dados fictícios de demonstração',
                    size: 16,
                    color: '64748B',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: 'ANEXO III – PLANO DE ATENDIMENTO EDUCACIONAL ESPECIALIZADO / PAEE',
                bold: true,
                size: 24,
                font: 'Calibri',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 180 },
            children: [
              new TextRun({
                text: d.bimesterLabel || '(   ) Bimestre',
                bold: true,
                size: 21,
                font: 'Calibri',
              }),
            ],
          }),

          // I - Informações do estudante
          new Paragraph({
            spacing: { before: 80, after: 60 },
            children: [new TextRun({ text: 'I - Informações do estudante', bold: true, size: 22, font: 'Calibri' })],
          }),
          new Paragraph({
            spacing: { after: 100 },
            children: [new TextRun({ text: '1- Dados pessoais e escolares', bold: true, size: 21, font: 'Calibri' })],
          }),

          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              // a) Identificação
              new TableRow({
                children: [
                  new TableCell({
                    columnSpan: 2,
                    borders: tableBorder(),
                    shading: headerShading(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        children: [new TextRun({ text: 'a) Identificação do estudante', bold: true, size: 20, font: 'Calibri' })],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    columnSpan: 2,
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Nome completo: ', bold: true, size: 20, font: 'Calibri' }),
                          new TextRun({ text: d.fullName || '', size: 20, font: 'Calibri' }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 62, type: WidthType.PERCENTAGE },
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Data de Nascimento: ', bold: true, size: 20, font: 'Calibri' }),
                          new TextRun({ text: d.birthDate || '', size: 20, font: 'Calibri' }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 38, type: WidthType.PERCENTAGE },
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Idade: ', bold: true, size: 20, font: 'Calibri' }),
                          new TextRun({ text: d.age || '', size: 20, font: 'Calibri' }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    columnSpan: 2,
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Sexo: ', bold: true, size: 20, font: 'Calibri' }),
                          new TextRun({
                            text: `${checkboxMark(d.sex === 'feminino')} Feminino   ${checkboxMark(d.sex === 'masculino')} Masculino`,
                            size: 20,
                            font: 'Calibri',
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),

              // b) Escolaridade
              new TableRow({
                children: [
                  new TableCell({
                    columnSpan: 2,
                    borders: tableBorder(),
                    shading: headerShading(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        children: [new TextRun({ text: 'b) Escolaridade', bold: true, size: 20, font: 'Calibri' })],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    columnSpan: 2,
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Escola: ', bold: true, size: 20, font: 'Calibri' }),
                          new TextRun({ text: d.schoolName || '', size: 20, font: 'Calibri' }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 40, type: WidthType.PERCENTAGE },
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Ano/Série/Turma: ', bold: true, size: 20, font: 'Calibri' }),
                          new TextRun({ text: d.gradeAndClass || '', size: 20, font: 'Calibri' }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 60, type: WidthType.PERCENTAGE },
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: 'Turno: ', bold: true, size: 20, font: 'Calibri' }),
                          new TextRun({
                            text: `${checkboxMark(d.shift === 'manha')} Manhã  ${checkboxMark(d.shift === 'tarde')} Tarde  ${checkboxMark(d.shift === 'noite')} Noite  ${checkboxMark(d.shift === 'integral')} Integral`,
                            size: 19,
                            font: 'Calibri',
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),

              // c) Elegibilidade
              new TableRow({
                children: [
                  new TableCell({
                    columnSpan: 2,
                    borders: tableBorder(),
                    shading: headerShading(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: 'c) Estudante elegível aos serviços da educação especial',
                            bold: true,
                            size: 20,
                            font: 'Calibri',
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              ...[
                [
                  `${checkboxMark(el.deficienciaIntelectual)} Deficiência Intelectual`,
                  `${checkboxMark(el.deficienciaVisual)} Deficiência Visual`,
                ],
                [
                  `${checkboxMark(el.deficienciaFisica)} Deficiência Física`,
                  `${checkboxMark(el.deficienciaAuditivaSurdez)} Deficiência Auditiva/Surdez`,
                ],
                [
                  `${checkboxMark(el.surdocegueira)} Surdocegueira`,
                  `${checkboxMark(el.deficienciaMultipla)} Deficiência Múltipla`,
                ],
                [
                  `${checkboxMark(el.altasHabilidades)} Altas Habilidades/Superdotação`,
                  `${checkboxMark(el.tea)} Transtorno do Espectro Autista - TEA`,
                ],
              ].map(
                ([left, right]) =>
                  new TableRow({
                    children: [
                      new TableCell({
                        width: { size: 50, type: WidthType.PERCENTAGE },
                        borders: tableBorder(),
                        margins: cellMargins(),
                        children: [new Paragraph({ children: [new TextRun({ text: left, size: 20, font: 'Calibri' })] })],
                      }),
                      new TableCell({
                        width: { size: 50, type: WidthType.PERCENTAGE },
                        borders: tableBorder(),
                        margins: cellMargins(),
                        children: [new Paragraph({ children: [new TextRun({ text: right, size: 20, font: 'Calibri' })] })],
                      }),
                    ],
                  })
              ),

              // d) Nível de apoio
              new TableRow({
                children: [
                  new TableCell({
                    columnSpan: 2,
                    borders: tableBorder(),
                    shading: headerShading(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        children: [new TextRun({ text: 'd) Nível de apoio', bold: true, size: 20, font: 'Calibri' })],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    columnSpan: 2,
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: `${checkboxMark(d.supportLevel === '1')} Nível 1   ${checkboxMark(d.supportLevel === '2')} Nível 2   ${checkboxMark(d.supportLevel === '3')} Nível 3`,
                            size: 20,
                            font: 'Calibri',
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    columnSpan: 2,
                    borders: tableBorder(),
                    margins: cellMargins(),
                    children: [
                      new Paragraph({
                        spacing: { after: 60 },
                        children: [new TextRun({ text: 'Observações:', bold: true, size: 20, font: 'Calibri' })],
                      }),
                      ...multilineParagraphs(d.studentObservations, 3),
                    ],
                  }),
                ],
              }),
            ],
          }),

          // II - Informações identificadas no Estudo de Caso
          new Paragraph({
            spacing: { before: 220, after: 80 },
            children: [
              new TextRun({ text: 'II- Informações identificadas no Estudo de Caso', bold: true, size: 22, font: 'Calibri' }),
            ],
          }),
          ...multilineParagraphs(d.caseStudyFindings, 4),

          // III - Apoios, Recursos e Serviços
          new Paragraph({
            spacing: { before: 200, after: 80 },
            children: [new TextRun({ text: 'III - Apoios, Recursos e Serviços', bold: true, size: 22, font: 'Calibri' })],
          }),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: 'A partir do Estudo de Caso, analisar e indicar os serviços que devem ser disponibilizados conforme necessidade do estudante.',
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          ...[
            `${checkboxMark(sv.recursosPedagogicosTa)} Recursos Pedagógicos, de Acessibilidade e de Tecnologia Assistiva.`,
            `${checkboxMark(sv.professorLibras)} Professor de Libras ou Professor interlocutor de Libras`,
            `${checkboxMark(sv.professorInstrutorMediador)} Professor Instrutor-mediador ou Guia-intérprete`,
            `Serviço de Profissional de Apoio Escolar   ${checkboxMark(sv.profissionalApoioEscolar === 'sim')} Sim   ${checkboxMark(sv.profissionalApoioEscolar === 'nao')} Não`,
            `${checkboxMark(sv.alimentacao)} Alimentação, no cotidiano escolar;`,
            `${checkboxMark(sv.higiene)} Higiene pessoal, íntima e bucal, incluindo o apoio para utilização do banheiro no cotidiano escolar;`,
            `${checkboxMark(sv.locomocao)} Locomoção nos ambientes escolares e espaços alternativos para atividades escolares;`,
            `${checkboxMark(sv.autocuidado)} Autocuidado no cotidiano escolar;`,
            `${checkboxMark(sv.mediacaoAtividades)} Mediação e auxílio à superação dos desafios gerais relacionados às atividades escolares;`,
            `${checkboxMark(sv.suporteComunicacaoInteracao)} Suporte à comunicação e à interação social;`,
          ].map(
            (item) =>
              new Paragraph({
                spacing: { after: 70 },
                children: [new TextRun({ text: item, size: 20, font: 'Calibri' })],
              })
          ),

          new Paragraph({
            spacing: { before: 140, after: 60 },
            children: [new TextRun({ text: 'Instrumentos para oportunizar a socialização:', bold: true, size: 20, font: 'Calibri' })],
          }),
          ...multilineParagraphs(d.socializationInstruments, 3),

          new Paragraph({
            spacing: { before: 140, after: 60 },
            children: [new TextRun({ text: 'Descrever os motivos para indicação do apoio:', bold: true, size: 20, font: 'Calibri' })],
          }),
          ...multilineParagraphs(d.supportJustification, 3),

          new Paragraph({
            spacing: { before: 140, after: 60 },
            children: [
              new TextRun({
                text: 'Descrever as habilidades que serão desenvolvidas durante o Atendimento Educacional Especializado - AEE de forma complementar ou suplementar ao currículo:',
                bold: true,
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          ...multilineParagraphs(d.aeeSkills, 4),

          new Paragraph({
            spacing: { before: 140, after: 60 },
            children: [
              new TextRun({
                text: 'Descrever quais estratégias serão utilizadas para desenvolvimento das habilidades descritas no Atendimento Educacional Especializado (Sala de Recursos ou Modalidade Itinerante):',
                bold: true,
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          ...multilineParagraphs(d.aeeStrategies, 4),

          // Planejamento Bimestral (1º ao 4º Bimestre)
          new Paragraph({
            spacing: { before: 180, after: 100 },
            children: [
              new TextRun({
                text: 'Descreva o planejamento bimestral, apresentando as ações pedagógicas propostas para promover o desenvolvimento da aprendizagem do estudante.',
                bold: true,
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              ['1° Bimestre', d.bimesterPlan1],
              ['2° Bimestre', d.bimesterPlan2],
              ['3° Bimestre', d.bimesterPlan3],
              ['4° Bimestre', d.bimesterPlan4],
            ].map(
              ([label, val]) =>
                new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 20, type: WidthType.PERCENTAGE },
                      borders: tableBorder(),
                      shading: headerShading(),
                      margins: cellMargins(),
                      children: [
                        new Paragraph({
                          children: [new TextRun({ text: String(label), bold: true, size: 20, font: 'Calibri' })],
                        }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 80, type: WidthType.PERCENTAGE },
                      borders: tableBorder(),
                      margins: cellMargins(),
                      children: multilineParagraphs(val, 3),
                    }),
                  ],
                })
            ),
          }),

          // Orientações à equipe escolar e recursos
          new Paragraph({
            spacing: { before: 180, after: 60 },
            children: [
              new TextRun({
                text: 'Em relação ao Professor Regente de classes e turmas ou professor de componentes curriculares, registrar as informações necessárias, contribuindo com a atuação do Professor:',
                bold: true,
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          ...multilineParagraphs(d.regentTeacherGuidance, 3),

          new Paragraph({
            spacing: { before: 140, after: 60 },
            children: [
              new TextRun({
                text: 'Em relação ao Projeto Ensino Colaborativo realizado no turno escolar, registrar as informações necessárias, contribuindo com a atuação do Professor Especializado atuante:',
                bold: true,
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          ...multilineParagraphs(d.collaborativeTeachingGuidance, 3),

          new Paragraph({
            spacing: { before: 140, after: 60 },
            children: [
              new TextRun({
                text: 'Em relação à equipe gestora e outros profissionais da Escola (Gerente de Organização escolar - GOE, Profissional de Apoio Escolar, merendeira, entre outros), registrar as informações necessárias, contribuindo com a atuação dos profissionais:',
                bold: true,
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          ...multilineParagraphs(d.schoolTeamGuidance, 3),

          new Paragraph({
            spacing: { before: 140, after: 60 },
            children: [
              new TextRun({
                text: 'Descreva os materiais pedagógicos, recursos de acessibilidade e tecnologias assistivas que devem ser adaptados ou disponibilizados para garantir o acesso do estudante aos conteúdos curriculares:',
                bold: true,
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          ...multilineParagraphs(d.adaptedMaterialsAndTa, 3),

          new Paragraph({
            spacing: { before: 140, after: 60 },
            children: [
              new TextRun({
                text: 'Indicar materiais e equipamentos a serem adquiridos pela Escola, por meio dos recursos do PDDE-Paulista:',
                bold: true,
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          ...multilineParagraphs(d.pddeAcquisitionItems, 3),

          new Paragraph({
            spacing: { before: 140, after: 60 },
            children: [
              new TextRun({
                text: 'Quais medidas a escola deve implementar para superar as barreiras identificadas no Estudo de Caso?',
                bold: true,
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          ...multilineParagraphs(d.schoolBarrierRemovalMeasures, 3),

          // Data e Assinaturas
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 220, after: 160 },
            children: [
              new TextRun({
                text: d.locationAndDate || 'Município/UF, (mês) de 2026.',
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 180 },
            children: [new TextRun({ text: 'ASSINATURAS:', bold: true, size: 20, font: 'Calibri' })],
          }),
          ...[
            { label: 'Diretor Escolar', filled: d.directorName },
            { label: 'CGPG', filled: d.cgpgName },
            {
              label: 'Professora do Atendimento Especializado / Professora do Ensino Colaborativo',
              filled: d.aeeAndCollabTeacherName,
            },
          ].flatMap((sig) => [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 180, after: 40 },
              children: [new TextRun({ text: '____________________________________________________________', size: 20, font: 'Calibri' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 60 },
              children: [
                new TextRun({
                  text: sig.filled ? `${sig.filled} — ${sig.label}` : sig.label,
                  bold: true,
                  size: 19,
                  font: 'Calibri',
                }),
              ],
            }),
          ]),

          new Paragraph({
            spacing: { before: 200, after: 180 },
            children: [
              new TextRun({
                text: 'ASSINATURA DOS PROFESSORES REGENTES DE CLASSES E TURMAS OU PROFESSORES DE COMPONENTES CURRICULARES:',
                bold: true,
                size: 19,
                font: 'Calibri',
              }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    borders: {
                      top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                      bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                      left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                      right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                    },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: '_____________________________', size: 20, font: 'Calibri' })],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({ text: `Nome: ${d.regent1Name || ''}`, bold: true, size: 19, font: 'Calibri' }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({ text: `Componente: ${d.regent1Subject || ''}`, bold: true, size: 19, font: 'Calibri' }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    borders: {
                      top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                      bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                      left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                      right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                    },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: '_____________________________', size: 20, font: 'Calibri' })],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({ text: `Nome: ${d.regent2Name || ''}`, bold: true, size: 19, font: 'Calibri' }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                          new TextRun({ text: `Componente: ${d.regent2Subject || ''}`, bold: true, size: 19, font: 'Calibri' }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          new Paragraph({
            spacing: { before: 240, after: 160 },
            children: [new TextRun({ text: 'CIÊNCIA RESPONSÁVEL LEGAL:', bold: true, size: 20, font: 'Calibri' })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: '____________________________________________________________________',
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
        ],
      },
    ],
  });

  return Packer.toBuffer(doc);
}

export async function buildSamplePaeeTemplateDocx(): Promise<Buffer> {
  return buildOfficialPaeeDocx();
}

/**
 * Generates an editable Word (.docx) following the official Anexo IV (PEI) or Anexo III (PAEE)
 * template from a PedagogicalDocument's structured fields (used in demo downloads and fallback exports).
 */
export async function buildOfficialDocxFromPedagogicalDocument(
  doc: PedagogicalDocument,
  student: Student
): Promise<Buffer> {
  const fieldMap = new Map<string, string>();
  for (const f of doc.content?.fields || []) {
    fieldMap.set(f.fieldKey, String(f.value || '').trim());
  }
  const get = (key: string, fallback = '') => fieldMap.get(key) || fallback;

  if (doc.docType === 'pei') {
    const rawBim = get('pei_periodo', doc.bimester || '1º Bimestre');
    const bimester = rawBim.includes('4')
      ? '4'
      : rawBim.includes('3')
      ? '3'
      : rawBim.includes('2')
      ? '2'
      : '1';
    const skillsFromObjectives = (doc.content.peiObjectives || [])
      .map((o) => `${o.skillCode ? `(${o.skillCode}) ` : ''}${o.skillDescription}\nObjetivo adaptado: ${o.adaptedObjective}`)
      .join('\n\n');
    return buildOfficialPeiDocx({
      schoolHeader: student.schoolName || 'E.M. Horizonte Inclusivo (Exemplo Fictício)',
      studentName: get('pei_estudante', student.displayName),
      regentTeacherName: get('pei_professor_regente', doc.authorName || 'Prof. Carlos Almeida'),
      subject: get('pei_componente', doc.subject || 'Polivalente'),
      gradeLevel: get('pei_serie', `${student.gradeLevel}${student.classroom ? ` · ${student.classroom}` : ''}`),
      bimester,
      collaborativeTeacher: get('pei_ensino_colaborativo', 'Prof.ª Renata Nogueira (Ensino Colaborativo)'),
      aeeTeacher: get('pei_aee', 'Prof.ª Mariana Costa (AEE)'),
      skillsText: get('pei_habilidades', skillsFromObjectives),
      contentsText: get('pei_conteudos', doc.title),
      pedagogicalStrategies: get('pei_estrategias', student.workingStrategies),
      accessibilityResources: get('pei_recursos_acessibilidade', student.accessibilityResources),
      monitoringInstruments: get('pei_instrumentos_acompanhamento', 'Registros de acompanhamento e rubricas inclusivas no ApoIA.Edu.'),
      recommendedActivitiesAndMedia: get('pei_materiais_complementares', ''),
      locationAndDate: get('pei_local_data', 'Município Exemplo/SP, 10 de março de 2026.'),
      directorName: get('pei_diretor', 'Marcos Vinícius Rocha'),
      coordinatorName: get('pei_coordenador', 'Helena Martins'),
      regentDiscipline: get('pei_componente', doc.subject || ''),
    });
  }

  if (doc.docType === 'paee') {
    const elegStr = get('paee_elegibilidade', '').toLowerCase();
    const servStr = get('paee_servicos', '').toLowerCase();
    const apoioEscolarStr = get('paee_profissional_apoio', '').toLowerCase();
    const shiftRaw = get('paee_turno', '').toLowerCase();
    const sexRaw = get('paee_sexo', '').toLowerCase();
    const levelRaw = get('paee_nivel_apoio', '');

    return buildOfficialPaeeDocx({
      schoolHeader: student.schoolName || 'E.M. Horizonte Inclusivo (Exemplo Fictício)',
      bimesterLabel: get('paee_bimestre', doc.bimester || '1º ao 4º Bimestre · 2026'),
      fullName: get('paee_nome_completo', student.displayName),
      birthDate: get('paee_data_nascimento', ''),
      age: get('paee_idade', ''),
      sex: sexRaw.includes('fem') ? 'feminino' : sexRaw.includes('masc') ? 'masculino' : '',
      schoolName: get('paee_escola', student.schoolName),
      gradeAndClass: get('paee_ano_turma', `${student.gradeLevel} · ${student.classroom}`),
      shift: shiftRaw.includes('integral')
        ? 'integral'
        : shiftRaw.includes('noite')
        ? 'noite'
        : shiftRaw.includes('tarde')
        ? 'tarde'
        : 'manha',
      eligibility: {
        deficienciaIntelectual: elegStr.includes('intelectual'),
        deficienciaVisual: elegStr.includes('visual'),
        deficienciaFisica: elegStr.includes('física') || elegStr.includes('fisica'),
        deficienciaAuditivaSurdez: elegStr.includes('auditiva') || elegStr.includes('surdez'),
        surdocegueira: elegStr.includes('surdocegueira'),
        deficienciaMultipla: elegStr.includes('múltipla') || elegStr.includes('multipla'),
        altasHabilidades: elegStr.includes('altas habilidades') || elegStr.includes('superdota'),
        tea: elegStr.includes('autista') || elegStr.includes('tea'),
      },
      supportLevel: levelRaw.includes('3') ? '3' : levelRaw.includes('2') ? '2' : levelRaw.includes('1') ? '1' : '',
      studentObservations: get('paee_observacoes', student.learningLevel),
      caseStudyFindings: get('paee_estudo_de_caso', student.latestPedagogicalEval),
      services: {
        recursosPedagogicosTa: servStr.includes('tecnologia assistiva') || servStr.includes('recursos pedag'),
        professorLibras: servStr.includes('libras'),
        professorInstrutorMediador: servStr.includes('instrutor-mediador') || servStr.includes('guia-intérprete'),
        profissionalApoioEscolar: apoioEscolarStr.startsWith('sim') ? 'sim' : apoioEscolarStr.startsWith('não') || apoioEscolarStr.startsWith('nao') ? 'nao' : '',
        alimentacao: apoioEscolarStr.includes('alimentação') || apoioEscolarStr.includes('alimentacao'),
        higiene: apoioEscolarStr.includes('higiene'),
        locomocao: apoioEscolarStr.includes('locomoção') || apoioEscolarStr.includes('locomocao'),
        autocuidado: apoioEscolarStr.includes('autocuidado'),
        mediacaoAtividades: apoioEscolarStr.includes('mediação') || apoioEscolarStr.includes('mediacao'),
        suporteComunicacaoInteracao: apoioEscolarStr.includes('comunicação') || apoioEscolarStr.includes('comunicacao'),
      },
      socializationInstruments: get('paee_socializacao', ''),
      supportJustification: get('paee_motivos_apoio', ''),
      aeeSkills: get('paee_habilidades_aee', ''),
      aeeStrategies: get('paee_estrategias_aee', student.workingStrategies),
      bimesterPlan1: get('paee_bimestre_1', ''),
      bimesterPlan2: get('paee_bimestre_2', ''),
      bimesterPlan3: get('paee_bimestre_3', ''),
      bimesterPlan4: get('paee_bimestre_4', ''),
      regentTeacherGuidance: get('paee_orientacao_regente', ''),
      collaborativeTeachingGuidance: get('paee_orientacao_colaborativo', ''),
      schoolTeamGuidance: get('paee_orientacao_gestao', ''),
      adaptedMaterialsAndTa: get('paee_materiais_adaptados', student.accessibilityResources),
      pddeAcquisitionItems: get('paee_pdde_paulista', ''),
      schoolBarrierRemovalMeasures: get('paee_superacao_barreiras', ''),
      locationAndDate: get('paee_local_data', 'Município Exemplo/SP, Março de 2026.'),
      directorName: get('paee_diretor', 'Marcos Vinícius Rocha'),
      cgpgName: get('paee_cgpg', 'Helena Martins'),
      aeeAndCollabTeacherName: get('paee_prof_aee_colab', 'Prof.ª Mariana Costa (AEE) / Prof.ª Renata Nogueira (Ensino Colaborativo)'),
      regent1Name: get('paee_regente_1_nome', 'Prof. Carlos Almeida'),
      regent1Subject: get('paee_regente_1_componente', 'Polivalente / Matemática'),
      regent2Name: get('paee_regente_2_nome', 'Prof.ª Beatriz Lemos'),
      regent2Subject: get('paee_regente_2_componente', 'Língua Portuguesa / Ciências'),
    });
  }

  if (doc.docType === 'estudo_de_caso') {
    const elegStr = get('ec_elegibilidade', '').toLowerCase();
    const levelRaw = get('ec_nivel_apoio', '');
    const allowContactRaw = get('ec_autoriza_contato', '').toLowerCase();
    return buildOfficialEstudoDeCasoDocx({
      regionalUnit: get('ec_ure', 'Unidade Regional de Ensino da Região de Exemplo'),
      schoolHeader: get('ec_escola_cabecalho', `${student.schoolName || 'Escola Exemplo'} – CIE: 000000`),
      schoolAddress: get('ec_escola_endereco', 'Av. Horizonte Inclusivo, nº 120, Bairro Centro, CEP: 01000-000 - Município Exemplo - SP'),
      schoolContact: get('ec_escola_contato', 'Tel. (11) 3000-0000 – E-mail: escola.exemplo@educacao.sp.gov.br'),
      studentName: get('ec_nome_estudante', student.displayName),
      birthDate: get('ec_data_nascimento', ''),
      age: get('ec_idade', ''),
      schoolName: get('ec_escola', student.schoolName),
      gradeLevel: get('ec_ano_serie', `${student.gradeLevel}${student.classroom ? ` · ${student.classroom}` : ''}`),
      shift: get('ec_turno', 'Manhã'),
      homeAddress: get('ec_endereco', ''),
      guardians: get('ec_responsaveis', ''),
      phone: get('ec_telefone', ''),
      emergencyContact: get('ec_emergencia', ''),
      eligibility: {
        deficienciaIntelectual: elegStr.includes('intelectual'),
        deficienciaVisual: elegStr.includes('visual'),
        deficienciaFisica: elegStr.includes('física') || elegStr.includes('fisica'),
        deficienciaAuditiva: elegStr.includes('auditiva') || elegStr.includes('surdez'),
        surdocegueira: elegStr.includes('surdocegueira'),
        deficienciaMultipla: elegStr.includes('múltipla') || elegStr.includes('multipla'),
        altasHabilidades: elegStr.includes('altas habilidades') || elegStr.includes('superdota'),
        tea: elegStr.includes('autista') || elegStr.includes('tea'),
        outrosText: get('ec_elegibilidade_outros', ''),
      },
      supportLevel: levelRaw.includes('3') ? '3' : levelRaw.includes('2') ? '2' : levelRaw.includes('1') ? '1' : '',
      studentQ1: get('ec_estudante_q1', ''),
      studentQ2: get('ec_estudante_q2', student.interests),
      studentQ3: get('ec_estudante_q3', student.communicationModes),
      studentQ4: get('ec_estudante_q4', ''),
      studentQ5: get('ec_estudante_q5', student.accessibilityResources),
      schoolQ1: get('ec_escola_q1', ''),
      schoolQ2: get('ec_escola_q2', student.interests),
      schoolQ3: get('ec_escola_q3', student.strengths),
      schoolQ4: get('ec_escola_q4', ''),
      schoolQ5: get('ec_escola_q5', ''),
      schoolQ6: get('ec_escola_q6', student.barriers),
      familyQ1: get('ec_familia_q1', ''),
      familyQ2: get('ec_familia_q2', ''),
      familyQ3: get('ec_familia_q3', ''),
      familyQ4: get('ec_familia_q4', ''),
      familyQ5: get('ec_familia_q5', ''),
      familyQ6: get('ec_familia_q6', ''),
      familyQ7: get('ec_familia_q7', ''),
      familyQ8: get('ec_familia_q8', ''),
      familyQ9Summary: get('ec_familia_q9', ''),
      clinicalSpecialty: get('ec_clinico_especialidade', ''),
      clinicalProfessional: get('ec_clinico_profissional', ''),
      clinicalContact: get('ec_clinico_contato', ''),
      clinicalLocation: get('ec_clinico_local', ''),
      clinicalSchedule: get('ec_clinico_horario', ''),
      clinicalWeekdays: get('ec_clinico_dias', ''),
      allowContactProfessionals: allowContactRaw.startsWith('sim')
        ? 'sim'
        : allowContactRaw.startsWith('não') || allowContactRaw.startsWith('nao')
        ? 'nao'
        : '',
      contactSpecify: get('ec_autoriza_especificar', ''),
      contactNoReason: get('ec_autoriza_justificativa', ''),
      contactEmail: get('ec_autoriza_email', ''),
      specialistQ1Literacy: get('ec_esp_q1_leitura_escrita', student.learningLevel),
      specialistQ2Math: get('ec_esp_q2_matematica', ''),
      specialistQ3Repetitive: get('ec_esp_q3_repetitivos', ''),
      specialistQ4Hyperfocus: get('ec_esp_q4_hiperfoco', ''),
      specialistQ5Communication: get('ec_esp_q5_comunicacao', student.communicationModes),
      specialistQ6Motor: get('ec_esp_q6_motor', ''),
      specialistQ7Accessibility: get('ec_esp_q7_acessibilidade', student.accessibilityResources),
      locationAndDate: get('ec_local_data', 'Município Exemplo, 18 de fevereiro de 2026'),
      directorName: get('ec_diretor_nome', 'Marcos Vinícius Rocha'),
      directorRg: get('ec_diretor_rg', '00.000.000-0'),
      coordinatorName: get('ec_coordenador_nome', 'Helena Martins'),
      coordinatorRg: get('ec_coordenador_rg', '00.000.000-1'),
      specialistName: get('ec_especialista_nome', 'Prof.ª Mariana Costa'),
      specialistRg: get('ec_especialista_rg', '00.000.000-2'),
      specialistArea: get('ec_especialista_area', 'Educação Especial / AEE'),
    });
  }

  return buildSampleEstudoDeCasoTemplateDocx();
}

// ==================== ANEXO II — ESTUDO DE CASO (RESOLUÇÃO SEDUC Nº 129/2025) ====================

export interface OfficialEstudoDeCasoTemplateData {
  regionalUnit?: string;
  schoolHeader?: string;
  schoolAddress?: string;
  schoolContact?: string;
  studentName?: string;
  birthDate?: string;
  age?: string;
  schoolName?: string;
  gradeLevel?: string;
  shift?: string;
  homeAddress?: string;
  guardians?: string;
  phone?: string;
  emergencyContact?: string;
  eligibility?: {
    deficienciaIntelectual?: boolean;
    deficienciaVisual?: boolean;
    deficienciaFisica?: boolean;
    deficienciaAuditiva?: boolean;
    surdocegueira?: boolean;
    deficienciaMultipla?: boolean;
    altasHabilidades?: boolean;
    tea?: boolean;
    outrosText?: string;
  };
  supportLevel?: '1' | '2' | '3' | '';
  studentQ1?: string;
  studentQ2?: string;
  studentQ3?: string;
  studentQ4?: string;
  studentQ5?: string;
  schoolQ1?: string;
  schoolQ2?: string;
  schoolQ3?: string;
  schoolQ4?: string;
  schoolQ5?: string;
  schoolQ6?: string;
  familyQ1?: string;
  familyQ2?: string;
  familyQ3?: string;
  familyQ4?: string;
  familyQ5?: string;
  familyQ6?: string;
  familyQ7?: string;
  familyQ8?: string;
  familyQ9Summary?: string;
  clinicalSpecialty?: string;
  clinicalProfessional?: string;
  clinicalContact?: string;
  clinicalLocation?: string;
  clinicalSchedule?: string;
  clinicalWeekdays?: string;
  allowContactProfessionals?: 'sim' | 'nao' | '';
  contactSpecify?: string;
  contactNoReason?: string;
  contactEmail?: string;
  specialistQ1Literacy?: string;
  specialistQ2Math?: string;
  specialistQ3Repetitive?: string;
  specialistQ4Hyperfocus?: string;
  specialistQ5Communication?: string;
  specialistQ6Motor?: string;
  specialistQ7Accessibility?: string;
  locationAndDate?: string;
  directorName?: string;
  directorRg?: string;
  coordinatorName?: string;
  coordinatorRg?: string;
  specialistName?: string;
  specialistRg?: string;
  specialistArea?: string;
}

function sectionBanner(title: string): Paragraph {
  return new Paragraph({
    spacing: { before: 220, after: 110 },
    shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'E5E7EB' },
    children: [new TextRun({ text: title, bold: true, size: 21, font: 'Calibri', color: '0F172A' })],
  });
}

function questionWithAnswer(numberAndPrompt: string, answer?: string, isBlank?: boolean): Paragraph[] {
  const out: Paragraph[] = [
    new Paragraph({
      spacing: { before: 100, after: 50 },
      children: [new TextRun({ text: numberAndPrompt, bold: !isBlank, size: 20, font: 'Calibri' })],
    }),
  ];
  if (answer && answer.trim()) {
    out.push(...multilineParagraphs(answer, 1));
  } else {
    out.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [new TextRun({ text: ' ', size: 20, font: 'Calibri' })],
      })
    );
  }
  return out;
}

export async function buildOfficialEstudoDeCasoDocx(
  data?: Partial<OfficialEstudoDeCasoTemplateData>
): Promise<Buffer> {
  const d = data || {};
  const isBlank = !d.studentName;
  const el = d.eligibility || {};

  const doc = new Document({
    sections: [
      {
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: d.regionalUnit || 'Unidade Regional de Ensino da Região de XXXXXX',
                    bold: true,
                    size: 20,
                    font: 'Calibri',
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: d.schoolHeader || 'Escola XXXXXXX – CIE: XXXXXX',
                    bold: true,
                    size: 19,
                    font: 'Calibri',
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: d.schoolAddress || 'Av./Rua: XXXXXX, nº: XXXXX, Bairro XXXXX, CEP: XXXXXX - Município - SP',
                    bold: true,
                    size: 18,
                    font: 'Calibri',
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 80 },
                children: [
                  new TextRun({
                    text: d.schoolContact || 'Tel. (XX) – E-mail: XXXXXXXXX',
                    bold: true,
                    size: 18,
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: isBlank
                      ? 'ANEXO II – Estudo de Caso · Resolução SEDUC nº 129/2025 · ApoIA.Edu'
                      : 'ANEXO II – Estudo de Caso (Resolução SEDUC nº 129/2025) · Dados fictícios de demonstração',
                    size: 16,
                    color: '64748B',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          // Title Banner matching PDF
          new Paragraph({
            alignment: AlignmentType.CENTER,
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: '0F172A' },
            spacing: { before: 40, after: 40 },
            children: [new TextRun({ text: 'ESTUDO DE CASO', bold: true, size: 24, color: 'FFFFFF', font: 'Calibri' })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 180 },
            children: [
              new TextRun({
                text: 'ANEXO II - RESOLUÇÃO SEDUC Nº 129/2025',
                bold: true,
                size: 21,
                font: 'Calibri',
              }),
            ],
          }),

          // SECTION I
          sectionBanner('I - Das informações Gerais do Estudante:'),
          ...[
            ['Nome do estudante: ', d.studentName || ''],
            ['Data de nascimento: ', d.birthDate || '__/___/_______'],
            ['Idade: ', d.age || ''],
            ['Escola: ', d.schoolName || ''],
            ['Ano/série: ', d.gradeLevel || ''],
            ['Turno: ', d.shift || ''],
            ['Endereço residencial: ', d.homeAddress || ''],
            ['Responsáveis: ', d.guardians || ''],
            ['Telefone: ', d.phone || ''],
            ['Em caso de emergência, a quem contatar? (nome /telefone /WhatsApp/outros): ', d.emergencyContact || ''],
          ].map(
            ([label, value]) =>
              new Paragraph({
                spacing: { after: 55 },
                children: [
                  new TextRun({ text: label, bold: true, size: 20, font: 'Calibri' }),
                  new TextRun({ text: value, size: 20, font: 'Calibri' }),
                ],
              })
          ),

          new Paragraph({
            spacing: { before: 90, after: 80 },
            children: [
              new TextRun({
                text: 'Estudante elegível aos serviços da Educação Especial',
                bold: true,
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          ...[
            `${checkboxMark(el.deficienciaIntelectual)} Deficiência Intelectual`,
            `${checkboxMark(el.deficienciaVisual)} Deficiência Visual`,
            `${checkboxMark(el.deficienciaFisica)} Deficiência Física`,
            `${checkboxMark(el.deficienciaAuditiva)} Deficiência Auditiva`,
            `${checkboxMark(el.surdocegueira)} Surdocegueira`,
            `${checkboxMark(el.deficienciaMultipla)} Deficiência Múltipla`,
            `${checkboxMark(el.altasHabilidades)} Altas Habilidades/Superdotação`,
            `${checkboxMark(el.tea)} Transtorno do Espectro Autista - TEA`,
            `${checkboxMark(Boolean(el.outrosText))} Outros ${el.outrosText || '___________________'}`,
          ].map(
            (line) =>
              new Paragraph({
                spacing: { after: 45 },
                children: [new TextRun({ text: line, size: 20, font: 'Calibri' })],
              })
          ),

          // SECTION II
          sectionBanner('II - Identificação do Nível de Apoio:'),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: `${checkboxMark(d.supportLevel === '1')} Nível de Apoio 1 - Descrição: `,
                bold: true,
                size: 20,
                font: 'Calibri',
              }),
              new TextRun({
                text: 'O estudante realiza a maior parte das atividades de forma autônoma, mas em alguns momentos podem necessitar de apoio para potencializar sua comunicação, participação e integração nas demandas cotidianas do ambiente escolar. Esse apoio pode incluir assistência no uso de recursos de acessibilidade, interações sociais ou adaptações que favoreçam a participação em atividades com diferentes níveis de complexidade. Pode haver necessidade de auxílio na configuração de dispositivos ou na disponibilização de materiais pedagógicos em formatos acessíveis, como vídeos com legendas, textos com contraste ajustado ou ajustes de rotina para ampliar as interações sociais. O estudante utiliza diferentes formas de comunicação, como fala, expressões faciais, movimentos corporais e gestos, para se expressar de maneira clara, relatar informações de forma organizada e responder a perguntas com coerência. Demonstra boa interação com colegas, iniciativa, afeto, participa de eventos sociais e, na maior parte do tempo, sente-se confortável em diferentes contextos.',
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            spacing: { after: 120 },
            children: [
              new TextRun({
                text: 'Nos casos em que o estudante apresenta características relacionadas a altas habilidades/superdotação, também são consideradas as particularidades individuais de aprendizagem, especialmente quanto ao ritmo e à complexidade, que muitas vezes se evidenciam pela rapidez na assimilação de conteúdos e pela menor necessidade de repetição. Nesses casos, o apoio volta-se para a oferta de acessibilidade e de enriquecimento curricular.',
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            spacing: { after: 120 },
            children: [
              new TextRun({
                text: `${checkboxMark(d.supportLevel === '2')} Nível de Apoio 2 - Descrição: `,
                bold: true,
                size: 20,
                font: 'Calibri',
              }),
              new TextRun({
                text: 'O estudante necessita de apoio frequente para desenvolver atividades, podendo utilizar diferentes formas de comunicação e interação social. Alguns estudantes podem precisar de acolhimento e apoio para enfrentar situações que lhes causam desconforto, inclusive aquelas de natureza sensorial. Nesse contexto, é comum que necessitem de ajustes contínuos na rotina, bem como de um currículo acessível e de materiais adaptados para realizar atividades e se comunicar. O estudante pode precisar de apoio para utilizar sistemas digitais, compreender instruções e participar das propostas pedagógicas. Sua comunicação pode ocorrer por meio de um vocabulário mais restrito ou de outras formas expressivas, o que pode tornar desafiadora a compreensão ou a narração de histórias, o uso de conceitos temporais e espaciais, a organização em determinadas atividades ou o cuidado contínuo com materiais escolares.',
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            spacing: { after: 120 },
            children: [
              new TextRun({
                text: `${checkboxMark(d.supportLevel === '3')} Nível de Apoio 3 - Descrição: `,
                bold: true,
                size: 20,
                font: 'Calibri',
              }),
              new TextRun({
                text: 'O estudante apresenta desafios significativos que impactam diversas áreas da vida, requerendo apoio muito substancial e contínuo. Enfrenta grandes desafios para lidar com mudanças e demandas do ambiente, necessitando de apoio, como ajuda pessoal para participar de atividades escolares, tecnologia assistiva avançada e material adaptado para garantir sua participação nas propostas individuais e em grupo, considerando inclusive maior atenção à segurança e ao bem-estar no ambiente escolar. Esse estudante pode apresentar dificuldades para demonstrar preferências ou fazer escolhas, enfrentando diferentes desafios para seguir rotinas e resolver questões, tanto em contextos em que já está inserido quanto em novos ambientes. Podem necessitar de apoio constante para identificar situações de risco, compreender normas de segurança e cuidar de aspectos relacionados ao próprio bem-estar.',
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),

          // SECTION III
          sectionBanner('III - Informações Coletadas do/ sobre o Estudante:'),
          ...questionWithAnswer('1. O estudante gosta da escola? Tem amigos? Tem um colega predileto?', d.studentQ1, isBlank),
          ...questionWithAnswer(
            '2. Quais as atividades que mais gosta de fazer? Quais atividades são mais desafiadoras para ele? Por quê?',
            d.studentQ2,
            isBlank
          ),
          ...questionWithAnswer(
            '3. O estudante expressa suas necessidades, desejos e interesses? De que maneira?',
            d.studentQ3,
            isBlank
          ),
          ...questionWithAnswer(
            '4. O estudante costuma pedir ajuda aos professores? Quando? Em que momento? Qual é a opinião do estudante sobre seus professores?',
            d.studentQ4,
            isBlank
          ),
          ...questionWithAnswer(
            '5. O estudante está satisfeito com os apoios (material pedagógico especializado, equipamentos, informática acessível, intérprete, outros atendimentos) que dispõe no momento? Desejaria ter outros? Quais?',
            d.studentQ5,
            isBlank
          ),

          // SECTION IV
          sectionBanner('IV - Informações Coletadas da/ sobre a Escola:'),
          ...questionWithAnswer(
            '1. O estudante participa e interage em todas as atividades e espaços da escola? Se não, por quê?',
            d.schoolQ1,
            isBlank
          ),
          ...questionWithAnswer(
            '2. O que os professores regentes ou professores de componente curricular percebem sobre os interesses e expectativas do estudante em relação à sua formação escolar?',
            d.schoolQ2,
            isBlank
          ),
          ...questionWithAnswer(
            '3. Como o professor regente e/ou professor de componente curricular descreve o desempenho escolar desse estudante? Quais são as principais habilidades, potencialidades e desafios?',
            d.schoolQ3,
            isBlank
          ),
          ...questionWithAnswer(
            '4. Como é o envolvimento afetivo e social da turma com o estudante?',
            d.schoolQ4,
            isBlank
          ),
          ...questionWithAnswer(
            '5. Como a comunidade escolar percebe a interação do estudante com seus colegas de turma?',
            d.schoolQ5,
            isBlank
          ),
          ...questionWithAnswer(
            '6. Quais são as barreiras (comunicacionais, arquitetônicas, atitudinais ou outras) do ambiente escolar que impedem a participação plena do estudante na escola?',
            d.schoolQ6,
            isBlank
          ),

          // SECTION V
          sectionBanner('V - Informações Coletadas da/ sobre a Família e/ou Responsáveis:'),
          ...questionWithAnswer('1. Qual é a opinião da família sobre a vida escolar do estudante?', d.familyQ1, isBlank),
          ...questionWithAnswer(
            '2. A família se envolve com a escola? Participa de reuniões, de comemorações, entre outras atividades da escola?',
            d.familyQ2,
            isBlank
          ),
          ...questionWithAnswer(
            '3. Tem consciência dos direitos de seu filho à educação inclusiva? Exige a garantia de seus direitos?',
            d.familyQ3,
            isBlank
          ),
          ...questionWithAnswer(
            '4. A família identifica habilidades, necessidades e desafios na vida pessoal e escolar do estudante? Quais?',
            d.familyQ4,
            isBlank
          ),
          ...questionWithAnswer(
            '5. Quais as expectativas da família com relação ao desenvolvimento e escolarização de seu filho?',
            d.familyQ5,
            isBlank
          ),
          ...questionWithAnswer(
            '6. Quais são as expectativas da família em relação ao futuro profissional do estudante e sua inserção no mercado de trabalho?',
            d.familyQ6,
            isBlank
          ),
          ...questionWithAnswer(
            '7. Como a família percebe as reações do filho diante de situações que exigem autorregulação emocional, como momentos de frustração, cansaço ou mudanças na rotina? Quais estratégias têm sido adotadas pela família para lidar com essas situações?',
            d.familyQ7,
            isBlank
          ),
          ...questionWithAnswer(
            '8. A família gostaria de informar sobre alguma particularidade ou necessidade específica do estudante, seja em relação à alimentação, higiene, comunicação, habilidades sociais ou outras áreas do cotidiano que exijam atenção?',
            d.familyQ8,
            isBlank
          ),
          ...questionWithAnswer(
            '9. O estudante realiza algum tipo de acompanhamento clínico ou terapêutico? Se sim, especificar o tipo do acompanhamento (ex.: fonoaudiologia, psicologia, terapia ocupacional, entre outros) e a frequência das sessões.',
            d.familyQ9Summary,
            isBlank
          ),
          ...[
            ['a) Especialidade: ', d.clinicalSpecialty || ''],
            ['b) Profissional: ', d.clinicalProfessional || ''],
            ['c) Contato: ', d.clinicalContact || ''],
            ['d) Local: ', d.clinicalLocation || ''],
            ['e) Horário: ', d.clinicalSchedule || ''],
            ['f) Dias da Semana: ', d.clinicalWeekdays || ''],
          ].map(
            ([label, val]) =>
              new Paragraph({
                indent: { left: 360 },
                spacing: { after: 45 },
                children: [
                  new TextRun({ text: label, bold: true, size: 20, font: 'Calibri' }),
                  new TextRun({ text: val, size: 20, font: 'Calibri' }),
                ],
              })
          ),
          new Paragraph({
            spacing: { before: 100, after: 50 },
            children: [
              new TextRun({
                text: 'A fim de desenvolver um melhor trabalho pedagógico, a Escola poderá contatar os profissionais que atendem o estudante?',
                bold: true,
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: `${checkboxMark(d.allowContactProfessionals === 'sim')} SIM    ${checkboxMark(d.allowContactProfessionals === 'nao')} NÃO`,
                bold: true,
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          ...[
            ['a) Especificar: ', d.contactSpecify || ''],
            ['b) Se não, justificar: ', d.contactNoReason || ''],
            ['c) E-mail para contato: ', d.contactEmail || ''],
          ].map(
            ([label, val]) =>
              new Paragraph({
                indent: { left: 240 },
                spacing: { after: 45 },
                children: [
                  new TextRun({ text: label, bold: true, size: 20, font: 'Calibri' }),
                  new TextRun({ text: val, size: 20, font: 'Calibri' }),
                ],
              })
          ),

          // SECTION VI
          sectionBanner('VI - Informações coletadas pelo Professor Especializado da Educação Especial durante o Estudo de Caso:'),
          new Paragraph({
            spacing: { before: 80, after: 60 },
            children: [
              new TextRun({
                text: '1. Descreva o nível de proficiência do estudante em leitura e escrita, considerando os diferentes estágios do processo de alfabetização, conforme os níveis abaixo:',
                bold: true,
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),
          ...[
            [
              'Pré-silábico: ',
              'Neste estágio, o estudante ainda não relaciona a escrita aos sons da fala. Ele utiliza símbolos, desenhos ou rabiscos que não têm valor sonoro correspondente. Pode se basear no tamanho do objeto para definir a quantidade de letras que irá usar.',
            ],
            [
              'Silábico: ',
              'Neste estágio, o estudante já compreende que a escrita tem vínculo com a sonoridade das palavras. Usa uma letra para cada sílaba, e essas letras podem ou não ter valor sonoro correspondente.',
            ],
            [
              'Silábico-alfabético: ',
              'Neste estágio de transição, o estudante começa a combinar a lógica silábica com a alfabética. Ele ainda usa uma letra para representar cada sílaba, mas também passa a incluir outras letras que compõem essas sílabas, aproximando-se da escrita convencional.',
            ],
            [
              'Alfabético: ',
              'Neste estágio, o estudante já compreende a relação entre as letras e os sons, ou seja, fonemas e grafemas. Consegue escrever a maioria das palavras corretamente, embora ainda possa cometer erros de ortografia.',
            ],
          ].map(
            ([title, desc]) =>
              new Paragraph({
                indent: { left: 260 },
                alignment: AlignmentType.JUSTIFIED,
                spacing: { after: 55 },
                children: [
                  new TextRun({ text: title, bold: true, size: 19, font: 'Calibri' }),
                  new TextRun({ text: desc, size: 19, font: 'Calibri' }),
                ],
              })
          ),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            spacing: { after: 70 },
            children: [
              new TextRun({
                text: 'Para estudantes com deficiência visual ou auditiva, informe também o nível de conhecimento e uso da Língua Brasileira de Sinais – Libras e do Sistema Braille, considerando níveis semelhantes de domínio básico, intermediário e avançado.',
                italics: true,
                size: 19,
                font: 'Calibri',
              }),
            ],
          }),
          ...multilineParagraphs(d.specialistQ1Literacy, 2),
          ...questionWithAnswer(
            '2. O estudante demonstra conhecimento sobre as quatro operações matemáticas (adição, subtração, multiplicação e divisão)?',
            d.specialistQ2Math,
            isBlank
          ),
          ...questionWithAnswer(
            '3. O estudante apresenta comportamentos repetitivos ou estereotipados (movimentos, sons, padrões de fala)? Se sim, descreva quais são e em que situações costumam ocorrer.',
            d.specialistQ3Repetitive,
            isBlank
          ),
          ...questionWithAnswer(
            '4. O estudante demonstra hiperfoco em algum tema, atividade, objeto ou mesmo em pessoas específicas?',
            d.specialistQ4Hyperfocus,
            isBlank
          ),
          ...questionWithAnswer(
            '5. Como o estudante se comunica? Ele utiliza fala oral, gestos, comunicação alternativa ou outra forma? Há situações em que apresenta maior dificuldade ou maior facilidade na comunicação? Caso utilize algum recurso de comunicação alternativa, especifique como ele a utiliza na rotina escolar.',
            d.specialistQ5Communication,
            isBlank
          ),
          ...questionWithAnswer(
            '6. O estudante apresenta especificidades relacionadas ao desenvolvimento motor (coordenação fina ou ampla)? Especificar.',
            d.specialistQ6Motor,
            isBlank
          ),
          ...questionWithAnswer(
            '7. O estudante necessita de recursos de acessibilidade, como uso de materiais ampliados, letras em tamanho maior, contraste visual ou outros? Em caso afirmativo, especifique.',
            d.specialistQ7Accessibility,
            isBlank
          ),

          // Local e Data
          new Paragraph({
            spacing: { before: 240, after: 180 },
            children: [
              new TextRun({
                text: d.locationAndDate || 'Local, XXX, de XXXXX, de 202X',
                size: 20,
                font: 'Calibri',
              }),
            ],
          }),

          // SECTION VII - Assinaturas
          sectionBanner('VII - Assinaturas:'),
          ...[
            {
              name: d.directorName || 'Nome completo',
              rg: `RG: ${d.directorRg || 'XXXX'}`,
              role: 'Diretor Escolar/Diretor de Escola',
              extra: '',
            },
            {
              name: d.coordinatorName || 'Nome completo',
              rg: `RG: ${d.coordinatorRg || ''}`,
              role: 'Coordenador de Gestão Pedagógica',
              extra: '',
            },
            {
              name: d.specialistName || 'Nome completo',
              rg: `RG: ${d.specialistRg || ''}`,
              role: 'Professor Especializado em Educação Especial',
              extra: `Área: ${d.specialistArea || ''}`,
            },
          ].flatMap((sig) => [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 220, after: 30 },
              children: [new TextRun({ text: '________________________________________________________', size: 20, font: 'Calibri' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: sig.name, bold: true, size: 20, font: 'Calibri' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: sig.rg, bold: true, size: 19, font: 'Calibri' })],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: sig.extra ? 20 : 80 },
              children: [new TextRun({ text: sig.role, bold: true, size: 19, font: 'Calibri' })],
            }),
            ...(sig.extra
              ? [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 80 },
                    children: [new TextRun({ text: sig.extra, bold: true, size: 19, font: 'Calibri' })],
                  }),
                ]
              : []),
          ]),
        ],
      },
    ],
  });

  return Packer.toBuffer(doc);
}

export async function buildSampleEstudoDeCasoTemplateDocx(): Promise<Buffer> {
  return buildOfficialEstudoDeCasoDocx();
}

export async function buildSampleFormsResponseDocx(): Promise<Buffer> {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            spacing: { after: 160 },
            children: [new TextRun({ text: 'RESPOSTA DO FORMS INSTITUCIONAL — COLETA ESTUDO DE CASO (EXEMPLO)', bold: true, size: 26 })],
          }),
          new Paragraph({ children: [new TextRun({ text: 'Identificação do estudante: Lucas M. (Código LM-4B) · 4º Ano B' })] }),
          new Paragraph({ children: [new TextRun({ text: 'Relato da família: A família relata que o estudante demonstra forte interesse por astronomia, mapas e organização visual de sequências; em casa prefere orientações passo a passo com apoio de imagens.' })] }),
          new Paragraph({ children: [new TextRun({ text: 'Relato da equipe docente: Em sala de aula, comunica-se oralmente com frases objetivas e responde melhor quando o enunciado é dividido em etapas curtas ou acompanhado de cartão visual.' })] }),
          new Paragraph({ children: [new TextRun({ text: 'Barreiras selecionadas no Forms: [x] Excesso de ruído sonoro em atividades em grupo; [x] Enunciados longos sem apoio visual; [ ] Necessidade de mobiliário adaptado.' })] }),
          new Paragraph({ children: [new TextRun({ text: 'Estratégias observadas pela equipe: Uso de roteiro visual na carteira e pausas programadas de 3 minutos entre tarefas extensas.' })] }),
          new Paragraph({ children: [new TextRun({ text: 'Relato do estudante: Gosta de explicar planetas para os colegas quando utiliza cartões ilustrados.' })] }),
        ],
      },
    ],
  });
  return Packer.toBuffer(doc);
}

export async function buildSamplePeiTemplateXlsx(): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('PEI Bimestral');
  ws.columns = [
    { width: 28 },
    { width: 32 },
    { width: 22 },
    { width: 34 },
    { width: 28 },
    { width: 26 },
  ];

  ws.mergeCells('A1:F1');
  ws.getCell('A1').value = 'PLANO EDUCACIONAL INDIVIDUALIZADO (PEI) — MODELO INSTITUCIONAL';
  ws.getCell('A1').font = { bold: true, size: 13, color: { argb: 'FFFFFFFF' } };
  ws.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0B1E3B' } };
  ws.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' };
  ws.getRow(1).height = 28;

  ws.getCell('A2').value = 'Unidade Escolar (pré-preenchido):';
  ws.getCell('A2').font = { bold: true };
  ws.getCell('B2').value = 'E.M. Horizonte Inclusivo — Rede Municipal (Campo preservado)';
  ws.getCell('C2').value = 'Bimestre:';
  ws.getCell('D2').value = '';
  ws.getCell('E2').value = 'Componente:';
  ws.getCell('F2').value = '';

  ws.getCell('A3').value = 'Estudante:';
  ws.getCell('B3').value = '';
  ws.getCell('C3').value = 'Ano/Turma:';
  ws.getCell('D3').value = '';
  ws.getCell('E3').value = 'Ano Letivo:';
  ws.getCell('F3').value = '';

  ws.getCell('A5').value = 'Perfil Funcional Documentado:';
  ws.getCell('A5').font = { bold: true };
  ws.mergeCells('B5:F5');
  ws.getCell('B5').value = '';

  const headers = ['Código Habilidade', 'Descrição da Habilidade (Fonte)', 'AES / Código', 'Objetivo Individualizado', 'Estratégias e Recursos', 'Critério e Instrumento'];
  ws.getRow(7).values = headers;
  ws.getRow(7).font = { bold: true, color: { argb: 'FF0B1E3B' } };

  for (let r = 8; r <= 11; r++) {
    ws.getRow(r).height = 42;
    for (let c = 1; c <= 6; c++) {
      ws.getCell(r, c).border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
      ws.getCell(r, c).alignment = { wrapText: true, vertical: 'top' };
    }
  }

  ws.getCell('A12').value = 'Total de Objetivos Preenchidos:';
  ws.getCell('A12').font = { bold: true };
  ws.getCell('E12').value = { formula: 'COUNTA(D8:D11)' };
  ws.getCell('E12').font = { bold: true };

  ws.getCell('B8').dataValidation = {
    type: 'list',
    allowBlank: true,
    formulae: ['"Alcançado,Parcialmente alcançado,Ainda não alcançado"'],
  };

  ws.mergeCells('B14:F14');
  ws.getCell('A14').value = 'Observações / Pendências:';
  ws.getCell('B14').value = '';

  const buf = await wb.xlsx.writeBuffer();
  return Buffer.from(buf);
}

export async function buildSampleCurriculumDocx(): Promise<Buffer> {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            spacing: { after: 140 },
            children: [new TextRun({ text: 'CURRÍCULO PAULISTA — ESCOPO-SEQUÊNCIA (EXEMPLO) · MATEMÁTICA 4º ANO · 1º BIMESTRE', bold: true, size: 24 })],
          }),
          new Paragraph({
            children: [new TextRun({ text: 'Habilidade: (EF04MA03) Resolver e elaborar situações-problema com números naturais envolvendo adição e subtração, utilizando estratégias diversas, como cálculo por estimativa, cálculo mental e algoritmos.' })],
          }),
          new Paragraph({
            children: [new TextRun({ text: 'Aprendizagem Essencial (AES): AES-MAT-4B1-01 — Resolver situações-problema cotidianas envolvendo adição e subtração com apoio de representações concretas ou visuais.' })],
          }),
        ],
      },
    ],
  });
  return Packer.toBuffer(doc);
}
