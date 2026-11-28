import React from 'react';
import {
  ArrowRight,
  ArrowRightLeft,
  BookOpen,
  ClipboardCheck,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  HelpCircle,
  LayoutGrid,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import type { RecentWorkspaceItem, Student, WorkspaceSummary } from '../types';

export type HomeActionTarget =
  | 'criar_atividade'
  | 'meus_estudantes'
  | 'estudo_de_caso'
  | 'pei'
  | 'paee'
  | 'plano_de_aula'
  | 'avaliacao'
  | 'meus_documentos'
  | 'transferencias'
  | 'central_ajuda';

interface HomeDashboardProps {
  userName: string;
  workspace: WorkspaceSummary | null;
  students: Student[];
  recentItems: RecentWorkspaceItem[];
  canManageTransfers: boolean;
  canRegisterStudent: boolean;
  isAccessRevoked?: boolean;
  onNavigateAction: (action: HomeActionTarget) => void;
  onResumeRecentItem: (item: RecentWorkspaceItem) => void;
  onCreateStudent: () => void;
}

const ITEM_TYPE_LABEL: Record<RecentWorkspaceItem['itemType'], string> = {
  atividade: 'Atividade adaptada',
  plano_de_aula: 'Plano de aula',
  estudo_de_caso: 'Estudo de Caso',
  paee: 'PAEE',
  pei: 'PEI',
};

function formatShortDate(iso: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  userName,
  workspace,
  students,
  recentItems,
  canManageTransfers,
  canRegisterStudent,
  isAccessRevoked = false,
  onNavigateAction,
  onResumeRecentItem,
  onCreateStudent,
}) => {
  const hasStudents = students.length > 0;

  if (isAccessRevoked) {
    return (
      <section aria-labelledby="revoked-heading" className="bg-white border border-red-200 rounded-xl p-8 text-center space-y-4">
        <h1 id="revoked-heading" className="font-display text-2xl font-bold text-[#0B1E3B]">
          Acesso encerrado pela escola nesta sessão
        </h1>
        <p className="text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
          O vínculo deste(a) professor(a) foi encerrado pela coordenação escolar, bloqueando imediatamente o acesso a estudantes, documentos e atividades.
        </p>
      </section>
    );
  }

  const allSecondaryCards: Array<{
    id: HomeActionTarget;
    title: string;
    description: string;
    icon: React.ReactNode;
    iconTone: 'blue' | 'gold';
    category: 'estudantes' | 'documentos' | 'gestao';
    visible: boolean;
  }> = [
    {
      id: 'meus_estudantes',
      title: 'Meus estudantes',
      description: 'Veja perfis pedagógicos, interesses, estratégias que funcionam e recursos de cada estudante.',
      icon: <Users className="w-6 h-6 text-[#1558B0]" aria-hidden="true" />,
      iconTone: 'blue',
      category: 'estudantes',
      visible: true,
    },
    {
      id: 'plano_de_aula',
      title: 'Plano de Aula',
      description: 'Monte aulas inclusivas com base no DUA, com mediação por nível de apoio.',
      icon: <LayoutGrid className="w-6 h-6 text-[#B45309]" aria-hidden="true" />,
      iconTone: 'gold',
      category: 'estudantes',
      visible: true,
    },
    {
      id: 'estudo_de_caso',
      title: 'Estudo de Caso',
      description: 'Organize relatos da família, da equipe e observações em sala respeitando o modelo da escola.',
      icon: <BookOpen className="w-6 h-6 text-[#1558B0]" aria-hidden="true" />,
      iconTone: 'blue',
      category: 'documentos',
      visible: true,
    },
    {
      id: 'pei',
      title: 'PEI',
      description: 'Elabore ou atualize o Plano Educacional Individualizado com metas conectadas às atividades.',
      icon: <FileSpreadsheet className="w-6 h-6 text-[#B45309]" aria-hidden="true" />,
      iconTone: 'gold',
      category: 'documentos',
      visible: true,
    },
    {
      id: 'paee',
      title: 'PAEE',
      description: 'Registre barreiras, recursos de acessibilidade e apoios do Atendimento Educacional Especializado.',
      icon: <FileCheck2 className="w-6 h-6 text-[#1558B0]" aria-hidden="true" />,
      iconTone: 'blue',
      category: 'documentos',
      visible: true,
    },
    {
      id: 'avaliacao',
      title: 'Avaliação e acompanhamento',
      description: 'Registre como foi a aplicação das atividades e acompanhe a evolução da aprendizagem.',
      icon: <ClipboardCheck className="w-6 h-6 text-[#B45309]" aria-hidden="true" />,
      iconTone: 'gold',
      category: 'estudantes',
      visible: true,
    },
    {
      id: 'meus_documentos',
      title: 'Meus documentos',
      description: 'Consulte, edite, revise com a equipe e baixe documentos pedagógicos já criados.',
      icon: <FolderOpen className="w-6 h-6 text-[#1558B0]" aria-hidden="true" />,
      iconTone: 'blue',
      category: 'documentos',
      visible: true,
    },
    {
      id: 'transferencias',
      title: 'Transferência de estudantes',
      description: 'Passe o acesso pedagógico para outra escola ou aprove a inclusão de estudantes recebidos.',
      icon: <ArrowRightLeft className="w-6 h-6 text-[#B45309]" aria-hidden="true" />,
      iconTone: 'gold',
      category: 'gestao',
      visible: canManageTransfers,
    },
    {
      id: 'central_ajuda',
      title: 'Central de ajuda',
      description: 'Passo a passo simples sobre como cadastrar estudantes, criar atividades e exportar arquivos.',
      icon: <HelpCircle className="w-6 h-6 text-[#1558B0]" aria-hidden="true" />,
      iconTone: 'blue',
      category: 'gestao',
      visible: true,
    },
  ];
  const secondaryCards = allSecondaryCards.filter((c) => c.visible);

  return (
    <div className="space-y-8">
      {/* Greeting & Focal Highlight CTA */}
      <section
        aria-labelledby="home-greeting-title"
        className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-sm text-slate-600">
              {workspace?.name || 'ApoIA.Edu'} · {userName}
            </p>
            <h1 id="home-greeting-title" className="font-display text-2xl sm:text-3xl font-bold text-[#0B1E3B] leading-tight">
              Olá, professor(a)! O que vamos fazer hoje?
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              Escolha uma ferramenta abaixo para começar. Tudo é organizado por etapas simples, com revisão humana antes de imprimir ou salvar.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateAction('criar_atividade')}
              className="inline-flex items-center justify-center gap-3 px-6 py-4 rounded-xl bg-[#2B7DE9] hover:bg-[#1D6AD4] text-white font-display text-base font-bold transition-colors shadow-sm min-h-[56px] cursor-pointer"
            >
              <Sparkles className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Criar atividade acessível</span>
              <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
            </button>
            {canRegisterStudent && (
              <button
                type="button"
                onClick={onCreateStudent}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#0B1E3B] text-sm font-semibold transition-colors min-h-[44px] cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Cadastrar novo estudante</span>
              </button>
            )}
          </div>
        </div>

        {/* Highlight Banner for Primary Tool */}
        <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm text-slate-700 leading-relaxed">
            <strong className="text-[#0B1E3B]">Criação guiada em 4 etapas:</strong> selecione o estudante, informe o conteúdo da turma, escolha o estilo das imagens (realistas, simplificadas, pictogramas ou sem imagens) e revise a folha A4 pronta para impressão.
          </div>
          <div className="text-sm text-slate-600 shrink-0 tabular-nums">
            <strong className="text-[#0B1E3B]">{students.length}</strong>{' '}
            {students.length === 1 ? 'estudante disponível' : 'estudantes disponíveis'}
          </div>
        </div>
      </section>

      {!hasStudents && (
        <section className="bg-[#FEF3C7] border border-[#F59E0B] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-[#0B1E3B]">
              {canRegisterStudent
                ? 'Cadastre o primeiro estudante para começar'
                : 'Aguardando vínculo com estudantes pela escola'}
            </h2>
            <p className="text-sm text-[#78350F]">
              {canRegisterStudent
                ? 'O cadastro é rápido e não exige diagnóstico ou laudo. Depois disso, você já poderá gerar atividades, PEI, PAEE e Estudo de Caso.'
                : 'Peça à coordenação da escola para vincular os estudantes que você acompanha ao seu e-mail.'}
            </p>
          </div>
          {canRegisterStudent && (
            <button
              type="button"
              onClick={onCreateStudent}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0B1E3B] text-white text-sm font-semibold hover:bg-[#132D54] shrink-0 min-h-[44px] cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Cadastrar estudante
            </button>
          )}
        </section>
      )}

      {/* Main Tools Grid */}
      <section aria-labelledby="home-tools-title" className="space-y-4">
        <div>
          <h2 id="home-tools-title" className="font-display text-xl font-bold text-[#0B1E3B]">
            Ferramentas disponíveis para você
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Toque ou clique no cartão da tarefa que deseja realizar agora.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {secondaryCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onNavigateAction(card.id)}
              className="group text-left bg-white border-2 border-slate-300 shadow-sm hover:border-[#1558B0] hover:bg-[#F8FBFF] hover:shadow-md rounded-xl p-5 transition-all flex flex-col justify-between gap-4 min-h-[148px] cursor-pointer"
            >
              <div className="space-y-3">
                <div
                  className={`w-11 h-11 rounded-lg border flex items-center justify-center shrink-0 ${
                    card.iconTone === 'gold'
                      ? 'bg-[#FEF3C7] border-[#D97706]/45'
                      : 'bg-[#E6F0FD] border-[#2B7DE9]/45'
                  }`}
                >
                  {card.icon}
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#0B1E3B] group-hover:text-[#1558B0] transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">{card.description}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1558B0] group-hover:text-[#0B1E3B]">
                Abrir
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Official Document Models Quick Download */}
      <section aria-labelledby="home-templates-title" className="bg-white border-2 border-slate-300 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 id="home-templates-title" className="font-display text-lg font-bold text-[#0B1E3B]">
              Modelos oficiais de documentos para baixar
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Baixe os modelos em branco de PEI (Anexo IV), PAEE (Anexo III) e Estudo de Caso em Word editável ou PDF oficial.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a
            href="/api/templates/sample/pei_anexo_iv.docx"
            download
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1E3B] hover:bg-[#132D54] text-white text-sm font-semibold min-h-[44px]"
          >
            <Download className="w-4 h-4 text-[#FACC15]" aria-hidden="true" />
            PEI – Anexo IV (.docx)
          </a>
          <a
            href="/api/templates/sample/pei_anexo_iv.pdf"
            download
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-slate-300 bg-white hover:border-[#1558B0] hover:bg-[#F2F7FF] text-[#0B1E3B] text-sm font-semibold min-h-[44px]"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
            PEI – Anexo IV (.pdf)
          </a>
          <a
            href="/api/templates/sample/paee_anexo_iii.docx"
            download
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1E3B] hover:bg-[#132D54] text-white text-sm font-semibold min-h-[44px]"
          >
            <Download className="w-4 h-4 text-[#FACC15]" aria-hidden="true" />
            PAEE – Anexo III (.docx)
          </a>
          <a
            href="/api/templates/sample/paee_anexo_iii.pdf"
            download
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-slate-300 bg-white hover:border-[#1558B0] hover:bg-[#F2F7FF] text-[#0B1E3B] text-sm font-semibold min-h-[44px]"
          >
            <FileCheck2 className="w-4 h-4 text-[#1558B0]" aria-hidden="true" />
            PAEE – Anexo III (.pdf)
          </a>
          <a
            href="/api/templates/sample/estudo_de_caso.docx"
            download
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1E3B] hover:bg-[#132D54] text-white text-sm font-semibold min-h-[44px]"
          >
            <Download className="w-4 h-4 text-[#FACC15]" aria-hidden="true" />
            Estudo de Caso – Anexo II (.docx)
          </a>
          <a
            href="/api/templates/sample/estudo_de_caso.pdf"
            download
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-slate-300 bg-white hover:border-[#1558B0] hover:bg-[#F2F7FF] text-[#0B1E3B] text-sm font-semibold min-h-[44px]"
          >
            <FileText className="w-4 h-4 text-[#1558B0]" aria-hidden="true" />
            Estudo de Caso – Anexo II (.pdf)
          </a>
        </div>
      </section>

      {/* Recent Activities & Documents */}
      {recentItems.length > 0 && (
        <section aria-labelledby="home-recent-title" className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 id="home-recent-title" className="font-display text-lg font-bold text-[#0B1E3B]">
                Continuar trabalhos recentes
              </h2>
              <p className="text-sm text-slate-600">
                Retome rapidamente as últimas atividades e documentos pedagógicos salvos.
              </p>
            </div>
          </div>

          <ul className="divide-y divide-slate-200">
            {recentItems.map((item) => (
              <li key={`${item.itemType}_${item.id}`} className="py-3.5 first:pt-1 last:pb-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <FileText className="w-3.5 h-3.5 text-[#2B7DE9] shrink-0" aria-hidden="true" />
                      <span className="font-semibold text-[#0B1E3B]">{ITEM_TYPE_LABEL[item.itemType]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.studentDisplayName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">v{item.versionNumber}</span>
                      {item.updatedAt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{formatShortDate(item.updatedAt)}</span>
                        </>
                      )}
                    </div>
                    <p className="text-base font-semibold text-[#0B1E3B] truncate">{item.title}</p>
                    <p className="text-sm text-slate-600 truncate">{item.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onResumeRecentItem(item)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:border-[#2B7DE9] hover:text-[#2B7DE9] text-sm font-semibold text-[#0B1E3B] shrink-0 min-h-[44px] cursor-pointer"
                  >
                    Continuar
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
