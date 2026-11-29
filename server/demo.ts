// Synthetic demonstration fixtures only. All students, staff and pedagogical histories
// below are fictional examples, not records imported from the user database.
import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import type {
  ApplicationFeedback,
  DemoProfileMode,
  DocumentFieldEntry,
  PedagogicalActivity,
  PedagogicalDocument,
  SourceRecord,
  Student,
  StudentTransferRecord,
  UpdateAlert,
  UserSummary,
  WorkspaceRole,
} from '../src/types.ts';

export const DEMO_COOKIE_NAME = 'apoia_demo_session';

export interface DemoMemberRecord {
  id: string;
  user_id: string;
  name: string;
  email: string;
  role: WorkspaceRole;
  status: 'active' | 'revoked';
  created_at: string;
  revoked_at: string | null;
}

export interface DemoInvitationRecord {
  id: string;
  email: string;
  role: WorkspaceRole;
  token: string;
  status: 'pending' | 'accepted' | 'revoked';
  created_at: string;
}

export interface DemoStudentLinkRecord {
  id: string;
  student_id: string;
  user_id: string;
  role_label: string;
  status: 'active' | 'revoked';
  revoked_at: string | null;
}

export interface DemoIncomingStudentBundle {
  transferId: string;
  student: Student;
  documents: PedagogicalDocument[];
  activities: PedagogicalActivity[];
  applications: ApplicationFeedback[];
}

export interface DemoSessionState {
  sessionId: string;
  createdAt: string;
  activeProfile: DemoProfileMode;
  activeTeacherUserId: string;
  aiExternalEnabled: boolean;
  members: DemoMemberRecord[];
  invitations: DemoInvitationRecord[];
  studentLinks: DemoStudentLinkRecord[];
  students: Student[];
  sources: SourceRecord[];
  documents: PedagogicalDocument[];
  activities: PedagogicalActivity[];
  applications: ApplicationFeedback[];
  alerts: UpdateAlert[];
  transfers: StudentTransferRecord[];
  incomingStudents: DemoIncomingStudentBundle[];
}

const demoStore = new Map<string, DemoSessionState>();

