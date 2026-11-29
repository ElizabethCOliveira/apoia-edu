import AdmZip from 'adm-zip';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../api/index.ts';
import { looksLikeLabelCell } from '../server/docEngine.ts';
import { applyAiFieldSuggestions, buildOfficialDocumentFields } from '../server/officialDocumentFields.ts';
import type { Student } from '../src/types.ts';

// Caso real observado na demo em 28/11/2026: as minutas geradas pelo assistente saíam
// quase em branco (Estudo de Caso sem nem o nome da estudante; PAEE sem data de nascimento
// e sem a elegibilidade marcada), porque o modelo oficial não era lido.

function docxText(buf: Buffer): string {
  const xml = new AdmZip(buf).getEntry('word/document.xml')!.getData().toString('utf8');
  return xml.replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '');
}

async function generateAndDownload(docType: string, builtInTemplateKey: string, extra: Record<string, string> = {}) {
  const agent = request.agent(app);
  const state = await agent.get('/api/demo/state?profile=teacher');
  const sofia = state.body.students.find((s: { displayName: string }) => /Sofia/.test(s.displayName));
  const gen = await agent
    .post('/api/demo/documents/generate')
    .send({ studentId: sofia.id, docType, builtInTemplateKey, schoolYear: '2026', useAi: false, ...extra });
  expect(gen.status).toBe(201);
  const doc = gen.body.document;
  const dl = await agent
    .get(`/api/demo/documents/${doc.id}/download`)
    .buffer(true)
    .parse((res, cb) => {
      const chunks: Buffer[] = [];
      res.on('data', (c: Buffer) => chunks.push(c));
      res.on('end', () => cb(null, Buffer.concat(chunks)));
    });
  expect(dl.status).toBe(200);
  return { doc, text: docxText(dl.body as Buffer) };
}

describe('minutas geradas na demo usam o modelo oficial preenchido', () => {
  it('Estudo de Caso traz identificação, nível de apoio e relatos já registrados', async () => {
    const { doc, text } = await generateAndDownload('estudo_de_caso', 'estudo_de_caso.docx');
    expect(text).toContain('Sofia');
    expect(text).toContain('14/05/2018');
    expect(text).toMatch(/\( X \)\s*Deficiência Intelectual/);
    expect(text).toMatch(/Nível de Apoio 2|\( X \)\s*Nível 2|Nível 2/);
    expect(doc.content.missingRequestedFiles).toEqual([]);
    const pendentes = doc.content.fields.filter((f: { status: string }) => f.status === 'pendente');
    // Só local e data ficam para a equipe confirmar na assinatura.
    expect(pendentes.map((f: { fieldKey: string }) => f.fieldKey)).toEqual(['ec_local_data']);
  });

  it('PAEE traz data de nascimento, idade e elegibilidade marcada', async () => {
    const { text } = await generateAndDownload('paee', 'paee_anexo_iii.docx');
    expect(text).toContain('Sofia');
    expect(text).toContain('14/05/2018');
    expect(text).toContain('7 anos');
    expect(text).toMatch(/\( X \)\s*Deficiência Intelectual/);
    expect(text).not.toMatch(/Resultado esperado:\s*Resultado esperado/);
  });

  it('PEI de Matemática parte do que a estudante já faz em Matemática', async () => {
    const { doc, text } = await generateAndDownload('pei', 'pei_anexo_iv.docx', {
      subject: 'Matemática',
      bimester: '1º Bimestre',
    });
    expect(text).toContain('Sofia');
    expect(text).toContain('Matemática');
    const objetivo = doc.content.peiObjectives[0].adaptedObjective as string;
    expect(objetivo).toMatch(/contagem/i);
    expect(objetivo).not.toMatch(/Consolidar objetivo funcional/);
  });
});

const estudante: Student = {
  id: 's1',
  workspaceId: 'w1',
  createdByUserId: 'u1',
  displayName: 'Ana T.',
  codeOrInitials: 'AT',
  schoolName: 'Escola Teste',
  schoolYear: '2026',
  gradeLevel: '3º Ano EF',
  classroom: 'B',
  strengths: 'Memória visual',
  interests: 'Dinossauros',
  learningLevel: 'Alfabetização inicial',
  communicationModes: 'Fala e gestos',
  barriers: 'Folhas com muito texto',
  workingStrategies: 'Comandos curtos',
  accessibilityResources: 'Fonte ampliada',
  latestPedagogicalEval: '',
  createdAt: '',
  updatedAt: '',
};

