import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type { HomeActionTarget } from './HomeDashboard';

interface HelpCenterViewProps {
  canManageTransfers: boolean;
  onJumpToTool: (target: HomeActionTarget) => void;
}

interface HelpTopic {
  id: string;
  title: string;
  summary: string;
  steps: string[];
  tip: string;
  actionLabel?: string;
  actionTarget?: HomeActionTarget;
  requiresTransferPermission?: boolean;
}

const HELP_TOPICS: HelpTopic[] = [
  {
    id: 'cadastrar_estudante',
    title: 'Como cadastrar um estudante',
    summary: 'Você pode cadastrar rapidamente, mesmo sem laudo ou diagnóstico fechado.',
    steps: [
      'Clique em "Cadastrar novo estudante" na Página Inicial ou no botão "+ Cadastrar" na barra lateral.',
      'Informe apenas o nome de uso ou iniciais, ano/série e turma. Dados sensíveis desnecessários não são obrigatórios.',
      'Depois de salvar, preencha a aba "Perfil pedagógico" com interesses, formas de comunicação e estratégias que funcionam bem em sala.',
    ],
    tip: 'Quanto mais completo o perfil pedagógico, mais personalizadas e respeitosas à idade ficam as atividades geradas.',
    actionLabel: 'Ver meus estudantes',
    actionTarget: 'meus_estudantes',
  },
  {
    id: 'criar_atividade',
    title: 'Como criar uma atividade acessível',
    summary: 'Processo guiado em 4 etapas simples, com escolha do estilo das imagens e revisão antes de imprimir.',
    steps: [
      'Clique em "Criar atividade acessível" na Página Inicial.',
      'Etapa 1: Escolha o estudante. A plataforma carrega automaticamente o perfil pedagógico, o PEI e o PAEE dele.',
      'Etapa 2: Informe a disciplina, o tema da turma e, se desejar, carregue um objetivo direto do PEI.',
      'Etapa 3: Confirme o perfil de leitura, a acessibilidade e o "Estilo das imagens" (Automático, Fotografias realistas, Ilustrações realistas, Ilustrações simplificadas, Pictogramas CAA ou Sem imagens).',
      'Etapa 4: Revise o resumo e clique em "Gerar atividade acessível". Na pré-visualização, você pode editar textos, ajustar fonte, simplificar instruções ou trocar uma imagem específica.',
    ],
    tip: 'Você não precisa gerar tudo de novo se quiser mudar apenas um detalhe: use os botões rápidos de ajuste na pré-visualização.',
    actionLabel: 'Ir para Criar atividade',
    actionTarget: 'criar_atividade',
  },
  {
    id: 'gerar_pei',
    title: 'Como gerar um PEI',
    summary: 'Crie ou atualize o Plano Educacional Individualizado mantendo o modelo oficial da sua escola.',
    steps: [
      'Acesse "PEI" na Página Inicial ou entre na aba "Documentos" do estudante.',
      'Envie o modelo em branco da escola (Word ou Excel) e as fontes pedagógicas disponíveis, se ainda não estiverem cadastradas.',
      'Clique em "Elaborar novo documento", escolha "PEI", informe o bimestre e clique em gerar minuta.',
      'Revise cada campo com calma, edite o que for necessário e marque como revisado pela equipe.',
    ],
    tip: 'Os objetivos salvos no PEI ficam disponíveis automaticamente para você criar atividades alinhadas com apenas um clique.',
    actionLabel: 'Abrir módulo PEI',
    actionTarget: 'pei',
  },
  {
    id: 'gerar_paee',
    title: 'Como gerar um PAEE',
    summary: 'Estruture barreiras, apoios e recursos de acessibilidade do Atendimento Educacional Especializado.',
    steps: [
      'Clique em "PAEE" na Página Inicial ou acesse a aba "Documentos" do estudante.',
      'Selecione as fontes registradas (relatos, avaliações, observações) e o modelo institucional, caso tenha.',
      'Gere a minuta do PAEE, confira os apoios sugeridos e ajuste responsáveis e status antes de salvar.',
    ],
    tip: 'Os recursos e apoios confirmados no PAEE aparecem automaticamente como sugestão na hora de criar atividades.',
    actionLabel: 'Abrir módulo PAEE',
    actionTarget: 'paee',
  },
  {
    id: 'estudo_de_caso',
    title: 'Como realizar um Estudo de Caso',
    summary: 'Reúna informações da família, do estudante e da escola de forma organizada e transparente.',
    steps: [
      'Acesse "Estudo de Caso" na Página Inicial ou a aba "Documentos" do estudante.',
      'Adicione como fontes as respostas de formulários, entrevistas ou registros de observação da equipe.',
      'Clique em "Elaborar novo documento" e selecione "Estudo de Caso" para gerar uma minuta separando claramente cada origem de informação.',
      'Revise os textos narrativos, complete eventuais pendências e baixe o documento pronto.',
    ],
    tip: 'A plataforma sinaliza o que veio de documento, de relato identificado ou de sugestão pedagógica para facilitar a revisão da equipe.',
    actionLabel: 'Abrir Estudo de Caso',
    actionTarget: 'estudo_de_caso',
  },
  {
    id: 'editar_exportar',
    title: 'Como editar e exportar documentos e atividades',
    summary: 'Todo material pode ser editado livremente e exportado para imprimir, salvar em Word ou imagem A4.',
    steps: [
      'Em Atividades: clique em "Editar conteúdo" para alterar título, enunciados, alternativas e linhas de resposta. Depois clique em "Salvar no histórico".',
      'Use os botões "Imprimir", "Baixar DOCX" (Word editável) ou "Exportar JPEG (A4)" para levar para a sala de aula.',
      'Em Documentos (Estudo de Caso, PEI, PAEE): abra o documento desejado, edite os campos e clique em "Salvar alterações" ou "Baixar arquivo".',
    ],
    tip: 'Cada salvamento cria uma nova versão numerada (v2, v3...), mantendo o histórico seguro sem perder o trabalho anterior.',
    actionLabel: 'Abrir Meus documentos',
    actionTarget: 'meus_documentos',
  },
  {
    id: 'acompanhar_aprendizagem',
    title: 'Como acompanhar a aprendizagem',
    summary: 'Registre rapidamente como foi cada atividade aplicada e acompanhe os avanços ao longo dos bimestres.',
    steps: [
      'Após aplicar uma atividade em sala, clique no botão "Registrar como foi".',
      'Informe em poucos cliques se o estudante participou, se alcançou o objetivo, qual nível de apoio precisou e qual recurso ajudou mais.',
      'Abra a aba "Desenvolvimento" (ou "Avaliação e acompanhamento" na Página Inicial) para consultar o histórico completo e usar esses registros na revisão do PEI.',
    ],
    tip: 'Registrar observações curtas logo após a aula leva menos de 1 minuto e enriquece muito os relatórios bimestrais.',
    actionLabel: 'Abrir Avaliação e acompanhamento',
    actionTarget: 'avaliacao',
  },
  {
    id: 'transferir_estudante',
    title: 'Como solicitar e aprovar a transferência de um estudante',
    summary: 'Transfira o histórico pedagógico para uma nova escola com aprovação formal e segurança.',
    steps: [
      'Somente a coordenação/administração escolar tem acesso à opção "Transferência de estudantes".',
      'Na escola de origem: selecione o estudante, informe o e-mail/nome da nova escola e gere a solicitação com código de transferência.',
      'Na escola de destino: acesse a aba de transferências recebidas, revise o resumo do estudante e clique em "Aprovar inclusão" (ou recusar, se houver erro).',
      'Após a aprovação, o histórico pedagógico autorizado passa a ficar disponível na nova escola.',
    ],
    tip: 'A transferência só é concluída após a aprovação formal da escola de destino, garantindo a proteção dos dados do estudante.',
    actionLabel: 'Abrir Transferências',
    actionTarget: 'transferencias',
    requiresTransferPermission: true,
  },
];

