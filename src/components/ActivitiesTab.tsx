import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Edit3,
  ExternalLink,
  EyeOff,
  Globe,
  Image as ImageIcon,
  ImageDown,
  Loader2,
  Minus,
  Plus,
  Printer,
  RefreshCw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Type as TypeIcon,
  UserCheck,
  Wand2,
} from 'lucide-react';
import { apiJson } from '../api';
import type {
  AccessibilityMode,
  ActivityExercise,
  ActivityKind,
  ImageStylePreference,
  LiteracyStage,
  PedagogicalActivity,
  PedagogicalDocument,
  Student,
  WebReferenceItem,
  WorksheetFontScale,
} from '../types';
import { exportActivityToA4Jpegs } from '../utils/a4CanvasExport';
import { ActivityVisualAid } from './ActivityVisualAid';
import { FieldHelpTip } from './FieldHelpTip';
import { GenerationProgress } from './GenerationProgress';

interface ActivitiesTabProps {
  student: Student;
  allStudents?: Student[];
  onSelectStudent?: (studentId: string) => void;
  documents: PedagogicalDocument[];
  activities: PedagogicalActivity[];
  isDemo: boolean;
  aiExternalEnabled: boolean;
  canToggleWorkspaceAi?: boolean;
  onEnableWorkspaceAi?: () => Promise<void> | void;
  initialKind?: ActivityKind;
  initialActivityId?: string | null;
  preselectedPeiObjective?: {
    docId: string;
    objectiveId: string;
    objectiveText: string;
    subject: string;
    bimester: string;
  } | null;
  onActivityCreated?: (activity: PedagogicalActivity) => void;
  onActivityUpdated?: (activity: PedagogicalActivity) => void;
  onRefreshStudent: () => void;
  onOpenFeedbackModal: (activity: PedagogicalActivity) => void;
}

const IMAGE_STYLE_OPTIONS: Array<{
  value: ImageStylePreference;
  label: string;
  description: string;
}> = [
  {
    value: 'automatico',
    label: 'Automático (recomendado)',
    description: 'Adequado à idade cronológica e ao perfil do estudante, priorizando imagens realistas e claras.',
  },
  {
    value: 'fotografias_realistas',
    label: 'Fotografias realistas',
    description: 'Fotos reais de objetos, animais, ambientes e situações do cotidiano com fundo neutro.',
  },
  {
    value: 'ilustracoes_realistas',
    label: 'Ilustrações realistas',
    description: 'Ilustrações didáticas semirrealistas no estilo de livro didático, sem infantilizar.',
  },
  {
    value: 'ilustracoes_simplificadas',
    label: 'Ilustrações simplificadas',
    description: 'Traço limpo, poucos elementos e alto contraste, respeitando a faixa etária do estudante.',
  },
  {
    value: 'pictogramas_caa',
    label: 'Pictogramas e comunicação alternativa',
    description: 'Símbolos visuais claros e diretos no padrão de Comunicação Alternativa e Aumentativa (CAA).',
  },
  {
    value: 'sem_imagens',
    label: 'Sem imagens',
    description: 'Folha A4 organizada somente com texto estruturado, sem geração de imagens.',
  },
];

const WIZARD_STEPS = [
  { step: 1, title: 'Estudante', subtitle: 'Seleção e perfil pedagógico' },
  { step: 2, title: 'Conteúdo', subtitle: 'Disciplina, tema e objetivo' },
  { step: 3, title: 'Acessibilidade', subtitle: 'Estratégias e estilo das imagens' },
  { step: 4, title: 'Revisão e geração', subtitle: 'Conferência final' },
] as const;

function toStudentCase(text: string, uppercase: boolean): string {
  return uppercase ? text.toUpperCase() : text;
}