describe('campos do modelo oficial', () => {
  it('sem documentos anteriores, dado factual fica pendente e nunca é inventado', () => {
    const fields = buildOfficialDocumentFields({
      docType: 'paee',
      student: estudante,
      sources: [],
      priorDocuments: [],
      subject: '',
      bimester: '1º Bimestre',
      schoolYear: '2026',
    });
    const get = (k: string) => fields.find((f) => f.fieldKey === k)!;
    expect(get('paee_nome_completo').value).toBe('Ana T.');
    expect(get('paee_data_nascimento').status).toBe('pendente');
    expect(get('paee_data_nascimento').value).toBe('');
    expect(get('paee_estrategias_aee').value).toBe('Comandos curtos');
  });

  it('a IA só preenche campos narrativos que estavam pendentes', () => {
    const fields = buildOfficialDocumentFields({
      docType: 'paee',
      student: estudante,
      sources: [],
      priorDocuments: [],
      subject: '',
      bimester: '',
      schoolYear: '2026',
    });
    const after = applyAiFieldSuggestions('paee', fields, [
      { fieldKey: 'paee_bimestre_1', value: 'Pareamento de figuras com apoio visual.' },
      { fieldKey: 'paee_data_nascimento', value: '01/01/2018' },
      { fieldKey: 'paee_estrategias_aee', value: 'Texto da IA por cima do perfil' },
    ]);
    const get = (k: string) => after.find((f) => f.fieldKey === k)!;
    expect(get('paee_bimestre_1').value).toBe('Pareamento de figuras com apoio visual.');
    expect(get('paee_bimestre_1').originKind).toBe('sugestao_pedagogica');
    expect(get('paee_data_nascimento').value).toBe('');
    expect(get('paee_estrategias_aee').value).toBe('Comandos curtos');
  });
});

describe('leitura de modelos da escola', () => {
  it('não confunde o rótulo da célula vizinha com um valor já preenchido', () => {
    expect(looksLikeLabelCell('Idade:')).toBe(true);
    expect(looksLikeLabelCell('(   ) Deficiência Visual')).toBe(true);
    expect(looksLikeLabelCell('Turno: (   ) Manhã  (   ) Tarde')).toBe(true);
    expect(looksLikeLabelCell('Sofia Ribeiro')).toBe(false);
    expect(looksLikeLabelCell('')).toBe(false);
  });
});

describe('teste guiado: dados fictícios geram PAEE e PEI do 2º bimestre', () => {
  async function generateFor(name: RegExp, body: Record<string, unknown>) {
    const agent = request.agent(app);
    const state = await agent.get('/api/demo/state?profile=teacher');
    const student = state.body.students.find((s: { displayName: string }) => name.test(s.displayName));
    expect(student).toBeTruthy();
    const gen = await agent
      .post('/api/demo/documents/generate')
      .send({ studentId: student.id, schoolYear: '2026', useAi: false, ...body });
    expect(gen.status).toBe(201);
    const fields = gen.body.document.content.fields as { fieldKey: string; value: string; status: string }[];
    return (key: string) => fields.find((f) => f.fieldKey === key);
  }

  it.each([
    [/Sofia/, 'Língua Portuguesa', 'EF02LP04', /sílabas simples/],
    [/Clara/, 'Ciências', 'EF05CI06', /grupos alimentares/],
    [/Lucas/, 'Matemática', 'EF06MA07', /frações/],
    [/Miguel/, 'Matemática', 'EF03MA16', /sobreposição/],
  ])('PEI de %s usa só o currículo do 2º bimestre', async (name, subject, code, conteudo) => {
    const field = await generateFor(name, {
      docType: 'pei',
      builtInTemplateKey: 'pei_anexo_iv.docx',
      subject,
      bimester: '2º Bimestre',
    });
    expect(field('pei_habilidades')?.value).toContain(code);
    expect(field('pei_habilidades')?.value).not.toMatch(/EF06MA03|EF02LP02|EF05CI02|EF03MA15/);
    expect(field('pei_conteudos')?.value).toMatch(conteudo);
    expect(field('pei_periodo')?.value).toBe('2º Bimestre');
  });

  it('PAEE registra o bimestre escolhido', async () => {
    const field = await generateFor(/Clara/, {
      docType: 'paee',
      builtInTemplateKey: 'paee_anexo_iii.docx',
      bimester: '2º Bimestre',
    });
    expect(field('paee_bimestre')?.value).toContain('2º Bimestre');
  });

  it('currículo de outro componente não vira habilidade do PEI', async () => {
    const field = await generateFor(/Clara/, {
      docType: 'pei',
      builtInTemplateKey: 'pei_anexo_iv.docx',
      subject: 'Matemática',
      bimester: '2º Bimestre',
    });
    expect(field('pei_habilidades')?.value || '').not.toContain('EF05CI06');
  });
});

describe('demo pública sem chave da IA', () => {
  it('gera o documento sem IA e avisa, em vez de bloquear o teste guiado', async () => {
    const saved = { key: process.env.GEMINI_API_KEY, alt: process.env.gemini };
    delete process.env.GEMINI_API_KEY;
    delete process.env.gemini;
    try {
      const agent = request.agent(app);
      const state = await agent.get('/api/demo/state?profile=teacher');
      const clara = state.body.students.find((s: { displayName: string }) => /Clara/.test(s.displayName));
      const gen = await agent.post('/api/demo/documents/generate').send({
        studentId: clara.id,
        docType: 'pei',
        builtInTemplateKey: 'pei_anexo_iv.docx',
        subject: 'Ciências',
        bimester: '2º Bimestre',
        schoolYear: '2026',
        useAi: true,
      });
      expect(gen.status).toBe(201);
      expect(gen.body.aiGateNotice).toMatch(/sem IA/);
    } finally {
      if (saved.key !== undefined) process.env.GEMINI_API_KEY = saved.key;
      if (saved.alt !== undefined) process.env.gemini = saved.alt;
    }
  });
});