export const HelpCenterView: React.FC<HelpCenterViewProps> = ({ canManageTransfers, onJumpToTool }) => {
  const [query, setQuery] = useState('');
  const [openTopicId, setOpenTopicId] = useState<string>('criar_atividade');

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HELP_TOPICS.filter((t) => {
      if (t.requiresTransferPermission && !canManageTransfers) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.steps.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [query, canManageTransfers]);

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#F2F7FF] flex items-center justify-center shrink-0">
            <HelpCircle className="w-6 h-6 text-[#2B7DE9]" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-bold text-[#0B1E3B]">Central de ajuda do ApoIA.Edu</h1>
            <p className="text-base text-slate-600 leading-relaxed">
              Orientações passo a passo em linguagem simples para usar todas as ferramentas da plataforma no dia a dia escolar.
            </p>
          </div>
        </div>

        <div className="relative max-w-xl">
          <label htmlFor="help-search-input" className="sr-only">
            Buscar dúvida na central de ajuda
          </label>
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" aria-hidden="true" />
          <input
            id="help-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Digite o que precisa fazer (ex.: atividade, PEI, imprimir, imagem)..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm bg-white"
          />
        </div>
      </section>

      {/* Accordion Guides */}
      <section aria-label="Guias passo a passo" className="space-y-3">
        {filteredTopics.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-600 text-sm">
            Nenhum guia encontrado para "{query}". Tente buscar por palavras como "atividade", "PEI", "PAEE" ou "exportar".
          </div>
        ) : (
          filteredTopics.map((topic) => {
            const isOpen = openTopicId === topic.id;
            return (
              <div key={topic.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenTopicId(isOpen ? '' : topic.id)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors min-h-[60px] cursor-pointer"
                >
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-bold text-[#0B1E3B]">{topic.title}</h2>
                    <p className="text-sm text-slate-600 mt-0.5">{topic.summary}</p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-[#2B7DE9] shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-2 border-t border-slate-200 space-y-4">
                    <ol className="space-y-2.5 text-sm text-slate-800 leading-relaxed list-decimal pl-5">
                      {topic.steps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ol>
                    <p className="text-sm text-[#0B1E3B] bg-[#F2F7FF] border border-[#2B7DE9]/25 rounded-lg p-3.5">
                      <strong>Dica prática:</strong> {topic.tip}
                    </p>
                    {topic.actionLabel && topic.actionTarget && (
                      <div>
                        <button
                          type="button"
                          onClick={() => onJumpToTool(topic.actionTarget!)}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B1E3B] hover:bg-[#132D54] text-white text-sm font-semibold min-h-[44px] cursor-pointer"
                        >
                          <span>{topic.actionLabel}</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>

      {/* Privacy & Responsible AI Note */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-3.5">
        <ShieldCheck className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1 text-sm text-slate-700 leading-relaxed">
          <h2 className="font-display text-base font-bold text-[#0B1E3B]">
            Privacidade (LGPD) e responsabilidade pedagógica
          </h2>
          <p>
            Quando você gera uma atividade com inteligência artificial, a plataforma envia apenas o perfil pedagógico anônimo necessário (como faixa escolar, estratégias e interesses) — nunca envia nome completo, CPF ou dados de contato. Todo material gerado deve ser revisado e validado por você antes do uso com o estudante.
          </p>
        </div>
      </section>
    </div>
  );
};