function getImageStyleLabel(style?: ImageStylePreference): string {
  return IMAGE_STYLE_OPTIONS.find((o) => o.value === style)?.label || 'Automático (recomendado)';
}

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function formatConsultedDate(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function getSourceCategoryLabel(category: WebReferenceItem['sourceCategory']): string {
  if (category === 'oficial_legislacao') return 'Fonte oficial / legislação';
  if (category === 'instituicao_educacional') return 'Instituição educacional';
  return 'Referência educacional';
}

function formatBnccCurriculumDisplay(
  rawSkill: string | undefined,
  gradeLevel: string | undefined,
  subject: string | undefined,
  theme: string | undefined
): string {
  const clean = (rawSkill || '').trim();
  const stage = (gradeLevel || '').trim();
  const hasBnccRef = /\bBNCC\b|\((?:EI\d{2}|EF\d{2}|EM\d{2})[A-Z]{2,3}\d{2,3}/i.test(clean);

  if (clean && hasBnccRef) {
    const hasStageAlready = Boolean(stage && clean.toLowerCase().includes(stage.toLowerCase()));
    const hasThemeAlready = Boolean(
      theme && clean.toLowerCase().includes(theme.trim().toLowerCase().slice(0, 24))
    );
    const prefix = !/\bBNCC\b/i.test(clean)
      ? `BNCC${stage ? ` · ${stage}` : ''} — `
      : stage && !hasStageAlready
      ? `[${stage}] `
      : '';
    const suffix = theme && !hasThemeAlready && !/conte[uú]do:/i.test(clean) ? ` Conteúdo: ${theme}.` : '';
    return `${prefix}${clean}${suffix}`;
  }

  const stagePart = stage ? `BNCC · ${stage}` : 'BNCC';
  const subjectPart = subject ? `${subject}` : 'Componente curricular';
  const contentPart = clean || theme || 'Conteúdo da turma';
  return `${stagePart} — ${subjectPart}: ${contentPart}`;
}

function formatFriendlyError(rawMessage: string): string {
  const m = rawMessage || '';
  if (/403|PERMISSION_DENIED/i.test(m)) {
    return `${m} Como resolver: verifique se o uso de IA está autorizado neste espaço e se a chave configurada em Settings > Secrets tem permissão ativa.`;
  }
  if (/429|RESOURCE_EXHAUSTED|cota/i.test(m)) {
    return `${m} Como resolver: aguarde alguns segundos e tente novamente, ou desmarque a opção de IA na Etapa 4 para gerar no modo estruturado local.`;
  }
  if (/503|UNAVAILABLE|demanda|timeout/i.test(m)) {
    return `${m} Como resolver: aguarde cerca de 10 segundos e clique novamente em gerar — suas respostas do formulário continuam salvas.`;
  }
  return m || 'Não foi possível concluir esta ação agora. Verifique os campos preenchidos e tente novamente.';
}

export const ActivitiesTab: React.FC<ActivitiesTabProps> = ({
  student,
  allStudents = [],
  onSelectStudent,
  documents,
  activities,
  isDemo,
  aiExternalEnabled,
  canToggleWorkspaceAi = false,
  onEnableWorkspaceAi,
  initialKind = 'atividade',
  initialActivityId = null,
  preselectedPeiObjective,
  onActivityCreated,
  onActivityUpdated,
  onRefreshStudent,
  onOpenFeedbackModal,
}) => {
  const peiDocs = documents.filter((d) => d.docType === 'pei');
  const paeeDocs = documents.filter((d) => d.docType === 'paee');
  const previewRef = useRef<HTMLDivElement | null>(null);

  // Wizard State (4 guided steps, preserves all data between steps)
  const [wizardOpen, setWizardOpen] = useState(true);
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Form Fields
  const [kind, setKind] = useState<ActivityKind>(initialKind);
  const [subject, setSubject] = useState(preselectedPeiObjective?.subject || 'Matemática');
  const [theme, setTheme] = useState('');
  const [bimester, setBimester] = useState(preselectedPeiObjective?.bimester || '1º Bimestre');
  const [durationMinutes, setDurationMinutes] = useState(40);
  const [literacyStage, setLiteracyStage] = useState<LiteracyStage>(
    /inicial|não alfabetiz|nao alfabetiz/i.test(student.learningLevel) ? 'alfabetizacao_inicial' : 'alfabetizado'
  );
  const [accessibilityMode, setAccessibilityMode] = useState<AccessibilityMode>('padrao');
  const [imageStyle, setImageStyle] = useState<ImageStylePreference>('automatico');
  const [includeAnswerKey, setIncludeAnswerKey] = useState(false);
  const [classMaterialText, setClassMaterialText] = useState('');
  const [extraPedagogicalNotes, setExtraPedagogicalNotes] = useState('');
  const [showExtraNotesField, setShowExtraNotesField] = useState(false);
  const [peiDocId, setPeiDocId] = useState(preselectedPeiObjective?.docId || '');
  const [peiObjId, setPeiObjId] = useState(preselectedPeiObjective?.objectiveId || '');
  const [peiObjText, setPeiObjText] = useState(preselectedPeiObjective?.objectiveText || '');
  const [paeeSupportUsed, setPaeeSupportUsed] = useState('');
  const [useAi, setUseAi] = useState(aiExternalEnabled);
  const [searchWebReferences, setSearchWebReferences] = useState(false);
  const [searchingRefs, setSearchingRefs] = useState(false);
  const [previewWebRefs, setPreviewWebRefs] = useState<WebReferenceItem[]>([]);
  const [previewWebRefsCached, setPreviewWebRefsCached] = useState(false);
  const [previewWebRefsWarning, setPreviewWebRefsWarning] = useState('');

  // Preview, Editor & Refinement State
  const [selectedActivity, setSelectedActivity] = useState<PedagogicalActivity | null>(activities[0] || null);
  const [viewTab, setViewTab] = useState<'folha_a4' | 'visao_professor'>('folha_a4');
  const [isEditingContent, setIsEditingContent] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftAdaptedObjective, setDraftAdaptedObjective] = useState('');
  const [draftExercises, setDraftExercises] = useState<ActivityExercise[]>([]);
  const [worksheetFontScale, setWorksheetFontScale] = useState<WorksheetFontScale>('normal');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Per-exercise image replacement modal/drawer inline
  const [imageEditExIdx, setImageEditExIdx] = useState<number | null>(null);
  const [imageEditStyle, setImageEditStyle] = useState<ImageStylePreference>('automatico');
  const [imageEditPrompt, setImageEditPrompt] = useState('');
  const [imageEditAlt, setImageEditAlt] = useState('');

  // Status & Loading Indicators
  const [enablingAi, setEnablingAi] = useState(false);
  const [busy, setBusy] = useState(false);
  const [busyMessage, setBusyMessage] = useState('');
  const [refiningAction, setRefiningAction] = useState<string>('');
  const [scopeRedirectMsg, setScopeRedirectMsg] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [warningBanner, setWarningBanner] = useState('');

  useEffect(() => {
    setKind(initialKind);
  }, [initialKind]);

  useEffect(() => {
    setUseAi(aiExternalEnabled);
  }, [aiExternalEnabled]);

  useEffect(() => {
    const inferred: LiteracyStage = /inicial|não alfabetiz|nao alfabetiz/i.test(student.learningLevel)
      ? 'alfabetizacao_inicial'
      : 'alfabetizado';
    setLiteracyStage(inferred);
    if (/braille/i.test(student.accessibilityResources)) {
      setAccessibilityMode('braille');
    } else if (/libras/i.test(student.communicationModes)) {
      setAccessibilityMode('libras');
    } else if (/tátil|tatil|auditiv/i.test(student.accessibilityResources)) {
      setAccessibilityMode('tatil_auditivo');
    } else {
      setAccessibilityMode('padrao');
    }
  }, [student.id, student.learningLevel, student.accessibilityResources, student.communicationModes]);

  useEffect(() => {
    if (preselectedPeiObjective) {
      setPeiDocId(preselectedPeiObjective.docId);
      setPeiObjId(preselectedPeiObjective.objectiveId);
      setPeiObjText(preselectedPeiObjective.objectiveText);
      if (preselectedPeiObjective.subject) setSubject(preselectedPeiObjective.subject);
      if (preselectedPeiObjective.bimester) setBimester(preselectedPeiObjective.bimester);
      setWizardOpen(true);
      setCurrentStep(2);
    }
  }, [preselectedPeiObjective]);

  useEffect(() => {
    const firstPaeeSupport = paeeDocs[0]?.content.paeeSupports?.[0]?.supportType || '';
    setPaeeSupportUsed(firstPaeeSupport);
  }, [documents]);

  useEffect(() => {
    if (initialActivityId && activities.some((a) => a.id === initialActivityId)) {
      const target = activities.find((a) => a.id === initialActivityId) || null;
      if (target) {
        selectActivityForPreview(target);
        setWizardOpen(false);
        return;
      }
    }
    if (activities.length > 0 && (!selectedActivity || !activities.some((a) => a.id === selectedActivity.id))) {
      selectActivityForPreview(activities[0]);
    } else if (activities.length === 0) {
      setSelectedActivity(null);
    }
  }, [activities, initialActivityId]);

  const selectActivityForPreview = (act: PedagogicalActivity) => {
    setSelectedActivity(act);
    setDraftTitle(act.title);
    setDraftAdaptedObjective(act.content.adaptedObjective || '');
    setDraftExercises(JSON.parse(JSON.stringify(act.content.exercises || [])));
    setWorksheetFontScale(act.content.fontSizeScale || 'normal');
    setIsEditingContent(false);
    setHasUnsavedChanges(false);
    setImageEditExIdx(null);
    const warnings = [act.content.imageGenerationWarning, act.content.webReferenceNotice].filter(Boolean);
    setWarningBanner(warnings.join(' '));
  };

  const handlePickPeiObjective = () => {
    const doc = peiDocs.find((d) => d.id === peiDocId) || peiDocs[0];
    if (!doc || !doc.content.peiObjectives?.length) {
      setNotice(
        'Este estudante ainda não tem um PEI cadastrado com objetivos. Você pode escrever o objetivo de aprendizagem manualmente abaixo.'
      );
      return;
    }
    const obj = doc.content.peiObjectives.find((o) => o.id === peiObjId) || doc.content.peiObjectives[0];
    setPeiDocId(doc.id);
    setPeiObjId(obj.id);
    setPeiObjText(obj.adaptedObjective);
    if (obj.subject) setSubject(obj.subject);
    if (obj.bimester) setBimester(obj.bimester);
    setNotice('Objetivo do PEI carregado automaticamente na etapa de conteúdo.');
  };

  const handleNextStep = () => {
    setError('');
    if (currentStep === 2 && !theme.trim()) {
      setError('Preencha o tema ou conteúdo da turma para continuar para a próxima etapa.');
      return;
    }
    if (currentStep < 4) {
      setCurrentStep((s) => (s + 1) as 1 | 2 | 3 | 4);
    }
  };

  const handlePrevStep = () => {
    setError('');
    if (currentStep > 1) {
      setCurrentStep((s) => (s - 1) as 1 | 2 | 3 | 4);
    }
  };

  const runGeneration = async (overrides?: { theme?: string; subject?: string; kind?: ActivityKind }) => {
    const finalTheme = (overrides?.theme ?? theme).trim();
    const finalSubject = (overrides?.subject ?? subject).trim() || 'Geral';
    const finalKind = overrides?.kind ?? kind;

    if (!finalTheme) {
      setError('Informe o tema ou conteúdo atual da turma na Etapa 2 antes de gerar.');
      setCurrentStep(2);
      setWizardOpen(true);
      return;
    }

    setBusy(true);
    setBusyMessage(
      searchWebReferences && useAi
        ? 'Consultando referências educacionais oficiais e elaborando a proposta com IA...'
        : finalKind === 'atividade' && (imageStyle === 'fotografias_realistas' || imageStyle === 'automatico')
        ? 'Criando a atividade pedagógica e selecionando imagens reais adequadas à idade do estudante...'
        : useAi && finalKind === 'atividade' && imageStyle !== 'sem_imagens'
        ? 'Criando a atividade pedagógica e gerando imagens adequadas à idade do estudante...'
        : useAi
        ? 'Elaborando a proposta pedagógica com inteligência artificial...'
        : 'Montando proposta estruturada com base no perfil pedagógico...'
    );
    setError('');
    setNotice('');
    setWarningBanner('');
    setScopeRedirectMsg('');

    try {
      const endpoint = isDemo ? '/api/demo/activities/generate' : `/api/students/${student.id}/activities/generate`;
      const res = await apiJson<{
        activity: PedagogicalActivity;
        aiUsed?: boolean;
        imagesGenerated?: number;
        imageGenerationWarning?: string;
        webReferences?: WebReferenceItem[];
        webReferencesCached?: boolean;
        webReferenceWarning?: string;
      }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({
          studentId: student.id,
          kind: finalKind,
          subject: finalSubject,
          theme: finalTheme,
          bimester,
          schoolYear: student.schoolYear || '2026',
          durationMinutes,
          literacyStage,
          accessibilityMode,
          includeAnswerKey,
          classMaterialText,
          extraPedagogicalNotes,
          peiDocumentId: peiDocId || null,
          peiObjectiveId: peiObjId || null,
          peiObjectiveText: peiObjText,
          paeeSupportUsed,
          useAi,
          generateImages: useAi && finalKind === 'atividade' && imageStyle !== 'sem_imagens',
          imageStyle,
          searchWebReferences,
        }),
      });

      selectActivityForPreview(res.activity);
      setViewTab('folha_a4');
      setWizardOpen(false);
      onActivityCreated?.(res.activity);

      const combinedWarnings = [res.imageGenerationWarning, res.webReferenceWarning].filter(Boolean);
      if (combinedWarnings.length > 0) {
        setWarningBanner(combinedWarnings.join(' '));
      }

      const refsNote =
        res.webReferences && res.webReferences.length > 0
          ? ` Com apoio de ${res.webReferences.length} ${
              res.webReferences.length === 1 ? 'referência educacional consultada' : 'referências educacionais consultadas'
            }.`
          : '';

      setNotice(
        res.aiUsed
          ? res.imagesGenerated && res.imagesGenerated > 0
            ? `Atividade "${res.activity.title}" criada e salva no histórico com ${res.imagesGenerated} ${
                res.imagesGenerated === 1 ? 'imagem gerada' : 'imagens geradas'
              }!${refsNote} Revise abaixo antes de imprimir ou exportar.`
            : `Proposta "${res.activity.title}" criada e salva no histórico!${refsNote} Revise abaixo e use os botões rápidos para ajustar se desejar.`
          : `Proposta "${res.activity.title}" criada no modo estruturado local e salva no histórico!${refsNote}`
      );

      setTimeout(() => {
        previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      onRefreshStudent();
    } catch (err: any) {
      if (err?.data?.scopeRedirect) {
        setScopeRedirectMsg(err.data.scopeRedirect.message);
      } else {
        setError(formatFriendlyError(err?.message || 'Erro ao gerar proposta.'));
      }
    } finally {
      setBusy(false);
      setBusyMessage('');
    }
  };

  const handlePreviewWebReferences = async () => {
    const cleanTheme = theme.trim();
    if (!cleanTheme) {
      setError('Preencha o conteúdo ou tema da aula na Etapa 2 antes de consultar referências.');
      return;
    }
    setSearchingRefs(true);
    setPreviewWebRefsWarning('');
    setError('');
    try {
      const endpoint = isDemo ? '/api/demo/references/search' : '/api/references/search';
      const res = await apiJson<{
        ok: boolean;
        references: WebReferenceItem[];
        cached: boolean;
        warning?: string | null;
      }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({ subject, theme: cleanTheme }),
      });
      setPreviewWebRefs(res.references || []);
      setPreviewWebRefsCached(Boolean(res.cached));
      if (!res.ok || res.warning) {
        setPreviewWebRefsWarning(
          res.warning || 'Não foi possível buscar referências agora. Você pode gerar normalmente sem referências externas.'
        );
      }
    } catch (err: any) {
      setPreviewWebRefs([]);
      setPreviewWebRefsWarning(
        err?.message ||
          'Não foi possível buscar referências agora. Você pode continuar a geração normalmente sem referências externas.'
      );
    } finally {
      setSearchingRefs(false);
    }
  };

  const handleSaveToHistory = async (
    customTitle?: string,
    customContent?: PedagogicalActivity['content'],
    customSuccessMsg?: string
  ) => {
    if (!selectedActivity) return;
    setBusy(true);
    setBusyMessage('Salvando alterações no histórico do estudante...');
    setError('');
    try {
      const updatedContent: PedagogicalActivity['content'] = customContent || {
        ...selectedActivity.content,
        adaptedObjective: draftAdaptedObjective || selectedActivity.content.adaptedObjective,
        fontSizeScale: worksheetFontScale,
        exercises: selectedActivity.kind === 'atividade' ? draftExercises : selectedActivity.content.exercises,
      };
      const endpoint = isDemo
        ? `/api/demo/activities/${selectedActivity.id}`
        : `/api/activities/${selectedActivity.id}`;
      const res = await apiJson<{ activity: PedagogicalActivity }>(endpoint, {
        method: 'PUT',
        body: JSON.stringify({
          title: (customTitle ?? draftTitle) || selectedActivity.title,
          content: updatedContent,
        }),
      });
      selectActivityForPreview(res.activity);
      onActivityUpdated?.(res.activity);
      setNotice(
        customSuccessMsg ||
          `Alterações salvas com sucesso no histórico do estudante (versão v${res.activity.versionNumber}).`
      );
      onRefreshStudent();
    } catch (err: any) {
      setError(formatFriendlyError(err?.message || 'Não foi possível salvar as alterações.'));
    } finally {
      setBusy(false);
      setBusyMessage('');
    }
  };

  const handleQuickRefine = async (
    action: 'simplificar_instrucoes' | 'reduzir_dificuldade' | 'aumentar_dificuldade' | 'reduzir_elementos_visuais'
  ) => {
    if (!selectedActivity) return;
    const labels: Record<typeof action, string> = {
      simplificar_instrucoes: 'Simplificando instruções da atividade...',
      reduzir_dificuldade: 'Ajustando para nível mais acessível...',
      aumentar_dificuldade: 'Aprofundando o desafio pedagógico...',
      reduzir_elementos_visuais: 'Reduzindo elementos visuais na folha...',
    };
    setRefiningAction(action);
    setBusyMessage(labels[action]);
    setError('');
    setNotice('');
    try {
      const endpoint = isDemo
        ? `/api/demo/activities/${selectedActivity.id}/refine`
        : `/api/activities/${selectedActivity.id}/refine`;
      const res = await apiJson<{ activity: PedagogicalActivity; summary: string }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({ action, useAi }),
      });
      selectActivityForPreview(res.activity);
      onActivityUpdated?.(res.activity);
      setNotice(`${res.summary} (salvo na versão v${res.activity.versionNumber}).`);
      onRefreshStudent();
    } catch (err: any) {
      setError(formatFriendlyError(err?.message || 'Não foi possível aplicar este ajuste pontual.'));
    } finally {
      setRefiningAction('');
      setBusyMessage('');
    }
  };

  const handleOpenImageEditor = (exIdx: number, ex: ActivityExercise) => {
    setImageEditExIdx(exIdx);
    setImageEditStyle(ex.visualAidSpec?.imageStyleUsed || selectedActivity?.content.imageStylePreference || 'automatico');
    setImageEditPrompt(ex.visualAidSpec?.imagePrompt || `${selectedActivity?.subject || ''}: ${ex.title}`);
    setImageEditAlt(ex.visualAidSpec?.altText || ex.visualAidSpec?.caption || ex.title);
  };

  const handleApplyImageChange = async (exIdx: number) => {
    if (!selectedActivity) return;
    setRefiningAction(`imagem_${exIdx}`);
    setBusyMessage(
      imageEditStyle === 'sem_imagens'
        ? 'Removendo imagem deste exercício...'
        : 'Gerando nova imagem para este exercício...'
    );
    setError('');
    setNotice('');
    try {
      const endpoint = isDemo
        ? `/api/demo/activities/${selectedActivity.id}/refine`
        : `/api/activities/${selectedActivity.id}/refine`;
      const res = await apiJson<{ activity: PedagogicalActivity; summary: string }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({
          action: 'alterar_imagem',
          exerciseIndex: exIdx,
          imageStyle: imageEditStyle,
          customPrompt: imageEditPrompt,
          altText: imageEditAlt,
        }),
      });
      selectActivityForPreview(res.activity);
      onActivityUpdated?.(res.activity);
      setNotice(`${res.summary} (versão v${res.activity.versionNumber}).`);
      onRefreshStudent();
    } catch (err: any) {
      setError(formatFriendlyError(err?.message || 'Não foi possível alterar a imagem deste exercício.'));
    } finally {
      setRefiningAction('');
      setBusyMessage('');
    }
  };

  const handleFontScaleChange = (nextScale: WorksheetFontScale) => {
    setWorksheetFontScale(nextScale);
    if (selectedActivity) {
      const updated: PedagogicalActivity = {
        ...selectedActivity,
        content: {
          ...selectedActivity.content,
          fontSizeScale: nextScale,
        },
      };
      setSelectedActivity(updated);
      setHasUnsavedChanges(true);
    }
  };

  const handleExportJpeg = async () => {
    if (!selectedActivity) return;
    try {
      await exportActivityToA4Jpegs(
        {
          ...selectedActivity,
          content: { ...selectedActivity.content, fontSizeScale: worksheetFontScale },
        },
        includeAnswerKey
      );
      setNotice('Arquivo JPEG (A4) exportado! Verifique a pasta de downloads do seu dispositivo.');
    } catch {
      setError('Não foi possível exportar a imagem A4 agora. Tente novamente ou use o botão Imprimir.');
    }
  };

  const fontClasses =
    worksheetFontScale === 'ampliado'
      ? { title: 'text-2xl sm:text-3xl', exTitle: 'text-xl', body: 'text-xl leading-relaxed', item: 'text-lg' }
      : worksheetFontScale === 'grande'
      ? { title: 'text-2xl', exTitle: 'text-lg', body: 'text-lg leading-relaxed', item: 'text-base' }
      : { title: 'text-xl', exTitle: 'text-base', body: 'text-base leading-relaxed', item: 'text-sm' };

  const studentListForPicker = allStudents.length > 0 ? allStudents : [student];

  return (
    <div className="space-y-6">
      {/* Top Action Header for Wizard Toggle */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-5">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0B1E3B]">
            Criar e revisar atividades acessíveis e planos de aula
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Processo guiado em 4 etapas simples. Você pode revisar, editar e ajustar cada detalhe antes de imprimir.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setWizardOpen((v) => !v);
            if (!wizardOpen) setCurrentStep(1);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2B7DE9] hover:bg-[#1D6AD4] text-white text-sm font-semibold min-h-[44px] shrink-0 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>{wizardOpen ? 'Ocultar formulário guiado' : 'Nova atividade ou plano'}</span>
        </button>
      </div>

      {/* Live Status / Confirmation / Error Alerts */}
      {busyMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print p-4 rounded-xl border border-[#2B7DE9] bg-[#F2F7FF] text-[#0B1E3B] flex items-center gap-3 text-sm font-medium"
        >
          <Loader2 className="w-5 h-5 text-[#2B7DE9] animate-spin shrink-0" aria-hidden="true" />
          <span>{busyMessage}</span>
        </div>
      )}
      {scopeRedirectMsg && (
        <div role="alert" className="no-print p-4 rounded-xl border border-[#F59E0B] bg-[#FEF3C7] text-sm text-[#78350F] flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{scopeRedirectMsg}</span>
        </div>
      )}
      {error && (
        <div role="alert" className="no-print p-4 rounded-xl border border-red-300 bg-red-50 text-sm text-red-900 flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="no-print p-4 rounded-xl border border-emerald-300 bg-emerald-50 text-sm text-emerald-950 flex items-start gap-2.5"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}
      {warningBanner && (
        <div
          role="status"
          className="no-print p-4 rounded-xl border border-[#F59E0B] bg-[#FEF3C7] text-sm text-[#78350F] flex items-start gap-2.5"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{warningBanner}</span>
        </div>
      )}

      {/* ==================== 4-STEP GUIDED WIZARD ==================== */}
      {wizardOpen && (
        <section
          aria-label="Assistente guiado em 4 etapas para criar atividade acessível"
          className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-6 no-print"
        >
          {/* Step Progress Indicator */}
          <nav aria-label="Progresso das etapas">
            <ol className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {WIZARD_STEPS.map((st) => {
                const isActive = currentStep === st.step;
                const isDone = currentStep > st.step;
                return (
                  <li key={st.step}>
                    <button
                      type="button"
                      onClick={() => {
                        if (st.step <= currentStep || (st.step === 2 && currentStep === 1)) {
                          setError('');
                          setCurrentStep(st.step);
                        }
                      }}
                      aria-current={isActive ? 'step' : undefined}
                      className={`w-full text-left p-3 rounded-xl border transition-colors min-h-[60px] flex items-center gap-3 cursor-pointer ${
                        isActive
                          ? 'border-[#2B7DE9] bg-[#F2F7FF]'
                          : isDone
                          ? 'border-emerald-300 bg-emerald-50/50'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 tabular-nums ${
                          isActive
                            ? 'bg-[#2B7DE9] text-white'
                            : isDone
                            ? 'bg-emerald-700 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {isDone ? <Check className="w-4 h-4" aria-hidden="true" /> : st.step}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-[#0B1E3B] truncate">
                          Etapa {st.step} · {st.title}
                        </span>
                        <span className="block text-xs text-slate-600 truncate">{st.subtitle}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          {/* STEP 1: Student selection & automatic pedagogical profile recovery */}
          {currentStep === 1 && (
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0B1E3B]">
                  Etapa 1 — Para qual estudante vamos preparar o material?
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Ao escolher o estudante, carregamos automaticamente o perfil pedagógico, o PEI e o PAEE já cadastrados para você não precisar digitar tudo de novo.
                </p>
              </div>

              <div>
                <label htmlFor="wizard-student-select" className="block text-sm font-semibold text-[#0B1E3B] mb-1.5">
                  Estudante selecionado
                </label>
                <select
                  id="wizard-student-select"
                  value={student.id}
                  onChange={(e) => onSelectStudent?.(e.target.value)}
                  className="w-full max-w-xl px-4 py-3 rounded-xl border border-slate-300 text-base bg-white text-[#0B1E3B] font-medium min-h-[48px]"
                >
                  {studentListForPicker.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.displayName} {st.gradeLevel ? `— ${st.gradeLevel}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Automatic Pedagogical Profile Recovery Summary */}
              <div className="bg-[#F6F8FB] border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0B1E3B]">
                  <UserCheck className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>Informações pedagógicas recuperadas automaticamente</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-700">
                  <div>
                    <strong className="text-[#0B1E3B]">Ano/Série e turma:</strong>{' '}
                    {[student.gradeLevel, student.classroom].filter(Boolean).join(' · ') || 'Não informado'}
                  </div>
                  <div>
                    <strong className="text-[#0B1E3B]">Leitura e aprendizagem:</strong>{' '}
                    {student.learningLevel || 'Ainda não detalhado'}
                  </div>
                  <div>
                    <strong className="text-[#0B1E3B]">Comunicação:</strong>{' '}
                    {student.communicationModes || 'Oral / escrita padrão'}
                  </div>
                  <div>
                    <strong className="text-[#0B1E3B]">Interesses registrados:</strong>{' '}
                    {student.interests || 'Cotidiano escolar'}
                  </div>
                  <div>
                    <strong className="text-[#0B1E3B]">Estratégias que funcionam:</strong>{' '}
                    {student.workingStrategies || 'Comandos objetivos em etapas'}
                  </div>
                  <div>
                    <strong className="text-[#0B1E3B]">Documentos vinculados:</strong>{' '}
                    {peiDocs.length > 0 ? `${peiDocs.length} PEI` : 'Sem PEI'} ·{' '}
                    {paeeDocs.length > 0 ? `${paeeDocs.length} PAEE` : 'Sem PAEE'}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setShowExtraNotesField((v) => !v)}
                    className="text-sm font-semibold text-[#2B7DE9] hover:underline cursor-pointer"
                  >
                    {showExtraNotesField
                      ? 'Ocultar observação complementar'
                      : '+ Quero complementar alguma informação só para esta atividade (opcional)'}
                  </button>
                  {showExtraNotesField && (
                    <div className="mt-3">
                      <label htmlFor="wizard-extra-notes" className="block text-xs font-semibold text-slate-700 mb-1">
                        Observação complementar do(a) professor(a) para esta aula
                      </label>
                      <textarea
                        id="wizard-extra-notes"
                        rows={2}
                        value={extraPedagogicalNotes}
                        onChange={(e) => setExtraPedagogicalNotes(e.target.value)}
                        placeholder="Ex.: Hoje o estudante está mais cansado, preferir respostas curtas de seleção; gosta de futebol e música."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Subject, content & learning objective */}
          {currentStep === 2 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B1E3B]">
                    Etapa 2 — O que a turma está estudando agora?
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Informe a disciplina e o tema da aula. A atividade respeita o conteúdo da turma e a faixa etária de {student.displayName}.
                  </p>
                </div>
                {peiDocs.length > 0 && (
                  <button
                    type="button"
                    onClick={handlePickPeiObjective}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#2B7DE9] bg-[#F2F7FF] text-[#0B1E3B] text-sm font-semibold hover:bg-[#E6F0FD] min-h-[44px] cursor-pointer"
                  >
                    Carregar objetivo do PEI
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="wizard-kind" className="block text-sm font-semibold text-[#0B1E3B] mb-1.5">
                    Tipo de material
                  </label>
                  <select
                    id="wizard-kind"
                    value={kind}
                    onChange={(e) => setKind(e.target.value as ActivityKind)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm bg-white min-h-[46px]"
                  >
                    <option value="atividade">Atividade adaptada (Folha A4 pronta para imprimir)</option>
                    <option value="plano_de_aula">Plano de aula inclusivo (DUA)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="wizard-subject" className="block text-sm font-semibold text-[#0B1E3B] mb-1.5">
                    Componente curricular (disciplina)
                  </label>
                  <input
                    id="wizard-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Ex.: Ciências, Matemática, Língua Portuguesa, História..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm min-h-[46px]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="wizard-theme" className="block text-sm font-semibold text-[#0B1E3B] mb-1.5">
                  Conteúdo ou tema da aula <span className="text-red-700">*</span>
                  <FieldHelpTip
                    label="Conteúdo ou tema da aula"
                    explanation="Escreva o mesmo assunto que o restante da turma está estudando hoje. Por exemplo: Animais vertebrados e invertebrados, Frações no dia a dia, Leitura de bilhetes ou Sistema Solar."
                  />
                </label>
                <input
                  id="wizard-theme"
                  type="text"
                  required
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  placeholder="Ex.: Animais vertebrados e invertebrados / Problemas de adição no mercado"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base min-h-[48px]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label htmlFor="wizard-objective" className="block text-sm font-semibold text-[#0B1E3B] mb-1.5">
                    Objetivo de aprendizagem (opcional ou do PEI)
                    <FieldHelpTip
                      label="Objetivo de aprendizagem"
                      explanation="Se o estudante já tiver PEI cadastrado, você pode carregar o objetivo automaticamente. Caso deixe vazio, a plataforma cria um objetivo alinhado ao tema da turma."
                    />
                  </label>
                  <input
                    id="wizard-objective"
                    type="text"
                    value={peiObjText}
                    onChange={(e) => setPeiObjText(e.target.value)}
                    placeholder="Ex.: Identificar características de vertebrados e invertebrados em exemplos reais"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm min-h-[46px]"
                  />
                </div>
                <div>
                  <label htmlFor="wizard-duration" className="block text-sm font-semibold text-[#0B1E3B] mb-1.5">
                    Tempo previsto (minutos)
                  </label>
                  <input
                    id="wizard-duration"
                    type="number"
                    min={10}
                    max={50}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm tabular-nums min-h-[46px]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="wizard-class-material" className="block text-sm font-semibold text-[#0B1E3B] mb-1.5">
                  Texto ou exercício da turma para adaptar (opcional)
                </label>
                <textarea
                  id="wizard-class-material"
                  rows={2}
                  value={classMaterialText}
                  onChange={(e) => setClassMaterialText(e.target.value)}
                  placeholder="Se quiser, cole aqui um trecho do livro didático ou enunciado que você já usa com a turma."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
          )}

          {/* STEP 3: Accessibility needs, strategies & Image Style */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0B1E3B]">
                  Etapa 3 — Acessibilidade, estratégias e estilo das imagens
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Os campos já foram pré-configurados conforme o perfil de {student.displayName}. Ajuste o que precisar.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="wizard-literacy" className="block text-sm font-semibold text-[#0B1E3B] mb-1.5">
                    Nível de leitura e escrita
                    <FieldHelpTip
                      label="Nível de leitura e escrita"
                      explanation="Na opção 'Alfabetização inicial / não alfabetizado', a folha A4 é formatada automaticamente em CAIXA ALTA com até 2 propostas visuais diretas, sempre respeitando a idade do estudante."
                    />
                  </label>
                  <select
                    id="wizard-literacy"
                    value={literacyStage}
                    onChange={(e) => setLiteracyStage(e.target.value as LiteracyStage)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm bg-white min-h-[46px]"
                  >
                    <option value="alfabetizado">Alfabetizado (2 a 4 exercícios objetivos)</option>
                    <option value="alfabetizacao_inicial">
                      Alfabetização inicial / não alfabetizado (CAIXA ALTA · até 2 exercícios)
                    </option>
                  </select>
                </div>

                <div>
                  <label htmlFor="wizard-accessibility" className="block text-sm font-semibold text-[#0B1E3B] mb-1.5">
                    Recurso de acessibilidade (DUA)
                  </label>
                  <select
                    id="wizard-accessibility"
                    value={accessibilityMode}
                    onChange={(e) => setAccessibilityMode(e.target.value as AccessibilityMode)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm bg-white min-h-[46px]"
                  >
                    <option value="padrao">Padrão (Folha A4 clara e estruturada)</option>
                    <option value="tatil_auditivo">Acesso tátil e auditivo</option>
                    <option value="braille">Braille (texto-base na grafia brasileira)</option>
                    <option value="libras">Libras (estrutura linguística visual-espacial)</option>
                  </select>
                </div>
              </div>

              {/* Image Style Selection (Section 7) */}
              {kind === 'atividade' && (
                <fieldset className="space-y-3">
                  <legend className="text-sm font-bold text-[#0B1E3B] flex items-center">
                    <span>Estilo das imagens</span>
                    <FieldHelpTip
                      label="Estilo das imagens"
                      explanation="A opção 'Automático' escolhe imagens realistas e respeitosas à idade do estudante (sem infantilizar adolescentes ou adultos). Você também pode escolher fotografias reais, pictogramas de comunicação alternativa ou gerar sem imagens."
                    />
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {IMAGE_STYLE_OPTIONS.map((opt) => {
                      const selected = imageStyle === opt.value;
                      return (
                        <label
                          key={opt.value}
                          className={`p-4 rounded-xl border transition-colors cursor-pointer flex items-start gap-3 ${
                            selected
                              ? 'border-[#2B7DE9] bg-[#F2F7FF]'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <input
                            type="radio"
                            name="imageStyle"
                            value={opt.value}
                            checked={selected}
                            onChange={() => setImageStyle(opt.value)}
                            className="mt-1 shrink-0"
                          />
                          <span className="space-y-1">
                            <span className="block text-sm font-bold text-[#0B1E3B]">{opt.label}</span>
                            <span className="block text-xs text-slate-600 leading-relaxed">{opt.description}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <div>
                  <label htmlFor="wizard-paee-support" className="block text-sm font-semibold text-[#0B1E3B] mb-1.5">
                    Apoio pedagógico / PAEE (opcional)
                  </label>
                  <input
                    id="wizard-paee-support"
                    type="text"
                    value={paeeSupportUsed}
                    onChange={(e) => setPaeeSupportUsed(e.target.value)}
                    placeholder="Ex.: Enunciados curtos, apoio visual ou prancha de comunicação"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm min-h-[46px]"
                  />
                </div>
                <div className="pt-2 md:pt-6">
                  <label className="inline-flex items-center gap-3 text-sm font-medium text-[#0B1E3B] cursor-pointer min-h-[44px]">
                    <input
                      type="checkbox"
                      checked={includeAnswerKey}
                      onChange={(e) => setIncludeAnswerKey(e.target.checked)}
                      className="w-4 h-4"
                    />
                    Incluir folha de gabarito separada (uso do professor)
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Review & Generate */}
          {currentStep === 4 && (
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0B1E3B]">
                  Etapa 4 — Revise as escolhas e gere a atividade
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Confira o resumo abaixo. Após gerar, você poderá editar qualquer texto, alterar imagens e ajustar o tamanho da fonte.
                </p>
              </div>

              <div className="bg-[#F6F8FB] border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
                <div>
                  <span className="block text-xs text-slate-500">Estudante</span>
                  <strong className="text-[#0B1E3B]">{student.displayName}</strong>
                  {student.gradeLevel && <span className="text-slate-600"> · {student.gradeLevel}</span>}
                </div>
                <div>
                  <span className="block text-xs text-slate-500">Tipo e disciplina</span>
                  <strong className="text-[#0B1E3B]">
                    {kind === 'atividade' ? 'Atividade adaptada (A4)' : 'Plano de aula inclusivo (DUA)'} · {subject}
                  </strong>
                </div>
                <div className="sm:col-span-2">
                  <span className="block text-xs text-slate-500">Conteúdo / tema</span>
                  <strong className="text-[#0B1E3B]">{theme}</strong>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">Perfil de leitura e acessibilidade</span>
                  <strong className="text-[#0B1E3B]">
                    {literacyStage === 'alfabetizacao_inicial' ? 'CAIXA ALTA (até 2 exercícios)' : 'Alfabetizado (até 4 exercícios)'} · {accessibilityMode}
                  </strong>
                </div>
                {kind === 'atividade' && (
                  <div>
                    <span className="block text-xs text-slate-500">Estilo das imagens</span>
                    <strong className="text-[#0B1E3B]">{getImageStyleLabel(imageStyle)}</strong>
                  </div>
                )}
              </div>

              {/* AI Toggle & LGPD Assurance */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex items-center gap-3 text-sm font-medium text-[#0B1E3B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useAi}
                      disabled={!aiExternalEnabled}
                      onChange={(e) => setUseAi(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <span>
                      {aiExternalEnabled
                        ? 'Gerar com Inteligência Artificial (personalizada e com respeito à faixa etária)'
                        : 'Geração com IA desativada neste espaço (usará modelo estruturado local)'}
                    </span>
                  </label>
                  {!aiExternalEnabled && canToggleWorkspaceAi && onEnableWorkspaceAi && (
                    <button
                      type="button"
                      disabled={enablingAi}
                      onClick={async () => {
                        setEnablingAi(true);
                        setError('');
                        try {
                          await onEnableWorkspaceAi();
                          setUseAi(true);
                          setNotice('Uso de inteligência artificial ativado para este espaço.');
                        } catch (err: any) {
                          setError(formatFriendlyError(err?.message || 'Não foi possível ativar a IA.'));
                        } finally {
                          setEnablingAi(false);
                        }
                      }}
                      className="px-4 py-2 rounded-lg border border-[#2B7DE9] bg-[#F2F7FF] text-[#0B1E3B] text-xs font-semibold hover:bg-[#E6F0FD] min-h-[40px] cursor-pointer disabled:opacity-60"
                    >
                      {enablingAi ? 'Ativando...' : 'Ativar IA neste espaço'}
                    </button>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex items-center gap-3 text-sm font-medium text-[#0B1E3B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={searchWebReferences}
                        onChange={(e) => {
                          setSearchWebReferences(e.target.checked);
                          if (!e.target.checked) {
                            setPreviewWebRefs([]);
                            setPreviewWebRefsWarning('');
                          }
                        }}
                        className="w-4 h-4"
                      />
                      <span className="inline-flex items-center gap-1.5">
                        <Globe className="w-4 h-4 text-[#2B7DE9]" aria-hidden="true" />
                        <span>Buscar referências na internet</span>
                        <FieldHelpTip
                          label="Buscar referências na internet"
                          explanation="Opcional e desativada por padrão. Consulta até 3 fontes educacionais brasileiras atualizadas (priorizando órgãos oficiais, legislação de educação inclusiva e instituições de ensino), sem reutilizar dados em cache. Envia somente o tema pedagógico — nunca nomes, diagnósticos ou dados pessoais do estudante."
                        />
                      </span>
                    </label>

                    {searchWebReferences && (
                      <button
                        type="button"
                        disabled={searchingRefs || busy || !theme.trim()}
                        onClick={handlePreviewWebReferences}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-[#F6F8FB] hover:border-[#2B7DE9] text-xs font-semibold text-[#0B1E3B] min-h-[38px] cursor-pointer disabled:opacity-50"
                      >
                        {searchingRefs ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Globe className="w-3.5 h-3.5 text-[#2B7DE9]" aria-hidden="true" />
                        )}
                        {searchingRefs ? 'Buscando fontes...' : 'Consultar referências agora'}
                      </button>
                    )}
                  </div>

                  {searchWebReferences && (
                    <div className="p-3.5 rounded-xl bg-[#F6F8FB] border border-slate-200 space-y-2.5 text-xs text-slate-700">
                      <p>
                        Prioriza fontes oficiais, legislação da educação especial e inclusiva no Brasil e instituições educacionais (até 3 resultados consultados em tempo real, sem cache). Se a busca falhar, a geração continua normalmente sem referências externas.
                      </p>
                      {previewWebRefsWarning && (
                        <div
                          role="status"
                          className="p-3 rounded-lg border border-[#F59E0B] bg-[#FEF3C7] text-[#78350F] flex items-start gap-2"
                        >
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{previewWebRefsWarning}</span>
                        </div>
                      )}
                      {previewWebRefs.length > 0 && (
                        <div className="space-y-2">
                          <p className="font-semibold text-[#0B1E3B]">
                            Fontes encontradas para apoiar a geração ({previewWebRefs.length}):
                          </p>
                          <ul className="space-y-1.5">
                            {previewWebRefs.map((ref, idx) => (
                              <li key={`${ref.url}_${idx}`} className="p-2.5 rounded-lg bg-white border border-slate-200">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-semibold text-[#0B1E3B]">{ref.title}</span>
                                  <span className="text-[11px] text-slate-500">
                                    {getSourceCategoryLabel(ref.sourceCategory)} · Consultado em {formatConsultedDate(ref.consultedAt)}
                                  </span>
                                </div>
                                {isSafeHttpUrl(ref.url) && (
                                  <a
                                    href={ref.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[#2B7DE9] hover:underline break-all mt-0.5"
                                  >
                                    <span>{ref.url}</span>
                                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                                  </a>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <p className="text-xs text-slate-600 flex items-start gap-2 pt-2 border-t border-slate-100">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong>Proteção de dados (LGPD):</strong> apenas o perfil pedagógico anônimo é enviado à IA — e, quando a busca na internet está marcada, apenas o tema pedagógico é consultado, sem nomes, diagnósticos ou dados pessoais do estudante. Todo material gerado permite revisão completa por você.
                  </span>
                </p>
              </div>
            </div>
          )}

          {/* Wizard Navigation Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={handlePrevStep}
              disabled={currentStep === 1 || busy}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#0B1E3B] text-sm font-semibold min-h-[48px] disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Voltar
            </button>

            <span className="text-xs text-slate-500 tabular-nums">Etapa {currentStep} de 4</span>

            {currentStep < 4 ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B1E3B] hover:bg-[#132D54] text-white text-sm font-semibold min-h-[48px] cursor-pointer"
              >
                Avançar
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => runGeneration()}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#2B7DE9] hover:bg-[#1D6AD4] text-white font-display text-sm font-bold min-h-[48px] disabled:opacity-60 cursor-pointer"
              >
                {busy ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {busy
                    ? 'Gerando atividade...'
                    : kind === 'atividade'
                    ? 'Gerar atividade acessível'
                    : 'Gerar plano de aula inclusivo'}
                </span>
              </button>
            )}
          </div>
          {busy && useAi && (
            <GenerationProgress withImages={kind === 'atividade' && imageStyle !== 'sem_imagens'} />
          )}
        </section>
      )}

      {/* ==================== HISTORY LIST + INTERACTIVE PREVIEW ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Saved History Column */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 no-print h-fit">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="font-display text-base font-bold text-[#0B1E3B]">
              Histórico de {student.displayName}
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">{activities.length}</span>
          </div>

          {activities.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center leading-relaxed">
              Nenhuma atividade ou plano gerado para este estudante ainda. Use o passo a passo acima para criar o primeiro.
            </p>
          ) : (
            <ul className="space-y-2">
              {activities.map((act) => {
                const isSelected = selectedActivity?.id === act.id;
                return (
                  <li key={act.id}>
                    <button
                      type="button"
                      onClick={() => selectActivityForPreview(act)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#2B7DE9] bg-[#F2F7FF]'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex justify-between items-center text-xs text-slate-500 mb-1">
                        <span className="font-semibold text-[#0B1E3B]">
                          {act.kind === 'atividade' ? 'Atividade A4' : 'Plano de Aula'}
                        </span>
                        <span className="font-mono tabular-nums">v{act.versionNumber}</span>
                      </div>
                      <p className="text-sm font-bold text-[#0B1E3B] leading-snug">{act.title}</p>
                      <p className="text-xs text-slate-600 mt-1">
                        {act.subject} · {act.durationMinutes} min
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Interactive Preview & Refinement Column */}
        <div ref={previewRef} className="lg:col-span-8 scroll-mt-6 space-y-4">
          {!selectedActivity ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-600 text-sm space-y-2">
              <p className="font-display text-base font-bold text-[#0B1E3B]">Pré-visualização da atividade</p>
              <p>Gere uma nova atividade acima ou selecione um item salvo no histórico para visualizar, editar e exportar.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Primary Preview Toolbar */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4 no-print">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* View Switcher */}
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl" role="tablist" aria-label="Visualização da proposta">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewTab === 'folha_a4'}
                      onClick={() => setViewTab('folha_a4')}
                      className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg min-h-[38px] cursor-pointer ${
                        viewTab === 'folha_a4' ? 'bg-white text-[#0B1E3B] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Folha do estudante (A4)
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewTab === 'visao_professor'}
                      onClick={() => setViewTab('visao_professor')}
                      className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg min-h-[38px] cursor-pointer ${
                        viewTab === 'visao_professor' ? 'bg-white text-[#0B1E3B] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Orientações ao professor
                    </button>
                  </div>

                  {/* Export & Save Primary Actions */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (isEditingContent || hasUnsavedChanges) {
                          handleSaveToHistory();
                        } else {
                          setIsEditingContent(true);
                        }
                      }}
                      disabled={busy}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold min-h-[40px] cursor-pointer ${
                        isEditingContent || hasUnsavedChanges
                          ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                          : 'border border-slate-300 bg-white text-[#0B1E3B] hover:border-[#2B7DE9]'
                      }`}
                    >
                      {isEditingContent || hasUnsavedChanges ? (
                        <>
                          <Save className="w-4 h-4" aria-hidden="true" />
                          Salvar no histórico
                        </>
                      ) : (
                        <>
                          <Edit3 className="w-4 h-4" aria-hidden="true" />
                          Editar conteúdo
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#0B1E3B] hover:border-[#2B7DE9] min-h-[40px] cursor-pointer"
                    >
                      <Printer className="w-4 h-4" aria-hidden="true" />
                      Imprimir
                    </button>

                    <a
                      href={
                        isDemo
                          ? `/api/demo/activities/${selectedActivity.id}/docx?gabarito=${includeAnswerKey ? '1' : '0'}`
                          : `/api/activities/${selectedActivity.id}/docx?gabarito=${includeAnswerKey ? '1' : '0'}`
                      }
                      onClick={() => setNotice('Download do arquivo Word (.docx) iniciado.')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#0B1E3B] hover:border-[#2B7DE9] min-h-[40px]"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      Baixar DOCX
                    </a>

                    {selectedActivity.kind === 'atividade' && (
                      <button
                        type="button"
                        onClick={handleExportJpeg}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#0B1E3B] hover:border-[#2B7DE9] min-h-[40px] cursor-pointer"
                      >
                        <ImageDown className="w-4 h-4" aria-hidden="true" />
                        JPEG (A4)
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onOpenFeedbackModal(selectedActivity)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B1E3B] hover:bg-[#132D54] text-white text-xs font-semibold min-h-[40px] cursor-pointer"
                    >
                      <ClipboardCheck className="w-4 h-4 text-[#FACC15]" aria-hidden="true" />
                      Registrar como foi
                    </button>
                  </div>
                </div>

                {/* Section 8: Quick Surgical Refinements (without regenerating everything) */}
                {selectedActivity.kind === 'atividade' && !selectedActivity.content.worksheetImageUrl && (
                  <div className="pt-3 border-t border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0B1E3B] inline-flex items-center gap-1.5">
                        <SlidersHorizontal className="w-3.5 h-3.5 text-[#2B7DE9]" aria-hidden="true" />
                        Ajustes rápidos (sem precisar refazer toda a atividade)
                      </span>

                      {/* Worksheet Font Size Control */}
                      <div className="flex items-center gap-1.5" role="group" aria-label="Tamanho da fonte na folha A4">
                        <TypeIcon className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                        <span className="text-xs text-slate-600">Fonte:</span>
                        {(
                          [
                            ['normal', 'Normal'],
                            ['grande', 'Grande'],
                            ['ampliado', 'Ampliada'],
                          ] as [WorksheetFontScale, string][]
                        ).map(([scale, label]) => (
                          <button
                            key={scale}
                            type="button"
                            onClick={() => handleFontScaleChange(scale)}
                            aria-pressed={worksheetFontScale === scale}
                            className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer border ${
                              worksheetFontScale === scale
                                ? 'bg-[#0B1E3B] text-white border-[#0B1E3B]'
                                : 'bg-white text-slate-700 border-slate-300 hover:border-[#2B7DE9]'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={Boolean(refiningAction) || busy}
                        onClick={() => handleQuickRefine('simplificar_instrucoes')}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-[#F6F8FB] hover:bg-[#E6F0FD] hover:border-[#2B7DE9] text-xs font-semibold text-[#0B1E3B] min-h-[38px] cursor-pointer disabled:opacity-50"
                      >
                        {refiningAction === 'simplificar_instrucoes' ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Wand2 className="w-3.5 h-3.5 text-[#2B7DE9]" aria-hidden="true" />
                        )}
                        Simplificar instruções
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(refiningAction) || busy}
                        onClick={() => handleQuickRefine('reduzir_elementos_visuais')}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-[#F6F8FB] hover:bg-[#E6F0FD] hover:border-[#2B7DE9] text-xs font-semibold text-[#0B1E3B] min-h-[38px] cursor-pointer disabled:opacity-50"
                      >
                        <EyeOff className="w-3.5 h-3.5 text-[#2B7DE9]" aria-hidden="true" />
                        Reduzir elementos visuais
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(refiningAction) || busy}
                        onClick={() => handleQuickRefine('reduzir_dificuldade')}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-[#F6F8FB] hover:bg-[#E6F0FD] hover:border-[#2B7DE9] text-xs font-semibold text-[#0B1E3B] min-h-[38px] cursor-pointer disabled:opacity-50"
                      >
                        {refiningAction === 'reduzir_dificuldade' ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <TrendingDown className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        )}
                        Facilitar nível
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(refiningAction) || busy}
                        onClick={() => handleQuickRefine('aumentar_dificuldade')}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-[#F6F8FB] hover:bg-[#E6F0FD] hover:border-[#2B7DE9] text-xs font-semibold text-[#0B1E3B] min-h-[38px] cursor-pointer disabled:opacity-50"
                      >
                        {refiningAction === 'aumentar_dificuldade' ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <TrendingUp className="w-3.5 h-3.5 text-[#0B1E3B]" aria-hidden="true" />
                        )}
                        Aprofundar nível
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(refiningAction) || busy}
                        onClick={() =>
                          runGeneration({
                            theme: selectedActivity.theme || theme,
                            subject: selectedActivity.subject || subject,
                            kind: selectedActivity.kind,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:border-[#2B7DE9] text-xs font-semibold text-slate-700 min-h-[38px] cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                        Gerar novamente
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Full Inline Content Editor (when Editing Mode is active) */}
              {isEditingContent && selectedActivity.kind === 'atividade' && (
                <section
                  aria-label="Editor completo da atividade"
                  className="bg-white border-2 border-[#2B7DE9] rounded-2xl p-5 sm:p-6 space-y-5 no-print"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#0B1E3B]">
                        Editando conteúdo da atividade
                      </h3>
                      <p className="text-xs text-slate-600">
                        Altere título, enunciados, alternativas ou gabarito e clique em "Salvar no histórico".
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          selectActivityForPreview(selectedActivity);
                        }}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 min-h-[40px] cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleSaveToHistory()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold min-h-[40px] cursor-pointer"
                      >
                        <Save className="w-4 h-4" aria-hidden="true" />
                        Salvar no histórico
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label htmlFor="edit-act-title" className="block text-xs font-bold text-[#0B1E3B] mb-1">
                        Título da folha
                      </label>
                      <input
                        id="edit-act-title"
                        type="text"
                        value={draftTitle}
                        onChange={(e) => {
                          setDraftTitle(e.target.value);
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label htmlFor="edit-act-obj" className="block text-xs font-bold text-[#0B1E3B] mb-1">
                        Objetivo adaptado (visão do professor)
                      </label>
                      <input
                        id="edit-act-obj"
                        type="text"
                        value={draftAdaptedObjective}
                        onChange={(e) => {
                          setDraftAdaptedObjective(e.target.value);
                          setHasUnsavedChanges(true);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    {draftExercises.map((ex, idx) => (
                      <div key={ex.number} className="p-4 rounded-xl bg-[#F6F8FB] border border-slate-200 space-y-3">
                        <p className="text-xs font-bold text-[#2B7DE9]">Exercício {ex.number}</p>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Título do exercício</label>
                          <input
                            type="text"
                            value={ex.title}
                            onChange={(e) => {
                              const next = [...draftExercises];
                              next[idx] = { ...next[idx], title: e.target.value };
                              setDraftExercises(next);
                              setHasUnsavedChanges(true);
                            }}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Enunciado / instrução</label>
                          <textarea
                            rows={2}
                            value={ex.instruction}
                            onChange={(e) => {
                              const next = [...draftExercises];
                              next[idx] = { ...next[idx], instruction: e.target.value };
                              setDraftExercises(next);
                              setHasUnsavedChanges(true);
                            }}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Itens / alternativas (um por linha)
                          </label>
                          <textarea
                            rows={3}
                            value={ex.items.join('\n')}
                            onChange={(e) => {
                              const next = [...draftExercises];
                              next[idx] = {
                                ...next[idx],
                                items: e.target.value.split('\n').filter((l) => l.trim().length > 0),
                              };
                              setDraftExercises(next);
                              setHasUnsavedChanges(true);
                            }}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Gabarito esperado</label>
                            <input
                              type="text"
                              value={ex.answerKey}
                              onChange={(e) => {
                                const next = [...draftExercises];
                                next[idx] = { ...next[idx], answerKey: e.target.value };
                                setDraftExercises(next);
                                setHasUnsavedChanges(true);
                              }}
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Linhas para resposta</label>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                aria-label="Diminuir linhas de resposta"
                                onClick={() => {
                                  const next = [...draftExercises];
                                  next[idx] = { ...next[idx], responseLines: Math.max(0, (ex.responseLines || 1) - 1) };
                                  setDraftExercises(next);
                                  setHasUnsavedChanges(true);
                                }}
                                className="p-2 rounded-lg border border-slate-300 bg-white cursor-pointer"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="text-sm font-bold tabular-nums w-6 text-center">{ex.responseLines}</span>
                              <button
                                type="button"
                                aria-label="Aumentar linhas de resposta"
                                onClick={() => {
                                  const next = [...draftExercises];
                                  next[idx] = { ...next[idx], responseLines: Math.min(6, (ex.responseLines || 1) + 1) };
                                  setDraftExercises(next);
                                  setHasUnsavedChanges(true);
                                }}
                                className="p-2 rounded-lg border border-slate-300 bg-white cursor-pointer"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* A4 Student Sheet OR Teacher View */}
              {viewTab === 'folha_a4' ? (
                (() => {
                  const isNonLiterate = selectedActivity.literacyStage === 'alfabetizacao_inicial';
                  const fmt = (txt: string) => toStudentCase(txt, isNonLiterate);
                  const worksheetImageUrl = selectedActivity.content.worksheetImageUrl;

                  if (worksheetImageUrl) {
                    return (
                      <div className="bg-white border border-slate-300 rounded-2xl p-4 sm:p-6 print-a4-sheet space-y-5">
                        <div className="flex justify-center">
                          <img
                            src={worksheetImageUrl}
                            alt={selectedActivity.content.worksheetImageAlt || selectedActivity.title}
                            referrerPolicy="no-referrer"
                            className="w-full max-w-[790px] h-auto rounded-lg border border-slate-200 bg-white block"
                          />
                        </div>
                        {includeAnswerKey && selectedActivity.content.exercises && selectedActivity.content.exercises.length > 0 && (
                          <div className="pt-6 border-t-2 border-dashed border-slate-300 print-page-break space-y-2">
                            <h4 className="font-display text-base font-bold text-[#0B1E3B]">
                              Gabarito separado (uso exclusivo docente)
                            </h4>
                            {selectedActivity.content.exercises.map((ex) => (
                              <p key={ex.number} className="text-sm text-slate-800">
                                <strong>Exercício {ex.number}:</strong> {ex.answerKey}
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div className="bg-white border border-slate-300 rounded-2xl p-6 sm:p-10 print-a4-sheet space-y-6">
                      {isNonLiterate && (
                        <div className="p-3 rounded-lg border border-[#2B7DE9]/40 bg-[#F2F7FF] text-xs text-[#0B1E3B] no-print">
                          <strong>Modo CAIXA ALTA ativo:</strong> textos da folha do estudante formatados em letras maiúsculas, mantendo exemplos compatíveis com a faixa etária.
                        </div>
                      )}

                      <h3 className={`font-display ${fontClasses.title} font-bold text-center text-[#0B1E3B]`}>
                        {fmt(selectedActivity.title)}
                      </h3>

                      {/* Official A4 Header Box */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 border border-[#0B1E3B] text-sm">
                        <div className="p-3 border-b sm:border-r border-[#0B1E3B]">
                          <strong>{fmt('Escola:')}</strong> {fmt(selectedActivity.content.schoolHeader || '______________________')}
                        </div>
                        <div className="p-3 border-b border-[#0B1E3B]">
                          <strong>{fmt('Componente Curricular:')}</strong> {fmt(selectedActivity.content.subjectHeader)}
                        </div>
                        <div className="p-3 border-b sm:border-b-0 sm:border-r border-[#0B1E3B]">
                          <strong>{fmt('Professor(a):')}</strong> {fmt(selectedActivity.content.teacherHeader || '______________________')}
                        </div>
                        <div className="p-3">
                          <strong>{fmt('Aluno(a):')}</strong> {fmt(selectedActivity.content.studentHeader)}
                        </div>
                      </div>

                      {selectedActivity.content.brailleOrLibrasNote && (
                        <div className="p-3.5 rounded-lg border border-[#2B7DE9] bg-[#F2F7FF] text-xs text-[#0B1E3B]">
                          <strong>{fmt('Nota de Acessibilidade:')}</strong> {fmt(selectedActivity.content.brailleOrLibrasNote)}
                        </div>
                      )}

                      {selectedActivity.kind === 'atividade' && selectedActivity.content.exercises ? (
                        <div className="space-y-6">
                          {selectedActivity.content.exercises.map((ex, exIdx) => (
                            <div key={ex.number} className="space-y-2.5 pb-5 border-b border-slate-200 last:border-b-0">
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <h4 className={`font-display ${fontClasses.exTitle} font-bold text-[#0B1E3B]`}>
                                  {ex.number}. {fmt(ex.title)}
                                </h4>
                                <button
                                  type="button"
                                  onClick={() =>
                                    imageEditExIdx === exIdx
                                      ? setImageEditExIdx(null)
                                      : handleOpenImageEditor(exIdx, ex)
                                  }
                                  className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:border-[#2B7DE9] text-xs font-semibold text-[#0B1E3B] cursor-pointer"
                                >
                                  <ImageIcon className="w-3.5 h-3.5 text-[#2B7DE9]" aria-hidden="true" />
                                  {ex.visualAidSpec?.imageUrl ? 'Alterar imagem' : 'Adicionar / alterar imagem'}
                                </button>
                              </div>

                              {/* Inline Per-Exercise Image Replacement Panel */}
                              {imageEditExIdx === exIdx && (
                                <div className="no-print p-4 rounded-xl bg-[#F2F7FF] border border-[#2B7DE9] space-y-3">
                                  <p className="text-xs font-bold text-[#0B1E3B]">
                                    Personalizar imagem apenas do Exercício {ex.number}
                                  </p>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Estilo da imagem
                                      </label>
                                      <select
                                        value={imageEditStyle}
                                        onChange={(e) => setImageEditStyle(e.target.value as ImageStylePreference)}
                                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                                      >
                                        {IMAGE_STYLE_OPTIONS.map((o) => (
                                          <option key={o.value} value={o.value}>
                                            {o.label}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                    <div>
                                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Descrição alternativa (acessibilidade)
                                      </label>
                                      <input
                                        type="text"
                                        value={imageEditAlt}
                                        onChange={(e) => setImageEditAlt(e.target.value)}
                                        placeholder="Descreva a imagem para leitores de tela"
                                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                                      />
                                    </div>
                                  </div>
                                  {imageEditStyle !== 'sem_imagens' && (
                                    <div>
                                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        O que deve aparecer na imagem?
                                      </label>
                                      <input
                                        type="text"
                                        value={imageEditPrompt}
                                        onChange={(e) => setImageEditPrompt(e.target.value)}
                                        placeholder="Ex.: Fotografia real de um sabiá e uma borboleta em fundo branco limpo"
                                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                                      />
                                    </div>
                                  )}
                                  <div className="flex flex-wrap justify-end gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setImageEditExIdx(null)}
                                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
                                    >
                                      Cancelar
                                    </button>
                                    <button
                                      type="button"
                                      disabled={Boolean(refiningAction) || busy}
                                      onClick={() => handleApplyImageChange(exIdx)}
                                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#2B7DE9] hover:bg-[#1D6AD4] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                                    >
                                      {refiningAction === `imagem_${exIdx}` && (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                                      )}
                                      {imageEditStyle === 'sem_imagens' ? 'Remover imagem' : 'Gerar e aplicar imagem'}
                                    </button>
                                  </div>
                                </div>
                              )}

                              <p className={`${fontClasses.body} text-slate-900`}>{fmt(ex.instruction)}</p>

                              {ex.visualAidSpec && (
                                <ActivityVisualAid
                                  spec={ex.visualAidSpec}
                                  exerciseItems={ex.items}
                                  isNonLiterate={isNonLiterate}
                                />
                              )}

                              <ul className={`space-y-1.5 ${fontClasses.item} text-slate-800 pl-2`}>
                                {ex.items.map((it, idx) => (
                                  <li key={idx}>• {fmt(it)}</li>
                                ))}
                              </ul>

                              {Array.from({ length: ex.responseLines ?? 2 }).map((_, lIdx) => (
                                <div key={lIdx} className="h-8 border-b border-slate-400" />
                              ))}
                            </div>
                          ))}

                          {includeAnswerKey && (
                            <div className="pt-6 border-t-2 border-dashed border-slate-300 print-page-break space-y-2">
                              <h4 className="font-display text-base font-bold text-[#0B1E3B]">
                                Gabarito separado (uso exclusivo docente)
                              </h4>
                              {selectedActivity.content.exercises.map((ex) => (
                                <p key={ex.number} className="text-sm text-slate-800">
                                  <strong>Exercício {ex.number}:</strong> {ex.answerKey}
                                </p>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : selectedActivity.content.lessonPlan ? (
                        <div className="space-y-4 text-sm text-slate-800 leading-relaxed">
                          <p>
                            <strong>Tema:</strong> {selectedActivity.content.lessonPlan.theme} ·{' '}
                            <strong>Público-alvo:</strong> {selectedActivity.content.lessonPlan.targetAudience} ·{' '}
                            <strong>Duração:</strong> {selectedActivity.content.lessonPlan.durationMinutes} min
                          </p>
                          <div>
                            <h4 className="font-bold text-[#0B1E3B] mb-1">Objetivos e Habilidades</h4>
                            <ul className="list-disc pl-5 space-y-1">
                              {[...selectedActivity.content.lessonPlan.objectives, ...selectedActivity.content.lessonPlan.skills].map(
                                (l, i) => (
                                  <li key={i}>{l}</li>
                                )
                              )}
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-bold text-[#0B1E3B] mb-1">Desenvolvimento e Acessibilidade DUA</h4>
                            <ul className="list-disc pl-5 space-y-1">
                              {selectedActivity.content.lessonPlan.developmentSteps.map((s, i) => (
                                <li key={i}>{s}</li>
                              ))}
                            </ul>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div className="p-3.5 rounded-xl border border-slate-200 bg-[#F6F8FB]">
                              <strong className="block text-xs text-[#0B1E3B] mb-1">Autonomia</strong>
                              <span className="text-xs">{selectedActivity.content.lessonPlan.supportLevelAdaptations.autonomia}</span>
                            </div>
                            <div className="p-3.5 rounded-xl border border-slate-200 bg-[#F6F8FB]">
                              <strong className="block text-xs text-[#0B1E3B] mb-1">Apoio pontual</strong>
                              <span className="text-xs">{selectedActivity.content.lessonPlan.supportLevelAdaptations.apoioPontual}</span>
                            </div>
                            <div className="p-3.5 rounded-xl border border-slate-200 bg-[#F6F8FB]">
                              <strong className="block text-xs text-[#0B1E3B] mb-1">Apoio frequente</strong>
                              <span className="text-xs">{selectedActivity.content.lessonPlan.supportLevelAdaptations.apoioFrequente}</span>
                            </div>
                          </div>
                          <p>
                            <strong>Avaliação formativa:</strong> {selectedActivity.content.lessonPlan.formativeAssessment}
                          </p>
                        </div>
                      ) : null}

                      {selectedActivity.content.webReferences && selectedActivity.content.webReferences.length > 0 && (
                        <div className="no-print pt-4 border-t border-slate-200 space-y-2.5">
                          <h4 className="text-xs font-bold text-[#0B1E3B] inline-flex items-center gap-1.5">
                            <Globe className="w-3.5 h-3.5 text-[#2B7DE9]" aria-hidden="true" />
                            Referências educacionais consultadas na internet (uso docente — não impresso na folha do estudante)
                          </h4>
                          <ul className="space-y-2">
                            {selectedActivity.content.webReferences.map((ref, idx) => (
                              <li key={`${ref.url}_${idx}`} className="p-3 rounded-xl bg-[#F6F8FB] border border-slate-200 text-xs space-y-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <strong className="text-[#0B1E3B]">{ref.title}</strong>
                                  <span className="text-slate-500">
                                    {getSourceCategoryLabel(ref.sourceCategory)} · Consultado em {formatConsultedDate(ref.consultedAt)}
                                  </span>
                                </div>
                                {isSafeHttpUrl(ref.url) && (
                                  <a
                                    href={ref.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[#2B7DE9] hover:underline break-all"
                                  >
                                    <span>{ref.url}</span>
                                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                                  </a>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-[#0B1E3B]">Orientações próprias do(a) professor(a)</h3>
                    {selectedActivity.content.imageStylePreference && (
                      <span className="text-xs text-slate-600">
                        Estilo visual: <strong className="text-[#0B1E3B]">{getImageStyleLabel(selectedActivity.content.imageStylePreference)}</strong>
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-[#F6F8FB] border border-slate-200">
                      <p className="text-xs font-semibold text-slate-500">Objetivo adaptado</p>
                      <p className="text-slate-900 mt-1 leading-relaxed">{selectedActivity.content.adaptedObjective}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#F6F8FB] border border-slate-200">
                      <p className="text-xs font-semibold text-slate-500">
                        Habilidade / Conteúdo da turma (BNCC{student.gradeLevel ? ` · ${student.gradeLevel}` : ''})
                      </p>
                      <p className="text-slate-900 mt-1 leading-relaxed">
                        {formatBnccCurriculumDisplay(
                          selectedActivity.content.curriculumSkill,
                          student.gradeLevel,
                          selectedActivity.subject,
                          selectedActivity.theme
                        )}
                      </p>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-bold text-[#0B1E3B] mb-1.5">Estratégias de acessibilidade e apoios aplicados</h4>
                    <ul className="list-disc pl-5 space-y-1 text-slate-700 leading-relaxed">
                      {selectedActivity.content.accessibilityStrategies.map((st, i) => (
                        <li key={i}>{st}</li>
                      ))}
                      {selectedActivity.content.paeeSupportsApplied.map((sp, i) => (
                        <li key={`p_${i}`}>Apoio PAEE: {sp}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl border border-slate-200">
                      <strong className="text-xs text-[#2B7DE9] block mb-1">Antes da atividade</strong>
                      <p className="text-xs text-slate-700 leading-relaxed">{selectedActivity.content.teacherGuidance.before}</p>
                    </div>
                    <div className="p-4 rounded-xl border border-slate-200">
                      <strong className="text-xs text-[#2B7DE9] block mb-1">Durante a atividade</strong>
                      <p className="text-xs text-slate-700 leading-relaxed">{selectedActivity.content.teacherGuidance.during}</p>
                    </div>
                    <div className="p-4 rounded-xl border border-slate-200">
                      <strong className="text-xs text-[#2B7DE9] block mb-1">Após a atividade</strong>
                      <p className="text-xs text-slate-700 leading-relaxed">{selectedActivity.content.teacherGuidance.after}</p>
                    </div>
                  </div>
                  {selectedActivity.content.webReferences && selectedActivity.content.webReferences.length > 0 && (
                    <div className="space-y-2.5 border-t border-slate-200 pt-4">
                      <h4 className="font-bold text-[#0B1E3B] inline-flex items-center gap-1.5">
                        <Globe className="w-4 h-4 text-[#2B7DE9]" aria-hidden="true" />
                        Fontes da internet consultadas (Firecrawl)
                      </h4>
                      <ul className="space-y-2">
                        {selectedActivity.content.webReferences.map((ref, idx) => (
                          <li key={`${ref.url}_${idx}`} className="p-3.5 rounded-xl bg-[#F6F8FB] border border-slate-200 text-xs space-y-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <strong className="text-[#0B1E3B]">{ref.title}</strong>
                              <span className="text-slate-500">
                                {getSourceCategoryLabel(ref.sourceCategory)} · Consultado em {formatConsultedDate(ref.consultedAt)}
                              </span>
                            </div>
                            {isSafeHttpUrl(ref.url) && (
                              <a
                                href={ref.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#2B7DE9] hover:underline break-all"
                              >
                                <span>{ref.url}</span>
                                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                              </a>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedActivity.content.webReferenceNotice &&
                    (!selectedActivity.content.webReferences || selectedActivity.content.webReferences.length === 0) && (
                      <div className="p-3.5 rounded-xl border border-[#F59E0B] bg-[#FEF3C7] text-xs text-[#78350F] flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{selectedActivity.content.webReferenceNotice}</span>
                      </div>
                    )}

                  <div className="text-xs text-slate-500 border-t border-slate-200 pt-3">
                    <strong>Referências utilizadas:</strong> {selectedActivity.content.usedSources.join(' · ')}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