function buildInitialDemoState(sessionId: string): DemoSessionState {
  const wsId = 'demo_ws_escola_exemplo';
  const now = new Date().toISOString();
  const schoolName = 'E.M. Horizonte Inclusivo (Exemplo Fictício)';

  // 1. Estudante com Deficiência Intelectual, NÃO alfabetizada
  const sofia: Student = {
    id: 'demo_std_sofia',
    workspaceId: wsId,
    createdByUserId: 'demo_user',
    displayName: 'Sofia R. · DI (Não alfabetizada)',
    codeOrInitials: 'SR-2A',
    schoolName,
    schoolYear: '2026',
    gradeLevel: '2º Ano EF',
    classroom: 'Turma A',
    strengths:
      'Curiosidade sonora e musical, reconhecimento rápido de figuras concretas, boa participação em pareamentos visuais e atividades lúdicas.',
    interests: 'Animais da fauna brasileira, desenhos coloridos e cantigas rítmicas.',
    learningLevel:
      'Deficiência Intelectual — não alfabetizada (alfabetização inicial): reconhece imagens familiares, cores e vogais iniciais com apoio visual em caixa alta.',
    communicationModes: 'Oralidade breve acompanhada de apontamento e cartões visuais/táteis em caixa alta.',
    barriers:
      'Não realiza leitura convencional nem escrita cursiva; fadiga diante de folhas com muitos estímulos simultâneos ou fontes pequenas.',
    workingStrategies:
      'Utilizar textos sempre em CAIXA ALTA (letra bastão), comandos curtos, pareamento, seleção e associação com poucas figuras grandes por folha.',
    accessibilityResources:
      'Letras móveis em caixa alta, cartões ilustrados de alto contraste, pranchas de pareamento e leitura oral mediada.',
    latestPedagogicalEval:
      'Sondagem do 1º bimestre: associa imagens conhecidas à letra inicial em caixa alta com apoio pontual.',
    createdAt: now,
    updatedAt: now,
  };

  // 2. Estudante com Deficiência Intelectual, ALFABETIZADA
  const clara: Student = {
    id: 'demo_std_clara',
    workspaceId: wsId,
    createdByUserId: 'demo_user',
    displayName: 'Clara V. · DI (Alfabetizada)',
    codeOrInitials: 'CV-5B',
    schoolName,
    schoolYear: '2026',
    gradeLevel: '5º Ano EF',
    classroom: 'Turma B',
    strengths:
      'Boa leitura oral de frases e textos curtos, excelente envolvimento em trabalhos em dupla e memória afetiva para histórias ilustradas.',
    interests: 'Cuidados com a natureza, hortas escolares e histórias em quadrinhos.',
    learningLevel:
      'Deficiência Intelectual — alfabetizada: lê e escreve frases simples com autonomia; necessita apoio estruturado para inferências abstratas e problemas de múltiplas etapas.',
    communicationModes: 'Comunicação oral clara e escrita objetiva; compreende melhor com perguntas diretas e exemplos concretos.',
    barriers:
      'Dificuldade com enunciados extensos, linguagem figurada sem explicação prévia e múltiplas instruções agrupadas no mesmo parágrafo.',
    workingStrategies:
      'Fracionar textos e problemas em blocos numerados, destacar palavras-chave em negrito e oferecer organizadores gráficos simples.',
    accessibilityResources:
      'Glossário ilustrado de termos novos, roteiro de etapas na carteira e textos objetivos com espaçamento ampliado.',
    latestPedagogicalEval:
      'Avaliação bimestral: identifica informações explícitas em textos curtos e resolve operações simples com roteiro visual.',
    createdAt: now,
    updatedAt: now,
  };

  // 3. Estudante Paraplégico, ALFABETIZADO
  const lucas: Student = {
    id: 'demo_std_lucas',
    workspaceId: wsId,
    createdByUserId: 'demo_user',
    displayName: 'Lucas M. · Paraplegia (Alfabetizado)',
    codeOrInitials: 'LM-6A',
    schoolName,
    schoolYear: '2026',
    gradeLevel: '6º Ano EF',
    classroom: 'Turma A',
    strengths:
      'Plena autonomia cognitiva, leitura fluente, raciocínio lógico-matemático avançado e liderança positiva em debates e projetos científicos.',
    interests: 'Astronomia, robótica educacional, mapas e esportes adaptados.',
    learningLevel:
      'Paraplegia (deficiência física — usuário de cadeira de rodas) — plenamente alfabetizado; acompanha integralmente o currículo regular do 6º Ano sem redução de complexidade cognitiva.',
    communicationModes: 'Comunicação oral e escrita fluentes; excelente expressão argumentativa.',
    barriers:
      'Barreiras arquitetônicas e ergonômicas: altura inadequada de carteiras/bancadas de laboratório, espaços estreitos de circulação e atividades práticas sem alternativa acessível.',
    workingStrategies:
      'Garantir mesa adaptada com encaixe para cadeira de rodas, organização acessível de materiais sobre a bancada e participação plena em atividades de campo ou laboratório com rotas acessíveis.',
    accessibilityResources:
      'Mesa com altura regulável para cadeira de rodas, prancheta/apoio ergonômico, acesso digital opcional e espaço livre de circulação em sala.',
    latestPedagogicalEval:
      'Avaliação do 1º bimestre: resolve situações-problema e interpreta gráficos científicos com autonomia total quando a acessibilidade física está garantida.',
    createdAt: now,
    updatedAt: now,
  };

  // 4. Estudante com Autismo Grau 3 (TEA Nível 3 de Suporte)
  const miguel: Student = {
    id: 'demo_std_miguel',
    workspaceId: wsId,
    createdByUserId: 'demo_user',
    displayName: 'Miguel T. · Autismo Grau 3',
    codeOrInitials: 'MT-3C',
    schoolName,
    schoolYear: '2026',
    gradeLevel: '3º Ano EF',
    classroom: 'Turma C',
    strengths:
      'Forte percepção de padrões visuais, interesse por encaixes geométricos e boa resposta a rotinas visuais previsíveis e calmas.',
    interests: 'Blocos de encaixe, formas geométricas, cores primárias e texturas táteis.',
    learningLevel:
      'Transtorno do Espectro Autista (TEA) — Grau 3 (nível 3 de suporte), não alfabetizado: realiza reconhecimento funcional de pictogramas, formas e palavras-chave curtas em caixa alta com mediação.',
    communicationModes:
      'Comunicação Alternativa e Aumentativa (CAA): prancha de comunicação com pictogramas/PECS, gestos de apontamento e cartões visuais em CAIXA ALTA.',
    barriers:
      'Hipersensibilidade auditiva, sobrecarga sensorial em ambientes agitados, mudanças inesperadas de rotina e folhas com excesso de texto ou elementos visuais.',
    workingStrategies:
      'Rotina visual estruturada (PRIMEIRO -> DEPOIS -> FIM), texto sempre em CAIXA ALTA, um comando objetivo por vez, tempo respeitado e pausas sensoriais combinadas.',
    accessibilityResources:
      'Prancha CAA/PECS, cartões de rotina visual TEACCH em caixa alta, fone abafador de ruídos e peças geométricas concretas.',
    latestPedagogicalEval:
      'Registro AEE: realiza pareamento de formas e escolhe cartões de comunicação com apoio frequente evoluindo para apoio pontual em ambiente estruturado.',
    createdAt: now,
    updatedAt: now,
  };

  const sources: SourceRecord[] = [
    {
      id: 'demo_src_forms_sofia',
      studentId: sofia.id,
      workspaceId: wsId,
      uploadedByUserId: 'demo_user',
      sourceKind: 'resposta_forms',
      docCategory: 'estudo_de_caso',
      title: 'Forms Institucional — Escuta Família e AEE · Sofia R. (Exemplo)',
      subject: 'Geral',
      schoolYear: '2026',
      bimester: '1º Bimestre',
      authorName: 'Prof.ª Mariana Costa (AEE)',
      informedDate: '2026-02-16',
      versionNumber: 1,
      status: 'ativo',
      supersedesSourceId: null,
      originalFilename: 'Forms_Estudo_Caso_Sofia_Exemplo.docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      fileExt: 'docx',
      extractedText:
        [
          'Relato do estudante: Sofia aponta o cartão de MÚSICA e o de ANIMAIS quando perguntam do que mais gosta na escola.',
          'Pedido de ajuda: Puxa a manga da professora e aponta para a atividade.',
          'Relato da equipe AEE: Responde muito melhor quando os enunciados e cartões estão em CAIXA ALTA com letras grandes.',
          'Relação com a turma: Participa das rodas de cantiga e gosta de brincar com duas colegas.',
          'Opinião da família: A família gosta da escola e percebe que Sofia vai contente para a aula.',
          'Relato da família: Sofia reconhece animais em livros ilustrados e gosta de músicas.',
          'Expectativas da família: Que Sofia aprenda a ler o próprio nome e palavras do dia a dia.',
          'Quatro operações: Conta até 5 com objetos concretos e apoio do adulto.',
        ].join('\n'),
      parsedStructure: null,
      isEditableTemplate: false,
      createdAt: now,
    },
    {
      id: 'demo_src_curriculo_lucas',
      studentId: lucas.id,
      workspaceId: wsId,
      uploadedByUserId: 'demo_user',
      sourceKind: 'fonte_curricular',
      docCategory: 'curriculo',
      title: 'Currículo Paulista — Matemática 6º Ano · 1º Bimestre (Exemplo)',
      subject: 'Matemática',
      schoolYear: '2026',
      bimester: '1º Bimestre',
      authorName: 'Referencial Curricular',
      informedDate: '2026-02-05',
      versionNumber: 1,
      status: 'ativo',
      supersedesSourceId: null,
      originalFilename: 'Curriculo_Paulista_Mat_6Ano_Exemplo.docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      fileExt: 'docx',
      extractedText:
        '(EF06MA03) Resolver e elaborar problemas que envolvam cálculos com números naturais, por meio de estratégias variadas, com compreensão dos processos neles envolvidos.',
      parsedStructure: null,
      isEditableTemplate: false,
      createdAt: now,
    },
  ];

  // ==================== TESTE GUIADO: FONTES FICTÍCIAS DE CADA ESTUDANTE ====================
  // Todos os dados abaixo são fictícios. Cada estudante recebe a escuta (Forms) usada no Estudo de Caso
  // e o currículo do 2º bimestre, que o PAEE e o PEI exigem. Assim o teste guiado gera os três
  // documentos sem que o jurado precise enviar arquivos.
  const guidedSource = (p: {
    id: string;
    student: Student;
    kind: 'resposta_forms' | 'fonte_curricular';
    title: string;
    subject?: string;
    bimester?: string;
    author: string;
    date: string;
    filename: string;
    text: string;
  }): SourceRecord => ({
    id: p.id,
    studentId: p.student.id,
    workspaceId: wsId,
    uploadedByUserId: 'demo_user',
    sourceKind: p.kind,
    docCategory: p.kind === 'fonte_curricular' ? 'curriculo' : 'estudo_de_caso',
    title: p.title,
    subject: p.subject || 'Geral',
    schoolYear: '2026',
    bimester: p.bimester || '1º Bimestre',
    authorName: p.author,
    informedDate: p.date,
    versionNumber: 1,
    status: 'ativo',
    supersedesSourceId: null,
    originalFilename: p.filename,
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    fileExt: 'docx',
    extractedText: p.text,
    parsedStructure: null,
    isEditableTemplate: false,
    createdAt: now,
  });

  sources.push(
    // ---- Sofia R. · 2º Ano · Língua Portuguesa
    guidedSource({
      id: 'demo_src_curriculo_sofia_2bim',
      student: sofia,
      kind: 'fonte_curricular',
      title: 'Currículo Paulista — Língua Portuguesa 2º Ano · 2º Bimestre (Exemplo fictício)',
      subject: 'Língua Portuguesa',
      bimester: '2º Bimestre',
      author: 'Referencial Curricular',
      date: '2026-04-20',
      filename: 'Curriculo_LP_2Ano_2Bim_Exemplo.docx',
      text: [
        '(EF02LP04) Ler e escrever corretamente palavras com sílabas CV, V, CVC e CCV, identificando que existem vogais em todas as sílabas.',
        '(EF12LP01) Ler palavras novas com precisão na decodificação; no caso de palavras de uso frequente, ler globalmente, por memorização.',
        'Conteúdos do bimestre: leitura de palavras estáveis com sílabas simples (CV e V); nomes de animais e objetos do cotidiano; associação imagem-palavra em caixa alta; cantigas e parlendas para consciência silábica.',
      ].join('\n'),
    }),
    // ---- Clara V. · 5º Ano · Ciências
    guidedSource({
      id: 'demo_src_forms_clara',
      student: clara,
      kind: 'resposta_forms',
      title: 'Forms Institucional — Escuta Família e AEE · Clara V. (Exemplo fictício)',
      author: 'Prof.ª Mariana Costa (AEE)',
      date: '2026-02-18',
      filename: 'Forms_Estudo_Caso_Clara_Exemplo.docx',
      text: [
        'Relato do estudante: Clara diz que gosta da escola por causa das amigas e da hora da leitura em dupla.',
        'Pedido de ajuda: Levanta a mão e pede para a professora ler o enunciado de novo quando o texto é longo.',
        'Relato da equipe escolar: Participa bem em trabalhos em dupla e se perde em textos longos sem imagens de apoio.',
        'Relação com a turma: É acolhida pelas colegas e gosta de ajudar na organização dos materiais.',
        'Opinião da família: A família está satisfeita com a escola e acompanha as tarefas em casa.',
        'Relato da família: Lê histórias ilustradas com a mãe e entende melhor quando há desenhos explicando o assunto.',
        'Expectativas da família: Que Clara ganhe autonomia na leitura e consiga estudar sozinha para as provas.',
        'Quatro operações: Resolve adição e subtração com material concreto; multiplicação com apoio de tabela.',
      ].join('\n'),
    }),
    guidedSource({
      id: 'demo_src_curriculo_clara_2bim',
      student: clara,
      kind: 'fonte_curricular',
      title: 'Currículo Paulista — Ciências 5º Ano · 2º Bimestre (Exemplo fictício)',
      subject: 'Ciências',
      bimester: '2º Bimestre',
      author: 'Referencial Curricular',
      date: '2026-04-20',
      filename: 'Curriculo_Ciencias_5Ano_2Bim_Exemplo.docx',
      text: [
        '(EF05CI06) Selecionar argumentos que justifiquem por que os sistemas digestório e respiratório são considerados corresponsáveis pelo processo de nutrição do organismo.',
        '(EF05CI08) Organizar um cardápio equilibrado com base nas características dos grupos alimentares e nas necessidades individuais.',
        'Conteúdos do bimestre: caminho do alimento no corpo; respiração e nutrição; grupos alimentares; montagem de um prato equilibrado com imagens de alimentos reais.',
      ].join('\n'),
    }),
    // ---- Lucas M. · 6º Ano · Matemática
    guidedSource({
      id: 'demo_src_forms_lucas',
      student: lucas,
      kind: 'resposta_forms',
      title: 'Forms Institucional — Escuta Família e AEE · Lucas M. (Exemplo fictício)',
      author: 'Prof.ª Mariana Costa (AEE)',
      date: '2026-02-18',
      filename: 'Forms_Estudo_Caso_Lucas_Exemplo.docx',
      text: [
        'Relato do estudante: Lucas gosta de Matemática e de robótica, mas quer participar das aulas práticas no laboratório como os colegas.',
        'Pedido de ajuda: Pede ajuda com tranquilidade quando a bancada ou o material está fora do alcance.',
        'Relato da equipe escolar: Acompanha o conteúdo integralmente; a barreira é o acesso físico às bancadas e aos espaços externos.',
        'Relação com a turma: É referência para os colegas nos trabalhos em grupo e lidera debates.',
        'Opinião da família: A família elogia o acolhimento e pede atenção às rotas acessíveis em passeios.',
        'Relato da família: Em casa usa o computador com autonomia e estuda sozinho.',
        'Expectativas da família: Que Lucas participe de olimpíadas de Matemática e de todas as atividades de campo.',
        'Quatro operações: Domina as quatro operações e resolve problemas com várias etapas.',
      ].join('\n'),
    }),
    guidedSource({
      id: 'demo_src_curriculo_lucas_2bim',
      student: lucas,
      kind: 'fonte_curricular',
      title: 'Currículo Paulista — Matemática 6º Ano · 2º Bimestre (Exemplo fictício)',
      subject: 'Matemática',
      bimester: '2º Bimestre',
      author: 'Referencial Curricular',
      date: '2026-04-20',
      filename: 'Curriculo_Mat_6Ano_2Bim_Exemplo.docx',
      text: [
        '(EF06MA07) Compreender, comparar e ordenar frações associadas às ideias de partes de inteiros e resultado de divisão.',
        '(EF06MA08) Reconhecer que os números racionais positivos podem ser expressos nas formas fracionária e decimal e relacionar essas representações.',
        'Conteúdos do bimestre: frações como parte do inteiro; comparação e ordenação de frações; frações e números decimais; problemas com receitas e medidas.',
      ].join('\n'),
    }),
    // ---- Miguel T. · 3º Ano · Matemática
    guidedSource({
      id: 'demo_src_forms_miguel',
      student: miguel,
      kind: 'resposta_forms',
      title: 'Forms Institucional — Escuta Família e AEE · Miguel T. (Exemplo fictício)',
      author: 'Prof.ª Mariana Costa (AEE)',
      date: '2026-02-18',
      filename: 'Forms_Estudo_Caso_Miguel_Exemplo.docx',
      text: [
        'Relato do estudante: Miguel escolhe o cartão de BLOCOS na prancha quando quer brincar e o cartão de PAUSA quando precisa sair.',
        'Pedido de ajuda: Entrega o cartão AJUDA para a professora ou a puxa pela mão até a atividade.',
        'Relato da equipe escolar: Fica mais tranquilo com rotina visual na mesa e sala com menos barulho.',
        'Relação com a turma: Brinca ao lado dos colegas nos jogos de encaixe e aceita a aproximação de um colega por vez.',
        'Opinião da família: A família confia na equipe e pede que a rotina visual de casa seja a mesma da escola.',
        'Relato da família: Em casa organiza blocos por cor e forma e se acalma com o fone abafador.',
        'Expectativas da família: Que Miguel amplie a comunicação com a prancha e participe mais das atividades em grupo.',
        'Quatro operações: Faz correspondência um a um até 5 com peças concretas; ainda não realiza operações.',
      ].join('\n'),
    }),
    guidedSource({
      id: 'demo_src_curriculo_miguel_2bim',
      student: miguel,
      kind: 'fonte_curricular',
      title: 'Currículo Paulista — Matemática 3º Ano · 2º Bimestre (Exemplo fictício)',
      subject: 'Matemática',
      bimester: '2º Bimestre',
      author: 'Referencial Curricular',
      date: '2026-04-20',
      filename: 'Curriculo_Mat_3Ano_2Bim_Exemplo.docx',
      text: [
        '(EF03MA16) Reconhecer figuras congruentes, usando sobreposição e desenhos em malhas quadriculadas ou triangulares.',
        '(EF03MA02) Identificar características do sistema de numeração decimal, utilizando a composição e a decomposição de número natural.',
        'Conteúdos do bimestre: sobreposição de figuras iguais com peças concretas; contagem e agrupamento até 10; sequência de tarefas com rotina visual (PRIMEIRO → DEPOIS → FIM).',
      ].join('\n'),
    })
  );

  // ==================== HELPERS MODELO OFICIAL ANEXO III (PAEE) E ANEXO IV (PEI) ====================
  const f = (
    fieldKey: string,
    label: string,
    location: string,
    value: string,
    originReference: string
  ): DocumentFieldEntry => ({
    fieldKey,
    label,
    location,
    value,
    originKind: 'informacao_documentada',
    originReference,
    status: 'preenchido',
    statusReason: 'Preenchido com dados fictícios de demonstração conforme modelo oficial.',
    reportedBy: 'documento',
    confirmedByTeam: true,
  });

  const makeOfficialPaeeFields = (p: {
    bimestre: string;
    nomeCompleto: string;
    dataNascimento: string;
    idade: string;
    sexo: string;
    escola: string;
    anoTurma: string;
    turno: string;
    elegibilidade: string;
    nivelApoio: string;
    observacoes: string;
    estudoDeCaso: string;
    servicos: string;
    profissionalApoio: string;
    socializacao: string;
    motivosApoio: string;
    habilidadesAee: string;
    estrategiasAee: string;
    bim1: string;
    bim2: string;
    bim3: string;
    bim4: string;
    orientacaoRegente: string;
    orientacaoColaborativo: string;
    orientacaoGestao: string;
    materiaisAdaptados: string;
    pddePaulista: string;
    superacaoBarreiras: string;
    localData: string;
    regente1Nome: string;
    regente1Componente: string;
    regente2Nome: string;
    regente2Componente: string;
    origem: string;
  }): DocumentFieldEntry[] => [
    f('paee_bimestre', 'Bimestre de referência', 'Cabeçalho · ANEXO III – PAEE', p.bimestre, p.origem),
    f('paee_nome_completo', 'a) Nome completo', 'I.1.a · Identificação do estudante', p.nomeCompleto, p.origem),
    f('paee_data_nascimento', 'a) Data de Nascimento', 'I.1.a · Identificação do estudante', p.dataNascimento, p.origem),
    f('paee_idade', 'a) Idade', 'I.1.a · Identificação do estudante', p.idade, p.origem),
    f('paee_sexo', 'a) Sexo', 'I.1.a · Identificação do estudante', p.sexo, p.origem),
    f('paee_escola', 'b) Escola', 'I.1.b · Escolaridade', p.escola, p.origem),
    f('paee_ano_turma', 'b) Ano/Série/Turma', 'I.1.b · Escolaridade', p.anoTurma, p.origem),
    f('paee_turno', 'b) Turno', 'I.1.b · Escolaridade', p.turno, p.origem),
    f('paee_elegibilidade', 'c) Estudante elegível aos serviços da educação especial', 'I.1.c · Elegibilidade', p.elegibilidade, p.origem),
    f('paee_nivel_apoio', 'd) Nível de apoio', 'I.1.d · Nível de apoio', p.nivelApoio, p.origem),
    f('paee_observacoes', 'd) Observações', 'I.1.d · Nível de apoio', p.observacoes, p.origem),
    f('paee_estudo_de_caso', 'II - Informações identificadas no Estudo de Caso', 'Seção II', p.estudoDeCaso, p.origem),
    f('paee_servicos', 'III - Serviços disponibilizados', 'Seção III · Apoios, Recursos e Serviços', p.servicos, p.origem),
    f('paee_profissional_apoio', 'Serviço de Profissional de Apoio Escolar', 'Seção III · Apoio Escolar', p.profissionalApoio, p.origem),
    f('paee_socializacao', 'Instrumentos para oportunizar a socialização', 'Seção III', p.socializacao, p.origem),
    f('paee_motivos_apoio', 'Motivos para indicação do apoio', 'Seção III', p.motivosApoio, p.origem),
    f('paee_habilidades_aee', 'Habilidades desenvolvidas no AEE (complementar/suplementar)', 'Seção III · AEE', p.habilidadesAee, p.origem),
    f('paee_estrategias_aee', 'Estratégias no AEE (Sala de Recursos ou Itinerante)', 'Seção III · AEE', p.estrategiasAee, p.origem),
    f('paee_bimestre_1', 'Planejamento · 1° Bimestre', 'Tabela Planejamento Bimestral', p.bim1, p.origem),
    f('paee_bimestre_2', 'Planejamento · 2° Bimestre', 'Tabela Planejamento Bimestral', p.bim2, p.origem),
    f('paee_bimestre_3', 'Planejamento · 3° Bimestre', 'Tabela Planejamento Bimestral', p.bim3, p.origem),
    f('paee_bimestre_4', 'Planejamento · 4° Bimestre', 'Tabela Planejamento Bimestral', p.bim4, p.origem),
    f('paee_orientacao_regente', 'Orientações ao Professor Regente / Componentes Curriculares', 'Seção III · Articulação', p.orientacaoRegente, p.origem),
    f('paee_orientacao_colaborativo', 'Orientações ao Projeto Ensino Colaborativo', 'Seção III · Articulação', p.orientacaoColaborativo, p.origem),
    f('paee_orientacao_gestao', 'Orientações à Equipe Gestora e Outros Profissionais (GOE, Apoio, Merendeira)', 'Seção III · Articulação', p.orientacaoGestao, p.origem),
    f('paee_materiais_adaptados', 'Materiais pedagógicos, recursos de acessibilidade e tecnologias assistivas', 'Seção III · Recursos', p.materiaisAdaptados, p.origem),
    f('paee_pdde_paulista', 'Materiais e equipamentos a adquirir via PDDE-Paulista', 'Seção III · PDDE-Paulista', p.pddePaulista, p.origem),
    f('paee_superacao_barreiras', 'Medidas da escola para superar barreiras do Estudo de Caso', 'Seção III · Barreiras', p.superacaoBarreiras, p.origem),
    f('paee_local_data', 'Local e data', 'Rodapé · Assinaturas', p.localData, p.origem),
    f('paee_diretor', 'Diretor Escolar', 'Assinaturas', 'Marcos Vinícius Rocha (Diretor Escolar — Fictício)', p.origem),
    f('paee_cgpg', 'CGPG', 'Assinaturas', 'Helena Martins (CGPG — Fictício)', p.origem),
    f('paee_prof_aee_colab', 'Professora AEE / Ensino Colaborativo', 'Assinaturas', 'Prof.ª Mariana Costa (AEE) · Prof.ª Renata Nogueira (Ensino Colaborativo)', p.origem),
    f('paee_regente_1_nome', 'Professor(a) Regente 1', 'Assinaturas · Regentes', p.regente1Nome, p.origem),
    f('paee_regente_1_componente', 'Componente 1', 'Assinaturas · Regentes', p.regente1Componente, p.origem),
    f('paee_regente_2_nome', 'Professor(a) Regente 2', 'Assinaturas · Regentes', p.regente2Nome, p.origem),
    f('paee_regente_2_componente', 'Componente 2', 'Assinaturas · Regentes', p.regente2Componente, p.origem),
  ];

  const makeOfficialPeiFields = (p: {
    estudante: string;
    professorRegente: string;
    componente: string;
    serie: string;
    periodo: string;
    ensinoColaborativo: string;
    aee: string;
    habilidades: string;
    conteudos: string;
    estrategias: string;
    recursosAcessibilidade: string;
    instrumentosAcompanhamento: string;
    materiaisComplementares: string;
    localData: string;
    origem: string;
  }): DocumentFieldEntry[] => [
    f('pei_estudante', 'Nome do estudante', 'ANEXO IV – PEI · Identificação', p.estudante, p.origem),
    f('pei_professor_regente', 'Nome do Professor Regente', 'ANEXO IV – PEI · Identificação', p.professorRegente, p.origem),
    f('pei_componente', 'Componente Curricular', 'ANEXO IV – PEI · Identificação', p.componente, p.origem),
    f('pei_serie', 'Série', 'ANEXO IV – PEI · Identificação', p.serie, p.origem),
    f('pei_periodo', 'Período (Bimestre)', 'ANEXO IV – PEI · Identificação', p.periodo, p.origem),
    f('pei_ensino_colaborativo', 'Professor Especializado · Ensino Colaborativo', 'ANEXO IV – PEI · Educação Especial', p.ensinoColaborativo, p.origem),
    f('pei_aee', 'Professor Especializado · AEE', 'ANEXO IV – PEI · Educação Especial', p.aee, p.origem),
    f('pei_habilidades', 'Habilidades do Currículo da Rede Estadual Paulista', 'ANEXO IV – PEI · Quadro Curricular', p.habilidades, p.origem),
    f('pei_conteudos', 'Conteúdos do Bimestre', 'ANEXO IV – PEI · Quadro Curricular', p.conteudos, p.origem),
    f('pei_estrategias', 'Estratégias e Intervenções Pedagógicas', 'ANEXO IV – PEI · Acesso e Participação', p.estrategias, p.origem),
    f('pei_recursos_acessibilidade', 'Recursos de Acessibilidade', 'ANEXO IV – PEI · Acesso e Participação', p.recursosAcessibilidade, p.origem),
    f('pei_instrumentos_acompanhamento', 'Instrumentos de acompanhamento inclusivo e individualizado', 'ANEXO IV – PEI · Avaliação', p.instrumentosAcompanhamento, p.origem),
    f('pei_materiais_complementares', 'Vídeos, livros, jogos, exercícios ou atividades indicadas', 'ANEXO IV – PEI · Apoio e Fortalecimento', p.materiaisComplementares, p.origem),
    f('pei_local_data', 'Local e data', 'ANEXO IV – PEI · Encerramento', p.localData, p.origem),
    f('pei_diretor', 'Diretor Escolar/Diretor de Escola', 'ANEXO IV – PEI · Assinaturas', 'Marcos Vinícius Rocha (Fictício)', p.origem),
    f('pei_coordenador', 'Coordenador de Gestão Pedagógica', 'ANEXO IV – PEI · Assinaturas', 'Helena Martins (Fictício)', p.origem),
  ];

  const makeOfficialEstudoDeCasoFields = (p: {
    nome: string;
    dataNascimento: string;
    idade: string;
    anoSerie: string;
    turno: string;
    endereco: string;
    responsaveis: string;
    telefone: string;
    emergencia: string;
    elegibilidade: string;
    nivelApoio: string;
    estudanteQ1: string;
    estudanteQ2: string;
    estudanteQ3: string;
    estudanteQ4: string;
    estudanteQ5: string;
    escolaQ1: string;
    escolaQ2: string;
    escolaQ3: string;
    escolaQ4: string;
    escolaQ5: string;
    escolaQ6: string;
    familiaQ1: string;
    familiaQ2: string;
    familiaQ3: string;
    familiaQ4: string;
    familiaQ5: string;
    familiaQ6: string;
    familiaQ7: string;
    familiaQ8: string;
    familiaQ9: string;
    clinicoEspecialidade: string;
    clinicoProfissional: string;
    clinicoContato: string;
    clinicoLocal: string;
    clinicoHorario: string;
    clinicoDias: string;
    autorizaContato: string;
    autorizaEspecificar: string;
    autorizaEmail: string;
    espQ1: string;
    espQ2: string;
    espQ3: string;
    espQ4: string;
    espQ5: string;
    espQ6: string;
    espQ7: string;
    origem: string;
  }): DocumentFieldEntry[] => [
    f('ec_nome_estudante', 'Nome do estudante', 'I - Informações Gerais do Estudante', p.nome, p.origem),
    f('ec_data_nascimento', 'Data de nascimento', 'I - Informações Gerais do Estudante', p.dataNascimento, p.origem),
    f('ec_idade', 'Idade', 'I - Informações Gerais do Estudante', p.idade, p.origem),
    f('ec_escola', 'Escola', 'I - Informações Gerais do Estudante', schoolName, p.origem),
    f('ec_ano_serie', 'Ano/série', 'I - Informações Gerais do Estudante', p.anoSerie, p.origem),
    f('ec_turno', 'Turno', 'I - Informações Gerais do Estudante', p.turno, p.origem),
    f('ec_endereco', 'Endereço residencial', 'I - Informações Gerais do Estudante', p.endereco, p.origem),
    f('ec_responsaveis', 'Responsáveis', 'I - Informações Gerais do Estudante', p.responsaveis, p.origem),
    f('ec_telefone', 'Telefone', 'I - Informações Gerais do Estudante', p.telefone, p.origem),
    f('ec_emergencia', 'Contato de emergência', 'I - Informações Gerais do Estudante', p.emergencia, p.origem),
    f('ec_elegibilidade', 'Elegibilidade aos serviços da Educação Especial', 'I - Informações Gerais do Estudante', p.elegibilidade, p.origem),
    f('ec_nivel_apoio', 'Identificação do Nível de Apoio', 'II - Identificação do Nível de Apoio', p.nivelApoio, p.origem),
    f('ec_estudante_q1', '1. Relação com a escola e amizades', 'III - Informações Coletadas do/ sobre o Estudante', p.estudanteQ1, p.origem),
    f('ec_estudante_q2', '2. Atividades preferidas e mais desafiadoras', 'III - Informações Coletadas do/ sobre o Estudante', p.estudanteQ2, p.origem),
    f('ec_estudante_q3', '3. Expressão de necessidades, desejos e interesses', 'III - Informações Coletadas do/ sobre o Estudante', p.estudanteQ3, p.origem),
    f('ec_estudante_q4', '4. Pedido de ajuda e relação com professores', 'III - Informações Coletadas do/ sobre o Estudante', p.estudanteQ4, p.origem),
    f('ec_estudante_q5', '5. Satisfação com apoios atuais e desejados', 'III - Informações Coletadas do/ sobre o Estudante', p.estudanteQ5, p.origem),
    f('ec_escola_q1', '1. Participação e interação nos espaços escolares', 'IV - Informações Coletadas da/ sobre a Escola', p.escolaQ1, p.origem),
    f('ec_escola_q2', '2. Interesses e expectativas observados pelos docentes', 'IV - Informações Coletadas da/ sobre a Escola', p.escolaQ2, p.origem),
    f('ec_escola_q3', '3. Desempenho escolar, habilidades, potencialidades e desafios', 'IV - Informações Coletadas da/ sobre a Escola', p.escolaQ3, p.origem),
    f('ec_escola_q4', '4. Envolvimento afetivo e social da turma', 'IV - Informações Coletadas da/ sobre a Escola', p.escolaQ4, p.origem),
    f('ec_escola_q5', '5. Percepção da comunidade escolar sobre a interação', 'IV - Informações Coletadas da/ sobre a Escola', p.escolaQ5, p.origem),
    f('ec_escola_q6', '6. Barreiras do ambiente escolar', 'IV - Informações Coletadas da/ sobre a Escola', p.escolaQ6, p.origem),
    f('ec_familia_q1', '1. Opinião da família sobre a vida escolar', 'V - Informações Coletadas da/ sobre a Família', p.familiaQ1, p.origem),
    f('ec_familia_q2', '2. Envolvimento da família com a escola', 'V - Informações Coletadas da/ sobre a Família', p.familiaQ2, p.origem),
    f('ec_familia_q3', '3. Consciência sobre direitos à educação inclusiva', 'V - Informações Coletadas da/ sobre a Família', p.familiaQ3, p.origem),
    f('ec_familia_q4', '4. Habilidades, necessidades e desafios identificados pela família', 'V - Informações Coletadas da/ sobre a Família', p.familiaQ4, p.origem),
    f('ec_familia_q5', '5. Expectativas sobre desenvolvimento e escolarização', 'V - Informações Coletadas da/ sobre a Família', p.familiaQ5, p.origem),
    f('ec_familia_q6', '6. Expectativas quanto ao futuro profissional', 'V - Informações Coletadas da/ sobre a Família', p.familiaQ6, p.origem),
    f('ec_familia_q7', '7. Autorregulação emocional e estratégias familiares', 'V - Informações Coletadas da/ sobre a Família', p.familiaQ7, p.origem),
    f('ec_familia_q8', '8. Particularidades do cotidiano', 'V - Informações Coletadas da/ sobre a Família', p.familiaQ8, p.origem),
    f('ec_familia_q9', '9. Acompanhamento clínico ou terapêutico', 'V - Informações Coletadas da/ sobre a Família', p.familiaQ9, p.origem),
    f('ec_clinico_especialidade', '9a) Especialidade', 'V - Acompanhamento Clínico', p.clinicoEspecialidade, p.origem),
    f('ec_clinico_profissional', '9b) Profissional', 'V - Acompanhamento Clínico', p.clinicoProfissional, p.origem),
    f('ec_clinico_contato', '9c) Contato', 'V - Acompanhamento Clínico', p.clinicoContato, p.origem),
    f('ec_clinico_local', '9d) Local', 'V - Acompanhamento Clínico', p.clinicoLocal, p.origem),
    f('ec_clinico_horario', '9e) Horário', 'V - Acompanhamento Clínico', p.clinicoHorario, p.origem),
    f('ec_clinico_dias', '9f) Dias da Semana', 'V - Acompanhamento Clínico', p.clinicoDias, p.origem),
    f('ec_autoriza_contato', 'Autorização de contato com profissionais', 'V - Acompanhamento Clínico', p.autorizaContato, p.origem),
    f('ec_autoriza_especificar', 'Especificação do contato autorizado', 'V - Acompanhamento Clínico', p.autorizaEspecificar, p.origem),
    f('ec_autoriza_email', 'E-mail para contato', 'V - Acompanhamento Clínico', p.autorizaEmail, p.origem),
    f('ec_esp_q1_leitura_escrita', '1. Nível de proficiência em leitura e escrita (alfabetização)', 'VI - Professor Especializado da Educação Especial', p.espQ1, p.origem),
    f('ec_esp_q2_matematica', '2. Conhecimento sobre as quatro operações matemáticas', 'VI - Professor Especializado da Educação Especial', p.espQ2, p.origem),
    f('ec_esp_q3_repetitivos', '3. Comportamentos repetitivos ou estereotipados', 'VI - Professor Especializado da Educação Especial', p.espQ3, p.origem),
    f('ec_esp_q4_hiperfoco', '4. Hiperfoco em tema, atividade, objeto ou pessoa', 'VI - Professor Especializado da Educação Especial', p.espQ4, p.origem),
    f('ec_esp_q5_comunicacao', '5. Formas de comunicação na rotina escolar', 'VI - Professor Especializado da Educação Especial', p.espQ5, p.origem),
    f('ec_esp_q6_motor', '6. Especificidades do desenvolvimento motor', 'VI - Professor Especializado da Educação Especial', p.espQ6, p.origem),
    f('ec_esp_q7_acessibilidade', '7. Recursos de acessibilidade necessários', 'VI - Professor Especializado da Educação Especial', p.espQ7, p.origem),
    f('ec_local_data', 'Local e data', 'VII - Encerramento e Assinaturas', 'Município Exemplo, 18 de fevereiro de 2026', p.origem),
    f('ec_diretor_nome', 'Diretor Escolar/Diretor de Escola', 'VII - Encerramento e Assinaturas', 'Marcos Vinícius Rocha (Fictício)', p.origem),
    f('ec_coordenador_nome', 'Coordenador de Gestão Pedagógica', 'VII - Encerramento e Assinaturas', 'Helena Martins (Fictício)', p.origem),
    f('ec_especialista_nome', 'Professor Especializado em Educação Especial', 'VII - Encerramento e Assinaturas', 'Prof.ª Mariana Costa (Fictícia)', p.origem),
  ];

  // ==================== DOCUMENTOS DEMONSTRATIVOS (ANEXO II ESTUDO DE CASO + ANEXO III PAEE + ANEXO IV PEI) ====================

  // 1) SOFIA R. — PAEE (Anexo III) + PEI (Anexo IV)
  const docPaeeSofia: PedagogicalDocument = {
    id: 'demo_doc_paee_sofia',
    studentId: sofia.id,
    workspaceId: wsId,
    docType: 'paee',
    title: 'ANEXO III – PAEE 2026 — Sofia R. (DI · Não alfabetizada)',
    subject: 'Atendimento Educacional Especializado',
    gradeLevel: '2º Ano EF',
    schoolYear: '2026',
    bimester: '1º ao 4º Bimestre',
    authorName: 'Prof.ª Mariana Costa (AEE)',
    informedDate: '2026-02-20',
    versionNumber: 1,
    status: 'revisada_pela_equipe',
    sourceIds: ['demo_src_forms_sofia'],
    templateSourceId: null,
    content: {
      generationMode: 'extracao_local',
      templateFormatNote: 'Preenchido integralmente no modelo oficial ANEXO III – PAEE com dados fictícios de demonstração.',
      templateEditableUsed: true,
      fields: makeOfficialPaeeFields({
        bimestre: '( X ) 1º ao 4º Bimestre · Ano Letivo 2026',
        nomeCompleto: 'Sofia Ribeiro (Estudante Fictícia)',
        dataNascimento: '14/05/2018',
        idade: '7 anos',
        sexo: 'Feminino',
        escola: schoolName,
        anoTurma: '2º Ano A',
        turno: 'Manhã',
        elegibilidade: 'Deficiência Intelectual',
        nivelApoio: 'Nível 2',
        observacoes: 'Estudante em processo inicial de alfabetização; excelente engajamento com materiais concretos, imagens reais e enunciados em CAIXA ALTA.',
        estudoDeCaso:
          'A família relata interesse por animais, músicas e livros ilustrados. Em sala, Sofia compreende orientações verbais curtas e demonstra fadiga visual quando a folha apresenta excesso de texto ou fonte pequena. Responde positivamente a atividades de pareamento visual e uso de letras móveis.',
        servicos: 'Recursos Pedagógicos, de Acessibilidade e de Tecnologia Assistiva.',
        profissionalApoio:
          'Sim — Mediação e auxílio à superação dos desafios gerais relacionados às atividades escolares; Suporte à comunicação e à interação social.',
        socializacao:
          'Jogos cooperativos em duplas, cantigas rítmicas em roda, oficinas de pareamento com cartões ilustrados e brincadeiras guiadas no recreio.',
        motivosApoio:
          'Favorecer a mediação pedagógica nas transições entre propostas, apoiar a compreensão de comandos em sala comum e fortalecer o vínculo comunicativo com os colegas.',
        habilidadesAee:
          'Desenvolver consciência fonológica inicial, associação grafema-fonema em caixa alta, ampliação de vocabulário funcional, atenção sustentada e correspondência numérica concreta até 10.',
        estrategiasAee:
          'Atendimento na Sala de Recursos Multifuncionais 2x por semana utilizando alfabeto móvel em EVA, cartões fotográficos de alto contraste, jogos de pareamento sílaba-imagem e leitura compartilhada.',
        bim1: 'Sondagem funcional, estabelecimento de vínculo, reconhecimento das vogais em caixa alta e pareamento imagem-palavra inicial.',
        bim2: 'Ampliação para consoantes familiares do cotidiano, contagem concreta até 5 com materiais manipuláveis e autonomia em fichas curtas.',
        bim3: 'Formação de palavras curtas com letras móveis, identificação de animais e ambientes em fichas visuais e ampliação da contagem até 10.',
        bim4: 'Consolidação do repertório de palavras estáveis em caixa alta, revisão dos avanços do ano e transição articulada para o 3º Ano.',
        orientacaoRegente:
          'Disponibilizar folhas impressas exclusivamente em CAIXA ALTA (fonte limpa, tamanho mínimo 14pt), com no máximo 2 a 3 comandos objetivos por página e leitura oral mediada.',
        orientacaoColaborativo:
          'Atuar em coensino nas aulas de Língua Portuguesa e Ciências realizando modelagem visual e mediando a participação de Sofia nas atividades coletivas.',
        orientacaoGestao:
          'Garantir impressão colorida de cartões pedagógicos, organização de acervo de letras móveis e alinhamento bimestral entre AEE, regência e família.',
        materiaisAdaptados:
          'Alfabeto móvel ampliado em caixa alta, cartões fotográficos plastificados, tampinhas para contagem, pranchas de pareamento com velcro e caderno com pauta ampliada.',
        pddePaulista:
          'Conjuntos de alfabeto móvel tátil em caixa alta, plastificadora A4 com polaseal para cartões didáticos e jogos pedagógicos de consciência fonológica.',
        superacaoBarreiras:
          'Substituir atividades extensas com fonte reduzida por fichas acessíveis com alto contraste, garantindo tempo estendido e múltiplas formas de resposta (apontamento, marcação ou oralidade).',
        localData: 'Município Exemplo/SP, 20 de fevereiro de 2026.',
        regente1Nome: 'Prof.ª Beatriz Lemos',
        regente1Componente: 'Polivalente (2º Ano A)',
        regente2Nome: 'Prof. Carlos Almeida',
        regente2Componente: 'Apoio Curricular / Ciências',
        origem: 'ANEXO III – PAEE Oficial (Demonstração)',
      }),
      paeeSupports: [
        {
          id: 'demo_sup_sofia_1',
          barrierOrNeed: 'Acesso à leitura e identificação inicial de letras e palavras',
          supportType: 'Materiais impressos em CAIXA ALTA ampliada + letras móveis e cartões ilustrados',
          availabilityStatus: 'disponivel',
          responsibilityStatus: 'confirmada',
          responsibleRole: 'Professor(a) regente e AEE',
          outcomeStatus: 'observado',
          outcomeDescription: 'Favorece reconhecimento visual de vogais e letras iniciais sem fadiga.',
          originReference: 'ANEXO III – PAEE 2026 (Sofia R.)',
        },
      ],
      conflicts: [],
      narrativeGaps: [],
      pendingItems: [],
      missingRequestedFiles: [],
      consultedSources: [],
    },
    hasOutputFile: true,
    outputFileExt: 'docx',
    previousVersionId: null,
    reviewedByName: 'Coord.ª Helena Martins',
    reviewedAt: '2026-02-22T10:00:00.000Z',
    createdAt: now,
    updatedAt: now,
  };

  const docPeiSofia: PedagogicalDocument = {
    id: 'demo_doc_pei_sofia',
    studentId: sofia.id,
    workspaceId: wsId,
    docType: 'pei',
    title: 'ANEXO IV – PEI 1º Bimestre · Língua Portuguesa — Sofia R.',
    subject: 'Língua Portuguesa',
    gradeLevel: '2º Ano EF',
    schoolYear: '2026',
    bimester: '1º Bimestre',
    authorName: 'Prof.ª Beatriz Lemos',
    informedDate: '2026-03-01',
    versionNumber: 1,
    status: 'revisada_pela_equipe',
    sourceIds: ['demo_src_forms_sofia'],
    templateSourceId: null,
    content: {
      guidanceGreeting: 'Olá professor,',
      generationMode: 'extracao_local',
      templateFormatNote: 'Preenchido integralmente no modelo oficial ANEXO IV – PEI com dados fictícios de demonstração.',
      templateEditableUsed: true,
      fields: makeOfficialPeiFields({
        estudante: 'Sofia Ribeiro (Estudante Fictícia · SR-2A)',
        professorRegente: 'Prof.ª Beatriz Lemos',
        componente: 'Língua Portuguesa',
        serie: '2º Ano EF · Turma A',
        periodo: '1° Bimestre',
        ensinoColaborativo: 'Prof.ª Renata Nogueira',
        aee: 'Prof.ª Mariana Costa',
        habilidades:
          '(EF02LP02) Segmentar palavras em sílabas e remover e substituir sílabas iniciais, mediais ou finais para criar novas palavras (com mediação visual e apoio em caixa alta).\n(EF01LP07) Identificar fonemas e sua representação por letras em palavras familiares do cotidiano.',
        conteudos:
          'Reconhecimento de vogais e letras iniciais em caixa alta; associação entre imagens reais de elementos do cotidiano e palavras estáveis; segmentação oral de sílabas com apoio rítmico.',
        estrategias:
          'Apresentar uma proposta por vez com enunciados curtos em CAIXA ALTA; realizar leitura oral mediada antes da execução; utilizar pareamento concreto com cartões e letras móveis antes do registro gráfico; oferecer reforço positivo imediato.',
        recursosAcessibilidade:
          'Folhas impressas em CAIXA ALTA ampliada (14pt+), alfabeto móvel tátil, cartões fotográficos reais de alto contraste com fundo neutro e prancha de pareamento com velcro.',
        instrumentosAcompanhamento:
          'Sondagem diagnóstica bimestral adaptada com cartões visuais, portfólio de atividades realizadas em sala e AEE, ficha de registro de autonomia (apoio frequente, pontual ou autonomia) no ApoIA.Edu.',
        materiaisComplementares:
          'Jogo da memória fonológico (imagem real + letra inicial), vídeos curtos educativos de rimas e parlendas, livros ilustrados de texto breve em caixa alta e fichas interativas de pareamento.',
        localData: 'Município Exemplo/SP, 01 de março de 2026.',
        origem: 'ANEXO IV – PEI Oficial (Demonstração)',
      }),
      peiObjectives: [
        {
          id: 'demo_pei_sofia_1',
          subject: 'Língua Portuguesa',
          bimester: '1º Bimestre',
          skillCode: 'EF02LP02',
          skillDescription:
            'Segmentar palavras em sílabas e reconhecer sons iniciais em palavras familiares com mediação visual.',
          adaptedObjective:
            'Associar imagens reais do cotidiano à letra inicial em CAIXA ALTA utilizando cartões visuais e letras móveis.',
          strategies: 'Comandos curtos em CAIXA ALTA, leitura oral mediada e pareamento concreto.',
          resources: 'Letras móveis em caixa alta, cartões fotográficos de alto contraste e pranchas de pareamento.',
          participationModes: 'Apontamento, seleção direta, manipulação de letras móveis e oralidade breve.',
          monitoringInstruments: 'Portfólio adaptado e registro de aplicações no ApoIA.Edu.',
          successCriteria: 'Parear corretamente ao menos 3 palavras familiares à letra inicial com apoio pontual.',
          barrier: 'Fadiga com excesso de texto e leitura convencional em construção.',
          supportOrStrategy: 'Folha limpa em CAIXA ALTA ampliada + letras móveis (PAEE)',
          outcomeType: 'observado',
          outcomeText: 'Reconhece vogais e letras iniciais com apoio pontual.',
          originKind: 'informacao_documentada',
          originReference: 'ANEXO IV – PEI + PAEE 2026 (Sofia R.)',
        },
      ],
      conflicts: [],
      narrativeGaps: [],
      pendingItems: [],
      missingRequestedFiles: [],
      consultedSources: [],
    },
    hasOutputFile: true,
    outputFileExt: 'docx',
    previousVersionId: null,
    reviewedByName: 'Coord.ª Helena Martins',
    reviewedAt: '2026-03-02T09:00:00.000Z',
    createdAt: now,
    updatedAt: now,
  };

  // 2) CLARA V. — PAEE (Anexo III) + PEI (Anexo IV)
  const docPaeeClara: PedagogicalDocument = {
    id: 'demo_doc_paee_clara',
    studentId: clara.id,
    workspaceId: wsId,
    docType: 'paee',
    title: 'ANEXO III – PAEE 2026 — Clara V. (DI · Alfabetizada)',
    subject: 'Atendimento Educacional Especializado',
    gradeLevel: '5º Ano EF',
    schoolYear: '2026',
    bimester: '1º ao 4º Bimestre',
    authorName: 'Prof.ª Mariana Costa (AEE)',
    informedDate: '2026-02-21',
    versionNumber: 1,
    status: 'revisada_pela_equipe',
    sourceIds: [],
    templateSourceId: null,
    content: {
      generationMode: 'extracao_local',
      templateFormatNote: 'Preenchido integralmente no modelo oficial ANEXO III – PAEE com dados fictícios de demonstração.',
      templateEditableUsed: true,
      fields: makeOfficialPaeeFields({
        bimestre: '( X ) 1º ao 4º Bimestre · Ano Letivo 2026',
        nomeCompleto: 'Clara Vasconcelos (Estudante Fictícia)',
        dataNascimento: '23/08/2015',
        idade: '10 anos',
        sexo: 'Feminino',
        escola: schoolName,
        anoTurma: '5º Ano B',
        turno: 'Tarde',
        elegibilidade: 'Deficiência Intelectual',
        nivelApoio: 'Nível 1',
        observacoes:
          'Estudante alfabetizada, lê e produz frases curtas com autonomia; beneficia-se de textos fragmentados em etapas numeradas e organizadores gráficos.',
        estudoDeCaso:
          'Clara participa ativamente de projetos em duplas e demonstra boa memória para conteúdos contextualizados com exemplos concretos. Apresenta barreiras em enunciados longos, linguagem figurada sem explicação prévia e problemas matemáticos com várias etapas sem roteiro visual.',
        servicos: 'Recursos Pedagógicos, de Acessibilidade e de Tecnologia Assistiva.',
        profissionalApoio: 'Não — Estudante possui plena autonomia para alimentação, higiene, locomoção e autocuidado.',
        socializacao:
          'Trabalhos colaborativos em duplas produtivas, clube de leitura ilustrada, rodas de conversa estruturadas e oficinas de ciências práticas.',
        motivosApoio:
          'Fortalecer estratégias metacognitivas de leitura compreensiva e resolução de problemas em etapas no contraturno, ampliando sua autonomia no 5º Ano.',
        habilidadesAee:
          'Desenvolver leitura inferencial guiada, organização de ideias em parágrafos curtos, planejamento sequencial para situações-problema e ampliação de vocabulário acadêmico.',
        estrategiasAee:
          'Uso de mapas mentais simplificados, fichas de perguntas literais e inferenciais em sequência, glossário ilustrado de termos novos e jogos de raciocínio lógico.',
        bim1: 'Consolidação de estratégias de leitura em blocos numerados e identificação de palavras-chave em textos informativos.',
        bim2: 'Uso autônomo de roteiro visual de 3 passos para resolução de problemas de Ciências e Matemática.',
        bim3: 'Ampliação da produção escrita guiada com banco de conectivos e interpretação de quadros e gráficos simples.',
        bim4: 'Avaliação da autonomia adquirida, portfólio de estratégias pessoais e preparação para transição aos Anos Finais (6º Ano).',
        orientacaoRegente:
          'Evitar enunciados extensos com múltiplos comandos agrupados; destacar palavras-chave em negrito, oferecer exemplos resolvidos e validar a compreensão antes de atividades avaliativas.',
        orientacaoColaborativo:
          'Acompanhar propostas de interpretação textual e ciências auxiliando Clara na seleção de informações relevantes com marcadores visuais.',
        orientacaoGestao:
          'Assegurar tempo adicional nas avaliações institucionais e articulação prévia com a equipe dos Anos Finais para continuidade no próximo ano.',
        materiaisAdaptados:
          'Glossário ilustrado por unidade temática, régua de leitura para foco de linha, cartões de passo a passo na carteira e organizadores gráficos impressos.',
        pddePaulista:
          'Jogos educativos de interpretação textual e lógica matemática, réguas de leitura coloridas e acervo de livros informativos ilustrados.',
        superacaoBarreiras:
          'Adotar princípios do DUA nas avaliações e atividades da turma (enunciados claros, apoio gráfico e múltiplas formas de expressão), eliminando barreiras linguísticas desnecessárias.',
        localData: 'Município Exemplo/SP, 21 de fevereiro de 2026.',
        regente1Nome: 'Prof. Carlos Almeida',
        regente1Componente: 'Polivalente (5º Ano B)',
        regente2Nome: 'Prof.ª Beatriz Lemos',
        regente2Componente: 'Ciências / Língua Portuguesa',
        origem: 'ANEXO III – PAEE Oficial (Demonstração)',
      }),
      paeeSupports: [
        {
          id: 'demo_sup_clara_1',
          barrierOrNeed: 'Compreensão de textos extensos e inferências abstratas',
          supportType: 'Fracionamento em etapas curtas + destaque de palavras-chave e glossário visual',
          availabilityStatus: 'disponivel',
          responsibilityStatus: 'confirmada',
          responsibleRole: 'Professor(a) regente e AEE',
          outcomeStatus: 'observado',
          outcomeDescription: 'Amplia autonomia na leitura e interpretação de textos informativos.',
          originReference: 'ANEXO III – PAEE 2026 (Clara V.)',
        },
      ],
      conflicts: [],
      narrativeGaps: [],
      pendingItems: [],
      missingRequestedFiles: [],
      consultedSources: [],
    },
    hasOutputFile: true,
    outputFileExt: 'docx',
    previousVersionId: null,
    reviewedByName: 'Coord.ª Helena Martins',
    reviewedAt: '2026-02-23T10:00:00.000Z',
    createdAt: now,
    updatedAt: now,
  };

  const docPeiClara: PedagogicalDocument = {
    id: 'demo_doc_pei_clara',
    studentId: clara.id,
    workspaceId: wsId,
    docType: 'pei',
    title: 'ANEXO IV – PEI 1º Bimestre · Ciências — Clara V.',
    subject: 'Ciências',
    gradeLevel: '5º Ano EF',
    schoolYear: '2026',
    bimester: '1º Bimestre',
    authorName: 'Prof. Carlos Almeida',
    informedDate: '2026-03-02',
    versionNumber: 1,
    status: 'revisada_pela_equipe',
    sourceIds: [],
    templateSourceId: null,
    content: {
      guidanceGreeting: 'Olá professor,',
      generationMode: 'extracao_local',
      templateFormatNote: 'Preenchido integralmente no modelo oficial ANEXO IV – PEI com dados fictícios de demonstração.',
      templateEditableUsed: true,
      fields: makeOfficialPeiFields({
        estudante: 'Clara Vasconcelos (Estudante Fictícia · CV-5B)',
        professorRegente: 'Prof. Carlos Almeida',
        componente: 'Ciências',
        serie: '5º Ano EF · Turma B',
        periodo: '1° Bimestre',
        ensinoColaborativo: 'Prof.ª Renata Nogueira',
        aee: 'Prof.ª Mariana Costa',
        habilidades:
          '(EF05CI02) Aplicar os conhecimentos sobre as mudanças de estado físico da água para explicar o ciclo hidrológico e analisar suas implicações na agricultura, no clima e na geração de energia.\n(EF05CI03) Selecionar argumentos que justifiquem a importância da cobertura vegetal para a manutenção do ciclo da água.',
        conteudos:
          'Estados físicos da água no cotidiano; etapas do ciclo hidrológico (evaporação, condensação e precipitação); relação entre vegetação, solo e conservação da água.',
        estrategias:
          'Apresentar quadro conceitual breve antes dos exercícios; dividir os enunciados em passos numerados com palavras-chave destacadas; utilizar esquemas visuais rotulados e banco de palavras para apoio na escrita científica.',
        recursosAcessibilidade:
          'Glossário ilustrado de termos de Ciências, organizador gráfico sequencial do ciclo da água, folha A4 com espaçamento ampliado e leitura compartilhada dos comandos.',
        instrumentosAcompanhamento:
          'Atividades práticas com apoio de esquema visual, avaliação formativa com questões objetivas e respostas curtas guiadas, observação oral em duplas e registros bimestrais no ApoIA.Edu.',
        materiaisComplementares:
          'Vídeos educativos curtos sobre o ciclo da água, experimentos simples de evaporação em sala, quadrinhos informativos de ciências e jogos de associação de etapas.',
        localData: 'Município Exemplo/SP, 02 de março de 2026.',
        origem: 'ANEXO IV – PEI Oficial (Demonstração)',
      }),
      peiObjectives: [
        {
          id: 'demo_pei_clara_1',
          subject: 'Ciências',
          bimester: '1º Bimestre',
          skillCode: 'EF05CI02',
          skillDescription:
            'Aplicar os conhecimentos sobre as mudanças de estado físico da água para explicar o ciclo hidrológico.',
          adaptedObjective:
            'Identificar e ordenar as etapas do ciclo da água (evaporação, condensação e precipitação) utilizando quadro conceitual curto e banco de palavras.',
          strategies: 'Fracionar textos em blocos numerados, destacar palavras-chave e oferecer organizador visual.',
          resources: 'Glossário ilustrado, esquema rotulado e folha com espaçamento ampliado.',
          participationModes: 'Leitura oral breve, associação visual, marcação objetiva e preenchimento com banco de palavras.',
          monitoringInstruments: 'Atividades adaptadas e registros de aplicação no ApoIA.Edu.',
          successCriteria: 'Associar corretamente as 3 etapas principais do ciclo da água com autonomia ou apoio pontual.',
          barrier: 'Enunciados extensos e vocabulário científico abstrato sem apoio prévio.',
          supportOrStrategy: 'Quadro conceitual breve + glossário visual (PAEE)',
          outcomeType: 'observado',
          outcomeText: 'Amplia autonomia na leitura e classificação de fenômenos científicos.',
          originKind: 'informacao_documentada',
          originReference: 'ANEXO IV – PEI + PAEE 2026 (Clara V.)',
        },
      ],
      conflicts: [],
      narrativeGaps: [],
      pendingItems: [],
      missingRequestedFiles: [],
      consultedSources: [],
    },
    hasOutputFile: true,
    outputFileExt: 'docx',
    previousVersionId: null,
    reviewedByName: 'Coord.ª Helena Martins',
    reviewedAt: '2026-03-03T10:00:00.000Z',
    createdAt: now,
    updatedAt: now,
  };

  // 3) LUCAS M. — PAEE (Anexo III) + PEI (Anexo IV)
  const docPaeeLucas: PedagogicalDocument = {
    id: 'demo_doc_paee_lucas',
    studentId: lucas.id,
    workspaceId: wsId,
    docType: 'paee',
    title: 'ANEXO III – PAEE 2026 — Lucas M. (Paraplegia · Alfabetizado)',
    subject: 'Atendimento Educacional Especializado',
    gradeLevel: '6º Ano EF',
    schoolYear: '2026',
    bimester: '1º ao 4º Bimestre',
    authorName: 'Prof.ª Mariana Costa (AEE)',
    informedDate: '2026-02-24',
    versionNumber: 1,
    status: 'revisada_pela_equipe',
    sourceIds: ['demo_src_curriculo_lucas'],
    templateSourceId: null,
    content: {
      generationMode: 'extracao_local',
      templateFormatNote: 'Preenchido integralmente no modelo oficial ANEXO III – PAEE com dados fictícios de demonstração.',
      templateEditableUsed: true,
      fields: makeOfficialPaeeFields({
        bimestre: '( X ) 1º ao 4º Bimestre · Ano Letivo 2026',
        nomeCompleto: 'Lucas Mendonça (Estudante Fictício)',
        dataNascimento: '09/11/2014',
        idade: '11 anos',
        sexo: 'Masculino',
        escola: schoolName,
        anoTurma: '6º Ano A',
        turno: 'Manhã',
        elegibilidade: 'Deficiência Física',
        nivelApoio: 'Nível 1',
        observacoes:
          'Estudante usuário de cadeira de rodas com plena autonomia cognitiva e excelente desempenho acadêmico; não requer redução de complexidade curricular.',
        estudoDeCaso:
          'Lucas apresenta leitura fluente, raciocínio lógico avançado e participação ativa em debates e feiras de ciências. As barreiras identificadas são estritamente arquitetônicas e ergonômicas: altura inadequada de carteiras/bancadas de laboratório, corredores estreitos entre fileiras e organização de aulas práticas de Educação Física sem adaptação inclusiva.',
        servicos: 'Recursos Pedagógicos, de Acessibilidade e de Tecnologia Assistiva.',
        profissionalApoio:
          'Sim — Locomoção nos ambientes escolares e espaços alternativos para atividades escolares (somente quando houver desníveis ou deslocamentos externos).',
        socializacao:
          'Projetos científicos em equipe, oficinas de robótica educacional, esportes adaptados e jogos cooperativos em quadra acessível com toda a turma.',
        motivosApoio:
          'Garantir acessibilidade física, ergonômica e plena participação em todos os ambientes escolares (sala, laboratório, biblioteca, quadra e saídas pedagógicas).',
        habilidadesAee:
          'Atuar de forma suplementar na autonomia com tecnologias digitais de produtividade, organização ergonômica de materiais e projetos interdisciplinares de ciências e robótica.',
        estrategiasAee:
          'Avaliação ergonômica periódica dos ambientes escolares, testagem de mobiliário adaptado, apoio na organização de recursos digitais opcionais e articulação com os docentes de área.',
        bim1: 'Mapeamento completo das rotas acessíveis da escola, instalação de mesa regulável no 6º Ano A e alinhamento com todos os professores de área.',
        bim2: 'Adaptação ergonômica da bancada do laboratório de Ciências e planejamento conjunto de jogos cooperativos em Educação Física.',
        bim3: 'Acompanhamento de atividades de campo/visitas com rota acessível garantida e protagonismo em mostra científica.',
        bim4: 'Avaliação anual da eliminação de barreiras arquitetônicas e definição de melhorias estruturais para o 7º Ano.',
        orientacaoRegente:
          'Manter integralmente o rigor e a profundidade curricular do 6º Ano; organizar a sala com corredor livre para circulação da cadeira de rodas e posicionar materiais práticos ao alcance frontal na bancada.',
        orientacaoColaborativo:
          'Apoiar a adaptação de aulas práticas de Ciências, Arte e Educação Física para participação equitativa sem exclusão.',
        orientacaoGestao:
          'Manter rampas livres de obstáculos, banheiro acessível em pleno funcionamento, sala do 6º Ano A no pavimento térreo e mesa regulável disponível em todos os espaços usados pela turma.',
        materiaisAdaptados:
          'Mesa escolar com altura regulável e recorte ergonômico para cadeira de rodas, prancheta inclinada opcional, bandeja frontal acessível no laboratório e acesso a notebook quando desejado.',
        pddePaulista:
          'Mesa escolar acessível com tampo regulável, adequação de bancada acessível para laboratório de ciências e kit de materiais para esportes adaptados.',
        superacaoBarreiras:
          'Alocar a turma no térreo, revisar inclinação de rampas e largura de portas, reorganizar o layout das carteiras e garantir transporte acessível em atividades externas.',
        localData: 'Município Exemplo/SP, 24 de fevereiro de 2026.',
        regente1Nome: 'Prof. Carlos Almeida',
        regente1Componente: 'Matemática',
        regente2Nome: 'Prof.ª Beatriz Lemos',
        regente2Componente: 'Ciências',
        origem: 'ANEXO III – PAEE Oficial (Demonstração)',
      }),
      paeeSupports: [
        {
          id: 'demo_sup_lucas_1',
          barrierOrNeed: 'Posicionamento ergonômico e acesso físico em sala e laboratório',
          supportType: 'Mesa com altura adaptada para cadeira de rodas + rotas livres e suporte digital opcional',
          availabilityStatus: 'disponivel',
          responsibilityStatus: 'confirmada',
          responsibleRole: 'Gestão escolar e equipe docente',
          outcomeStatus: 'observado',
          outcomeDescription: 'Participação plena e autônoma nas atividades curriculares do 6º Ano.',
          originReference: 'ANEXO III – PAEE 2026 (Lucas M.)',
        },
      ],
      conflicts: [],
      narrativeGaps: [],
      pendingItems: [],
      missingRequestedFiles: [],
      consultedSources: [],
    },
    hasOutputFile: true,
    outputFileExt: 'docx',
    previousVersionId: null,
    reviewedByName: 'Coord.ª Helena Martins',
    reviewedAt: '2026-02-25T10:00:00.000Z',
    createdAt: now,
    updatedAt: now,
  };

  const docPeiLucas: PedagogicalDocument = {
    id: 'demo_doc_pei_lucas',
    studentId: lucas.id,
    workspaceId: wsId,
    docType: 'pei',
    title: 'ANEXO IV – PEI 1º Bimestre · Matemática — Lucas M.',
    subject: 'Matemática',
    gradeLevel: '6º Ano EF',
    schoolYear: '2026',
    bimester: '1º Bimestre',
    authorName: 'Prof. Carlos Almeida',
    informedDate: '2026-03-02',
    versionNumber: 1,
    status: 'revisada_pela_equipe',
    sourceIds: ['demo_src_curriculo_lucas'],
    templateSourceId: null,
    content: {
      guidanceGreeting: 'Olá professor,',
      generationMode: 'extracao_local',
      templateFormatNote: 'Preenchido integralmente no modelo oficial ANEXO IV – PEI mantendo integralmente as habilidades do 6º Ano.',
      templateEditableUsed: true,
      fields: makeOfficialPeiFields({
        estudante: 'Lucas Mendonça (Estudante Fictício · LM-6A)',
        professorRegente: 'Prof. Carlos Almeida',
        componente: 'Matemática',
        serie: '6º Ano EF · Turma A',
        periodo: '1° Bimestre',
        ensinoColaborativo: 'Prof.ª Renata Nogueira',
        aee: 'Prof.ª Mariana Costa',
        habilidades:
          '(EF06MA03) Resolver e elaborar problemas que envolvam cálculos (mentais ou escritos, exatos ou aproximados) com números naturais, por meio de estratégias variadas, com compreensão dos processos neles envolvidos com e sem uso de calculadora.\n(EF06MA32) Interpretar e resolver situações que envolvam dados de pesquisas sobre contextos ambientais e científicos apresentados em tabelas e gráficos.',
        conteudos:
          'Operações fundamentais com números naturais; resolução e elaboração de situações-problema com múltiplas etapas; leitura e interpretação de tabelas e gráficos de colunas.',
        estrategias:
          'Manter o nível curricular integral do 6º Ano sem redução de complexidade; garantir posicionamento confortável em mesa acessível durante trabalhos individuais e em grupo; possibilitar apresentação oral ou digital das estratégias de resolução.',
        recursosAcessibilidade:
          'Mesa com altura regulável para cadeira de rodas, espaço livre de circulação, prancheta ergonômica opcional, folha A4 bem diagramada e acesso digital opcional para construção de gráficos.',
        instrumentosAcompanhamento:
          'Avaliações regulares do 6º Ano em mesa acessível, listas de resolução e elaboração de problemas, participação em apresentações de grupo e registros de acompanhamento no ApoIA.Edu.',
        materiaisComplementares:
          'Desafios olímpicos de lógica matemática (OBMEP Mirim/Nível 1), simuladores interativos de gráficos, problemas contextualizados com escalas e medições reais.',
        localData: 'Município Exemplo/SP, 02 de março de 2026.',
        origem: 'ANEXO IV – PEI Oficial (Demonstração)',
      }),
      peiObjectives: [
        {
          id: 'demo_pei_lucas_1',
          subject: 'Matemática',
          bimester: '1º Bimestre',
          skillCode: 'EF06MA03',
          skillDescription:
            'Resolver e elaborar problemas que envolvam cálculos com números naturais utilizando estratégias variadas.',
          adaptedObjective:
            'Resolver e elaborar situações-problema com números naturais mantendo o currículo integral do 6º Ano com mobiliário acessível e opção de registro digital.',
          strategies: 'Manter nível curricular integral do 6º Ano com mobiliário acessível e opção de registro digital.',
          resources: 'Mesa adaptada para cadeira de rodas, prancheta ergonômica e folha A4 bem espaçada.',
          participationModes: 'Registro escrito ou digital e apresentação oral em grupo.',
          monitoringInstruments: 'Avaliações regulares em mobiliário acessível e registros no ApoIA.Edu.',
          successCriteria: 'Resolver com autonomia os problemas propostos pela turma.',
          barrier: 'Mobiliário inadequado em aulas práticas.',
          supportOrStrategy: 'Bancada acessível para cadeira de rodas (PAEE)',
          outcomeType: 'observado',
          outcomeText: 'Autonomia plena nas situações-problema propostas.',
          originKind: 'informacao_documentada',
          originReference: 'ANEXO IV – PEI + PAEE + Currículo Paulista EF06MA03',
        },
      ],
      conflicts: [],
      narrativeGaps: [],
      pendingItems: [],
      missingRequestedFiles: [],
      consultedSources: [],
    },
    hasOutputFile: true,
    outputFileExt: 'docx',
    previousVersionId: null,
    reviewedByName: 'Prof. Carlos Almeida',
    reviewedAt: '2026-03-03T09:30:00.000Z',
    createdAt: now,
    updatedAt: now,
  };

  // 4) MIGUEL T. — PAEE (Anexo III) + PEI (Anexo IV)
  const docPaeeMiguel: PedagogicalDocument = {
    id: 'demo_doc_paee_miguel',
    studentId: miguel.id,
    workspaceId: wsId,
    docType: 'paee',
    title: 'ANEXO III – PAEE 2026 — Miguel T. (Autismo Grau 3)',
    subject: 'Atendimento Educacional Especializado',
    gradeLevel: '3º Ano EF',
    schoolYear: '2026',
    bimester: '1º ao 4º Bimestre',
    authorName: 'Prof.ª Mariana Costa (AEE)',
    informedDate: '2026-02-22',
    versionNumber: 1,
    status: 'revisada_pela_equipe',
    sourceIds: [],
    templateSourceId: null,
    content: {
      generationMode: 'extracao_local',
      templateFormatNote: 'Preenchido integralmente no modelo oficial ANEXO III – PAEE com dados fictícios de demonstração.',
      templateEditableUsed: true,
      fields: makeOfficialPaeeFields({
        bimestre: '( X ) 1º ao 4º Bimestre · Ano Letivo 2026',
        nomeCompleto: 'Miguel Teixeira (Estudante Fictício)',
        dataNascimento: '18/02/2017',
        idade: '9 anos',
        sexo: 'Masculino',
        escola: schoolName,
        anoTurma: '3º Ano C',
        turno: 'Manhã',
        elegibilidade: 'Transtorno do Espectro Autista - TEA',
        nivelApoio: 'Nível 3',
        observacoes:
          'Estudante com TEA Nível 3 de suporte, usuário de Comunicação Alternativa e Aumentativa (CAA/PECS) e rotina visual estruturada em CAIXA ALTA; apresenta hipersensibilidade auditiva.',
        estudoDeCaso:
          'Miguel demonstra forte percepção para padrões visuais, encaixes geométricos e sequências previsíveis. Apresenta sobrecarga sensorial diante de ruídos intensos, mudanças abruptas de rotina e folhas com excesso de texto. Comunica preferências e necessidades com eficácia quando dispõe de prancha CAA acessível.',
        servicos: 'Recursos Pedagógicos, de Acessibilidade e de Tecnologia Assistiva.',
        profissionalApoio:
          'Sim — Alimentação, no cotidiano escolar; Autocuidado no cotidiano escolar; Mediação e auxílio à superação dos desafios gerais relacionados às atividades escolares; Suporte à comunicação e à interação social.',
        socializacao:
          'Atividades estruturadas em pares com troca de turnos previsível, jogos de encaixe compartilhados com mediação e uso da prancha CAA em interações com colegas.',
        motivosApoio:
          'Garantir suporte contínuo à comunicação funcional, autorregulação sensorial, previsibilidade de transições e segurança no cotidiano escolar.',
        habilidadesAee:
          'Ampliar repertório funcional na prancha CAA/PECS, consolidar seguimento de rotina visual (PRIMEIRO → DEPOIS → FIM), classificação de formas/cores/texturas e reconhecimento de palavras-chave funcionais em CAIXA ALTA.',
        estrategiasAee:
          'Estruturação visual inspirada no modelo TEACCH em Sala de Recursos silenciosa, modelagem de comunicação alternativa com pictogramas de alto contraste, atividades de curta duração com pausa sensorial programada.',
        bim1: 'Consolidação da prancha CAA básica (ÁGUA, BANHEIRO, PAUSA, AJUDA, FIM) e rotina visual na carteira.',
        bim2: 'Pareamento de formas geométricas, cores e texturas concretas com ampliação gradual do tempo de engajamento para 15 minutos.',
        bim3: 'Associação de pictogramas a palavras funcionais em CAIXA ALTA relacionadas ao ambiente escolar e ciências.',
        bim4: 'Generalização do uso da prancha CAA com diferentes interlocutores da escola e planejamento da continuidade para o 4º Ano.',
        orientacaoRegente:
          'Apresentar apenas uma atividade curta por folha em CAIXA ALTA com pictogramas limpos; avisar transições com cartão visual antes de encerrar a tarefa; respeitar pausas sensoriais combinadas.',
        orientacaoColaborativo:
          'Atuar na antecipação visual das aulas da turma, apoiar o uso funcional da CAA em sala e adaptar materiais manipuláveis.',
        orientacaoGestao:
          'Disponibilizar espaço calmo de autorregulação próximo à sala, orientar equipe da merenda e inspetores sobre os cartões visuais de Miguel e evitar sinais sonoros estridentes sem aviso prévio.',
        materiaisAdaptados:
          'Prancha CAA/PECS plastificada com velcro, tira de rotina visual (PRIMEIRO → DEPOIS → FIM) em CAIXA ALTA, fone abafador de ruídos, peças geométricas táteis e temporizador visual silencioso.',
        pddePaulista:
          'Fones abafadores de ruído de proteção auditiva, temporizadores visuais silenciosos, pranchas e pastas de comunicação alternativa com velcro e kits de blocos geométricos táteis.',
        superacaoBarreiras:
          'Reduzir poluição visual e sonora na sala de aula, assegurar previsibilidade nas trocas de atividade e capacitar toda a equipe escolar no uso da Comunicação Alternativa.',
        localData: 'Município Exemplo/SP, 22 de fevereiro de 2026.',
        regente1Nome: 'Prof.ª Beatriz Lemos',
        regente1Componente: 'Polivalente (3º Ano C)',
        regente2Nome: 'Prof. Carlos Almeida',
        regente2Componente: 'Matemática / Ciências',
        origem: 'ANEXO III – PAEE Oficial (Demonstração)',
      }),
      paeeSupports: [
        {
          id: 'demo_sup_miguel_1',
          barrierOrNeed: 'Comunicação funcional, previsibilidade e hipersensibilidade sensorial',
          supportType: 'Prancha CAA/PECS + rotina visual (PRIMEIRO/DEPOIS/FIM) em CAIXA ALTA + fone abafador',
          availabilityStatus: 'disponivel',
          responsibilityStatus: 'confirmada',
          responsibleRole: 'Professor(a) AEE, profissional de apoio e regente',
          outcomeStatus: 'observado',
          outcomeDescription: 'Reduz desregulação sensorial e favorece respostas por apontamento/cartões.',
          originReference: 'ANEXO III – PAEE 2026 (Miguel T.)',
        },
      ],
      conflicts: [],
      narrativeGaps: [],
      pendingItems: [],
      missingRequestedFiles: [],
      consultedSources: [],
    },
    hasOutputFile: true,
    outputFileExt: 'docx',
    previousVersionId: null,
    reviewedByName: 'Coord.ª Helena Martins',
    reviewedAt: '2026-02-24T11:00:00.000Z',
    createdAt: now,
    updatedAt: now,
  };

  const docPeiMiguel: PedagogicalDocument = {
    id: 'demo_doc_pei_miguel',
    studentId: miguel.id,
    workspaceId: wsId,
    docType: 'pei',
    title: 'ANEXO IV – PEI 1º Bimestre · Matemática — Miguel T.',
    subject: 'Matemática',
    gradeLevel: '3º Ano EF',
    schoolYear: '2026',
    bimester: '1º Bimestre',
    authorName: 'Prof.ª Beatriz Lemos',
    informedDate: '2026-03-04',
    versionNumber: 1,
    status: 'revisada_pela_equipe',
    sourceIds: [],
    templateSourceId: null,
    content: {
      guidanceGreeting: 'Olá professor,',
      generationMode: 'extracao_local',
      templateFormatNote: 'Preenchido integralmente no modelo oficial ANEXO IV – PEI com dados fictícios de demonstração.',
      templateEditableUsed: true,
      fields: makeOfficialPeiFields({
        estudante: 'Miguel Teixeira (Estudante Fictício · MT-3C)',
        professorRegente: 'Prof.ª Beatriz Lemos',
        componente: 'Matemática',
        serie: '3º Ano EF · Turma C',
        periodo: '1° Bimestre',
        ensinoColaborativo: 'Prof.ª Renata Nogueira',
        aee: 'Prof.ª Mariana Costa',
        habilidades:
          '(EF03MA15) Classificar e comparar figuras planas (triângulo, quadrado, retângulo, trapézio e paralelogramo) em relação a seus lados e vértices, com apoio de peças concretas e pareamento visual.\n(EF03MA01) Ler, escrever e comparar números naturais com apoio concreto e correspondência visual inicial.',
        conteudos:
          'Reconhecimento e pareamento de figuras geométricas planas (círculo, quadrado e triângulo); classificação por forma e cor com materiais concretos; sequência estruturada de tarefas (PRIMEIRO → DEPOIS → FIM).',
        estrategias:
          'Apresentar tira de rotina visual antes de iniciar; utilizar comandos curtíssimos em CAIXA ALTA com uma ação por etapa; priorizar manipulação concreta e pareamento antes da ficha; oferecer pausa sensorial planejada após cada conclusão.',
        recursosAcessibilidade:
          'Prancha CAA/PECS, cartões de rotina visual TEACCH em CAIXA ALTA, peças geométricas concretas em alto contraste, fone abafador de ruídos e folhas sem excesso de estímulos visuais.',
        instrumentosAcompanhamento:
          'Registro sistemático de respostas por apontamento, encaixe ou escolha de cartões CAA; observação do tempo de engajamento e nível de apoio na plataforma ApoIA.Edu.',
        materiaisComplementares:
          'Blocos lógicos táteis, pranchas de pareamento de figuras geométricas com velcro, jogos concretos de classificação por cor e forma e cartões pictográficos em caixa alta.',
        localData: 'Município Exemplo/SP, 04 de março de 2026.',
        origem: 'ANEXO IV – PEI Oficial (Demonstração)',
      }),
      peiObjectives: [
        {
          id: 'demo_pei_miguel_1',
          subject: 'Matemática',
          bimester: '1º Bimestre',
          skillCode: 'EF03MA15',
          skillDescription:
            'Classificar e comparar figuras geométricas planas com apoio concreto e pareamento visual.',
          adaptedObjective:
            'Parear e classificar figuras geométricas básicas (CÍRCULO, QUADRADO, TRIÂNGULO) seguindo rotina visual em CAIXA ALTA e respondendo por encaixe ou prancha CAA.',
          strategies: 'Rotina visual PRIMEIRO → DEPOIS → FIM, comandos curtos em CAIXA ALTA e pausas sensoriais.',
          resources: 'Peças geométricas concretas, prancha CAA/PECS e fone abafador de ruídos.',
          participationModes: 'Manipulação concreta, apontamento e seleção de cartões CAA.',
          monitoringInstruments: 'Observação estruturada de autonomia e registro de aplicações no ApoIA.Edu.',
          successCriteria: 'Realizar pareamento das 3 figuras geométricas básicas com apoio pontual.',
          barrier: 'Sobrecarga sensorial e excesso de estímulos visuais em folhas extensas.',
          supportOrStrategy: 'Rotina TEACCH + prancha CAA + fone abafador (PAEE)',
          outcomeType: 'observado',
          outcomeText: 'Realiza pareamento das formas com boa autorregulação em ambiente estruturado.',
          originKind: 'informacao_documentada',
          originReference: 'ANEXO IV – PEI + PAEE 2026 (Miguel T.)',
        },
      ],
      conflicts: [],
      narrativeGaps: [],
      pendingItems: [],
      missingRequestedFiles: [],
      consultedSources: [],
    },
    hasOutputFile: true,
    outputFileExt: 'docx',
    previousVersionId: null,
    reviewedByName: 'Coord.ª Helena Martins',
    reviewedAt: '2026-03-05T09:00:00.000Z',
    createdAt: now,
    updatedAt: now,
  };

  // ==================== ESTUDOS DE CASO DEMONSTRATIVOS (ANEXO II – RESOLUÇÃO SEDUC Nº 129/2025) ====================

  const docEstudoSofia: PedagogicalDocument = {
    id: 'demo_doc_estudo_sofia',
    studentId: sofia.id,
    workspaceId: wsId,
    docType: 'estudo_de_caso',
    title: 'ANEXO II – Estudo de Caso 2026 — Sofia R. (DI · Não alfabetizada)',
    subject: 'Estudo de Caso · SEDUC nº 129/2025',
    gradeLevel: '2º Ano EF',
    schoolYear: '2026',
    bimester: '1º Bimestre',
    authorName: 'Prof.ª Mariana Costa (AEE)',
    informedDate: '2026-02-18',
    versionNumber: 1,
    status: 'revisada_pela_equipe',
    sourceIds: ['demo_src_forms_sofia'],
    templateSourceId: null,
    content: {
      generationMode: 'extracao_local',
      templateFormatNote: 'Preenchido integralmente no modelo oficial ANEXO II – Estudo de Caso (Resolução SEDUC nº 129/2025) com dados fictícios.',
      templateEditableUsed: true,
      fields: makeOfficialEstudoDeCasoFields({
        nome: 'Sofia Ribeiro (Estudante Fictícia)',
        dataNascimento: '14/05/2018',
        idade: '7 anos',
        anoSerie: '2º Ano A',
        turno: 'Manhã',
        endereco: 'Rua das Acácias, nº 45, Bairro Jardim das Flores — Município Exemplo/SP',
        responsaveis: 'Ana Paula Ribeiro (mãe) e Roberto Ribeiro (pai)',
        telefone: '(11) 99000-0101 (fictício)',
        emergencia: 'Ana Paula Ribeiro — WhatsApp (11) 99000-0101',
        elegibilidade: 'Deficiência Intelectual',
        nivelApoio: 'Nível de Apoio 2',
        estudanteQ1: 'Sim, gosta muito da escola, especialmente dos momentos de música e parque. Tem boa relação com colegas e proximidade com a colega Laura.',
        estudanteQ2: 'Gosta de atividades com imagens reais de animais, músicas e pareamento. Sente maior desafio em folhas longas com textos extensos ou letra cursiva.',
        estudanteQ3: 'Expressa suas necessidades por frases curtas, gestos, apontamento e uso de cartões visuais em caixa alta.',
        estudanteQ4: 'Pede ajuda quando não reconhece uma palavra ou quando a tarefa tem muitas instruções. Demonstra carinho e confiança nas professoras.',
        estudanteQ5: 'Responde muito bem aos cartões em CAIXA ALTA e letras móveis; beneficia-se de mais jogos de pareamento visual em sala comum.',
        escolaQ1: 'Participa de todas as atividades escolares quando recebe mediação visual e comandos fracionados.',
        escolaQ2: 'Os professores observam curiosidade por animais e histórias cantadas, com motivação elevada ao usar recursos concretos.',
        escolaQ3: 'Reconhece cores, figuras reais e vogais iniciais em caixa alta; apresenta desafio na leitura convencional e na escrita autônoma.',
        escolaQ4: 'A turma é acolhedora e colabora nas atividades em dupla com Sofia.',
        escolaQ5: 'A comunidade escolar percebe Sofia como afetiva, participativa e bem integrada à rotina da unidade.',
        escolaQ6: 'Barreiras metodológicas e comunicacionais quando materiais impressos utilizam fonte pequena, letra cursiva ou excesso de estímulos visuais simultâneos.',
        familiaQ1: 'A família avalia positivamente o acolhimento escolar e relata que Sofia vai motivada para a aula.',
        familiaQ2: 'Sim, participa regularmente de reuniões, conselhos e atendimentos de orientação.',
        familiaQ3: 'Sim, acompanha o desenvolvimento do PEI/PAEE e dialoga de forma construtiva com a gestão.',
        familiaQ4: 'Identifica boa memória musical e visual; aponta necessidade de apoio contínuo na alfabetização inicial e na autonomia para organização de materiais.',
        familiaQ5: 'Espera avanços graduais na leitura funcional em caixa alta, ampliação de vocabulário e autonomia cotidiana.',
        familiaQ6: 'Deseja que Sofia desenvolva autonomia social e funcional ao longo da escolarização.',
        familiaQ7: 'Em momentos de cansaço ou frustração, prefere pausas breves com música calma e reorganização visual da rotina.',
        familiaQ8: 'Sem restrições alimentares; necessita lembretes visuais gentis para organizar o estojo e a mochila.',
        familiaQ9: 'Realiza acompanhamento em Fonoaudiologia (1x por semana) e Terapia Ocupacional (1x por semana).',
        clinicoEspecialidade: 'Fonoaudiologia e Terapia Ocupacional',
        clinicoProfissional: 'Dra. Camila Duarte (fictícia)',
        clinicoContato: '(11) 98888-0101 (fictício)',
        clinicoLocal: 'Centro Municipal de Reabilitação (fictício)',
        clinicoHorario: '14h00 às 14h45',
        clinicoDias: 'Terças e quintas-feiras',
        autorizaContato: 'SIM',
        autorizaEspecificar: 'Troca de orientações pedagógicas e estratégias de comunicação funcional com a fonoaudióloga.',
        autorizaEmail: 'contato.fono.exemplo@saude.exemplo.gov.br',
        espQ1: 'Pré-silábico em transição para silábico: reconhece vogais iniciais e palavras familiares em CAIXA ALTA com apoio de imagem real e letras móveis; ainda não realiza leitura convencional.',
        espQ2: 'Realiza contagem concreta até 10 com apoio manipulativo e pareamento de quantidades; ainda em construção inicial da adição com objetos concretos.',
        espQ3: 'Não apresenta estereotipias motoras ou vocais significativas; ocasionalmente repete refrões de cantigas ao iniciar uma tarefa.',
        espQ4: 'Interesse acentuado por animais da fauna brasileira e instrumentos musicais, utilizado de forma contextualizada.',
        espQ5: 'Fala oral com frases curtas, apoiada por gestos, apontamento e cartões visuais em CAIXA ALTA.',
        espQ6: 'Coordenação ampla preservada; coordenação motora fina em desenvolvimento, beneficiando-se de lápis triangular engrossado e linhas ampliadas.',
        espQ7: 'Sim: textos integralmente em CAIXA ALTA (fonte bastão ampliada), alto contraste, espaçamento amplo, poucas figuras grandes por folha e letras móveis.',
        origem: 'ANEXO II – Estudo de Caso 2026 (Sofia R. — Dados fictícios)',
      }),
      conflicts: [],
      narrativeGaps: [],
      pendingItems: [],
      missingRequestedFiles: [],
      consultedSources: [],
    },
    hasOutputFile: true,
    outputFileExt: 'docx',
    previousVersionId: null,
    reviewedByName: 'Coord.ª Helena Martins',
    reviewedAt: '2026-02-20T09:00:00.000Z',
    createdAt: now,
    updatedAt: now,
  };

  const docEstudoClara: PedagogicalDocument = {
    id: 'demo_doc_estudo_clara',
    studentId: clara.id,
    workspaceId: wsId,
    docType: 'estudo_de_caso',
    title: 'ANEXO II – Estudo de Caso 2026 — Clara V. (DI · Alfabetizada)',
    subject: 'Estudo de Caso · SEDUC nº 129/2025',
    gradeLevel: '5º Ano EF',
    schoolYear: '2026',
    bimester: '1º Bimestre',
    authorName: 'Prof.ª Mariana Costa (AEE)',
    informedDate: '2026-02-18',
    versionNumber: 1,
    status: 'revisada_pela_equipe',
    sourceIds: [],
    templateSourceId: null,
    content: {
      generationMode: 'extracao_local',
      templateFormatNote: 'Preenchido integralmente no modelo oficial ANEXO II – Estudo de Caso (Resolução SEDUC nº 129/2025) com dados fictícios.',
      templateEditableUsed: true,
      fields: makeOfficialEstudoDeCasoFields({
        nome: 'Clara Vasconcelos (Estudante Fictícia)',
        dataNascimento: '09/08/2015',
        idade: '10 anos',
        anoSerie: '5º Ano B',
        turno: 'Manhã',
        endereco: 'Rua Ipê Amarelo, nº 210, Bairro Vila Nova — Município Exemplo/SP',
        responsaveis: 'Fernanda Vasconcelos (mãe)',
        telefone: '(11) 99000-0202 (fictício)',
        emergencia: 'Fernanda Vasconcelos — WhatsApp (11) 99000-0202',
        elegibilidade: 'Deficiência Intelectual',
        nivelApoio: 'Nível de Apoio 1',
        estudanteQ1: 'Gosta bastante da escola e tem bom vínculo com os colegas, especialmente em atividades de leitura compartilhada e projetos de horta.',
        estudanteQ2: 'Gosta de ler histórias ilustradas, pesquisar plantas e trabalhar em dupla. Encontra maior desafio em problemas matemáticos longos com várias etapas.',
        estudanteQ3: 'Expressa suas necessidades e opiniões verbalmente e por escrito de forma clara.',
        estudanteQ4: 'Costuma pedir ajuda quando encontra palavras desconhecidas ou enunciados extensos; tem relação respeitosa e próxima com os docentes.',
        estudanteQ5: 'Aprecia os roteiros numerados na carteira e o glossário ilustrado; gostaria de continuar contando com tempo estendido nas avaliações.',
        escolaQ1: 'Participa de todas as aulas e espaços escolares com boa autonomia.',
        escolaQ2: 'Os professores destacam o esforço constante de Clara e seu interesse por Ciências e projetos coletivos.',
        escolaQ3: 'Lê e escreve frases e parágrafos curtos com autonomia; precisa de fracionamento em etapas e exemplos concretos para inferências abstratas.',
        escolaQ4: 'Turma participativa e colaborativa, com boa integração social.',
        escolaQ5: 'Percebida pela equipe escolar como cordial, dedicada e organizada quando dispõe de checklist de etapas.',
        escolaQ6: 'Enunciados extensos sem destaque de palavras-chave, linguagem figurada sem explicação prévia e excesso de instruções no mesmo parágrafo.',
        familiaQ1: 'A família valoriza o acompanhamento da escola e observa evolução na leitura e na confiança da estudante.',
        familiaQ2: 'Participa de todas as reuniões bimestrais e eventos culturais.',
        familiaQ3: 'Conhece os direitos à educação inclusiva e atua em parceria com a equipe escolar.',
        familiaQ4: 'Destaca a empatia e a memória para histórias; aponta dificuldade com cálculos abstratos e organização do tempo em tarefas longas.',
        familiaQ5: 'Espera consolidação da compreensão leitora e autonomia nos estudos do Ensino Fundamental II.',
        familiaQ6: 'Deseja que Clara escolha uma profissão alinhada aos seus interesses, como áreas ligadas à natureza ou educação.',
        familiaQ7: 'Diante de frustração com exercícios difíceis, responde bem à pausa curta, respiração orientada e divisão da tarefa em partes menores.',
        familiaQ8: 'Nenhuma necessidade específica de alimentação ou higiene; total autonomia no cotidiano escolar.',
        familiaQ9: 'Acompanhamento em Psicopedagogia quinzenal na rede municipal.',
        clinicoEspecialidade: 'Psicopedagogia',
        clinicoProfissional: 'Esp. Juliana Prado (fictícia)',
        clinicoContato: '(11) 98888-0202 (fictício)',
        clinicoLocal: 'Núcleo de Apoio Pedagógico Municipal (fictício)',
        clinicoHorario: '15h00 às 15h50',
        clinicoDias: 'Quartas-feiras (quinzenal)',
        autorizaContato: 'SIM',
        autorizaEspecificar: 'Alinhamento sobre estratégias de leitura compreensiva e resolução de problemas em etapas.',
        autorizaEmail: 'psicoped.exemplo@saude.exemplo.gov.br',
        espQ1: 'Alfabético: lê e escreve textos curtos e frases com autonomia e correspondência fonema-grafema consolidada; necessita mediação para inferências implícitas.',
        espQ2: 'Realiza adição e subtração com autonomia usando apoio visual; multiplicação e divisão em consolidação com tabela de apoio e situações-problema fracionadas.',
        espQ3: 'Não apresenta comportamentos repetitivos ou estereotipados.',
        espQ4: 'Não apresenta hiperfoco restritivo; possui interesse saudável por natureza, hortas e quadrinhos.',
        espQ5: 'Comunicação oral e escrita fluentes e claras; compreende melhor comandos objetivos e numerados.',
        espQ6: 'Desenvolvimento motor amplo e fino adequado à faixa etária.',
        espQ7: 'Sim: textos com espaçamento ampliado, palavras-chave em negrito, glossário ilustrado de termos novos e organizadores gráficos simples.',
        origem: 'ANEXO II – Estudo de Caso 2026 (Clara V. — Dados fictícios)',
      }),
      conflicts: [],
      narrativeGaps: [],
      pendingItems: [],
      missingRequestedFiles: [],
      consultedSources: [],
    },
    hasOutputFile: true,
    outputFileExt: 'docx',
    previousVersionId: null,
    reviewedByName: 'Coord.ª Helena Martins',
    reviewedAt: '2026-02-20T09:10:00.000Z',
    createdAt: now,
    updatedAt: now,
  };

  const docEstudoLucas: PedagogicalDocument = {
    id: 'demo_doc_estudo_lucas',
    studentId: lucas.id,
    workspaceId: wsId,
    docType: 'estudo_de_caso',
    title: 'ANEXO II – Estudo de Caso 2026 — Lucas M. (Paraplegia · Alfabetizado)',
    subject: 'Estudo de Caso · SEDUC nº 129/2025',
    gradeLevel: '6º Ano EF',
    schoolYear: '2026',
    bimester: '1º Bimestre',
    authorName: 'Prof.ª Mariana Costa (AEE)',
    informedDate: '2026-02-18',
    versionNumber: 1,
    status: 'revisada_pela_equipe',
    sourceIds: [],
    templateSourceId: null,
    content: {
      generationMode: 'extracao_local',
      templateFormatNote: 'Preenchido integralmente no modelo oficial ANEXO II – Estudo de Caso (Resolução SEDUC nº 129/2025) com dados fictícios.',
      templateEditableUsed: true,
      fields: makeOfficialEstudoDeCasoFields({
        nome: 'Lucas Mendes (Estudante Fictício)',
        dataNascimento: '22/03/2014',
        idade: '11 anos',
        anoSerie: '6º Ano A',
        turno: 'Manhã',
        endereco: 'Av. dos Bandeirantes, nº 890, Bairro Santa Clara — Município Exemplo/SP',
        responsaveis: 'Carlos Mendes (pai) e Patrícia Mendes (mãe)',
        telefone: '(11) 99000-0303 (fictício)',
        emergencia: 'Patrícia Mendes — WhatsApp (11) 99000-0303',
        elegibilidade: 'Deficiência Física',
        nivelApoio: 'Nível de Apoio 1',
        estudanteQ1: 'Gosta muito da escola, especialmente de Ciências, Matemática e Educação Física adaptada. Tem grupo ativo de amigos na turma.',
        estudanteQ2: 'Gosta de debates científicos, astronomia, robótica e projetos em grupo. Considera desafiadoras apenas atividades em espaços sem acesso adequado para cadeira de rodas.',
        estudanteQ3: 'Comunica-se verbalmente e por escrito com clareza, autonomia e excelente capacidade argumentativa.',
        estudanteQ4: 'Solicita apoio pontual apenas quando algum mobiliário ou espaço físico impede o acesso autônomo; elogia os professores.',
        estudanteQ5: 'Está satisfeito com a carteira adaptada em sala e sugere ajuste definitivo na altura da bancada do laboratório de Ciências.',
        escolaQ1: 'Participa de todas as aulas; há necessidade de garantir rotas livres e mesas adaptadas no laboratório e na biblioteca.',
        escolaQ2: 'Os professores destacam liderança positiva, curiosidade científica e plena autonomia cognitiva compatível com o 6º Ano.',
        escolaQ3: 'Desempenho escolar excelente, com leitura fluente e raciocínio lógico avançado; não necessita redução cognitiva, apenas acessibilidade arquitetônica e ergonômica.',
        escolaQ4: 'Excelente vínculo afetivo e social com a turma; atua frequentemente como relator em trabalhos em grupo.',
        escolaQ5: 'A comunidade escolar reconhece Lucas como estudante protagonista, participativo e respeitado pelos colegas.',
        escolaQ6: 'Barreiras estritamente arquitetônicas e ergonômicas: corredores estreitos entre fileiras, bancada alta no laboratório e necessidade de manutenção de rampas.',
        familiaQ1: 'A família está satisfeita com o desempenho acadêmico e reforça a importância da acessibilidade física contínua.',
        familiaQ2: 'Sim, participa ativamente das reuniões e do Conselho de Escola.',
        familiaQ3: 'Sim, conhece plenamente a legislação de acessibilidade e colabora com sugestões práticas à gestão.',
        familiaQ4: 'Destaca a autonomia intelectual e o entusiasmo por tecnologia; reforça a necessidade de mobiliário ergonômico e banheiro acessível sempre desobstruído.',
        familiaQ5: 'Espera progressão plena no Ensino Fundamental e Médio com acesso a projetos de iniciação científica.',
        familiaQ6: 'A família incentiva o interesse de Lucas por engenharia, ciência da computação ou astronomia.',
        familiaQ7: 'Apresenta boa autorregulação emocional e resolve contratempos por meio do diálogo.',
        familiaQ8: 'Usuário de cadeira de rodas manual; autonomia nas transferências e uso de banheiro adaptado, necessitando espaço livre de circulação.',
        familiaQ9: 'Realiza Fisioterapia Motora (2x por semana) e acompanhamento esportivo em basquete em cadeira de rodas.',
        clinicoEspecialidade: 'Fisioterapia Motora',
        clinicoProfissional: 'Dr. Ricardo Lopes (fictício)',
        clinicoContato: '(11) 98888-0303 (fictício)',
        clinicoLocal: 'Clínica Escola de Fisioterapia (fictício)',
        clinicoHorario: '16h00 às 17h00',
        clinicoDias: 'Segundas e quartas-feiras',
        autorizaContato: 'SIM',
        autorizaEspecificar: 'Orientações ergonômicas de postura e adequação de mobiliário escolar.',
        autorizaEmail: 'fisio.exemplo@saude.exemplo.gov.br',
        espQ1: 'Alfabético pleno: leitura fluente, interpretação crítica e produção textual compatível com o 6º Ano do Ensino Fundamental.',
        espQ2: 'Domina integralmente as quatro operações matemáticas e resolve situações-problema complexas com autonomia.',
        espQ3: 'Não apresenta comportamentos repetitivos ou estereotipados.',
        espQ4: 'Não apresenta hiperfoco restritivo; possui interesse destacado por astronomia, robótica e esportes adaptados.',
        espQ5: 'Comunicação oral e escrita fluentes, sem necessidade de recursos de comunicação alternativa.',
        espQ6: 'Paraplegia (deficiência física em membros inferiores); plena coordenação motora de membros superiores e escrita cursiva/digital autônoma.',
        espQ7: 'Sim: acessibilidade arquitetônica (rampas e circulação livre), mesa/carteira com recorte ergonômico para cadeira de rodas, bancada acessível no laboratório e inclusão plena nas aulas de Educação Física adaptada.',
        origem: 'ANEXO II – Estudo de Caso 2026 (Lucas M. — Dados fictícios)',
      }),
      conflicts: [],
      narrativeGaps: [],
      pendingItems: [],
      missingRequestedFiles: [],
      consultedSources: [],
    },
    hasOutputFile: true,
    outputFileExt: 'docx',
    previousVersionId: null,
    reviewedByName: 'Coord.ª Helena Martins',
    reviewedAt: '2026-02-20T09:20:00.000Z',
    createdAt: now,
    updatedAt: now,
  };

  const docEstudoMiguel: PedagogicalDocument = {
    id: 'demo_doc_estudo_miguel',
    studentId: miguel.id,
    workspaceId: wsId,
    docType: 'estudo_de_caso',
    title: 'ANEXO II – Estudo de Caso 2026 — Miguel T. (TEA Nível 2 · Alfabetização inicial)',
    subject: 'Estudo de Caso · SEDUC nº 129/2025',
    gradeLevel: '3º Ano EF',
    schoolYear: '2026',
    bimester: '1º Bimestre',
    authorName: 'Prof.ª Mariana Costa (AEE)',
    informedDate: '2026-02-18',
    versionNumber: 1,
    status: 'revisada_pela_equipe',
    sourceIds: [],
    templateSourceId: null,
    content: {
      generationMode: 'extracao_local',
      templateFormatNote: 'Preenchido integralmente no modelo oficial ANEXO II – Estudo de Caso (Resolução SEDUC nº 129/2025) com dados fictícios.',
      templateEditableUsed: true,
      fields: makeOfficialEstudoDeCasoFields({
        nome: 'Miguel Torres (Estudante Fictício)',
        dataNascimento: '11/11/2017',
        idade: '8 anos',
        anoSerie: '3º Ano A',
        turno: 'Manhã',
        endereco: 'Rua Serra Azul, nº 78, Bairro Parque Verde — Município Exemplo/SP',
        responsaveis: 'Daniela Torres (mãe) e Eduardo Torres (pai)',
        telefone: '(11) 99000-0404 (fictício)',
        emergencia: 'Daniela Torres — WhatsApp (11) 99000-0404',
        elegibilidade: 'Transtorno do Espectro Autista - TEA',
        nivelApoio: 'Nível de Apoio 2',
        estudanteQ1: 'Gosta da rotina estruturada da sala de aula e da Sala de Recursos. Interage melhor em atividades em dupla ou pequenos grupos com regras claras.',
        estudanteQ2: 'Gosta de encaixes geométricos, sequências lógicas e atividades com apoio visual objetivo. Ambientes muito barulhentos e mudanças bruscas de rotina são desafiadores.',
        estudanteQ3: 'Expressa necessidades com frases objetivas e, em momentos de maior sobrecarga sensorial, utiliza prancha de comunicação alternativa (CAA) e cartões de pausa.',
        estudanteQ4: 'Pede ajuda apontando no roteiro visual ou entregando o cartão de apoio à professora.',
        estudanteQ5: 'Responde muito bem ao abafador de ruídos em momentos barulhentos e à agenda visual na carteira.',
        escolaQ1: 'Participa das aulas e espaços escolares quando há previsibilidade das transições e redução de sobrecarga auditiva.',
        escolaQ2: 'Os professores destacam ótima memória visual, atenção a padrões numéricos e avanço consistente com rotinas previsíveis.',
        escolaQ3: 'Reconhece palavras familiares em caixa alta e formas geométricas com facilidade; necessita mediação em tarefas abertas e apoio na interação social em grandes grupos.',
        escolaQ4: 'A turma demonstra respeito ao espaço sensorial de Miguel e participa de jogos estruturados junto com ele.',
        escolaQ5: 'A comunidade escolar observa evolução expressiva na comunicação funcional desde a adoção da agenda visual.',
        escolaQ6: 'Barreiras sensoriais (sinal estridente e ruído excessivo no pátio), mudanças inesperadas sem aviso prévio e enunciados extensos sem suporte visual.',
        familiaQ1: 'A família relata satisfação com o acolhimento e a constância da comunicação entre casa e escola.',
        familiaQ2: 'Sim, participa de reuniões periódicas e compartilha estratégias que funcionam em casa.',
        familiaQ3: 'Sim, acompanha ativamente as garantias previstas na legislação educacional inclusiva.',
        familiaQ4: 'Destaca facilidade com números, padrões e organização visual; aponta sensibilidade auditiva e necessidade de antecipação de mudanças.',
        familiaQ5: 'Espera consolidação da alfabetização, ampliação da comunicação funcional e participação social respeitosa.',
        familiaQ6: 'Deseja que Miguel desenvolva autonomia e possa explorar seus talentos em áreas lógicas ou tecnológicas no futuro.',
        familiaQ7: 'Em momentos de sobrecarga sensorial, utiliza abafador auricular e pausa de 3 a 5 minutos em espaço calmo, retomando a atividade com tranquilidade.',
        familiaQ8: 'Seletividade alimentar leve (prefere alimentos separados no prato) e sensibilidade a sons muito agudos.',
        familiaQ9: 'Realiza Fonoaudiologia (2x/semana), Terapia Ocupacional com integração sensorial (1x/semana) e Psicologia (1x/semana).',
        clinicoEspecialidade: 'Fonoaudiologia, Terapia Ocupacional e Psicologia',
        clinicoProfissional: 'Equipe Multiprofissional — Coord. Dra. Beatriz Neri (fictícia)',
        clinicoContato: '(11) 98888-0404 (fictício)',
        clinicoLocal: 'Clínica Integrar Exemplo (fictício)',
        clinicoHorario: '14h00 às 16h00',
        clinicoDias: 'Segundas, quartas e sextas-feiras',
        autorizaContato: 'SIM',
        autorizaEspecificar: 'Alinhamento trimestral sobre prancha de CAA e estratégias de regulação sensorial.',
        autorizaEmail: 'equipe.integrar.exemplo@saude.exemplo.gov.br',
        espQ1: 'Silábico-alfabético: lê palavras simples e familiares em CAIXA ALTA e constrói palavras com letras móveis ou escrita guiada; em transição para leitura de frases curtas.',
        espQ2: 'Identifica números, sequências e realiza adições e subtrações simples com apoio concreto/visual; multiplicação e divisão ainda não iniciadas.',
        espQ3: 'Em situações de ruído intenso ou espera prolongada, apresenta movimentação rítmica das mãos (flapping) como estratégia de autorregulação.',
        espQ4: 'Interesse intenso por trens, mapas de estações e sequências geométricas (usado somente quando alinhado ao objetivo pedagógico da aula).',
        espQ5: 'Fala oral com frases diretas no cotidiano e uso complementar de prancha de CAA (cartões pictográficos e texto em caixa alta) em situações novas ou de cansaço.',
        espQ6: 'Coordenação ampla preservada; na coordenação motora fina beneficia-se de pauta ampliada e atividades objetivas sem cópia excessiva.',
        espQ7: 'Sim: agenda visual de rotina na carteira, abafador de ruídos, materiais em CAIXA ALTA com layout limpo, instruções passo a passo e prancha de CAA.',
        origem: 'ANEXO II – Estudo de Caso 2026 (Miguel T. — Dados fictícios)',
      }),
      conflicts: [],
      narrativeGaps: [],
      pendingItems: [],
      missingRequestedFiles: [],
      consultedSources: [],
    },
    hasOutputFile: true,
    outputFileExt: 'docx',
    previousVersionId: null,
    reviewedByName: 'Coord.ª Helena Martins',
    reviewedAt: '2026-02-20T09:30:00.000Z',
    createdAt: now,
    updatedAt: now,
  };


  // ==================== ATIVIDADES DEMONSTRATIVAS (1+ POR PERFIL) ====================
  // 1) Sofia R. (DI · Não alfabetizada) -> TODOS OS TEXTOS DA FOLHA EM CAIXA ALTA
  const actSofiaCienciasVertebrados: PedagogicalActivity = {
    id: 'demo_act_sofia_ciencias_vertebrados',
    studentId: sofia.id,
    workspaceId: wsId,
    kind: 'atividade',
    title: 'ANIMAIS VERTEBRADOS E INVERTEBRADOS (CIÊNCIAS · CAIXA ALTA)',
    subject: 'Ciências',
    theme: 'IDENTIFICAÇÃO VISUAL DE ANIMAIS VERTEBRADOS E INVERTEBRADOS EM CAIXA ALTA',
    bimester: '1º Bimestre',
    schoolYear: '2026',
    durationMinutes: 25,
    literacyStage: 'alfabetizacao_inicial',
    accessibilityMode: 'tatil_auditivo',
    peiDocumentId: null,
    peiObjectiveId: null,
    peiObjectiveText:
      'Apontar ou marcar animais vertebrados e invertebrados com apoio de leitura mediada, modelo concreto e texto em CAIXA ALTA.',
    paeeDocumentId: docPaeeSofia.id,
    paeeSupportUsed: 'Materiais impressos em CAIXA ALTA ampliada + imagens fotorrealistas e resposta por apontamento ou CAA',
    versionNumber: 1,
    content: {
      schoolHeader: schoolName.toUpperCase(),
      teacherHeader: 'PROF.ª MARIANA COSTA (AEE)',
      studentHeader: 'SOFIA R.',
      subjectHeader: 'CIÊNCIAS',
      adaptedObjective:
        'Diferenciar visualmente animais vertebrados e invertebrados em 2 questões diretas com resposta por apontamento, marcação ou CAA.',
      curriculumSkill:
        '(EF02CI04 / EF03CI06) Observar características de animais conhecidos e reconhecer a presença ou ausência de coluna vertebral com apoio visual.',
      accessibilityStrategies: [
        'Todos os textos em CAIXA ALTA com fonte limpa, alto contraste e amplo espaço em branco.',
        'Apenas 2 questões curtas por folha ("APONTE O ANIMAL VERTEBRADO" e "APONTE O ANIMAL INVERTEBRADO") com 2 opções por questão.',
        'Aceitação de resposta por apontamento, marcação no quadro ou uso de comunicação alternativa (CAA).',
      ],
      paeeSupportsApplied: ['Materiais impressos em CAIXA ALTA ampliada + letras móveis e cartões ilustrados'],
      usedSources: ['Perfil Pedagógico de Sofia R.', 'PAEE 2026 — Sofia R.'],
      teacherGuidance: {
        before: 'Explorar a coluna vertebral em um modelo tátil ou imagem antes de iniciar a folha.',
        during: 'Ler e mostrar uma questão por vez, aceitando apontar, marcar o quadro ou utilizar comunicação alternativa.',
        after: 'Registrar a resposta e o nível de apoio necessário em "Registrar como foi".',
      },
      brailleOrLibrasNote:
        'TEXTO INTEGRAL EM CAIXA ALTA. APRESENTE UMA QUESTÃO POR VEZ E ACEITE APONTAMENTO, MARCAÇÃO OU CAA.',
      worksheetImageUrl: '/assets/aistudio/di_nao_alfabetizado_ciencias.jpg',
      worksheetImageAlt:
        'ATIVIDADE ADAPTADA DE CIÊNCIAS EM CAIXA ALTA — ANIMAIS VERTEBRADOS E INVERTEBRADOS (CACHORRO, MINHOCA, BORBOLETA E PEIXE)',
      exercises: [
        {
          number: 1,
          title: 'APONTE O ANIMAL VERTEBRADO.',
          instruction: 'OBSERVE AS IMAGENS E APONTE OU MARQUE O ANIMAL QUE TEM COLUNA VERTEBRAL.',
          interactionType: 'selecao',
          items: ['[  ] CACHORRO', '[  ] MINHOCA'],
          visualAidSpec: {
            type: 'cartao_associacao',
            caption: 'IMAGENS DE ALTO CONTRASTE: CACHORRO E MINHOCA',
            sourceCitation: 'ILUSTRAÇÕES FOTORREALISTAS ADAPTADAS APOIA.EDU',
          },
          responseLines: 1,
          answerKey: 'Cachorro (animal vertebrado).',
        },
        {
          number: 2,
          title: 'APONTE O ANIMAL INVERTEBRADO.',
          instruction: 'OBSERVE AS IMAGENS E APONTE OU MARQUE O ANIMAL QUE NÃO TEM COLUNA VERTEBRAL.',
          interactionType: 'selecao',
          items: ['[  ] BORBOLETA', '[  ] PEIXE'],
          visualAidSpec: {
            type: 'cartao_associacao',
            caption: 'IMAGENS DE ALTO CONTRASTE: BORBOLETA E PEIXE',
            sourceCitation: 'ILUSTRAÇÕES FOTORREALISTAS ADAPTADAS APOIA.EDU',
          },
          responseLines: 1,
          answerKey: 'Borboleta (animal invertebrado).',
        },
      ],
    },
    createdByUserId: 'demo_teacher_mariana',
    createdAt: now,
    updatedAt: now,
  };

  const actSofiaCienciasSolar: PedagogicalActivity = {
    id: 'demo_act_sofia_ciencias_solar',
    studentId: sofia.id,
    workspaceId: wsId,
    kind: 'atividade',
    title: 'SISTEMA SOLAR (CIÊNCIAS · CAIXA ALTA)',
    subject: 'Ciências',
    theme: 'RECONHECIMENTO VISUAL DO SOL E PAREAMENTO DE PLANETAS IGUAIS EM CAIXA ALTA',
    bimester: '2º Bimestre',
    schoolYear: '2026',
    durationMinutes: 25,
    literacyStage: 'alfabetizacao_inicial',
    accessibilityMode: 'tatil_auditivo',
    peiDocumentId: null,
    peiObjectiveId: null,
    peiObjectiveText:
      'Reconhecer visualmente o Sol entre astros do Sistema Solar e parear planetas iguais com apoio visual e comandos curtos em CAIXA ALTA.',
    paeeDocumentId: docPaeeSofia.id,
    paeeSupportUsed: 'Materiais impressos em CAIXA ALTA ampliada + imagens sem sobrecarga textual e pareamento direto',
    versionNumber: 1,
    content: {
      schoolHeader: schoolName.toUpperCase(),
      teacherHeader: 'PROF.ª MARIANA COSTA (AEE)',
      studentHeader: 'SOFIA R.',
      subjectHeader: 'CIÊNCIAS',
      adaptedObjective:
        'Identificar a imagem do Sol entre 3 astros e ligar pares de planetas idênticos (Terra e Saturno) sem exigência de leitura autônoma.',
      curriculumSkill:
        '(EF01CI05 / EF02CI07) Identificar astros visíveis e realizar correspondência visual em representações do Sistema Solar.',
      accessibilityStrategies: [
        'Comandos curtíssimos em CAIXA ALTA ("1. MARQUE O SOL." e "2. LIGUE OS PLANETAS IGUAIS.").',
        'Ausência de texto excessivo ao redor das figuras para evitar sobrecarga visual.',
        'Caixas de marcação grandes e círculos de ligação bem espaçados para facilitar o traçado ou apontamento.',
      ],
      paeeSupportsApplied: ['Materiais impressos em CAIXA ALTA ampliada + cartões ilustrados'],
      usedSources: ['Perfil Pedagógico de Sofia R.', 'PAEE 2026 — Sofia R.'],
      teacherGuidance: {
        before: 'Nomear oralmente o Sol, a Terra e Saturno apontando cada imagem grande junto com Sofia.',
        during: 'Na questão 1, solicitar que aponte ou marque o quadro abaixo do Sol; na questão 2, incentivar a ligar ou apontar os planetas iguais.',
        after: 'Validar cada pareamento positivo e registrar em "Registrar como foi" o nível de apoio utilizado.',
      },
      brailleOrLibrasNote:
        'TEXTO INTEGRAL EM CAIXA ALTA. APOIO VISUAL LIMPO COM MARCAÇÃO DIRETA E PAREAMENTO DE IMAGENS.',
      worksheetImageUrl: '/assets/aistudio/di_nao_alfabetizado_solar.jpg',
      worksheetImageAlt:
        'ATIVIDADE ADAPTADA DE CIÊNCIAS EM CAIXA ALTA — SISTEMA SOLAR (MARQUE O SOL E LIGUE OS PLANETAS IGUAIS)',
      exercises: [
        {
          number: 1,
          title: 'MARQUE O SOL.',
          instruction: 'OBSERVE OS TRÊS ASTROS E MARQUE O QUADRO ABAIXO DO SOL.',
          interactionType: 'selecao',
          items: ['[  ] TERRA', '[  ] SOL', '[  ] SATURNO'],
          visualAidSpec: {
            type: 'sistema_solar',
            caption: 'ILUSTRAÇÕES DE TERRA, SOL E SATURNO (IMAGENS FORA DE ESCALA)',
            sourceCitation: 'ILUSTRAÇÕES ORIGINAIS ADAPTADAS APOIA.EDU',
          },
          responseLines: 1,
          answerKey: 'Sol (quadro central).',
        },
        {
          number: 2,
          title: 'LIGUE OS PLANETAS IGUAIS.',
          instruction: 'LIGUE CADA PLANETA DA ESQUERDA AO PLANETA IGUAL NA DIREITA.',
          interactionType: 'pareamento',
          items: ['TERRA  ○   ──────────   ○  SATURNO', 'SATURNO  ○   ──────────   ○  TERRA'],
          visualAidSpec: {
            type: 'sistema_solar',
            caption: 'PAREAMENTO VISUAL DE TERRA E SATURNO (IMAGENS FORA DE ESCALA)',
            sourceCitation: 'ILUSTRAÇÕES ORIGINAIS ADAPTADAS APOIA.EDU',
          },
          responseLines: 1,
          answerKey: 'Ligar Terra (topo esquerdo) à Terra (base direita) e Saturno (base esquerda) a Saturno (topo direito).',
        },
      ],
    },
    createdByUserId: 'demo_teacher_mariana',
    createdAt: now,
    updatedAt: now,
  };

  const actSofiaLP: PedagogicalActivity = {
    id: 'demo_act_sofia_lp',
    studentId: sofia.id,
    workspaceId: wsId,
    kind: 'atividade',
    title: 'ANIMAIS DA FAUNA BRASILEIRA — LETRA INICIAL (CAIXA ALTA)',
    subject: 'Língua Portuguesa',
    theme: 'RECONHECIMENTO DE IMAGENS E LETRA INICIAL EM CAIXA ALTA',
    bimester: '1º Bimestre',
    schoolYear: '2026',
    durationMinutes: 25,
    literacyStage: 'alfabetizacao_inicial',
    accessibilityMode: 'tatil_auditivo',
    peiDocumentId: null,
    peiObjectiveId: null,
    peiObjectiveText: 'Associar imagens concretas à letra inicial em caixa alta com apoio visual.',
    paeeDocumentId: docPaeeSofia.id,
    paeeSupportUsed: 'Materiais impressos em CAIXA ALTA ampliada + letras móveis e cartões ilustrados',
    versionNumber: 1,
    content: {
      schoolHeader: schoolName.toUpperCase(),
      teacherHeader: 'PROF.ª MARIANA COSTA (AEE)',
      studentHeader: 'SOFIA R.',
      subjectHeader: 'LÍNGUA PORTUGUESA',
      adaptedObjective: 'Associar imagens da fauna brasileira à letra inicial em caixa alta com mediação visual.',
      curriculumSkill: '(EF01LP07) Identificar fonemas e sua representação por letras em palavras familiares.',
      accessibilityStrategies: [
        'Todos os textos da folha do estudante em CAIXA ALTA (letra bastão) com fonte ampliada.',
        'Máximo de 2 propostas curtas por folha com foco em pareamento e seleção direta.',
        'Uso de letras móveis táteis para evitar fadiga motora na escrita.',
      ],
      paeeSupportsApplied: ['Materiais impressos em CAIXA ALTA ampliada + letras móveis e cartões ilustrados'],
      usedSources: ['Perfil Pedagógico de Sofia R.', 'PAEE 2026 — Sofia R.'],
      teacherGuidance: {
        before: 'Posicionar as letras móveis A, M e T sobre a mesa junto aos cartões ilustrados dos animais.',
        during: 'Ler cada comando em voz alta pausadamente, apontando as letras em CAIXA ALTA e validando cada pareamento.',
        after: 'Registrar em "Registrar como foi" se o pareamento ocorreu com apoio frequente, pontual ou autonomia.',
      },
      brailleOrLibrasNote:
        'TEXTO EM CAIXA ALTA PARA ESTUDANTE NÃO ALFABETIZADA. UTILIZAR LETRAS MÓVEIS E LEITURA ORAL MEDIADA.',
      exercises: [
        {
          number: 1,
          title: 'LIGUE O ANIMAL À LETRA INICIAL',
          instruction: 'OBSERVE OS CARTÕES E LIGUE CADA ANIMAL À PRIMEIRA LETRA DO NOME.',
          interactionType: 'pareamento',
          items: ['ARARA  ──────────  (  A  )', 'MACACO ──────────  (  M  )', 'TATU   ──────────  (  T  )'],
          visualAidSpec: {
            type: 'cartao_associacao',
            caption: 'CARTÕES AMPLIADOS EM CAIXA ALTA: ARARA (A), MACACO (M), TATU (T)',
            sourceCitation: 'CARTÕES DIDÁTICOS ORIGINAIS APOIA.EDU (LUMINEXT TECH)',
            teacherInsertionNote: 'POSICIONE AS LETRAS MÓVEIS SOBRE OS CARTÕES SE PREFERIR MANIPULAÇÃO CONCRETA.',
          },
          responseLines: 1,
          answerKey: 'ARARA -> A; MACACO -> M; TATU -> T.',
        },
        {
          number: 2,
          title: 'CIRCULE O ANIMAL QUE VOA',
          instruction: 'APONTE OU CIRCULE A PALAVRA E A FIGURA DO ANIMAL QUE VOA.',
          interactionType: 'selecao',
          items: ['(  ) ARARA', '(  ) PEIXE'],
          visualAidSpec: {
            type: 'figura_geometrica',
            caption: 'QUADROS GRANDES DE ALTO CONTRASTE PARA SELEÇÃO DIRETA',
            sourceCitation: 'APOIO VISUAL ORIGINAL APOIA.EDU (LUMINEXT TECH)',
          },
          responseLines: 1,
          answerKey: 'ARARA.',
        },
      ],
    },
    createdByUserId: 'demo_teacher_mariana',
    createdAt: now,
    updatedAt: now,
  };

  const actSofiaMat: PedagogicalActivity = {
    id: 'demo_act_sofia_mat',
    studentId: sofia.id,
    workspaceId: wsId,
    kind: 'atividade',
    title: 'CONTAGEM CONCRETA ATÉ 5 COM CARTÕES (CAIXA ALTA)',
    subject: 'Matemática',
    theme: 'CONTAGEM E CORRESPONDÊNCIA UM A UM ATÉ 5',
    bimester: '2º Bimestre',
    schoolYear: '2026',
    durationMinutes: 25,
    literacyStage: 'alfabetizacao_inicial',
    accessibilityMode: 'tatil_auditivo',
    peiDocumentId: null,
    peiObjectiveId: null,
    peiObjectiveText: 'Relacionar quantidades concretas de 1 a 5 ao numeral correspondente com apoio visual.',
    paeeDocumentId: docPaeeSofia.id,
    paeeSupportUsed: 'Materiais concretos de contagem e números grandes em caixa alta',
    versionNumber: 1,
    content: {
      schoolHeader: schoolName.toUpperCase(),
      teacherHeader: 'PROF.ª MARIANA COSTA (AEE)',
      studentHeader: 'SOFIA R.',
      subjectHeader: 'MATEMÁTICA',
      adaptedObjective: 'Realizar contagem concreta de 1 a 5 associando tampinhas/cartões ao numeral.',
      curriculumSkill: '(EF01MA02) Contar de maneira exata ou aproximada utilizando diferentes estratégias.',
      accessibilityStrategies: ['Texto integral em CAIXA ALTA.', 'Contagem manipulada com tampinhas coloridas.'],
      paeeSupportsApplied: ['Materiais impressos em CAIXA ALTA ampliada + cartões ilustrados'],
      usedSources: ['Perfil Pedagógico de Sofia R.', 'PAEE 2026 — Sofia R.'],
      teacherGuidance: {
        before: 'Separar 5 tampinhas coloridas sobre a mesa.',
        during: 'Contar em voz alta junto com a estudante tocando cada objeto.',
        after: 'Registrar o nível de apoio necessário na contagem.',
      },
      exercises: [
        {
          number: 1,
          title: 'CONTE E CIRCULE O NÚMERO',
          instruction: 'CONTE AS FIGURAS COM O DEDO E CIRCULE O NÚMERO CORRETO.',
          interactionType: 'selecao',
          items: ['3 FORMAS  ────►   ( 2 )   ( 3 )   ( 5 )'],
          visualAidSpec: {
            type: 'figura_geometrica',
            caption: 'CONTE AS 3 FORMAS GRANDES ACIMA',
            sourceCitation: 'DIAGRAMA ORIGINAL APOIA.EDU (LUMINEXT TECH)',
          },
          responseLines: 1,
          answerKey: 'Número 3.',
        },
      ],
    },
    createdByUserId: 'demo_teacher_mariana',
    createdAt: now,
    updatedAt: now,
  };

  // 2) Clara V. (DI · Alfabetizada) -> Exemplos ilustrados de Ciências + Leitura Guiada
  const actClaraCienciasVertebrados: PedagogicalActivity = {
    id: 'demo_act_clara_ciencias_vertebrados',
    studentId: clara.id,
    workspaceId: wsId,
    kind: 'atividade',
    title: 'Animais Vertebrados e Invertebrados (Ciências)',
    subject: 'Ciências',
    theme: 'Classificação de animais vertebrados e invertebrados com apoio visual',
    bimester: '1º Bimestre',
    schoolYear: '2026',
    durationMinutes: 30,
    literacyStage: 'alfabetizado',
    accessibilityMode: 'padrao',
    peiDocumentId: null,
    peiObjectiveId: null,
    peiObjectiveText:
      'Classificar animais em vertebrados e invertebrados com apoio de definição curta e imagens de alto contraste.',
    paeeDocumentId: docPaeeClara.id,
    paeeSupportUsed: 'Fracionamento em etapas curtas + destaque de palavras-chave e apoio visual ilustrado',
    versionNumber: 1,
    content: {
      schoolHeader: schoolName,
      teacherHeader: 'Prof. Carlos Almeida',
      studentHeader: 'Clara V.',
      subjectHeader: 'Ciências',
      adaptedObjective:
        'Identificar animais vertebrados (com coluna vertebral) e invertebrados (sem coluna vertebral) por meio de 3 exercícios visuais diretos.',
      curriculumSkill:
        '(EF03CI06) Comparar alguns animais e organizar grupos com base em características externas comuns e presença de coluna vertebral.',
      accessibilityStrategies: [
        'Quadro conceitual curto no topo diferenciando vertebrados e invertebrados.',
        'Três comandos objetivos com uma única ação por questão (circular, marcar X e escrever V ou I).',
        'Imagens realistas com legendas claras e caixas de marcação amplas.',
      ],
      paeeSupportsApplied: ['Fracionamento em etapas curtas + destaque de palavras-chave e glossário visual'],
      usedSources: ['Perfil Pedagógico de Clara V.', 'PAEE 2026 — Clara V.'],
      teacherGuidance: {
        before: 'Ler em conjunto o quadro conceitual do topo destacando a palavra-chave "COLUNA VERTEBRAL".',
        during: 'Permitir que Clara observe cada imagem com calma e retome o quadro-resumo sempre que precisar conferir V ou I.',
        after: 'Validar cada escolha com a estudante e registrar o nível de autonomia em "Registrar como foi".',
      },
      worksheetImageUrl: '/assets/aistudio/di_alfabetizado_ciencias_47c058c9.png',
      worksheetImageAlt:
        'Atividade adaptada de Ciências — Animais Vertebrados e Invertebrados (Cachorro, Borboleta, Peixe, Minhoca, Sapo e Caracol)',
      exercises: [
        {
          number: 1,
          title: 'CIRCULE O ANIMAL VERTEBRADO.',
          instruction: 'Observe as imagens e circule o animal que possui coluna vertebral.',
          interactionType: 'selecao',
          items: ['CACHORRO', 'BORBOLETA'],
          visualAidSpec: {
            type: 'cartao_associacao',
            caption: 'Imagens de comparação: Cachorro (vertebrado) e Borboleta (invertebrado)',
            sourceCitation: 'Folha ilustrada adaptada ApoIA.Edu — Ciências',
          },
          responseLines: 1,
          answerKey: 'Cachorro (vertebrado).',
        },
        {
          number: 2,
          title: 'MARQUE X NO ANIMAL INVERTEBRADO.',
          instruction: 'Marque com X o quadro correspondente ao animal que não possui coluna vertebral.',
          interactionType: 'selecao',
          items: ['[  ] PEIXE', '[  ] MINHOCA'],
          visualAidSpec: {
            type: 'cartao_associacao',
            caption: 'Imagens de comparação: Peixe (vertebrado) e Minhoca (invertebrado)',
            sourceCitation: 'Folha ilustrada adaptada ApoIA.Edu — Ciências',
          },
          responseLines: 1,
          answerKey: 'Minhoca (invertebrado).',
        },
        {
          number: 3,
          title: 'ESCREVA V OU I NOS QUADROS.',
          instruction: 'Use a legenda V = VERTEBRADO e I = INVERTEBRADO para classificar cada animal.',
          interactionType: 'identificacao',
          items: ['SAPO [  ]', 'CARACOL [  ]'],
          visualAidSpec: {
            type: 'cartao_associacao',
            caption: 'Imagens para classificação: Sapo e Caracol',
            sourceCitation: 'Folha ilustrada adaptada ApoIA.Edu — Ciências',
          },
          responseLines: 1,
          answerKey: 'Sapo = V (Vertebrado); Caracol = I (Invertebrado).',
        },
      ],
    },
    createdByUserId: 'demo_teacher_carlos',
    createdAt: now,
    updatedAt: now,
  };

  const actClaraCienciasSolar: PedagogicalActivity = {
    id: 'demo_act_clara_ciencias_solar',
    studentId: clara.id,
    workspaceId: wsId,
    kind: 'atividade',
    title: 'Sistema Solar (Ciências)',
    subject: 'Ciências',
    theme: 'Identificação do Sol, da Terra e do movimento dos planetas no Sistema Solar',
    bimester: '2º Bimestre',
    schoolYear: '2026',
    durationMinutes: 30,
    literacyStage: 'alfabetizado',
    accessibilityMode: 'padrao',
    peiDocumentId: null,
    peiObjectiveId: null,
    peiObjectiveText:
      'Reconhecer o Sol como estrela central, identificar o planeta Terra e completar frase curta com banco de palavras.',
    paeeDocumentId: docPaeeClara.id,
    paeeSupportUsed: 'Fracionamento em etapas curtas + banco de palavras e imagens de apoio',
    versionNumber: 1,
    content: {
      schoolHeader: schoolName,
      teacherHeader: 'Prof. Carlos Almeida',
      studentHeader: 'Clara V.',
      subjectHeader: 'Ciências',
      adaptedObjective:
        'Reconhecer o Sol, localizar o planeta Terra entre outros astros e completar sentença simples com banco de palavras.',
      curriculumSkill:
        '(EF05CI11) Associar o movimento dos planetas e astros no Sistema Solar a partir de representações visuais.',
      accessibilityStrategies: [
        'Quadro informativo breve no início ("O Sistema Solar tem o Sol e oito planetas. Os planetas giram ao redor do Sol.").',
        'Três questões curtas com opções visuais bem espaçadas e caixas de seleção grandes.',
        'Banco de palavras (SOL | LUA) para apoiar a escrita sem sobrecarga de memória.',
      ],
      paeeSupportsApplied: ['Fracionamento em etapas curtas + destaque de palavras-chave e glossário visual'],
      usedSources: ['Perfil Pedagógico de Clara V.', 'PAEE 2026 — Clara V.'],
      teacherGuidance: {
        before: 'Ler o quadro inicial em voz alta junto com Clara e apontar as imagens do Sol, Terra, Lua, Marte e Saturno.',
        during: 'Na questão 3, orientar Clara a consultar o quadro SOL | LUA antes de completar a frase.',
        after: 'Retomar oralmente o que gira ao redor do Sol e registrar o resultado em "Registrar como foi".',
      },
      worksheetImageUrl: '/assets/aistudio/di_alfabetizado_fd266a7f.png',
      worksheetImageAlt:
        'Atividade adaptada de Ciências — Sistema Solar (Sol, Terra, Lua, Marte, Saturno e complete com palavra do quadro)',
      exercises: [
        {
          number: 1,
          title: 'MARQUE A ESTRELA DO SISTEMA SOLAR.',
          instruction: 'Observe os três astros e marque com X a estrela do Sistema Solar.',
          interactionType: 'selecao',
          items: ['[  ] SOL', '[  ] TERRA', '[  ] LUA'],
          visualAidSpec: {
            type: 'sistema_solar',
            caption: 'Ilustrações de Sol, Terra e Lua (fora de escala)',
            sourceCitation: 'Folha ilustrada adaptada ApoIA.Edu — Ciências',
          },
          responseLines: 1,
          answerKey: 'Sol.',
        },
        {
          number: 2,
          title: 'MARQUE O PLANETA ONDE VIVEMOS.',
          instruction: 'Observe os três planetas e marque com X o planeta onde vivemos.',
          interactionType: 'selecao',
          items: ['[  ] MARTE', '[  ] TERRA', '[  ] SATURNO'],
          visualAidSpec: {
            type: 'sistema_solar',
            caption: 'Ilustrações de Marte, Terra e Saturno (fora de escala)',
            sourceCitation: 'Folha ilustrada adaptada ApoIA.Edu — Ciências',
          },
          responseLines: 1,
          answerKey: 'Terra.',
        },
        {
          number: 3,
          title: 'COMPLETE COM UMA PALAVRA DO QUADRO.',
          instruction: 'Escolha entre SOL e LUA para completar a frase abaixo:',
          interactionType: 'resposta_curta',
          items: ['QUADRO DE PALAVRAS:  SOL  |  LUA', 'OS PLANETAS GIRAM AO REDOR DO ________________________.'],
          visualAidSpec: { type: 'nenhum', caption: '', sourceCitation: '' },
          responseLines: 1,
          answerKey: 'SOL (Os planetas giram ao redor do Sol).',
        },
      ],
    },
    createdByUserId: 'demo_teacher_carlos',
    createdAt: now,
    updatedAt: now,
  };

  const actClaraLP: PedagogicalActivity = {
    id: 'demo_act_clara_lp',
    studentId: clara.id,
    workspaceId: wsId,
    kind: 'atividade',
    title: 'Leitura Guiada em Etapas — A Horta e o Uso da Água (Exemplo)',
    subject: 'Língua Portuguesa',
    theme: 'Compreensão de texto informativo curto com apoio de palavras-chave',
    bimester: '1º Bimestre',
    schoolYear: '2026',
    durationMinutes: 35,
    literacyStage: 'alfabetizado',
    accessibilityMode: 'padrao',
    peiDocumentId: null,
    peiObjectiveId: null,
    peiObjectiveText: 'Ler textos informativos curtos e localizar informações explícitas com apoio de roteiro visual.',
    paeeDocumentId: docPaeeClara.id,
    paeeSupportUsed: 'Fracionamento em etapas curtas + destaque de palavras-chave e glossário visual',
    versionNumber: 1,
    content: {
      schoolHeader: schoolName,
      teacherHeader: 'Prof. Carlos Almeida',
      studentHeader: 'Clara V.',
      subjectHeader: 'Língua Portuguesa',
      adaptedObjective: 'Ler pequeno texto informativo sobre a horta escolar e responder a 3 questões diretas.',
      curriculumSkill: '(EF05LP09) Ler e compreender, com autonomia, textos instrucionais e informativos curtos.',
      accessibilityStrategies: [
        'Texto curto em 3 frases claras com destaque nas palavras-chave.',
        'Perguntas objetivas com uma única ação por enunciado.',
        'Organizador visual de apoio para relacionar ideia e exemplo.',
      ],
      paeeSupportsApplied: ['Fracionamento em etapas curtas + destaque de palavras-chave e glossário visual'],
      usedSources: ['Perfil Pedagógico de Clara V.', 'PAEE 2026 — Clara V.'],
      teacherGuidance: {
        before: 'Ler o glossário com 2 palavras-chave (REGAR e ECONOMIZAR) antes de iniciar a leitura.',
        during: 'Incentivar Clara a ler o texto curto em voz baixa e sublinhar a resposta encontrada no texto.',
        after: 'Registrar em "Registrar como foi" se localizou as informações com apoio pontual ou autonomia.',
      },
      exercises: [
        {
          number: 1,
          title: 'Leitura curta e ideia principal',
          instruction:
            'Leia o texto: "Na horta da escola, os estudantes regam as alfaces bem cedo. Regar pela manhã evita desperdício de água porque o sol ainda está fraco." Marque com X a ideia principal do texto:',
          interactionType: 'selecao',
          items: [
            '(  ) Regar a horta pela manhã ajuda a economizar água.',
            '(  ) As alfaces crescem apenas durante a noite.',
            '(  ) Não é necessário regar as plantas da escola.',
          ],
          visualAidSpec: {
            type: 'cartao_associacao',
            caption: 'Palavras-chave destacadas: Horta · Manhã · Economizar água',
            sourceCitation: 'Cartões didáticos originais ApoIA.Edu (LumiNext Tech)',
          },
          responseLines: 1,
          answerKey: 'Regar a horta pela manhã ajuda a economizar água.',
        },
        {
          number: 2,
          title: 'Organize a sequência de cuidados',
          instruction: 'Numere de 1 a 3 a ordem correta para cuidar da horta sem desperdiçar água:',
          interactionType: 'organizacao',
          items: [
            '(  ) Encher o regador com a medida certa de água.',
            '(  ) Molhar a raiz das plantas no início da manhã.',
            '(  ) Fechar bem a torneira ao terminar.',
          ],
          visualAidSpec: {
            type: 'sequencia_visual',
            caption: 'Sequência em 3 passos: 1. Preparar · 2. Regar · 3. Fechar torneira',
            sourceCitation: 'Diagrama vetorial original ApoIA.Edu (LumiNext Tech)',
          },
          responseLines: 1,
          answerKey: '1 - Encher o regador; 2 - Molhar a raiz; 3 - Fechar a torneira.',
        },
        {
          number: 3,
          title: 'Resposta curta do cotidiano',
          instruction: 'Escreva uma frase curta dizendo como você pode economizar água na escola:',
          interactionType: 'resposta_curta',
          items: ['Dica: comece com "Eu posso economizar água..."'],
          visualAidSpec: { type: 'nenhum', caption: '', sourceCitation: '' },
          responseLines: 2,
          answerKey: 'Resposta pessoal coerente (ex.: fechar a torneira ao ensaboar as mãos).',
        },
      ],
    },
    createdByUserId: 'demo_teacher_carlos',
    createdAt: now,
    updatedAt: now,
  };

  // 3) Lucas M. (Paraplégico · Alfabetizado) -> Nível curricular integral, acessibilidade ergonômica/física
  const actLucasCienciasVertebrados: PedagogicalActivity = {
    id: 'demo_act_lucas_ciencias_vertebrados',
    studentId: lucas.id,
    workspaceId: wsId,
    kind: 'atividade',
    title: 'Vertebrados e Invertebrados — Classificar e Explicar (Ciências)',
    subject: 'Ciências',
    theme: 'Classificação biológica, análise crítica e diferenciação entre coluna vertebral e exoesqueleto',
    bimester: '1º Bimestre',
    schoolYear: '2026',
    durationMinutes: 40,
    literacyStage: 'alfabetizado',
    accessibilityMode: 'padrao',
    peiDocumentId: null,
    peiObjectiveId: null,
    peiObjectiveText:
      'Classificar animais vertebrados e invertebrados, identificar grupos de vertebrados e argumentar cientificamente sem redução cognitiva.',
    paeeDocumentId: docPaeeLucas.id,
    paeeSupportUsed: 'Mesa com altura adaptada para cadeira de rodas + opção de resposta escrita, digitada ou oral',
    versionNumber: 1,
    content: {
      schoolHeader: lucas.schoolName,
      teacherHeader: 'Prof. Carlos Almeida',
      studentHeader: 'Lucas M.',
      subjectHeader: 'Ciências',
      adaptedObjective:
        'Classificar animais (morcego, polvo, tubarão e caranguejo), categorizar vertebrados e elaborar justificativas científicas com pleno desafio cognitivo.',
      curriculumSkill:
        '(EF06CI05 / Revisão Zoologia) Classificar animais em vertebrados e invertebrados analisando características estruturais e argumentação científica.',
      accessibilityStrategies: [
        'Desafio cognitivo integral preservado (classificação, análise crítica de afirmação e explicação sobre exoesqueleto).',
        'Mesa com altura adaptada para cadeira de rodas e materiais ao alcance do estudante.',
        'Flexibilidade de registro: a resposta pode ser escrita na folha A4, digitada ou apresentada oralmente.',
      ],
      paeeSupportsApplied: ['Mesa com altura adaptada para cadeira de rodas + rotas livres e suporte digital opcional'],
      usedSources: ['Perfil Pedagógico de Lucas M.', 'PAEE 2026 — Lucas M.'],
      teacherGuidance: {
        before: 'Garantir mesa com altura adequada à cadeira de rodas e materiais ao alcance das mãos antes do início da aula.',
        during: 'Manter integralmente o desafio cognitivo nas questões 3 e 4, aceitando registro escrito, digitado ou oral.',
        after: 'Socializar as justificativas sobre morcegos e exoesqueleto com a turma e registrar em "Registrar como foi".',
      },
      worksheetImageUrl: '/assets/aistudio/paraplegia_ciencias_animais_2443be35.png',
      worksheetImageAlt:
        'Atividade de Ciências — Vertebrados e Invertebrados: Classificar e Explicar (Morcego, Polvo, Tubarão, Caranguejo, grupos de vertebrados e exoesqueleto)',
      exercises: [
        {
          number: 1,
          title: 'CLASSIFIQUE OS ANIMAIS.',
          instruction: 'Use V para vertebrado e I para invertebrado.',
          interactionType: 'identificacao',
          items: ['MORCEGO (  )', 'POLVO (  )', 'TUBARÃO (  )', 'CARANGUEJO (  )'],
          visualAidSpec: {
            type: 'cartao_associacao',
            caption: 'Ilustrações fotorrealistas: Morcego, Polvo, Tubarão e Caranguejo',
            sourceCitation: 'Folha ilustrada ApoIA.Edu — Ciências',
          },
          responseLines: 1,
          answerKey: 'Morcego = V (mamífero); Polvo = I (molusco); Tubarão = V (peixe); Caranguejo = I (artrópode).',
        },
        {
          number: 2,
          title: 'IDENTIFIQUE O GRUPO DE CADA VERTEBRADO.',
          instruction: 'Escolha no quadro: PEIXES • ANFÍBIOS • RÉPTEIS • AVES • MAMÍFEROS.',
          interactionType: 'associacao',
          items: ['SAPO:', 'BALEIA:', 'JACARÉ:'],
          visualAidSpec: { type: 'nenhum', caption: '', sourceCitation: '' },
          responseLines: 1,
          answerKey: 'Sapo = Anfíbios; Baleia = Mamíferos; Jacaré = Répteis.',
        },
        {
          number: 3,
          title: 'ANALISE A AFIRMAÇÃO.',
          instruction: '"TODO ANIMAL QUE VOA É UMA AVE." Você concorda? [ ] SIM. [ ] NÃO. Justifique com um exemplo.',
          interactionType: 'resposta_curta',
          items: ['[  ] SIM    [  ] NÃO', 'Justifique com um exemplo:'],
          visualAidSpec: { type: 'nenhum', caption: '', sourceCitation: '' },
          responseLines: 2,
          answerKey: 'NÃO. Exemplo: o morcego é um mamífero que voa (ou insetos como borboletas e abelhas, que são invertebrados).',
        },
        {
          number: 4,
          title: 'EXPLIQUE A DIFERENÇA.',
          instruction:
            'O caranguejo tem um exoesqueleto: uma estrutura rígida que reveste seu corpo. Isso faz dele um vertebrado? Explique.',
          interactionType: 'resposta_curta',
          items: ['Resposta (escrita, digitada ou oral):'],
          visualAidSpec: { type: 'nenhum', caption: '', sourceCitation: '' },
          responseLines: 2,
          answerKey:
            'Não. O exoesqueleto é um revestimento externo; para ser vertebrado, o animal precisa possuir coluna vertebral (esqueleto interno).',
        },
      ],
    },
    createdByUserId: 'demo_teacher_carlos',
    createdAt: now,
    updatedAt: now,
  };

  const actLucasEdFisicaJogos: PedagogicalActivity = {
    id: 'demo_act_lucas_edfisica_jogos',
    studentId: lucas.id,
    workspaceId: wsId,
    kind: 'atividade',
    title: 'Jogos Cooperativos — Todos Participam! (Educação Física)',
    subject: 'Educação Física',
    theme: 'Jogos cooperativos inclusivos com segurança, estabilidade da cadeira e percurso acessível',
    bimester: '2º Bimestre',
    schoolYear: '2026',
    durationMinutes: 45,
    literacyStage: 'alfabetizado',
    accessibilityMode: 'padrao',
    peiDocumentId: null,
    peiObjectiveId: null,
    peiObjectiveText:
      'Participar de jogos cooperativos em dupla e grupo, ajudando os colegas e respeitando o ritmo de cada pessoa em ambiente seguro e acessível.',
    paeeDocumentId: docPaeeLucas.id,
    paeeSupportUsed: 'Quadra com piso plano sem obstáculos + bola/balão leve e organização inclusiva de duplas',
    versionNumber: 1,
    content: {
      schoolHeader: lucas.schoolName,
      teacherHeader: 'Prof. Carlos Almeida',
      studentHeader: 'Lucas M.',
      subjectHeader: 'Educação Física',
      adaptedObjective:
        'Vivenciar e avaliar 3 dinâmicas cooperativas (Passe a Bola, Balão Cooperativo e Transporte em Dupla) com protagonismo pleno em cadeira de rodas.',
      curriculumSkill:
        '(EF67EF01 / EF35EF01) Experimentar e fruir jogos cooperativos e brincadeiras, adotando estratégias inclusivas que garantam a participação de todos.',
      accessibilityStrategies: [
        'Adaptação de espaço e materiais (bola leve, balão em altura confortável, percurso amplo, plano e sem obstáculos).',
        'Estabilidade segura da cadeira de rodas com freios travados nas atividades estacionárias e rota livre no deslocamento.',
        'Participação igualitária de toda a turma — colegas sentados ou no mesmo nível de jogo durante as dinâmicas.',
      ],
      paeeSupportsApplied: ['Mesa com altura adaptada para cadeira de rodas + rotas livres e suporte digital opcional'],
      usedSources: ['Perfil Pedagógico de Lucas M.', 'PAEE 2026 — Lucas M.'],
      teacherGuidance: {
        before: 'Verificar piso plano, livre de obstáculos, e disponibilizar bolas leves, balões e tecidos/lençóis para transporte em dupla.',
        during: 'Orientar a turma para respeitar o ritmo de todos, manter a cadeira estável no passe e incentivar a cooperação genuína.',
        after: 'Realizar a autoavaliação guiada da folha (Como foi a cooperação?) e registrar em "Registrar como foi".',
      },
      worksheetImageUrl: '/assets/aistudio/paraplegia_-_educacao_fisica_a1ab75b8.jpeg',
      worksheetImageAlt:
        'Atividade inclusiva de Educação Física — Jogos Cooperativos: Passe a Bola, Balão Cooperativo e Transporte em Dupla',
      exercises: [
        {
          number: 1,
          title: 'PASSE A BOLA',
          instruction:
            'Em dupla, passe a bola com as mãos. Fique sentado(a) e use um espaço seguro. Dica de segurança: use bola leve e mantenha a cadeira estável.',
          interactionType: 'selecao',
          items: ['Como foi a cooperação?', '[  ] AJUDEI    [  ] FUI AJUDADO(A)    [  ] AJUDAMOS JUNTOS'],
          visualAidSpec: { type: 'nenhum', caption: '', sourceCitation: '' },
          responseLines: 1,
          answerKey: 'Autoavaliação reflexiva do estudante sobre sua participação cooperativa na dupla.',
        },
        {
          number: 2,
          title: 'BALÃO COOPERATIVO',
          instruction:
            'Em grupo, mantenham o balão no ar. Toquem devagar e ajudem quem precisar. Dica de segurança: use balão leve e altura confortável.',
          interactionType: 'selecao',
          items: ['O grupo conseguiu participar?', '[  ] SIM    [  ] COM AJUDA    [  ] VAMOS TENTAR DE NOVO'],
          visualAidSpec: { type: 'nenhum', caption: '', sourceCitation: '' },
          responseLines: 1,
          answerKey: 'Avaliação coletiva do grupo quanto à participação inclusiva.',
        },
        {
          number: 3,
          title: 'TRANSPORTE EM DUPLA',
          instruction:
            'Em dupla, levem a bola sobre um tecido. Sigam juntos, sem deixar a bola cair. Dica de segurança: use percurso amplo, plano e sem obstáculos.',
          interactionType: 'selecao',
          items: ['Qual foi o mais importante?', '[  ] IR RÁPIDO    [  ] TRABALHAR JUNTO    [  ] GANHAR'],
          visualAidSpec: { type: 'nenhum', caption: '', sourceCitation: '' },
          responseLines: 1,
          answerKey: 'Valorização esperada: TRABALHAR JUNTO (cooperar é participar, ajudar e respeitar).',
        },
      ],
    },
    createdByUserId: 'demo_teacher_carlos',
    createdAt: now,
    updatedAt: now,
  };

  const actLucasMat: PedagogicalActivity = {
    id: 'demo_act_lucas_mat',
    studentId: lucas.id,
    workspaceId: wsId,
    kind: 'atividade',
    title: 'Missão Sistema Solar — Situações-Problema e Escalas (Exemplo)',
    subject: 'Matemática',
    theme: 'Resolução de problemas com números naturais e análise de dados astronômicos',
    bimester: '1º Bimestre',
    schoolYear: '2026',
    durationMinutes: 45,
    literacyStage: 'alfabetizado',
    accessibilityMode: 'padrao',
    peiDocumentId: docPeiLucas.id,
    peiObjectiveId: 'demo_pei_lucas_1',
    peiObjectiveText: docPeiLucas.content.peiObjectives![0].adaptedObjective,
    paeeDocumentId: docPaeeLucas.id,
    paeeSupportUsed: 'Mesa com altura adaptada para cadeira de rodas + rotas livres e suporte digital opcional',
    versionNumber: 1,
    content: {
      schoolHeader: lucas.schoolName,
      teacherHeader: 'Prof. Carlos Almeida',
      studentHeader: 'Lucas M.',
      subjectHeader: 'Matemática',
      adaptedObjective: docPeiLucas.content.peiObjectives![0].adaptedObjective,
      curriculumSkill: '(EF06MA03) Resolver e elaborar problemas que envolvam cálculos com números naturais.',
      accessibilityStrategies: [
        'Conteúdo curricular integral do 6º Ano preservado sem redução cognitiva.',
        'Garantia de mesa acessível para cadeira de rodas e espaço amplo para apoio de folha A4 ou notebook.',
        'Atividades em dupla organizadas em bancada de fácil acesso.',
      ],
      paeeSupportsApplied: ['Mesa com altura adaptada para cadeira de rodas + rotas livres e suporte digital opcional'],
      usedSources: ['PEI 1º Bimestre · Matemática', 'PAEE 2026 — Lucas M.'],
      teacherGuidance: {
        before: 'Assegurar posicionamento confortável da cadeira de rodas na mesa adaptada com materiais ao alcance das mãos.',
        during: 'Estimular autonomia completa na resolução e na argumentação matemática junto à turma.',
        after: 'Registrar em "Registrar como foi" se o mobiliário e a organização da bancada garantiram participação plena.',
      },
      exercises: [
        {
          number: 1,
          title: 'Análise de satélites naturais',
          instruction:
            'Observe o esquema do Sistema Solar. Marte possui 2 luas conhecidas e Júpiter possui 95 luas catalogadas. Qual a soma e qual a diferença entre o número de luas desses dois planetas?',
          interactionType: 'resposta_curta',
          items: ['a) Total de luas dos dois planetas:', 'b) Diferença entre Júpiter e Marte:'],
          visualAidSpec: {
            type: 'sistema_solar',
            caption: 'Comparativo: Sol · Marte (2 luas) · Júpiter (95 luas)',
            sourceCitation: 'Ilustração didática original ApoIA.Edu (LumiNext Tech)',
          },
          responseLines: 2,
          answerKey: 'a) 97 luas; b) 93 luas.',
        },
        {
          number: 2,
          title: 'Cálculo de trajeto orbital',
          instruction:
            'Uma sonda espacial precisa percorrer 14.500 km até o ponto de coleta. No primeiro dia percorreu 6.850 km. Quantos quilômetros ainda faltam para concluir o trajeto?',
          interactionType: 'resposta_curta',
          items: ['Registre a estratégia de cálculo escolhida (mental, decomposição ou algoritmo):'],
          visualAidSpec: {
            type: 'sequencia_visual',
            caption: 'Etapas: 1. Identificar dados · 2. Definir operação · 3. Conferir resultado',
            sourceCitation: 'Diagrama original ApoIA.Edu (LumiNext Tech)',
          },
          responseLines: 2,
          answerKey: '14.500 - 6.850 = 7.650 km.',
        },
        {
          number: 3,
          title: 'Elaboração de problema',
          instruction:
            'Crie um pequeno problema de Matemática usando a operação 320 + 185 sobre uma expedição científica e apresente a solução:',
          interactionType: 'resposta_curta',
          items: ['Pode ser registrado nesta folha A4 ou digitado no computador acessível.'],
          visualAidSpec: { type: 'nenhum', caption: '', sourceCitation: '' },
          responseLines: 3,
          answerKey: 'Problema coerente com resultado 505.',
        },
      ],
    },
    createdByUserId: 'demo_teacher_carlos',
    createdAt: now,
    updatedAt: now,
  };

  // 4) Miguel T. (Autismo Grau 3 — não alfabetizado + CAA) -> TODOS OS TEXTOS DA FOLHA EM CAIXA ALTA
  const actMiguelMat: PedagogicalActivity = {
    id: 'demo_act_miguel_mat',
    studentId: miguel.id,
    workspaceId: wsId,
    kind: 'atividade',
    title: 'ROTINA VISUAL E PAREAMENTO DE FORMAS (CAIXA ALTA · CAA)',
    subject: 'Matemática',
    theme: 'CLASSIFICAÇÃO E PAREAMENTO DE FORMAS GEOMÉTRICAS COM ROTINA VISUAL',
    bimester: '1º Bimestre',
    schoolYear: '2026',
    durationMinutes: 20,
    literacyStage: 'alfabetizacao_inicial',
    accessibilityMode: 'tatil_auditivo',
    peiDocumentId: null,
    peiObjectiveId: null,
    peiObjectiveText: 'Reconhecer e parear formas geométricas básicas seguindo rotina visual estruturada com CAA.',
    paeeDocumentId: docPaeeMiguel.id,
    paeeSupportUsed: 'Prancha CAA/PECS + rotina visual (PRIMEIRO/DEPOIS/FIM) em CAIXA ALTA + fone abafador',
    versionNumber: 1,
    content: {
      schoolHeader: schoolName.toUpperCase(),
      teacherHeader: 'PROF.ª MARIANA COSTA (AEE)',
      studentHeader: 'MIGUEL T.',
      subjectHeader: 'MATEMÁTICA',
      adaptedObjective: 'Parear formas geométricas concretas (quadrado, círculo e triângulo) usando rotina visual e CAA.',
      curriculumSkill: '(EF02MA15) Reconhecer, comparar e nomear figuras planas por meio de características comuns.',
      accessibilityStrategies: [
        'Textos da folha inteiramente em CAIXA ALTA, fonte limpa e amplo espaço em branco.',
        'Previsibilidade de início, meio e fim (PRIMEIRO -> DEPOIS -> FIM) inspirada no modelo TEACCH.',
        'Resposta aceita por apontamento, entrega de cartão CAA ou encaixe da peça concreta sobre o papel.',
      ],
      paeeSupportsApplied: ['Prancha CAA/PECS + rotina visual (PRIMEIRO/DEPOIS/FIM) em CAIXA ALTA + fone abafador'],
      usedSources: ['Perfil Pedagógico de Miguel T.', 'PAEE 2026 — Miguel T.'],
      teacherGuidance: {
        before: 'Reduzir ruídos, oferecer o fone abafador se desejado e mostrar a tira de rotina (PRIMEIRO -> DEPOIS -> FIM).',
        during: 'Apresentar uma peça geométrica por vez sem pressa; aceitar apontamento ou encaixe direto sobre a folha.',
        after: 'Sinalizar claramente o cartão "FIM", oferecer reforço positivo previsível e registrar em "Registrar como foi".',
      },
      brailleOrLibrasNote:
        'TEA NÍVEL 3 · CAA E CAIXA ALTA: REALIZAR UMA ETAPA POR VEZ, COM PEÇAS CONCRETAS E AMBIENTE SILENCIOSO.',
      exercises: [
        {
          number: 1,
          title: 'ROTINA DA ATIVIDADE',
          instruction: 'APONTE CADA ETAPA DA ROTINA ANTES DE COMEÇAR.',
          interactionType: 'organizacao',
          items: ['1. PRIMEIRO: OLHAR AS FORMAS', '2. DEPOIS: ENCAIXAR IGUAL', '3. FIM: GUARDAR AS PEÇAS'],
          visualAidSpec: {
            type: 'sequencia_visual',
            caption: 'ROTINA VISUAL: 1. PRIMEIRO · 2. DEPOIS · 3. FIM',
            sourceCitation: 'ROTINA VISUAL ORIGINAL APOIA.EDU (LUMINEXT TECH)',
            teacherInsertionNote: 'COBRIR OU MARCAR CADA QUADRO ASSIM QUE A ETAPA FOR CONCLUÍDA.',
          },
          responseLines: 1,
          answerKey: 'Acompanhar visualmente ou apontar cada etapa da sequência.',
        },
        {
          number: 2,
          title: 'COLOQUE A FORMA IGUAL',
          instruction: 'ENCAIXE A PEÇA CONCRETA OU APONTE A FORMA IGUAL AO MODELO.',
          interactionType: 'pareamento',
          items: ['[ QUADRADO ]', '[ CÍRCULO ]', '[ TRIÂNGULO ]'],
          visualAidSpec: {
            type: 'figura_geometrica',
            caption: 'FORMAS GRANDES EM ALTO CONTRASTE: QUADRADO · CÍRCULO · TRIÂNGULO',
            sourceCitation: 'DIAGRAMA ORIGINAL APOIA.EDU (LUMINEXT TECH)',
          },
          responseLines: 1,
          answerKey: 'Pareamento correto das 3 formas geométricas com as peças concretas.',
        },
      ],
    },
    createdByUserId: 'demo_teacher_mariana',
    createdAt: now,
    updatedAt: now,
  };

  // ==================== APLICAÇÕES HISTÓRICAS (2025 & 2026 · MÚLTIPLOS BIMESTRES E COMPONENTES) ====================
  const applications: ApplicationFeedback[] = [
    // --- SOFIA R. (DI · Não alfabetizada) ---
    {
      id: 'demo_app_sofia_1',
      activityId: actSofiaLP.id,
      studentId: sofia.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: 'Sondagem de Vogais com Cartões (CAIXA ALTA)',
      subject: 'Língua Portuguesa',
      bimester: '4º Bimestre',
      schoolYear: '2025',
      teacherId: 'demo_teacher_mariana',
      teacherName: 'Prof.ª Mariana Costa (AEE)',
      objectiveText: 'Associar imagens concretas à letra inicial em caixa alta com apoio visual.',
      appliedDate: '2025-11-12',
      status: 'aplicada',
      participation: 'participou_em_parte',
      objectiveStatus: 'ainda_nao_alcancado',
      supportLevel: 'apoio_frequente',
      helpfulResource: 'Letras móveis grandes em caixa alta',
      briefObservation: 'Reconheceu figuras de animais com entusiasmo; precisou de mediação constante para isolar a letra inicial.',
      nextStep: 'Reduzir para 2 opções por bloco e reforçar som inicial com cantigas.',
      createdAt: '2025-11-12T14:00:00.000Z',
    },
    {
      id: 'demo_app_sofia_2',
      activityId: actSofiaLP.id,
      studentId: sofia.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: actSofiaLP.title,
      subject: 'Língua Portuguesa',
      bimester: '1º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_mariana',
      teacherName: 'Prof.ª Mariana Costa (AEE)',
      objectiveText: actSofiaLP.peiObjectiveText,
      appliedDate: '2026-03-09',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'parcialmente_alcancado',
      supportLevel: 'apoio_pontual',
      helpfulResource: 'Cartões em CAIXA ALTA + leitura oral pausada',
      briefObservation: 'Pareou ARARA e MACACO corretamente com dica sonora pontual.',
      nextStep: 'Manter fonte em caixa alta ampliada e introduzir mais 1 letra conhecida.',
      createdAt: '2026-03-09T14:00:00.000Z',
    },
    {
      id: 'demo_app_sofia_3',
      activityId: actSofiaLP.id,
      studentId: sofia.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: actSofiaLP.title,
      subject: 'Língua Portuguesa',
      bimester: '2º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_mariana',
      teacherName: 'Prof.ª Mariana Costa (AEE)',
      objectiveText: actSofiaLP.peiObjectiveText,
      appliedDate: '2026-05-14',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'alcancado',
      supportLevel: 'apoio_pontual',
      helpfulResource: 'Letras móveis em CAIXA ALTA + pareamento ilustrado',
      briefObservation: 'Completou os 3 pareamentos de animais e selecionou a figura correta com segurança.',
      nextStep: 'Ampliar repertório de sílabas iniciais em caixa alta no 3º bimestre.',
      createdAt: '2026-05-14T14:00:00.000Z',
    },
    {
      id: 'demo_app_sofia_4',
      activityId: actSofiaMat.id,
      studentId: sofia.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: actSofiaMat.title,
      subject: 'Matemática',
      bimester: '1º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_mariana',
      teacherName: 'Prof.ª Mariana Costa (AEE)',
      objectiveText: actSofiaMat.peiObjectiveText,
      appliedDate: '2026-03-20',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'parcialmente_alcancado',
      supportLevel: 'apoio_frequente',
      helpfulResource: 'Tampinhas coloridas para contagem um a um',
      briefObservation: 'Contou até 3 com precisão manipulando as tampinhas; precisou de apoio nos números 4 e 5.',
      nextStep: 'Repetir correspondência 1 a 5 com objetos concretos grandes.',
      createdAt: '2026-03-20T14:00:00.000Z',
    },
    {
      id: 'demo_app_sofia_5',
      activityId: actSofiaMat.id,
      studentId: sofia.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: actSofiaMat.title,
      subject: 'Matemática',
      bimester: '2º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_mariana',
      teacherName: 'Prof.ª Mariana Costa (AEE)',
      objectiveText: actSofiaMat.peiObjectiveText,
      appliedDate: '2026-06-04',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'alcancado',
      supportLevel: 'apoio_pontual',
      helpfulResource: 'Cartões numéricos em CAIXA ALTA e tampinhas',
      briefObservation: 'Relacionou quantidades de 1 a 5 ao numeral com apenas 1 lembrete visual.',
      nextStep: 'Iniciar contagem concreta até 8 no 3º bimestre.',
      createdAt: '2026-06-04T14:00:00.000Z',
    },
    {
      id: 'demo_app_sofia_6',
      activityId: actSofiaCienciasVertebrados.id,
      studentId: sofia.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: actSofiaCienciasVertebrados.title,
      subject: 'Ciências',
      bimester: '1º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_mariana',
      teacherName: 'Prof.ª Mariana Costa (AEE)',
      objectiveText: actSofiaCienciasVertebrados.peiObjectiveText,
      appliedDate: '2026-04-06',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'parcialmente_alcancado',
      supportLevel: 'apoio_pontual',
      helpfulResource: 'Modelo tátil de coluna + folha ilustrada em CAIXA ALTA',
      briefObservation: 'Apontou o cachorro imediatamente; após retomar o modelo da coluna vertebral, marcou corretamente a borboleta.',
      nextStep: 'Manter apresentação de uma questão por vez com figuras fotorrealistas.',
      createdAt: '2026-04-06T14:00:00.000Z',
    },
    {
      id: 'demo_app_sofia_7',
      activityId: actSofiaCienciasSolar.id,
      studentId: sofia.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: actSofiaCienciasSolar.title,
      subject: 'Ciências',
      bimester: '2º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_mariana',
      teacherName: 'Prof.ª Mariana Costa (AEE)',
      objectiveText: actSofiaCienciasSolar.peiObjectiveText,
      appliedDate: '2026-06-18',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'alcancado',
      supportLevel: 'autonomia',
      helpfulResource: 'Folha ilustrada limpa em CAIXA ALTA (Sistema Solar)',
      briefObservation: 'Marcou o Sol e ligou Terra e Saturno iguais com autonomia e muito engajamento.',
      nextStep: 'Ampliar pareamento visual para outros elementos da natureza no 3º bimestre.',
      createdAt: '2026-06-18T14:00:00.000Z',
    },

    // --- CLARA V. (DI · Alfabetizada) ---
    {
      id: 'demo_app_clara_1',
      activityId: actClaraLP.id,
      studentId: clara.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: 'Leitura de Tirinha — Ideia Central',
      subject: 'Língua Portuguesa',
      bimester: '4º Bimestre',
      schoolYear: '2025',
      teacherId: 'demo_teacher_carlos',
      teacherName: 'Prof. Carlos Almeida',
      objectiveText: actClaraLP.peiObjectiveText,
      appliedDate: '2025-11-18',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'parcialmente_alcancado',
      supportLevel: 'apoio_frequente',
      helpfulResource: 'Sublinhado colorido de palavras-chave',
      briefObservation: 'Leu a tirinha com fluência, mas precisou de perguntas guiadas para localizar a ideia principal.',
      nextStep: 'Usar textos informativos de 3 frases com glossário prévio.',
      createdAt: '2025-11-18T15:00:00.000Z',
    },
    {
      id: 'demo_app_clara_2',
      activityId: actClaraLP.id,
      studentId: clara.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: actClaraLP.title,
      subject: 'Língua Portuguesa',
      bimester: '1º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_carlos',
      teacherName: 'Prof. Carlos Almeida',
      objectiveText: actClaraLP.peiObjectiveText,
      appliedDate: '2026-03-12',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'parcialmente_alcancado',
      supportLevel: 'apoio_pontual',
      helpfulResource: 'Glossário ilustrado + sequência em 3 passos',
      briefObservation: 'Acertou a questão 1 e a sequência 2 sozinha; precisou de dica inicial para redigir a frase da questão 3.',
      nextStep: 'Manter frase-modelo inicial para respostas curtas.',
      createdAt: '2026-03-12T15:00:00.000Z',
    },
    {
      id: 'demo_app_clara_3',
      activityId: actClaraLP.id,
      studentId: clara.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: actClaraLP.title,
      subject: 'Língua Portuguesa',
      bimester: '2º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_carlos',
      teacherName: 'Prof. Carlos Almeida',
      objectiveText: actClaraLP.peiObjectiveText,
      appliedDate: '2026-05-22',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'alcancado',
      supportLevel: 'autonomia',
      helpfulResource: 'Palavras-chave destacadas no texto curto',
      briefObservation: 'Concluiu toda a folha com autonomia e explicou oralmente a importância de economizar água.',
      nextStep: 'Ampliar texto informativo para 2 parágrafos curtos no 3º bimestre.',
      createdAt: '2026-05-22T15:00:00.000Z',
    },
    {
      id: 'demo_app_clara_4',
      activityId: actClaraLP.id,
      studentId: clara.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: 'Problemas do Cotidiano — Compras na Feira',
      subject: 'Matemática',
      bimester: '1º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_carlos',
      teacherName: 'Prof. Carlos Almeida',
      objectiveText: 'Resolver operações simples de adição e subtração em etapas numeradas.',
      appliedDate: '2026-03-26',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'parcialmente_alcancado',
      supportLevel: 'apoio_pontual',
      helpfulResource: 'Tabela visual de valores + cédulas pedagógicas',
      briefObservation: 'Resolveu adição sem dificuldade; precisou de conferência na subtração com troco.',
      nextStep: 'Praticar troco simples em dupla colaborativa.',
      createdAt: '2026-03-26T15:00:00.000Z',
    },
    {
      id: 'demo_app_clara_5',
      activityId: actClaraCienciasVertebrados.id,
      studentId: clara.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: actClaraCienciasVertebrados.title,
      subject: 'Ciências',
      bimester: '1º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_carlos',
      teacherName: 'Prof. Carlos Almeida',
      objectiveText: actClaraCienciasVertebrados.peiObjectiveText,
      appliedDate: '2026-04-08',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'parcialmente_alcancado',
      supportLevel: 'apoio_pontual',
      helpfulResource: 'Quadro conceitual curto + imagens ilustrativas de alto contraste',
      briefObservation: 'Identificou cachorro e minhoca sem dificuldade; consultou o quadro-resumo com dica pontual para classificar sapo e caracol.',
      nextStep: 'Manter quadros-resumo curtos com legenda nas próximas atividades de Ciências.',
      createdAt: '2026-04-08T15:00:00.000Z',
    },
    {
      id: 'demo_app_clara_6',
      activityId: actClaraCienciasSolar.id,
      studentId: clara.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: actClaraCienciasSolar.title,
      subject: 'Ciências',
      bimester: '2º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_mariana',
      teacherName: 'Prof.ª Mariana Costa (AEE)',
      objectiveText: actClaraCienciasSolar.peiObjectiveText,
      appliedDate: '2026-06-10',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'alcancado',
      supportLevel: 'autonomia',
      helpfulResource: 'Ilustrações dos astros + banco de palavras (SOL | LUA)',
      briefObservation: 'Marcou Sol e Terra corretamente e completou a frase final usando o banco de palavras com total autonomia.',
      nextStep: 'Avançar para sequência dos planetas rochosos e gasosos com apoio visual.',
      createdAt: '2026-06-10T15:00:00.000Z',
    },

    // --- LUCAS M. (Paraplégico · Alfabetizado) ---
    {
      id: 'demo_app_lucas_1',
      activityId: actLucasMat.id,
      studentId: lucas.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: 'Revisão de Operações e Gráficos (5º Ano)',
      subject: 'Matemática',
      bimester: '4º Bimestre',
      schoolYear: '2025',
      teacherId: 'demo_teacher_carlos',
      teacherName: 'Prof. Carlos Almeida',
      objectiveText: actLucasMat.peiObjectiveText,
      appliedDate: '2025-11-20',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'alcancado',
      supportLevel: 'autonomia',
      helpfulResource: 'Mesa adaptada com altura para cadeira de rodas',
      briefObservation: 'Desempenho excelente e autônomo na resolução de situações-problema.',
      nextStep: 'Manter nível curricular integral e acessibilidade do mobiliário no 6º Ano.',
      createdAt: '2025-11-20T15:00:00.000Z',
    },
    {
      id: 'demo_app_lucas_2',
      activityId: actLucasMat.id,
      studentId: lucas.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: actLucasMat.title,
      subject: 'Matemática',
      bimester: '1º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_carlos',
      teacherName: 'Prof. Carlos Almeida',
      objectiveText: actLucasMat.peiObjectiveText,
      appliedDate: '2026-03-11',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'alcancado',
      supportLevel: 'autonomia',
      helpfulResource: 'Mesa acessível e espaço livre para circulação',
      briefObservation: 'Resolveu os 3 exercícios com total autonomia e elaborou problema criativo sobre expedição espacial.',
      nextStep: 'Propor desafios de escalas proporcionais em dupla.',
      createdAt: '2026-03-11T15:00:00.000Z',
    },
    {
      id: 'demo_app_lucas_3',
      activityId: actLucasMat.id,
      studentId: lucas.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: 'Experimento de Órbita em Bancada Acessível',
      subject: 'Ciências',
      bimester: '1º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_carlos',
      teacherName: 'Prof. Carlos Almeida',
      objectiveText: 'Participar de experimentos práticos de Ciências em bancada acessível.',
      appliedDate: '2026-03-27',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'parcialmente_alcancado',
      supportLevel: 'apoio_pontual',
      helpfulResource: 'Bancada baixa adaptada e apoio para alcance de instrumentos',
      briefObservation: 'Análise científica impecável; precisou de apoio pontual apenas para aproximar equipamentos do fundo da bancada.',
      nextStep: 'Reorganizar bandeja de laboratório na borda frontal acessível.',
      createdAt: '2026-03-27T15:00:00.000Z',
    },
    {
      id: 'demo_app_lucas_4',
      activityId: actLucasMat.id,
      studentId: lucas.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: 'Leitura de Mapas e Escalas Cartográficas',
      subject: 'Geografia',
      bimester: '2º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_carlos',
      teacherName: 'Prof. Carlos Almeida',
      objectiveText: 'Interpretar escalas e legendas em mapas temáticos.',
      appliedDate: '2026-05-19',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'alcancado',
      supportLevel: 'autonomia',
      helpfulResource: 'Prancheta ergonômica e mapa impresso em A3 sobre mesa adaptada',
      briefObservation: 'Concluiu toda a análise cartográfica com autonomia e auxiliou colegas na leitura da escala.',
      nextStep: 'Avançar para produção de croqui acessível do bairro escolar.',
      createdAt: '2026-05-19T15:00:00.000Z',
    },
    {
      id: 'demo_app_lucas_5',
      activityId: actLucasCienciasVertebrados.id,
      studentId: lucas.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: actLucasCienciasVertebrados.title,
      subject: 'Ciências',
      bimester: '2º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_carlos',
      teacherName: 'Prof. Carlos Almeida',
      objectiveText: actLucasCienciasVertebrados.peiObjectiveText,
      appliedDate: '2026-06-12',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'alcancado',
      supportLevel: 'autonomia',
      helpfulResource: 'Mesa adaptada na altura da cadeira de rodas + opção de registro escrito/digital',
      briefObservation: 'Classificou corretamente todos os animais e justificou com precisão por que morcegos são mamíferos e caranguejos possuem exoesqueleto.',
      nextStep: 'Manter nível integral de argumentação científica nas próximas unidades de Ciências.',
      createdAt: '2026-06-12T15:00:00.000Z',
    },
    {
      id: 'demo_app_lucas_6',
      activityId: actLucasEdFisicaJogos.id,
      studentId: lucas.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: actLucasEdFisicaJogos.title,
      subject: 'Educação Física',
      bimester: '2º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_carlos',
      teacherName: 'Prof. Carlos Almeida',
      objectiveText: actLucasEdFisicaJogos.peiObjectiveText,
      appliedDate: '2026-06-18',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'alcancado',
      supportLevel: 'autonomia',
      helpfulResource: 'Quadra plana sem obstáculos, bola leve e dinâmica cooperativa com toda a turma',
      briefObservation: 'Participou com entusiasmo e liderança nas 3 estações cooperativas (Passe a Bola, Balão Cooperativo e Transporte em Dupla).',
      nextStep: 'Expandir repertório para esportes adaptados e jogos cooperativos em circuito.',
      createdAt: '2026-06-18T15:00:00.000Z',
    },

    // --- MIGUEL T. (Autismo Grau 3) ---
    {
      id: 'demo_app_miguel_1',
      activityId: actMiguelMat.id,
      studentId: miguel.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: 'ADAPTAÇÃO À ROTINA VISUAL (PRIMEIRO / FIM)',
      subject: 'Matemática',
      bimester: '4º Bimestre',
      schoolYear: '2025',
      teacherId: 'demo_teacher_mariana',
      teacherName: 'Prof.ª Mariana Costa (AEE)',
      objectiveText: actMiguelMat.peiObjectiveText,
      appliedDate: '2025-11-14',
      status: 'aplicada',
      participation: 'participou_em_parte',
      objectiveStatus: 'ainda_nao_alcancado',
      supportLevel: 'apoio_frequente',
      helpfulResource: 'Cartões de rotina PRIMEIRO / FIM + ambiente silencioso',
      briefObservation: 'Permaneceu engajado por 6 minutos antes de solicitar pausa sensorial; respondeu bem ao cartão FIM.',
      nextStep: 'Manter sessões curtas em ambiente silencioso com fone abafador disponível.',
      createdAt: '2025-11-14T10:30:00.000Z',
    },
    {
      id: 'demo_app_miguel_2',
      activityId: actMiguelMat.id,
      studentId: miguel.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: actMiguelMat.title,
      subject: 'Matemática',
      bimester: '1º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_mariana',
      teacherName: 'Prof.ª Mariana Costa (AEE)',
      objectiveText: actMiguelMat.peiObjectiveText,
      appliedDate: '2026-03-16',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'parcialmente_alcancado',
      supportLevel: 'apoio_frequente',
      helpfulResource: 'Peças geométricas concretas + rotina em CAIXA ALTA + fone abafador',
      briefObservation: 'Realizou encaixe do círculo e do quadrado por 12 minutos contínuos sem desregulação.',
      nextStep: 'Consolidar pareamento do triângulo mantendo a mesma tira de rotina.',
      createdAt: '2026-03-16T10:30:00.000Z',
    },
    {
      id: 'demo_app_miguel_3',
      activityId: actMiguelMat.id,
      studentId: miguel.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: actMiguelMat.title,
      subject: 'Matemática',
      bimester: '2º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_mariana',
      teacherName: 'Prof.ª Mariana Costa (AEE)',
      objectiveText: actMiguelMat.peiObjectiveText,
      appliedDate: '2026-05-25',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'alcancado',
      supportLevel: 'apoio_pontual',
      helpfulResource: 'Rotina visual TEACCH (PRIMEIRO/DEPOIS/FIM) + peças concretas',
      briefObservation: 'Pareou as 3 formas corretamente apontando a etapa concluída na tira visual.',
      nextStep: 'Introduzir pareamento por cor + forma em ambiente estruturado.',
      createdAt: '2026-05-25T10:30:00.000Z',
    },
    {
      id: 'demo_app_miguel_4',
      activityId: actMiguelMat.id,
      studentId: miguel.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: 'ESCOLHA DE CARTÕES CAA — ROTINA DA ESCOLA (CAIXA ALTA)',
      subject: 'Língua Portuguesa',
      bimester: '1º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_mariana',
      teacherName: 'Prof.ª Mariana Costa (AEE)',
      objectiveText: 'Utilizar cartões CAA em caixa alta para indicar necessidades e escolhas.',
      appliedDate: '2026-03-28',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'parcialmente_alcancado',
      supportLevel: 'apoio_frequente',
      helpfulResource: 'Prancha CAA/PECS com pictogramas e palavras em CAIXA ALTA',
      briefObservation: 'Entregou o cartão ÁGUA e o cartão PAUSA com mediação gestual da equipe.',
      nextStep: 'Manter a prancha sempre acessível na mesa e nos deslocamentos.',
      createdAt: '2026-03-28T10:30:00.000Z',
    },
    {
      id: 'demo_app_miguel_5',
      activityId: actMiguelMat.id,
      studentId: miguel.id,
      workspaceId: wsId,
      activityVersion: 1,
      activityTitle: 'EXPLORAÇÃO SENSORIAL — TEXTURAS NATURAIS (CAIXA ALTA)',
      subject: 'Ciências',
      bimester: '2º Bimestre',
      schoolYear: '2026',
      teacherId: 'demo_teacher_mariana',
      teacherName: 'Prof.ª Mariana Costa (AEE)',
      objectiveText: 'Explorar e parear texturas concretas (liso/áspero) respeitando limites sensoriais.',
      appliedDate: '2026-06-08',
      status: 'aplicada',
      participation: 'participou',
      objectiveStatus: 'alcancado',
      supportLevel: 'apoio_pontual',
      helpfulResource: 'Cartões táteis em CAIXA ALTA (LISO / ÁSPERO) + fone abafador',
      briefObservation: 'Separou corretamente 4 cartões táteis com boa autorregulação.',
      nextStep: 'Ampliar para classificação de elementos naturais da escola no 3º bimestre.',
      createdAt: '2026-06-08T10:30:00.000Z',
    },
  ];

  const members: DemoMemberRecord[] = [
    {
      id: 'demo_wm_coord',
      user_id: 'demo_admin_coord',
      name: 'Coord.ª Helena Martins (Escola)',
      email: 'coordenacao@horizonteinclusivo.edu.br',
      role: 'admin',
      status: 'active',
      created_at: now,
      revoked_at: null,
    },
    {
      id: 'demo_wm_carlos',
      user_id: 'demo_teacher_carlos',
      name: 'Prof. Carlos Almeida',
      email: 'carlos.almeida@horizonteinclusivo.edu.br',
      role: 'teacher',
      status: 'active',
      created_at: now,
      revoked_at: null,
    },
    {
      id: 'demo_wm_mariana',
      user_id: 'demo_teacher_mariana',
      name: 'Prof.ª Mariana Costa (AEE)',
      email: 'mariana.aee@horizonteinclusivo.edu.br',
      role: 'teacher',
      status: 'active',
      created_at: now,
      revoked_at: null,
    },
  ];

  const invitations: DemoInvitationRecord[] = [
    {
      id: 'demo_inv_1',
      email: 'carlos.almeida@horizonteinclusivo.edu.br',
      role: 'teacher',
      token: 'CONV-DEMO01',
      status: 'accepted',
      created_at: now,
    },
    {
      id: 'demo_inv_2',
      email: 'mariana.aee@horizonteinclusivo.edu.br',
      role: 'teacher',
      token: 'CONV-DEMO02',
      status: 'accepted',
      created_at: now,
    },
  ];

  const studentLinks: DemoStudentLinkRecord[] = [
    // Prof. Carlos acompanha Clara (DI alfabetizada) e Lucas (Paraplégico alfabetizado)
    {
      id: 'demo_stlink_1',
      student_id: lucas.id,
      user_id: 'demo_teacher_carlos',
      role_label: 'Professor(a) de Matemática',
      status: 'active',
      revoked_at: null,
    },
    {
      id: 'demo_stlink_2',
      student_id: clara.id,
      user_id: 'demo_teacher_carlos',
      role_label: 'Professor(a) Regente',
      status: 'active',
      revoked_at: null,
    },
    // Prof.ª Mariana (AEE) acompanha os 4 perfis
    {
      id: 'demo_stlink_3',
      student_id: sofia.id,
      user_id: 'demo_teacher_mariana',
      role_label: 'Professor(a) de AEE',
      status: 'active',
      revoked_at: null,
    },
    {
      id: 'demo_stlink_4',
      student_id: clara.id,
      user_id: 'demo_teacher_mariana',
      role_label: 'Professor(a) de AEE',
      status: 'active',
      revoked_at: null,
    },
    {
      id: 'demo_stlink_5',
      student_id: lucas.id,
      user_id: 'demo_teacher_mariana',
      role_label: 'Professor(a) de AEE',
      status: 'active',
      revoked_at: null,
    },
    {
      id: 'demo_stlink_6',
      student_id: miguel.id,
      user_id: 'demo_teacher_mariana',
      role_label: 'Professor(a) de AEE',
      status: 'active',
      revoked_at: null,
    },
  ];

  // ==================== TRANSFERÊNCIA RECEBIDA (AGUARDANDO APROVAÇÃO DA ESCOLA) ====================
  const incomingBeatriz: Student = {
    id: 'demo_std_beatriz_transfer',
    workspaceId: wsId,
    createdByUserId: 'demo_origin_coord',
    displayName: 'Beatriz S. · TEA Nível 1 (Transferência recebida)',
    codeOrInitials: 'BS-4B',
    schoolName,
    schoolYear: '2026',
    gradeLevel: '4º Ano EF',
    classroom: 'Turma B',
    strengths:
      'Leitura fluente, excelente memória visual para mapas e ciências, interesse por organização de coleções e jogos de lógica.',
    interests: 'Botânica, mapas ilustrados e jogos de estratégia.',
    learningLevel:
      'TEA Nível 1 — alfabetizada: compreende textos diretos e se beneficia de avisos prévios antes de mudanças de rotina.',
    communicationModes: 'Comunicação verbal clara; prefere combinados escritos curtos para transições de atividade.',
    barriers: 'Mudanças bruscas de rotina sem aviso prévio e ambientes muito ruidosos durante avaliações.',
    workingStrategies: 'Agenda visual do dia na carteira, instruções objetivas e pausa breve quando necessário.',
    accessibilityResources: 'Cartão de combinados da aula e espaço silencioso para leitura.',
    latestPedagogicalEval: 'Prontuário encaminhado pela E.M.E.F. Paulo Freire com PAEE atualizado para continuidade em 2026.',
    createdAt: now,
    updatedAt: now,
  };

  const docPaeeBeatriz: PedagogicalDocument = {
    id: 'demo_doc_paee_beatriz',
    studentId: incomingBeatriz.id,
    workspaceId: wsId,
    docType: 'paee',
    title: 'ANEXO III – PAEE 2026 — Beatriz S. (Transferência E.M.E.F. Paulo Freire)',
    subject: 'Atendimento Educacional Especializado',
    gradeLevel: '4º Ano EF',
    schoolYear: '2026',
    bimester: '1º ao 4º Bimestre',
    authorName: 'Coord. Roberto Dias (Escola de Origem)',
    informedDate: '2026-05-10',
    versionNumber: 1,
    status: 'revisada_pela_equipe',
    sourceIds: [],
    templateSourceId: null,
    content: {
      generationMode: 'extracao_local',
      templateFormatNote: 'Preenchido integralmente no modelo oficial ANEXO III – PAEE para continuidade após transferência escolar.',
      templateEditableUsed: true,
      fields: makeOfficialPaeeFields({
        bimestre: '( X ) 1º ao 4º Bimestre · Ano Letivo 2026',
        nomeCompleto: 'Beatriz Santana (Estudante Fictícia)',
        dataNascimento: '05/09/2016',
        idade: '9 anos',
        sexo: 'Feminino',
        escola: 'E.M.E.F. Paulo Freire (Transferida para E.M. Horizonte Inclusivo)',
        anoTurma: '4º Ano B',
        turno: 'Tarde',
        elegibilidade: 'Transtorno do Espectro Autista - TEA',
        nivelApoio: 'Nível 1',
        observacoes: 'Estudante alfabetizada com excelente memória visual; necessita avisos prévios para mudanças de rotina e linguagem objetiva.',
        estudoDeCaso:
          'Beatriz apresenta leitura fluente e ótimo desempenho em Ciências e Geografia. Sente desconforto em transições súbitas sem aviso prévio e em ambientes muito ruidosos durante provas.',
        servicos: 'Recursos Pedagógicos, de Acessibilidade e de Tecnologia Assistiva.',
        profissionalApoio: 'Não — Plena autonomia nas rotinas de alimentação, higiene, locomoção e autocuidado.',
        socializacao: 'Grupos de jogos de estratégia, projetos de ciências em pares definidos previamente e clube de leitura.',
        motivosApoio: 'Apoiar habilidades socioemocionais, flexibilidade cognitiva em mudanças de rotina e adaptação à nova unidade escolar.',
        habilidadesAee: 'Estratégias de autorregulação em transições, interpretação de linguagem figurada e organização de rotinas de estudo.',
        estrategiasAee: 'Agenda visual semanal, cartões de antecipação de eventos escolares e jogos de regras compartilhadas.',
        bim1: 'Diagnóstico pedagógico e consolidação da agenda visual diária na carteira.',
        bim2: 'Acolhimento na transferência escolar com apresentação prévia dos espaços e professores.',
        bim3: 'Ampliação da participação em trabalhos em grupo com papéis claros definidos.',
        bim4: 'Avaliação da autonomia nas transições escolares e preparação para o 5º Ano.',
        orientacaoRegente: 'Fornecer instruções literais e diretas; avisar mudanças de horário com 5 minutos de antecedência.',
        orientacaoColaborativo: 'Acompanhar atividades coletivas de maior ruído apoiando pausas breves quando solicitadas.',
        orientacaoGestao: 'Comunicar previamente mudanças de calendário escolar à família e garantir sala calma para avaliações quando necessário.',
        materiaisAdaptados: 'Agenda visual do dia na carteira, cartão de combinados da aula e fone de atenuação sonora opcional.',
        pddePaulista: 'Jogos de estratégia e lógica, quadros magnéticos de organização de rotina e acervo ilustrado de ciências.',
        superacaoBarreiras: 'Promover previsibilidade na comunicação escolar e oferecer espaço silencioso durante avaliações escritas.',
        localData: 'Município Exemplo/SP, 10 de maio de 2026.',
        regente1Nome: 'Prof.ª Renata Alves (Origem)',
        regente1Componente: 'Polivalente (4º Ano B)',
        regente2Nome: 'Prof. Carlos Almeida (Destino)',
        regente2Componente: 'Ciências / Matemática',
        origem: 'ANEXO III – PAEE Oficial (Transferência Demonstração)',
      }),
      paeeSupports: [
        {
          id: 'demo_sup_beatriz_1',
          barrierOrNeed: 'Previsibilidade em mudanças de rotina escolar',
          supportType: 'Agenda visual do dia + aviso prévio de 5 minutos antes das transições',
          availabilityStatus: 'disponivel',
          responsibilityStatus: 'confirmada',
          responsibleRole: 'Professor(a) regente e AEE',
          outcomeStatus: 'observado',
          outcomeDescription: 'Favorece transição tranquila e participação autônoma nas propostas em grupo.',
          originReference: 'ANEXO III – PAEE Transferência 2026 (Beatriz S.)',
        },
      ],
      conflicts: [],
      narrativeGaps: [],
      pendingItems: [],
      missingRequestedFiles: [],
      consultedSources: [],
    },
    hasOutputFile: true,
    outputFileExt: 'docx',
    previousVersionId: null,
    reviewedByName: 'Coord. Roberto Dias',
    reviewedAt: '2026-05-11T10:00:00.000Z',
    createdAt: now,
    updatedAt: now,
  };

  const docPeiBeatriz: PedagogicalDocument = {
    id: 'demo_doc_pei_beatriz',
    studentId: incomingBeatriz.id,
    workspaceId: wsId,
    docType: 'pei',
    title: 'ANEXO IV – PEI 2º Bimestre · Ciências — Beatriz S.',
    subject: 'Ciências',
    gradeLevel: '4º Ano EF',
    schoolYear: '2026',
    bimester: '2º Bimestre',
    authorName: 'Coord. Roberto Dias (Escola de Origem)',
    informedDate: '2026-05-10',
    versionNumber: 1,
    status: 'revisada_pela_equipe',
    sourceIds: [],
    templateSourceId: null,
    content: {
      guidanceGreeting: 'Olá professor,',
      generationMode: 'extracao_local',
      templateFormatNote: 'Preenchido integralmente no modelo oficial ANEXO IV – PEI encaminhado na transferência.',
      templateEditableUsed: true,
      fields: makeOfficialPeiFields({
        estudante: 'Beatriz Santana (Estudante Fictícia · BS-4B)',
        professorRegente: 'Prof.ª Renata Alves',
        componente: 'Ciências',
        serie: '4º Ano EF · Turma B',
        periodo: '2° Bimestre',
        ensinoColaborativo: 'Prof.ª Renata Nogueira',
        aee: 'Prof.ª Mariana Costa',
        habilidades:
          '(EF04CI04) Analisar e construir cadeias alimentares simples, reconhecendo a posição ocupada pelos seres vivos nessas cadeias e o papel do Sol como fonte primária de energia na produção de alimentos.',
        conteudos:
          'Partes das plantas e suas funções (raiz, caule, folha, flor e fruto); produtores, consumidores e decompositores em cadeias alimentares simples.',
        estrategias:
          'Apresentar roteiro escrito da aula na carteira antes do início; usar enunciados literais e objetivos; estruturar atividades em etapas claras com esquemas visuais limpos.',
        recursosAcessibilidade:
          'Agenda visual do dia, cartão de combinados da aula, esquemas ilustrativos organizados e ambiente silencioso para leitura.',
        instrumentosAcompanhamento:
          'Atividades estruturadas de associação e resposta curta, observação da participação em duplas e registros no ApoIA.Edu.',
        materiaisComplementares:
          'Guias ilustrados de botânica escolar, cartões de montagem de cadeias alimentares e vídeos educativos curtos sobre fotossíntese.',
        localData: 'Município Exemplo/SP, 10 de maio de 2026.',
        origem: 'ANEXO IV – PEI Oficial (Transferência Demonstração)',
      }),
      peiObjectives: [
        {
          id: 'demo_pei_beatriz_1',
          subject: 'Ciências',
          bimester: '2º Bimestre',
          skillCode: 'EF04CI04',
          skillDescription: 'Analisar e construir cadeias alimentares simples e reconhecer funções das partes das plantas.',
          adaptedObjective: 'Relacionar raiz, caule, folha e flor às suas funções utilizando roteiro estruturado e enunciados literais.',
          strategies: 'Roteiro previsível na carteira e comandos diretos sem ambiguidade.',
          resources: 'Agenda visual do dia e esquemas organizados.',
          participationModes: 'Registro escrito objetivo, associação visual e apresentação breve.',
          monitoringInstruments: 'Atividades estruturadas e registros no ApoIA.Edu.',
          successCriteria: 'Associar corretamente as partes da planta e os elos da cadeia alimentar com autonomia.',
          barrier: 'Ambiguidades em enunciados e mudanças bruscas de rotina.',
          supportOrStrategy: 'Agenda visual + enunciados literais (PAEE)',
          outcomeType: 'observado',
          outcomeText: 'Participação autônoma e segura em atividades estruturadas.',
          originKind: 'informacao_documentada',
          originReference: 'ANEXO IV – PEI + PAEE Transferência 2026 (Beatriz S.)',
        },
      ],
      conflicts: [],
      narrativeGaps: [],
      pendingItems: [],
      missingRequestedFiles: [],
      consultedSources: [],
    },
    hasOutputFile: true,
    outputFileExt: 'docx',
    previousVersionId: null,
    reviewedByName: 'Coord. Roberto Dias',
    reviewedAt: '2026-05-11T10:00:00.000Z',
    createdAt: now,
    updatedAt: now,
  };

  const actBeatrizCiencias: PedagogicalActivity = {
    id: 'demo_act_beatriz_ciencias',
    studentId: incomingBeatriz.id,
    workspaceId: wsId,
    kind: 'atividade',
    title: 'Partes das Plantas e Funções — Roteiro Visual (Ciências)',
    subject: 'Ciências',
    theme: 'Identificação das partes das plantas com roteiro claro e previsível',
    bimester: '2º Bimestre',
    schoolYear: '2026',
    durationMinutes: 35,
    literacyStage: 'alfabetizado',
    accessibilityMode: 'padrao',
    peiDocumentId: null,
    peiObjectiveId: null,
    peiObjectiveText: 'Relacionar raiz, caule, folha e flor às suas funções utilizando roteiro estruturado.',
    paeeDocumentId: docPaeeBeatriz.id,
    paeeSupportUsed: 'Agenda visual do dia + instruções diretas sem ambiguidade',
    versionNumber: 1,
    content: {
      schoolHeader: schoolName,
      teacherHeader: 'Prof.ª Mariana Costa (AEE)',
      studentHeader: 'Beatriz S.',
      subjectHeader: 'Ciências',
      adaptedObjective: 'Identificar e explicar a função de cada parte da planta em 2 etapas objetivas.',
      curriculumSkill: '(EF04CI04) Analisar características e funções básicas das plantas.',
      accessibilityStrategies: ['Enunciados literais e objetivos.', 'Sequência clara de etapas.'],
      paeeSupportsApplied: ['Agenda visual do dia + aviso prévio antes das transições'],
      usedSources: ['PAEE 2026 — Beatriz S. (Transferência)'],
      teacherGuidance: {
        before: 'Apresentar a sequência da atividade na carteira antes do início.',
        during: 'Incentivar a autonomia e validar dúvidas de vocabulário de forma literal.',
        after: 'Registrar a adaptação à nova escola em "Registrar como foi".',
      },
      exercises: [
        {
          number: 1,
          title: 'Relacione a parte da planta à sua função',
          instruction: 'Escreva o número correspondente: (1) Raiz  (2) Caule  (3) Folha.',
          interactionType: 'associacao',
          items: [
            '(  ) Absorve água e nutrientes do solo.',
            '(  ) Sustenta a planta e transporta água.',
            '(  ) Produz o alimento da planta com a luz solar.',
          ],
          visualAidSpec: { type: 'nenhum', caption: '', sourceCitation: '' },
          responseLines: 1,
          answerKey: '1 - Raiz; 2 - Caule; 3 - Folha.',
        },
      ],
    },
    createdByUserId: 'demo_origin_coord',
    createdAt: now,
    updatedAt: now,
  };

  const incomingTransferBeatriz: StudentTransferRecord = {
    id: 'demo_trf_beatriz_in',
    studentId: incomingBeatriz.id,
    studentDisplayName: 'Beatriz S. · TEA Nível 1 (4º Ano EF)',
    studentGradeLevel: '4º Ano EF',
    studentClassroom: 'Turma B',
    fromWorkspaceId: 'demo_ws_origem_paulo_freire',
    fromSchoolName: 'E.M.E.F. Paulo Freire (Escola de Origem)',
    targetWorkspaceId: wsId,
    targetSchoolName: schoolName,
    targetSchoolEmail: 'coordenacao@horizonte.edu.br',
    transferCode: 'TRF-DEMO2026',
    status: 'pendente',
    transferNote:
      'Transferência de matrícula confirmada pela família. Encaminhamos o prontuário inclusivo (PAEE + atividade adaptada) para aprovação e continuidade na nova escola.',
    initiatedByName: 'Coord. Roberto Dias',
    reviewedByName: '',
    reviewNote: '',
    reviewedAt: null,
    createdAt: now,
    documentsCount: 2,
    activitiesCount: 1,
    direction: 'recebida',
  };

  return {
    sessionId,
    createdAt: now,
    activeProfile: 'school_admin',
    activeTeacherUserId: 'demo_teacher_mariana',
    aiExternalEnabled: true,
    members,
    invitations,
    studentLinks,
    students: [sofia, clara, lucas, miguel],
    sources,
    documents: [
      docEstudoSofia,
      docPaeeSofia,
      docPeiSofia,
      docEstudoClara,
      docPaeeClara,
      docPeiClara,
      docEstudoLucas,
      docPaeeLucas,
      docPeiLucas,
      docEstudoMiguel,
      docPaeeMiguel,
      docPeiMiguel,
    ],
    activities: [
      actSofiaCienciasVertebrados,
      actSofiaCienciasSolar,
      actSofiaLP,
      actSofiaMat,
      actClaraCienciasVertebrados,
      actClaraCienciasSolar,
      actClaraLP,
      actLucasCienciasVertebrados,
      actLucasEdFisicaJogos,
      actLucasMat,
      actMiguelMat,
    ],
    applications,
    alerts: [],
    transfers: [incomingTransferBeatriz],
    incomingStudents: [
      {
        transferId: incomingTransferBeatriz.id,
        student: incomingBeatriz,
        documents: [docPaeeBeatriz, docPeiBeatriz],
        activities: [actBeatrizCiencias],
        applications: [],
      },
    ],
  };
}

export function getActiveDemoUser(state: DemoSessionState): {
  user: UserSummary;
  accessRevoked: boolean;
} {
  if (state.activeProfile === 'school_admin') {
    const admin = state.members.find((m) => m.role === 'admin' && m.status === 'active') || state.members[0];
    return {
      user: {
        id: admin.user_id,
        name: admin.name,
        email: admin.email,
      },
      accessRevoked: false,
    };
  }
  const teacher =
    state.members.find((m) => m.user_id === state.activeTeacherUserId) ||
    state.members.find((m) => m.role === 'teacher') ||
    state.members[0];
  return {
    user: {
      id: teacher.user_id,
      name: teacher.name,
      email: teacher.email,
    },
    accessRevoked: teacher.status !== 'active',
  };
}

export function getVisibleDemoStudents(state: DemoSessionState): Student[] {
  if (state.activeProfile === 'school_admin') {
    return state.students;
  }
  const { user, accessRevoked } = getActiveDemoUser(state);
  if (accessRevoked) {
    return [];
  }
  const linkedStudentIds = new Set(
    state.studentLinks
      .filter((lk) => lk.user_id === user.id && lk.status === 'active')
      .map((lk) => lk.student_id)
  );
  return state.students.filter((s) => linkedStudentIds.has(s.id));
}

export function canDemoAccessStudent(state: DemoSessionState, studentId: string): boolean {
  return getVisibleDemoStudents(state).some((s) => s.id === studentId);
}

function isHttpsDemoRequest(req: Request): boolean {
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  return Boolean(req.secure || proto === 'https');
}

export function getOrCreateDemoSession(req: Request, res: Response): DemoSessionState {
  const headerSid = typeof req.headers['x-demo-session'] === 'string' ? req.headers['x-demo-session'].trim() : '';
  const querySid = typeof req.query?.demoSession === 'string' ? req.query.demoSession.trim() : '';
  const cookieSid = typeof req.cookies?.[DEMO_COOKIE_NAME] === 'string' ? req.cookies[DEMO_COOKIE_NAME] : '';
  let sid =
    (headerSid && demoStore.has(headerSid) ? headerSid : '') ||
    (querySid && demoStore.has(querySid) ? querySid : '') ||
    (cookieSid && demoStore.has(cookieSid) ? cookieSid : '');

  // Bound memory use in the temporary public demo; old sessions may restart.
  for (const [key, state] of demoStore) {
    if (Date.now() - Date.parse(state.createdAt) > 6 * 60 * 60 * 1000) demoStore.delete(key);
  }
  if (sid && !demoStore.has(sid)) sid = '';
  if (!sid && demoStore.size >= 100) demoStore.delete(demoStore.keys().next().value!);
  const secure = isHttpsDemoRequest(req);
  if (!sid) {
    sid = `demo_${crypto.randomBytes(12).toString('hex')}`;
    const state = buildInitialDemoState(sid);
    demoStore.set(sid, state);
    res.cookie(DEMO_COOKIE_NAME, sid, {
      httpOnly: true,
      sameSite: secure ? 'none' : 'lax',
      secure,
      path: '/',
      maxAge: 6 * 60 * 60 * 1000,
    });
    res.setHeader('X-Demo-Session', sid);
    return state;
  }
  res.setHeader('X-Demo-Session', sid);
  return demoStore.get(sid)!;
}

export function endDemoSession(req: Request, res: Response): void {
  const headerSid = typeof req.headers['x-demo-session'] === 'string' ? req.headers['x-demo-session'].trim() : '';
  const cookieSid = typeof req.cookies?.[DEMO_COOKIE_NAME] === 'string' ? req.cookies[DEMO_COOKIE_NAME] : '';
  const sid = headerSid || cookieSid;
  if (sid) {
    demoStore.delete(sid);
  }
  const secure = isHttpsDemoRequest(req);
  res.clearCookie(DEMO_COOKIE_NAME, {
    path: '/',
    sameSite: secure ? 'none' : 'lax',
    secure,
  });
}
