import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  FolderPlus,
  Loader2,
  RefreshCw,
  Save,
  Sparkles,
  Upload,
} from 'lucide-react';
import { apiJson, getStoredDemoSessionId } from '../api';
import type {
  ApplicationFeedback,
  DocCategory,
  DocType,
  DocumentContentPayload,
  InfoOriginKind,
  PedagogicalDocument,
  SourceKind,
  SourceRecord,
  Student,
} from '../types';

interface DocumentsTabProps {
  student: Student;
  sources: SourceRecord[];
  documents: PedagogicalDocument[];
  applications: ApplicationFeedback[];
  isDemo: boolean;
  aiExternalEnabled: boolean;
  initialSubAction?: 'none' | 'add_existing' | 'elaborate_estudo' | 'elaborate_paee' | 'elaborate_pei';
  onRefreshStudent: () => void;
  onUsePeiObjectiveInActivity: (doc: PedagogicalDocument, objectiveId: string, objectiveText: string) => void;
}

const ORIGIN_META: Record<InfoOriginKind, { label: string; border: string; text: string }> = {
  informacao_documentada: {
    label: 'Informação documentada',
    border: 'border-slate-300 bg-slate-50',
    text: 'text-[#0B1E3B]',
  },
  relato_identificado: {
    label: 'Relato identificado',
    border: 'border-[#2B7DE9] bg-[#F2F7FF]',
    text: 'text-[#0B1E3B]',
  },
  observacao_professor: {
    label: 'Observação do professor',
    border: 'border-emerald-300 bg-emerald-50',
    text: 'text-emerald-950',
  },
  sugestao_pedagogica: {
    label: 'Sugestão pedagógica',
    border: 'border-[#F59E0B] bg-[#FEF3C7]',
    text: 'text-[#78350F]',
  },
};

const SOURCE_KIND_LABELS: Record<SourceKind, string> = {
  modelo_em_branco: 'Modelo em branco',
  resposta_forms: 'Resposta do Forms',
  documento_preenchido: 'Documento preenchido',
  fonte_curricular: 'Fonte curricular',
  orientacao_tecnica: 'Orientação técnica',
  registro_observacao: 'Registro de observação',
  avaliacao: 'Avaliação',
  relatorio: 'Relatório',
};

const DOC_WIZARD_STEPS = [
  { step: 1 as const, title: 'Modelo em branco', subtitle: 'Subir ou usar o do site' },
  { step: 2 as const, title: 'Currículo e fontes', subtitle: 'Subir base da disciplina' },
  { step: 3 as const, title: 'Escolher arquivos', subtitle: 'Definir o que usar' },
  { step: 4 as const, title: 'Revisar e gerar', subtitle: 'Conferir e elaborar' },
];

const BUILTIN_TEMPLATE_META: Record<
  string,
  { label: string; docType: DocType; ext: 'docx' | 'xlsx'; downloadUrl: string; pdfUrl?: string; description: string }
> = {
  'pei_anexo_iv.docx': {
    label: 'ANEXO IV – Modelo Oficial de PEI (Word .docx)',
    docType: 'pei',
    ext: 'docx',
    downloadUrl: '/api/templates/sample/pei_anexo_iv.docx',
    pdfUrl: '/api/templates/sample/pei_anexo_iv.pdf',
    description: 'Modelo institucional com identificação, habilidades, conteúdos, estratégias, recursos e assinaturas.',
  },
  'pei.xlsx': {
    label: 'PEI – Planilha Oficial (Excel .xlsx)',
    docType: 'pei',
    ext: 'xlsx',
    downloadUrl: '/api/templates/sample/pei.xlsx',
    description: 'Planilha editável com quadro de habilidades, metas individualizadas e fórmula automática.',
  },
  'paee_anexo_iii.docx': {
    label: 'ANEXO III – Modelo Oficial de PAEE (Word .docx)',
    docType: 'paee',
    ext: 'docx',
    downloadUrl: '/api/templates/sample/paee_anexo_iii.docx',
    pdfUrl: '/api/templates/sample/paee_anexo_iii.pdf',
    description: 'Modelo completo com elegibilidade, apoios, planejamento dos 4 bimestres, PDDE-Paulista e assinaturas.',
  },
  'estudo_de_caso.docx': {
    label: 'ANEXO II – Estudo de Caso · SEDUC nº 129/2025 (Word .docx)',
    docType: 'estudo_de_caso',
    ext: 'docx',
    downloadUrl: '/api/templates/sample/estudo_de_caso.docx',
    pdfUrl: '/api/templates/sample/estudo_de_caso.pdf',
    description: 'Modelo oficial Resolução SEDUC nº 129/2025 com dados gerais, nível de apoio (1 a 3), coletas do estudante, escola, família, professor especializado e assinaturas.',
  },
};

function defaultBuiltInKeyForDocType(docType: DocType): string {
  if (docType === 'pei') return 'pei_anexo_iv.docx';
  if (docType === 'paee') return 'paee_anexo_iii.docx';
  return 'estudo_de_caso.docx';
}

export const DocumentsTab: React.FC<DocumentsTabProps> = ({
  student,
  sources,
  documents,
  applications,
  isDemo,
  aiExternalEnabled,
  initialSubAction = 'none',
  onRefreshStudent,
  onUsePeiObjectiveInActivity,
}) => {
  const [panelMode, setPanelMode] = useState<'list' | 'add_existing' | 'elaborate' | 'revise' | 'add_source'>('list');
  const [selectedDoc, setSelectedDoc] = useState<PedagogicalDocument | null>(documents[0] || null);
  const [editingPayload, setEditingPayload] = useState<DocumentContentPayload | null>(null);
  const [showOriginDetails, setShowOriginDetails] = useState(true);
  const [showPeriodObsPicker, setShowPeriodObsPicker] = useState(false);

  // Add Existing Document Form
  const [exType, setExType] = useState<DocType>('paee');
  const [exTitle, setExTitle] = useState('');
  const [exSubject, setExSubject] = useState('');
  const [exBimester, setExBimester] = useState('');
  const [exAuthor, setExAuthor] = useState('');
  const [exDate, setExDate] = useState('');
  const [exSummary, setExSummary] = useState('');
  const [exSupports, setExSupports] = useState('');
  const [exFile, setExFile] = useState<File | null>(null);

  // Add Source Form
  const [srcKind, setSrcKind] = useState<SourceKind>('resposta_forms');
  const [srcCategory, setSrcCategory] = useState<DocCategory>('estudo_de_caso');
  const [srcTitle, setSrcTitle] = useState('');
  const [srcSubject, setSrcSubject] = useState('');
  const [srcBimester, setSrcBimester] = useState('');
  const [srcAuthor, setSrcAuthor] = useState('');
  const [srcDate, setSrcDate] = useState('');
  const [srcSupersedes, setSrcSupersedes] = useState('');
  const [srcManualText, setSrcManualText] = useState('');
  const [srcFile, setSrcFile] = useState<File | null>(null);

  // Elaborate / Revise Guided 4-Step Wizard State
  const [genStep, setGenStep] = useState<1 | 2 | 3 | 4>(1);
  const [genType, setGenType] = useState<DocType>('pei');
  const [genSubject, setGenSubject] = useState('Matemática');
  const [genBimester, setGenBimester] = useState('1º Bimestre');
  const [genSchoolYear, setGenSchoolYear] = useState(student.schoolYear || '2026');
  const [genTemplateOrigin, setGenTemplateOrigin] = useState<'site_builtin' | 'upload_now' | 'existing_source' | 'none'>('site_builtin');
  const [genBuiltInKey, setGenBuiltInKey] = useState<string>('pei_anexo_iv.docx');
  const [genTemplateId, setGenTemplateId] = useState('');
  const [genSourceIds, setGenSourceIds] = useState<string[]>([]);
  const [genAppIds, setGenAppIds] = useState<string[]>([]);
  const [genRevisionNote, setGenRevisionNote] = useState('');
  const [genPrevDocId, setGenPrevDocId] = useState<string | null>(null);
  const [genConfirmIntegral, setGenConfirmIntegral] = useState(false);
  const [genConfirmedDate, setGenConfirmedDate] = useState('');
  const [genCurriculum, setGenCurriculum] = useState('Currículo Paulista');
  const [genUseAi, setGenUseAi] = useState(aiExternalEnabled);

  // Inline uploads inside Steps 1 & 2 (preserved without leaving the wizard)
  const [wizardUploadedSources, setWizardUploadedSources] = useState<SourceRecord[]>([]);
  const [wizTplTitle, setWizTplTitle] = useState('');
  const [wizTplFile, setWizTplFile] = useState<File | null>(null);
  const [wizSrcKind, setWizSrcKind] = useState<SourceKind>('fonte_curricular');
  const [wizSrcTitle, setWizSrcTitle] = useState('');
  const [wizSrcFile, setWizSrcFile] = useState<File | null>(null);
  const [wizSrcText, setWizSrcText] = useState('');
  const [wizUploading, setWizUploading] = useState(false);
  const [wizStepMessage, setWizStepMessage] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Merge prop sources with any sources uploaded inline during the wizard
  const allActiveSources = React.useMemo(() => {
    const map = new Map<string, SourceRecord>();
    for (const s of sources) {
      if (s.status === 'ativo') map.set(s.id, s);
    }
    for (const s of wizardUploadedSources) {
      if (s.studentId === student.id && s.status === 'ativo') map.set(s.id, s);
    }
    return Array.from(map.values());
  }, [sources, wizardUploadedSources, student.id]);

  const uploadedTemplatesForType = allActiveSources.filter(
    (s) => s.sourceKind === 'modelo_em_branco'
  );
  const selectableContentSources = allActiveSources.filter(
    (s) => s.sourceKind !== 'modelo_em_branco'
  );

  useEffect(() => {
    setWizardUploadedSources([]);
    setGenSchoolYear(student.schoolYear || '2026');
  }, [student.id]);

  useEffect(() => {
    if (initialSubAction === 'add_existing') {
      setPanelMode('add_existing');
    } else if (initialSubAction === 'elaborate_estudo') {
      setGenType('estudo_de_caso');
      setGenBuiltInKey('estudo_de_caso.docx');
      setWizSrcKind('resposta_forms');
      setGenStep(1);
      setPanelMode('elaborate');
    } else if (initialSubAction === 'elaborate_paee') {
      setGenType('paee');
      setGenBuiltInKey('paee_anexo_iii.docx');
      setWizSrcKind('resposta_forms');
      setGenStep(1);
      setPanelMode('elaborate');
    } else if (initialSubAction === 'elaborate_pei') {
      setGenType('pei');
      setGenBuiltInKey('pei_anexo_iv.docx');
      setWizSrcKind('fonte_curricular');
      setGenStep(1);
      setPanelMode('elaborate');
    }
  }, [initialSubAction]);

  // Keep built-in template key and default source kind aligned when doc type changes
  useEffect(() => {
    setGenBuiltInKey((prev) => {
      if (genType === 'pei' && (prev === 'pei_anexo_iv.docx' || prev === 'pei.xlsx')) return prev;
      return defaultBuiltInKeyForDocType(genType);
    });
    setWizSrcKind(genType === 'pei' ? 'fonte_curricular' : 'resposta_forms');
  }, [genType]);

  // Auto-select relevant active content sources when student changes
  useEffect(() => {
    const activeSources = sources.filter((s) => s.status === 'ativo');
    const relevantIds = activeSources
      .filter((s) => s.sourceKind !== 'modelo_em_branco')
      .map((s) => s.id);
    setGenSourceIds(relevantIds);
  }, [student.id, sources.length]);

  useEffect(() => {
    if (selectedDoc) {
      const updated = documents.find((d) => d.id === selectedDoc.id) || documents[0] || null;
      setSelectedDoc(updated);
      setEditingPayload(updated ? JSON.parse(JSON.stringify(updated.content)) : null);
    } else if (documents.length > 0) {
      setSelectedDoc(documents[0]);
      setEditingPayload(JSON.parse(JSON.stringify(documents[0].content)));
    } else {
      setSelectedDoc(null);
      setEditingPayload(null);
    }
  }, [documents]);

  const handleAddExisting = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const fd = new FormData();
      fd.append('docType', exType);
      fd.append('title', exTitle || `${exType.toUpperCase()} existente — ${student.displayName}`);
      fd.append('subject', exSubject);
      fd.append('bimester', exBimester);
      fd.append('schoolYear', student.schoolYear || '2026');
      fd.append('authorName', exAuthor);
      fd.append('informedDate', exDate);
      fd.append('summaryText', exSummary);
      fd.append('supportsText', exSupports);
      if (isDemo) fd.append('studentId', student.id);

      const endpoint = isDemo ? '/api/demo/documents/existing' : `/api/students/${student.id}/documents/existing`;
      const res = await apiJson<{ document: PedagogicalDocument }>(endpoint, {
        method: 'POST',
        body: fd,
      });
      setSelectedDoc(res.document);
      setPanelMode('list');
      setExTitle('');
      setExSummary('');
      setExSupports('');
      setExFile(null);
      setNotice('Documento existente cadastrado com sucesso. Já pode ser utilizado em atividades e revisões.');
      onRefreshStudent();
    } catch (err: any) {
      setError(err?.message || 'Erro ao cadastrar documento existente.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddSource = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const fd = new FormData();
      fd.append('sourceKind', srcKind);
      fd.append('docCategory', srcCategory);
      fd.append('title', srcTitle || srcFile?.name || 'Fonte pedagógica');
      fd.append('subject', srcSubject);
      fd.append('bimester', srcBimester);
      fd.append('schoolYear', student.schoolYear || '2026');
      fd.append('authorName', srcAuthor);
      fd.append('informedDate', srcDate);
      if (srcSupersedes) fd.append('supersedesSourceId', srcSupersedes);
      fd.append('manualText', srcManualText);
      if (srcFile) fd.append('file', srcFile);
      if (isDemo) fd.append('studentId', student.id);

      const endpoint = isDemo ? '/api/demo/sources' : `/api/students/${student.id}/sources`;
      const res = await apiJson<{ source: SourceRecord; createdAlerts: any[] }>(endpoint, {
        method: 'POST',
        body: fd,
      });
      setPanelMode('list');
      setSrcTitle('');
      setSrcManualText('');
      setSrcFile(null);
      setSrcSupersedes('');
      setNotice(
        res.createdAlerts?.length
          ? `Fonte v${res.source.versionNumber} adicionada. ${res.createdAlerts.length} documento(s) relacionado(s) receberam aviso de revisão.`
          : `Fonte "${res.source.title}" adicionada ao prontuário.`
      );
      onRefreshStudent();
    } catch (err: any) {
      setError(err?.message || 'Erro ao adicionar fonte.');
    } finally {
      setBusy(false);
    }
  };

  const handleWizardUploadTemplate = async () => {
    if (!wizTplFile) {
      setError('Selecione o arquivo do modelo em branco da sua escola (Word .docx, Excel .xlsx ou PDF) antes de enviar.');
      return;
    }
    setWizUploading(true);
    setError('');
    setWizStepMessage('');
    try {
      const fd = new FormData();
      fd.append('sourceKind', 'modelo_em_branco');
      fd.append('docCategory', genType);
      fd.append('title', wizTplTitle.trim() || wizTplFile.name);
      fd.append('subject', genType === 'pei' ? genSubject : '');
      fd.append('bimester', genType !== 'estudo_de_caso' ? genBimester : '');
      fd.append('schoolYear', genSchoolYear);
      fd.append('file', wizTplFile);
      if (isDemo) fd.append('studentId', student.id);

      const endpoint = isDemo ? '/api/demo/sources' : `/api/students/${student.id}/sources`;
      const res = await apiJson<{ source: SourceRecord }>(endpoint, {
        method: 'POST',
        body: fd,
      });
      setWizardUploadedSources((prev) => [res.source, ...prev.filter((x) => x.id !== res.source.id)]);
      setGenTemplateId(res.source.id);
      setGenTemplateOrigin('existing_source');
      setWizTplTitle('');
      setWizTplFile(null);
      setWizStepMessage(`Modelo "${res.source.title}" enviado e selecionado para esta elaboração!`);
      onRefreshStudent();
    } catch (err: any) {
      setError(err?.message || 'Não foi possível enviar o modelo em branco. Verifique o formato do arquivo (.docx, .xlsx ou .pdf) e tente novamente.');
    } finally {
      setWizUploading(false);
    }
  };

  const handleWizardUploadSource = async () => {
    if (!wizSrcFile && !wizSrcText.trim()) {
      setError('Envie um arquivo do currículo/fonte ou cole o conteúdo no campo de texto antes de anexar.');
      return;
    }
    setWizUploading(true);
    setError('');
    setWizStepMessage('');
    try {
      const fd = new FormData();
      fd.append('sourceKind', wizSrcKind);
      fd.append('docCategory', wizSrcKind === 'fonte_curricular' ? 'curriculo' : genType);
      const defaultTitle =
        wizSrcTitle.trim() ||
        wizSrcFile?.name ||
        (wizSrcKind === 'fonte_curricular'
          ? `Currículo · ${genSubject || 'Disciplina'} (${genBimester || genSchoolYear})`
          : `${SOURCE_KIND_LABELS[wizSrcKind]} · ${student.displayName}`);
      fd.append('title', defaultTitle);
      fd.append('subject', genType === 'pei' ? genSubject : '');
      fd.append('bimester', genType !== 'estudo_de_caso' ? genBimester : '');
      fd.append('schoolYear', genSchoolYear);
      fd.append('manualText', wizSrcText.trim());
      if (wizSrcFile) fd.append('file', wizSrcFile);
      if (isDemo) fd.append('studentId', student.id);

      const endpoint = isDemo ? '/api/demo/sources' : `/api/students/${student.id}/sources`;
      const res = await apiJson<{ source: SourceRecord }>(endpoint, {
        method: 'POST',
        body: fd,
      });
      setWizardUploadedSources((prev) => [res.source, ...prev.filter((x) => x.id !== res.source.id)]);
      setGenSourceIds((prev) => (prev.includes(res.source.id) ? prev : [...prev, res.source.id]));
      setWizSrcTitle('');
      setWizSrcFile(null);
      setWizSrcText('');
      setWizStepMessage(`Fonte "${res.source.title}" anexada e já marcada para uso na elaboração!`);
      onRefreshStudent();
    } catch (err: any) {
      setError(err?.message || 'Não foi possível anexar esta fonte. Confira o arquivo e tente novamente.');
    } finally {
      setWizUploading(false);
    }
  };

  // Teste guiado (demo): escolhe o modelo oficial, o currículo do bimestre e a escuta do estudante,
  // para o jurado só avançar as etapas e gerar.
  const guidedCurriculum = React.useMemo(() => {
    const curricula = selectableContentSources.filter((s) => s.sourceKind === 'fonte_curricular');
    return [...curricula].sort((a, b) => (b.informedDate || '').localeCompare(a.informedDate || ''))[0] || null;
  }, [selectableContentSources]);

  const applyGuidedExample = () => {
    setError('');
    setGenTemplateOrigin('site_builtin');
    setGenBuiltInKey(defaultBuiltInKeyForDocType(genType));
    setGenUseAi(aiExternalEnabled);
    const listening = selectableContentSources.filter((s) => s.sourceKind === 'resposta_forms');
    const ids = listening.map((s) => s.id);
    if (genType !== 'estudo_de_caso' && guidedCurriculum) {
      ids.push(guidedCurriculum.id);
      if (guidedCurriculum.bimester) setGenBimester(guidedCurriculum.bimester);
      if (genType === 'pei' && guidedCurriculum.subject) setGenSubject(guidedCurriculum.subject);
    }
    setGenSourceIds(ids);
    const parts = ['modelo oficial'];
    if (listening.length) parts.push('escuta da família e da equipe');
    if (genType !== 'estudo_de_caso' && guidedCurriculum) parts.push(`currículo (${guidedCurriculum.subject} · ${guidedCurriculum.bimester})`);
    setWizStepMessage(`Dados de exemplo aplicados: ${parts.join(', ')}. Avance até a Etapa 4 e clique em gerar.`);
  };

  const handleGenerateDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (genStep < 4) {
      setGenStep((prev) => (prev < 4 ? ((prev + 1) as 1 | 2 | 3 | 4) : 4));
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const endpoint = isDemo ? '/api/demo/documents/generate' : `/api/students/${student.id}/documents/generate`;
      const effectiveTemplateSourceId = genTemplateOrigin === 'existing_source' ? genTemplateId || null : null;
      const effectiveBuiltInTemplateKey = genTemplateOrigin === 'site_builtin' ? genBuiltInKey : '';

      const res = await apiJson<{ document: PedagogicalDocument; aiUsed: boolean; aiGateNotice: string | null }>(
        endpoint,
        {
          method: 'POST',
          body: JSON.stringify({
            studentId: student.id,
            docType: genType,
            templateSourceId: effectiveTemplateSourceId,
            builtInTemplateKey: effectiveBuiltInTemplateKey || undefined,
            sourceIds: genSourceIds,
            subject: genType === 'pei' ? genSubject : '',
            bimester: genType !== 'estudo_de_caso' ? genBimester : '',
            schoolYear: genSchoolYear,
            revisionInstruction: panelMode === 'revise' ? genRevisionNote : undefined,
            previousVersionId: panelMode === 'revise' ? genPrevDocId : null,
            applicationIds: genAppIds,
            confirmIntegral: genConfirmIntegral,
            confirmedDate: genConfirmedDate,
            confirmedCurriculum: genCurriculum,
            useAi: genUseAi,
          }),
        }
      );
      setSelectedDoc(res.document);
      setEditingPayload(JSON.parse(JSON.stringify(res.document.content)));
      setPanelMode('list');
      setGenStep(1);
      setNotice(
        res.aiGateNotice ||
          `Minuta para revisão da equipe escolar gerada (${res.document.title} · v${res.document.versionNumber}).`
      );
      onRefreshStudent();
    } catch (err: any) {
      setError(err?.message || 'Erro ao gerar minuta do documento. Revise as etapas anteriores e tente novamente.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveReview = async (markAsReviewed: boolean) => {
    if (!selectedDoc || !editingPayload || isDemo) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await apiJson<{ document: PedagogicalDocument }>(`/api/documents/${selectedDoc.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: selectedDoc.title,
          status: markAsReviewed ? 'revisada_pela_equipe' : 'minuta',
          content: editingPayload,
        }),
      });
      setSelectedDoc(res.document);
      setEditingPayload(JSON.parse(JSON.stringify(res.document.content)));
      setNotice(
        markAsReviewed
          ? 'Versão registrada como revisada pela equipe escolar.'
          : 'Minuta salva para continuidade da revisão.'
      );
      onRefreshStudent();
    } catch (err: any) {
      setError(err?.message || 'Erro ao salvar revisão.');
    } finally {
      setBusy(false);
    }
  };

  const toggleSourceSelection = (id: string) => {
    setGenSourceIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleAppSelection = (id: string) => {
    setGenAppIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-6">
      {/* Top 4 Document Actions */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0B1E3B]">Documentos e Fontes do Estudante</h2>
          <p className="text-sm text-slate-600">
            Diferencia modelos em branco, respostas do Forms, documentos preenchidos e fontes curriculares.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => {
              setPanelMode('add_existing');
              setError('');
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-[#0B1E3B] hover:border-[#2B7DE9] cursor-pointer"
          >
            <FolderPlus className="w-4 h-4 text-[#2B7DE9]" />
            Cadastrar documento existente
          </button>
          <button
            type="button"
            onClick={() => {
              setPanelMode('elaborate');
              setGenStep(1);
              setGenPrevDocId(null);
              setWizStepMessage('');
              setError('');
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#2B7DE9] text-white text-sm font-semibold hover:bg-[#1D6AD4] cursor-pointer"
          >
            <FilePlus2 className="w-4 h-4" />
            Elaborar documento
          </button>
          <button
            type="button"
            disabled={!selectedDoc}
            onClick={() => {
              if (!selectedDoc) return;
              setGenType(selectedDoc.docType);
              setGenBuiltInKey(defaultBuiltInKeyForDocType(selectedDoc.docType));
              setGenSubject(selectedDoc.subject || 'Matemática');
              setGenBimester(selectedDoc.bimester || '1º Bimestre');
              setGenPrevDocId(selectedDoc.id);
              setGenStep(1);
              setWizStepMessage('');
              setPanelMode('revise');
              setError('');
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-[#0B1E3B] hover:border-[#2B7DE9] disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 text-[#2B7DE9]" />
            Revisar documento
          </button>
          <button
            type="button"
            onClick={() => {
              setPanelMode('add_source');
              setError('');
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0B1E3B] text-white text-sm font-semibold hover:bg-[#132D54] cursor-pointer"
          >
            <Upload className="w-4 h-4 text-[#FACC15]" />
            Adicionar fonte
          </button>
        </div>
      </div>

      {/* Official Blank Document Templates for Teachers */}
      <div className="bg-white border-2 border-slate-300 rounded-xl p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-[#0B1E3B]">
              Modelos oficiais de documentos para baixar
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Baixe os modelos em branco em Word editável (.docx) ou PDF oficial para preencher, imprimir ou anexar ao prontuário.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {/* Modelo PEI Anexo IV */}
          <div className="p-3.5 rounded-xl border border-slate-300 bg-[#F8FBFF] flex flex-col justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#FEF3C7] border border-[#D97706]/45 flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-4 h-4 text-[#B45309]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#0B1E3B]">ANEXO IV – Modelo de PEI</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Plano Educacional Individualizado bimestral com quadro de habilidades, conteúdos, estratégias e assinaturas.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="/api/templates/sample/pei_anexo_iv.docx"
                download
                onClick={() => setNotice('Download do modelo ANEXO IV – PEI (.docx) iniciado.')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1E3B] text-white text-xs font-semibold hover:bg-[#132D54]"
              >
                <Download className="w-3.5 h-3.5 text-[#FACC15]" />
                Baixar Word (.docx)
              </a>
              <a
                href="/api/templates/sample/pei_anexo_iv.pdf"
                download
                onClick={() => setNotice('Download do modelo ANEXO IV – PEI (.pdf) iniciado.')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-[#0B1E3B] text-xs font-semibold hover:border-[#1558B0]"
              >
                <FileText className="w-3.5 h-3.5 text-[#1558B0]" />
                Baixar PDF
              </a>
            </div>
          </div>

          {/* Modelo PAEE Anexo III */}
          <div className="p-3.5 rounded-xl border border-slate-300 bg-[#F8FBFF] flex flex-col justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#E6F0FD] border border-[#2B7DE9]/45 flex items-center justify-center shrink-0">
                <FileCheck2 className="w-4 h-4 text-[#1558B0]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#0B1E3B]">ANEXO III – Modelo de PAEE</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Plano de Atendimento Educacional Especializado completo com elegibilidade, apoios, planejamento dos 4 bimestres e PDDE-Paulista.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="/api/templates/sample/paee_anexo_iii.docx"
                download
                onClick={() => setNotice('Download do modelo ANEXO III – PAEE (.docx) iniciado.')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1E3B] text-white text-xs font-semibold hover:bg-[#132D54]"
              >
                <Download className="w-3.5 h-3.5 text-[#FACC15]" />
                Baixar Word (.docx)
              </a>
              <a
                href="/api/templates/sample/paee_anexo_iii.pdf"
                download
                onClick={() => setNotice('Download do modelo ANEXO III – PAEE (.pdf) iniciado.')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-[#0B1E3B] text-xs font-semibold hover:border-[#1558B0]"
              >
                <FileText className="w-3.5 h-3.5 text-[#1558B0]" />
                Baixar PDF
              </a>
            </div>
          </div>

          {/* Modelo Estudo de Caso Anexo II (SEDUC nº 129/2025) */}
          <div className="p-3.5 rounded-xl border border-slate-300 bg-[#F8FBFF] flex flex-col justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#FEF3C7] border border-[#D97706]/45 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4 text-[#B45309]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#0B1E3B]">ANEXO II – Estudo de Caso</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Modelo oficial (Resolução SEDUC nº 129/2025) com níveis de apoio 1 a 3, coletas do estudante, escola, família e professor especializado.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="/api/templates/sample/estudo_de_caso.docx"
                download
                onClick={() => setNotice('Download do modelo ANEXO II – Estudo de Caso (.docx) iniciado.')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1E3B] text-white text-xs font-semibold hover:bg-[#132D54]"
              >
                <Download className="w-3.5 h-3.5 text-[#FACC15]" />
                Baixar Word (.docx)
              </a>
              <a
                href="/api/templates/sample/estudo_de_caso.pdf"
                download
                onClick={() => setNotice('Download do modelo ANEXO II – Estudo de Caso (.pdf) iniciado.')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-[#0B1E3B] text-xs font-semibold hover:border-[#1558B0]"
              >
                <FileText className="w-3.5 h-3.5 text-[#1558B0]" />
                Baixar PDF
              </a>
              <a
                href="/api/templates/sample/pei.xlsx"
                download
                onClick={() => setNotice('Download da planilha modelo de PEI (.xlsx) iniciado.')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-[#0B1E3B] text-xs font-semibold hover:border-[#1558B0]"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#B45309]" />
                PEI (.xlsx)
              </a>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3.5 rounded-lg border border-red-300 bg-red-50 text-red-900 text-sm">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="p-3.5 rounded-lg border border-[#2B7DE9] bg-[#E6F0FD] text-[#0B1E3B] text-sm">
          {notice}
        </div>
      )}

      {/* SUBPANEL: Add Existing Document */}
      {panelMode === 'add_existing' && (
        <form onSubmit={handleAddExisting} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display text-base font-bold text-[#0B1E3B]">
              Cadastrar ou anexar documento já elaborado pela escola (Estudo de Caso, PAEE ou PEI)
            </h3>
            <button type="button" onClick={() => setPanelMode('list')} className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer">
              Cancelar
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo de documento</label>
              <select value={exType} onChange={(e) => setExType(e.target.value as DocType)} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
                <option value="estudo_de_caso">Estudo de Caso</option>
                <option value="paee">PAEE</option>
                <option value="pei">PEI</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Título identificador</label>
              <input type="text" value={exTitle} onChange={(e) => setExTitle(e.target.value)} placeholder="Ex.: PAEE 2026 já elaborado pela escola" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Data informada</label>
              <input type="date" value={exDate} onChange={(e) => setExDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Componente (quando aplicável)</label>
              <input type="text" value={exSubject} onChange={(e) => setExSubject(e.target.value)} placeholder="Ex.: Matemática" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bimestre (quando aplicável)</label>
              <input type="text" value={exBimester} onChange={(e) => setExBimester(e.target.value)} placeholder="Ex.: 1º Bimestre" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Autoria</label>
              <input type="text" value={exAuthor} onChange={(e) => setExAuthor(e.target.value)} placeholder="Equipe AEE / Professor(a)" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
          </div>
          <div className="p-4 rounded-lg border-2 border-dashed border-[#2B7DE9]/60 bg-[#F2F7FF]">
            <label htmlFor="ex-file-upload" className="block text-xs font-bold text-[#0B1E3B] mb-1.5">
              Anexar arquivo do PAEE, Estudo de Caso ou PEI (DOCX, XLSX, PDF ou Imagem)
            </label>
            <input
              id="ex-file-upload"
              type="file"
              accept=".docx,.xlsx,.pdf,.png,.jpg,.jpeg"
              onChange={(e) => setExFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-slate-700 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#0B1E3B] file:text-white hover:file:bg-[#132D54] cursor-pointer"
            />
            {exFile && (
              <p className="text-xs text-[#2B7DE9] font-semibold mt-1.5">Arquivo selecionado: {exFile.name}</p>
            )}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Síntese ou conteúdo principal</label>
              <textarea rows={3} value={exSummary} onChange={(e) => setExSummary(e.target.value)} placeholder="Resumo ou observações do documento existente..." className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Apoios / estratégias já definidas (uma por linha)</label>
              <textarea rows={3} value={exSupports} onChange={(e) => setExSupports(e.target.value)} placeholder="Ex.: Roteiro visual em 3 passos&#10;Enunciados curtos sem excesso de estímulos" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
          </div>
          <button type="submit" disabled={busy} className="px-5 py-2.5 rounded-lg bg-[#2B7DE9] text-white text-sm font-semibold hover:bg-[#1D6AD4] cursor-pointer">
            {busy ? 'Salvando...' : 'Guardar documento existente'}
          </button>
        </form>
      )}

      {/* SUBPANEL: Add Source */}
      {panelMode === 'add_source' && (
        <form onSubmit={handleAddSource} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display text-base font-bold text-[#0B1E3B]">
              Adicionar fonte (Modelo em branco, Forms, Currículo, Orientação ou Registro)
            </h3>
            <button type="button" onClick={() => setPanelMode('list')} className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer">
              Cancelar
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Classificação da fonte</label>
              <select value={srcKind} onChange={(e) => setSrcKind(e.target.value as SourceKind)} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
                {Object.entries(SOURCE_KIND_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Aplicável a</label>
              <select value={srcCategory} onChange={(e) => setSrcCategory(e.target.value as DocCategory)} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
                <option value="estudo_de_caso">Estudo de Caso</option>
                <option value="paee">PAEE</option>
                <option value="pei">PEI</option>
                <option value="curriculo">Currículo / Escopo-Sequência</option>
                <option value="geral">Geral</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Título da fonte</label>
              <input type="text" value={srcTitle} onChange={(e) => setSrcTitle(e.target.value)} placeholder="Ex.: ANEXO II – Estudo de Caso (modelo em branco)" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Atualiza versão anterior?</label>
              <select value={srcSupersedes} onChange={(e) => setSrcSupersedes(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
                <option value="">Nova fonte independente</option>
                {sources
                  .filter((s) => s.status === 'ativo')
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      Atualiza: {s.title} (v{s.versionNumber})
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Componente / Bimestre</label>
              <input type="text" value={srcSubject} onChange={(e) => setSrcSubject(e.target.value)} placeholder="Ex.: Matemática · 1º Bim" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Autoria / Data informada</label>
              <input type="text" value={srcAuthor} onChange={(e) => setSrcAuthor(e.target.value)} placeholder="Nome do autor" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div className="sm:col-span-2 lg:col-span-4 p-4 rounded-lg border-2 border-dashed border-[#2B7DE9]/60 bg-[#F2F7FF]">
              <label htmlFor="src-file-upload" className="block text-xs font-bold text-[#0B1E3B] mb-1.5">
                Anexar arquivo (Modelo em branco, Forms, Estudo de Caso, PAEE, PEI ou Fonte curricular — DOCX, XLSX, PDF, Imagem)
              </label>
              <input
                id="src-file-upload"
                type="file"
                accept=".docx,.xlsx,.pdf,.png,.jpg,.jpeg,.txt"
                onChange={(e) => setSrcFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-slate-700 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#0B1E3B] file:text-white hover:file:bg-[#132D54] cursor-pointer"
              />
              {srcFile && (
                <p className="text-xs text-[#2B7DE9] font-semibold mt-1.5">Arquivo selecionado: {srcFile.name}</p>
              )}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Texto ou relato complementar (opcional)</label>
            <textarea rows={3} value={srcManualText} onChange={(e) => setSrcManualText(e.target.value)} placeholder="Cole aqui registros de observação, respostas de Forms ou trechos curriculares..." className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          </div>
          <button type="submit" disabled={busy} className="px-5 py-2.5 rounded-lg bg-[#0B1E3B] text-white text-sm font-semibold hover:bg-[#132D54] cursor-pointer">
            {busy ? 'Processando arquivo...' : 'Anexar fonte ao estudante'}
          </button>
        </form>
      )}

      {/* SUBPANEL: 4-Step Guided Wizard for Elaborating or Revising a Document */}
      {(panelMode === 'elaborate' || panelMode === 'revise') && (
        <form
          onSubmit={handleGenerateDoc}
          aria-label="Assistente guiado em 4 etapas para elaborar documento pedagógico"
          className="bg-white border-2 border-slate-300 rounded-2xl p-5 sm:p-7 space-y-6"
        >
          {/* Wizard Header */}
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0B1E3B]">
                {panelMode === 'revise'
                  ? 'Passo a passo para revisar documento'
                  : 'Passo a passo para elaborar documento'}
              </h3>
              <p className="text-sm text-slate-600 mt-0.5">
                Estudante: <strong className="text-[#0B1E3B]">{student.displayName}</strong>
                {student.gradeLevel ? ` · ${student.gradeLevel}` : ''}
                {student.classroom ? ` (${student.classroom})` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setPanelMode('list');
                setGenStep(1);
                setWizStepMessage('');
                setError('');
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Fechar assistente
            </button>
          </div>

          {/* 4-Step Progress Indicator (Matching ActivitiesTab) */}
          <nav aria-label="Progresso das etapas de elaboração do documento">
            <ol className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {DOC_WIZARD_STEPS.map((st) => {
                const isActive = genStep === st.step;
                const isDone = genStep > st.step;
                return (
                  <li key={st.step}>
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setWizStepMessage('');
                        setGenStep(st.step);
                      }}
                      aria-current={isActive ? 'step' : undefined}
                      className={`w-full text-left p-3 rounded-xl border-2 transition-colors min-h-[60px] flex items-center gap-3 cursor-pointer ${
                        isActive
                          ? 'border-[#1558B0] bg-[#F2F7FF]'
                          : isDone
                          ? 'border-emerald-400 bg-emerald-50/60'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 tabular-nums ${
                          isActive
                            ? 'bg-[#1558B0] text-white'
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

          {isDemo && panelMode === 'elaborate' && (
            <section
              aria-label="Teste guiado com dados fictícios"
              className="p-4 rounded-xl border-2 border-[#1558B0]/40 bg-[#F2F7FF] space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h4 className="font-display text-sm font-bold text-[#0B1E3B]">Teste guiado · dados fictícios</h4>
                  <p className="text-xs text-slate-700 mt-0.5">
                    Este estudante já tem escuta da família, relatos da equipe e o currículo do 2º bimestre cadastrados. Nenhum dado é real.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={applyGuidedExample}
                  className="px-3 py-2 rounded-lg bg-[#1558B0] text-white text-xs font-bold hover:bg-[#0B1E3B] cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Preencher com dados de exemplo
                </button>
              </div>
              <ol className="list-decimal pl-5 text-xs text-slate-700 space-y-0.5">
                <li>Clique em <strong>Preencher com dados de exemplo</strong>.</li>
                <li>Avance as etapas: o modelo oficial e as fontes já estarão marcados.</li>
                <li>Na Etapa 4, gere a minuta e confira de onde veio cada campo.</li>
                <li>Sugestão de ordem: Estudo de Caso → PAEE → PEI. Cada documento aproveita o anterior.</li>
              </ol>
            </section>
          )}

          {wizStepMessage && (
            <div
              role="status"
              className="p-3.5 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-950 text-sm flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{wizStepMessage}</span>
            </div>
          )}

          {/* ==================== ETAPA 1: TIPO E MODELO EM BRANCO ==================== */}
          {genStep === 1 && (
            <div className="space-y-5">
              <div>
                <h4 className="font-display text-base font-bold text-[#0B1E3B]">
                  Etapa 1 — Qual documento vamos elaborar e qual modelo em branco usar?
                </h4>
                <p className="text-sm text-slate-600 mt-1">
                  Primeiro, escolha o tipo de documento. Depois, selecione o modelo em branco oficial disponível aqui no site ou envie o arquivo em branco da sua escola.
                </p>
              </div>

              {/* Tipo de Documento */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#0B1E3B] uppercase tracking-wide">1. Escolha o documento</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(
                    [
                      {
                        value: 'pei' as DocType,
                        title: 'PEI (Anexo IV)',
                        desc: 'Plano Educacional Individualizado por disciplina e bimestre.',
                      },
                      {
                        value: 'paee' as DocType,
                        title: 'PAEE (Anexo III)',
                        desc: 'Plano de Atendimento Educacional Especializado anual.',
                      },
                      {
                        value: 'estudo_de_caso' as DocType,
                        title: 'Estudo de Caso (Anexo II)',
                        desc: 'Síntese de relatos da família, do estudante e da equipe.',
                      },
                    ] as const
                  ).map((opt) => {
                    const active = genType === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={panelMode === 'revise'}
                        onClick={() => setGenType(opt.value)}
                        className={`text-left p-4 rounded-xl border-2 transition-colors cursor-pointer disabled:opacity-60 ${
                          active
                            ? 'border-[#1558B0] bg-[#F2F7FF]'
                            : 'border-slate-300 bg-white hover:border-[#2B7DE9]'
                        }`}
                      >
                        <p className="font-display text-sm font-bold text-[#0B1E3B]">{opt.title}</p>
                        <p className="text-xs text-slate-600 mt-1">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Campos básicos do documento */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-xl border border-slate-200 bg-[#F8FAFC]">
                {genType === 'pei' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#0B1E3B] mb-1">Componente curricular</label>
                      <input
                        type="text"
                        value={genSubject}
                        onChange={(e) => setGenSubject(e.target.value)}
                        placeholder="Ex.: Matemática, Ciências..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                      />
                    </div>
                  </>
                )}
                {genType !== 'estudo_de_caso' && (
                    <div>
                      <label className="block text-xs font-semibold text-[#0B1E3B] mb-1">Bimestre</label>
                      <select
                        value={genBimester}
                        onChange={(e) => setGenBimester(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                      >
                        <option>1º Bimestre</option>
                        <option>2º Bimestre</option>
                        <option>3º Bimestre</option>
                        <option>4º Bimestre</option>
                      </select>
                    </div>
                )}
                {genType === 'pei' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#0B1E3B] mb-1">Currículo de referência</label>
                      <input
                        type="text"
                        value={genCurriculum}
                        onChange={(e) => setGenCurriculum(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                      />
                    </div>
                  </>
                )}
                {genType === 'estudo_de_caso' && (
                  <>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#0B1E3B] mb-1">
                        Município e data confirmados (opcional)
                      </label>
                      <input
                        type="text"
                        value={genConfirmedDate}
                        onChange={(e) => setGenConfirmedDate(e.target.value)}
                        placeholder="Deixe vazio se ainda não confirmado"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                      />
                    </div>
                    <div className="flex items-end pb-2">
                      <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={genConfirmIntegral}
                          onChange={(e) => setGenConfirmIntegral(e.target.checked)}
                        />
                        Confirmar turno “Integral” (se aplicável)
                      </label>
                    </div>
                  </>
                )}
                <div>
                  <label className="block text-xs font-semibold text-[#0B1E3B] mb-1">Ano letivo</label>
                  <input
                    type="text"
                    value={genSchoolYear}
                    onChange={(e) => setGenSchoolYear(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm tabular-nums"
                  />
                </div>
              </div>

              {/* Escolha do Modelo em Branco */}
              <div className="space-y-3">
                <p className="text-xs font-bold text-[#0B1E3B] uppercase tracking-wide">
                  2. Escolha o modelo em branco (subir o da escola ou usar o do site)
                </p>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                  {/* Opção A: Usar modelo oficial disponível no site */}
                  <div
                    className={`p-4 rounded-xl border-2 space-y-3 transition-colors ${
                      genTemplateOrigin === 'site_builtin'
                        ? 'border-[#1558B0] bg-[#F2F7FF]'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="radio"
                        name="tpl-origin"
                        checked={genTemplateOrigin === 'site_builtin'}
                        onChange={() => setGenTemplateOrigin('site_builtin')}
                        className="mt-1"
                      />
                      <span>
                        <span className="block text-sm font-bold text-[#0B1E3B]">
                          Usar modelo em branco do site (Recomendado)
                        </span>
                        <span className="block text-xs text-slate-600 mt-0.5">
                          Já pronto no formato oficial editável. Você não precisa subir nada agora.
                        </span>
                      </span>
                    </label>
                    {genTemplateOrigin === 'site_builtin' && (
                      <div className="space-y-2 pl-6">
                        {genType === 'pei' ? (
                          <select
                            value={genBuiltInKey}
                            onChange={(e) => setGenBuiltInKey(e.target.value)}
                            className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#0B1E3B]"
                          >
                            <option value="pei_anexo_iv.docx">ANEXO IV – Modelo Oficial PEI (Word .docx)</option>
                            <option value="pei.xlsx">PEI – Planilha Oficial (Excel .xlsx)</option>
                          </select>
                        ) : (
                          <p className="text-xs font-semibold text-[#1558B0]">
                            {BUILTIN_TEMPLATE_META[genBuiltInKey]?.label}
                          </p>
                        )}
                        {BUILTIN_TEMPLATE_META[genBuiltInKey] && (
                          <div className="flex flex-wrap items-center gap-3">
                            <a
                              href={BUILTIN_TEMPLATE_META[genBuiltInKey].downloadUrl}
                              download
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1558B0] hover:underline"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Baixar em branco (.{BUILTIN_TEMPLATE_META[genBuiltInKey].ext})
                            </a>
                            {BUILTIN_TEMPLATE_META[genBuiltInKey].pdfUrl && (
                              <a
                                href={BUILTIN_TEMPLATE_META[genBuiltInKey].pdfUrl}
                                download
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] hover:underline"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                Ver/baixar PDF oficial
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Opção B: Subir modelo em branco da escola agora */}
                  <div
                    className={`p-4 rounded-xl border-2 space-y-3 transition-colors ${
                      genTemplateOrigin === 'upload_now'
                        ? 'border-[#1558B0] bg-[#F2F7FF]'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="radio"
                        name="tpl-origin"
                        checked={genTemplateOrigin === 'upload_now'}
                        onChange={() => setGenTemplateOrigin('upload_now')}
                        className="mt-1"
                      />
                      <span>
                        <span className="block text-sm font-bold text-[#0B1E3B]">
                          Subir modelo em branco da minha escola
                        </span>
                        <span className="block text-xs text-slate-600 mt-0.5">
                          Envie seu arquivo próprio em Word (.docx), Excel (.xlsx) ou PDF.
                        </span>
                      </span>
                    </label>
                    {genTemplateOrigin === 'upload_now' && (
                      <div className="space-y-2.5 pl-1 pt-1">
                        <input
                          type="text"
                          value={wizTplTitle}
                          onChange={(e) => setWizTplTitle(e.target.value)}
                          placeholder="Nome do modelo (opcional)"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                        />
                        <input
                          type="file"
                          accept=".docx,.xlsx,.pdf,.png,.jpg,.jpeg"
                          onChange={(e) => setWizTplFile(e.target.files?.[0] || null)}
                          className="block w-full text-xs text-slate-700 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#0B1E3B] file:text-white cursor-pointer"
                        />
                        <button
                          type="button"
                          disabled={wizUploading || !wizTplFile}
                          onClick={handleWizardUploadTemplate}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B1E3B] text-white text-xs font-semibold hover:bg-[#132D54] disabled:opacity-50 cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5 text-[#FACC15]" />
                          {wizUploading ? 'Enviando modelo...' : 'Enviar modelo e selecionar'}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Opção C: Modelo já anexado no prontuário ou estruturar na tela */}
                  <div
                    className={`p-4 rounded-xl border-2 space-y-3 transition-colors ${
                      genTemplateOrigin === 'existing_source' || genTemplateOrigin === 'none'
                        ? 'border-[#1558B0] bg-[#F2F7FF]'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="radio"
                        name="tpl-origin"
                        checked={genTemplateOrigin === 'existing_source' || genTemplateOrigin === 'none'}
                        onChange={() => {
                          if (uploadedTemplatesForType.length > 0) {
                            setGenTemplateOrigin('existing_source');
                            if (!genTemplateId) setGenTemplateId(uploadedTemplatesForType[0].id);
                          } else {
                            setGenTemplateOrigin('none');
                          }
                        }}
                        className="mt-1"
                      />
                      <span>
                        <span className="block text-sm font-bold text-[#0B1E3B]">
                          {uploadedTemplatesForType.length > 0
                            ? 'Usar modelo já anexado no prontuário'
                            : 'Estruturar apenas na tela (sem arquivo)'}
                        </span>
                        <span className="block text-xs text-slate-600 mt-0.5">
                          {uploadedTemplatesForType.length > 0
                            ? `${uploadedTemplatesForType.length} modelo(s) disponível(is) neste estudante.`
                            : 'Gera a minuta organizada por seções direto na tela.'}
                        </span>
                      </span>
                    </label>
                    {(genTemplateOrigin === 'existing_source' || genTemplateOrigin === 'none') &&
                      uploadedTemplatesForType.length > 0 && (
                        <div className="pl-6">
                          <select
                            value={genTemplateOrigin === 'none' ? '' : genTemplateId}
                            onChange={(e) => {
                              if (!e.target.value) {
                                setGenTemplateOrigin('none');
                                setGenTemplateId('');
                              } else {
                                setGenTemplateOrigin('existing_source');
                                setGenTemplateId(e.target.value);
                              }
                            }}
                            className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                          >
                            <option value="">Sem arquivo de modelo (apenas na tela)</option>
                            {uploadedTemplatesForType.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.title} ({s.fileExt.toUpperCase()})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== ETAPA 2: SUBIR CURRÍCULO DA DISCIPLINA E FONTES ==================== */}
          {genStep === 2 && (
            <div className="space-y-5">
              <div>
                <h4 className="font-display text-base font-bold text-[#0B1E3B]">
                  Etapa 2 — Suba o currículo da sua disciplina ou outras fontes pedagógicas
                </h4>
                <p className="text-sm text-slate-600 mt-1">
                  {genType === 'pei'
                    ? 'Envie o arquivo do currículo / escopo-sequência da sua disciplina (ou cole as habilidades do bimestre). Se já estiver anexado abaixo, basta clicar em Avançar.'
                    : 'Envie respostas do Forms, relatórios, avaliações ou registros de observação do estudante. Se suas fontes já estiverem cadastradas abaixo, basta avançar.'}
                </p>
              </div>

              {/* Inline Curriculum / Source Upload Box */}
              <div className="p-4 sm:p-5 rounded-xl border-2 border-dashed border-[#2B7DE9]/70 bg-[#F8FBFF] space-y-4">
                <div className="flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#1558B0]" />
                  <p className="text-sm font-bold text-[#0B1E3B]">
                    Anexar currículo ou nova fonte agora (opcional se já estiver na lista)
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1E3B] mb-1">Tipo da fonte</label>
                    <select
                      value={wizSrcKind}
                      onChange={(e) => setWizSrcKind(e.target.value as SourceKind)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                    >
                      <option value="fonte_curricular">Currículo da disciplina / Escopo-Sequência</option>
                      <option value="resposta_forms">Resposta do Forms (Família / Equipe)</option>
                      <option value="avaliacao">Avaliação / Sondagem pedagógica</option>
                      <option value="registro_observacao">Registro de observação em sala</option>
                      <option value="relatorio">Relatório pedagógico / AEE</option>
                      <option value="documento_preenchido">Documento preenchido anterior</option>
                      <option value="orientacao_tecnica">Orientação técnica / Diretriz</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1E3B] mb-1">
                      Título identificador (opcional)
                    </label>
                    <input
                      type="text"
                      value={wizSrcTitle}
                      onChange={(e) => setWizSrcTitle(e.target.value)}
                      placeholder={
                        genType === 'pei'
                          ? `Ex.: Currículo Paulista · ${genSubject} (${genBimester})`
                          : 'Ex.: Forms Escuta Família 2026'
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1E3B] mb-1">
                    Enviar arquivo (Word .docx, Excel .xlsx, PDF, imagem ou TXT)
                  </label>
                  <input
                    type="file"
                    accept=".docx,.xlsx,.pdf,.png,.jpg,.jpeg,.txt"
                    onChange={(e) => setWizSrcFile(e.target.files?.[0] || null)}
                    className="block w-full text-sm text-slate-700 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#0B1E3B] file:text-white hover:file:bg-[#132D54] cursor-pointer"
                  />
                  {wizSrcFile && (
                    <p className="text-xs font-semibold text-[#1558B0] mt-1.5">
                      Arquivo pronto para envio: {wizSrcFile.name}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1E3B] mb-1">
                    Ou cole o texto das habilidades / conteúdos / relatos (opcional)
                  </label>
                  <textarea
                    rows={3}
                    value={wizSrcText}
                    onChange={(e) => setWizSrcText(e.target.value)}
                    placeholder="Ex.: (EF05CI02) Aplicar os conhecimentos sobre mudanças de estado físico da água para explicar o ciclo hidrológico..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <a
                    href="/api/templates/sample/curriculo_paulista.docx"
                    download
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1558B0] hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Baixar exemplo de arquivo de currículo (.docx)
                  </a>
                  <button
                    type="button"
                    disabled={wizUploading || (!wizSrcFile && !wizSrcText.trim())}
                    onClick={handleWizardUploadSource}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1E3B] text-white text-sm font-semibold hover:bg-[#132D54] disabled:opacity-50 min-h-[44px] cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-[#FACC15]" />
                    {wizUploading ? 'Enviando fonte...' : 'Anexar fonte à lista'}
                  </button>
                </div>
              </div>

              {/* Current Available Sources Preview */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                <p className="text-xs font-bold text-[#0B1E3B]">
                  Fontes já disponíveis para {student.displayName} ({selectableContentSources.length}):
                </p>
                {selectableContentSources.length === 0 ? (
                  <p className="text-xs text-slate-600">
                    Nenhuma fonte externa anexada ainda. Você pode anexar acima ou avançar para usar o perfil pedagógico já cadastrado.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {selectableContentSources.map((s) => (
                      <li key={s.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#0B1E3B]">{s.title}</span>
                        <span className="text-slate-500 shrink-0">
                          {SOURCE_KIND_LABELS[s.sourceKind]} · {s.fileExt.toUpperCase()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* ==================== ETAPA 3: ESCOLHER ARQUIVOS E OBSERVAÇÕES ==================== */}
          {genStep === 3 && (
            <div className="space-y-5">
              <div>
                <h4 className="font-display text-base font-bold text-[#0B1E3B]">
                  Etapa 3 — Escolha quais arquivos e registros usar nesta elaboração
                </h4>
                <p className="text-sm text-slate-600 mt-1">
                  Marque os arquivos que devem servir de base para preencher o documento. O perfil pedagógico de {student.displayName} já é considerado automaticamente.
                </p>
              </div>

              {/* Source Checkboxes */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#0B1E3B] uppercase tracking-wide">
                    Arquivos de currículo e fontes pedagógicas ({genSourceIds.length} selecionado(s))
                  </p>
                  {selectableContentSources.length > 0 && (
                    <div className="flex items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => setGenSourceIds(selectableContentSources.map((s) => s.id))}
                        className="font-semibold text-[#1558B0] hover:underline cursor-pointer"
                      >
                        Marcar todos
                      </button>
                      <button
                        type="button"
                        onClick={() => setGenSourceIds([])}
                        className="font-semibold text-slate-600 hover:underline cursor-pointer"
                      >
                        Desmarcar todos
                      </button>
                    </div>
                  )}
                </div>

                {selectableContentSources.length === 0 ? (
                  <div className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] text-xs text-slate-700">
                    Nenhum arquivo adicional anexado. O documento será elaborado com base no perfil pedagógico e nos documentos já cadastrados para{' '}
                    <strong>{student.displayName}</strong>. Se quiser incluir o currículo da disciplina, volte para a Etapa 2.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {selectableContentSources.map((s) => {
                      const checked = genSourceIds.includes(s.id);
                      return (
                        <label
                          key={s.id}
                          className={`flex items-start gap-3 p-3.5 rounded-xl border-2 text-xs cursor-pointer transition-colors ${
                            checked
                              ? 'border-[#1558B0] bg-[#F2F7FF]'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSourceSelection(s.id)}
                            className="mt-0.5"
                          />
                          <span className="min-w-0">
                            <strong className="block text-sm text-[#0B1E3B] leading-snug">{s.title}</strong>
                            <span className="block text-slate-600 mt-0.5">
                              {SOURCE_KIND_LABELS[s.sourceKind]} · v{s.versionNumber} · {s.fileExt.toUpperCase()}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Period Observations */}
              <div className="border-t border-slate-200 pt-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#0B1E3B] uppercase tracking-wide">
                    Observações de atividades aplicadas ({genAppIds.length} selecionada(s) de {applications.length})
                  </p>
                  {applications.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowPeriodObsPicker((v) => !v)}
                      className="text-xs font-semibold text-[#1558B0] hover:underline cursor-pointer"
                    >
                      {showPeriodObsPicker ? 'Ocultar registros de sala' : 'Escolher observações de sala'}
                    </button>
                  )}
                </div>
                {applications.length === 0 ? (
                  <p className="text-xs text-slate-500">Nenhuma aplicação de atividade registrada neste período.</p>
                ) : (
                  showPeriodObsPicker && (
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {applications.map((ap) => (
                        <label
                          key={ap.id}
                          className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs cursor-pointer ${
                            genAppIds.includes(ap.id)
                              ? 'border-[#1558B0] bg-[#F2F7FF]'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={genAppIds.includes(ap.id)}
                            onChange={() => toggleAppSelection(ap.id)}
                            className="mt-0.5"
                          />
                          <span>
                            <strong className="text-[#0B1E3B]">{ap.appliedDate}</strong> · {ap.activityTitle} ·{' '}
                            {ap.teacherName} —{' '}
                            {ap.status === 'aplicada'
                              ? `${ap.objectiveStatus.replace(/_/g, ' ')} (${ap.supportLevel.replace(/_/g, ' ')})`
                              : 'Não aplicada'}
                            {ap.briefObservation && (
                              <span className="block text-slate-600 mt-0.5">{ap.briefObservation}</span>
                            )}
                          </span>
                        </label>
                      ))}
                    </div>
                  )
                )}
              </div>

              {panelMode === 'revise' && (
                <div className="border-t border-slate-200 pt-4">
                  <label className="block text-xs font-bold text-[#0B1E3B] mb-1.5">
                    O que precisa mudar nesta revisão?
                  </label>
                  <textarea
                    rows={3}
                    value={genRevisionNote}
                    onChange={(e) => setGenRevisionNote(e.target.value)}
                    placeholder="Ex.: Incorporar os avanços observados nas atividades do 1º bimestre mantendo os campos já validados..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
              )}

              {/* AI Mode Checkbox */}
              <div className="p-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC]">
                <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={genUseAi}
                    disabled={!aiExternalEnabled}
                    onChange={(e) => setGenUseAi(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>
                    <strong className="text-[#0B1E3B]">
                      {aiExternalEnabled
                        ? 'Usar inteligência artificial institucional na elaboração'
                        : 'Elaboração estruturada local ativa'}
                    </strong>
                    <span className="block text-slate-600 mt-0.5">
                      {aiExternalEnabled
                        ? 'Envia apenas os trechos pedagógicos necessários para estruturar a minuta com mais riqueza.'
                        : 'IA externa desabilitada neste espaço; a minuta será montada localmente com segurança a partir das suas fontes.'}
                    </span>
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* ==================== ETAPA 4: REVISAR E GERAR ==================== */}
          {genStep === 4 && (
            <div className="space-y-5">
              <div>
                <h4 className="font-display text-base font-bold text-[#0B1E3B]">
                  Etapa 4 — Revise suas escolhas e gere o documento
                </h4>
                <p className="text-sm text-slate-600 mt-1">
                  Confira o resumo abaixo. Ao gerar, será criada uma minuta editável para você revisar, ajustar com a equipe e baixar o arquivo pronto.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Resumo 1: Documento e Estudante */}
                <div className="p-4 rounded-xl border border-slate-300 bg-[#F8FAFC] space-y-2 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-[#1558B0]">1. Documento e período</p>
                    <button
                      type="button"
                      onClick={() => setGenStep(1)}
                      className="text-xs font-semibold text-[#1558B0] hover:underline cursor-pointer"
                    >
                      Alterar
                    </button>
                  </div>
                  <p className="text-slate-700">
                    <strong className="text-[#0B1E3B]">Estudante:</strong> {student.displayName} ({student.gradeLevel})
                  </p>
                  <p className="text-slate-700">
                    <strong className="text-[#0B1E3B]">Tipo:</strong>{' '}
                    {genType === 'estudo_de_caso'
                      ? 'ANEXO II – Estudo de Caso'
                      : genType === 'paee'
                      ? 'ANEXO III – PAEE'
                      : 'ANEXO IV – PEI'}
                  </p>
                  <p className="text-slate-700">
                    <strong className="text-[#0B1E3B]">Período:</strong> {genSchoolYear}
                    {genType === 'pei' ? ` · ${genBimester} · ${genSubject}` : ''}
                  </p>
                </div>

                {/* Resumo 2: Modelo em Branco */}
                <div className="p-4 rounded-xl border border-slate-300 bg-[#F8FAFC] space-y-2 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-[#1558B0]">2. Modelo em branco</p>
                    <button
                      type="button"
                      onClick={() => setGenStep(1)}
                      className="text-xs font-semibold text-[#1558B0] hover:underline cursor-pointer"
                    >
                      Alterar
                    </button>
                  </div>
                  {genTemplateOrigin === 'site_builtin' ? (
                    <p className="text-slate-800 font-semibold">
                      {BUILTIN_TEMPLATE_META[genBuiltInKey]?.label || 'Modelo oficial disponível no site'}
                    </p>
                  ) : genTemplateOrigin === 'existing_source' && genTemplateId ? (
                    <p className="text-slate-800 font-semibold">
                      {allActiveSources.find((s) => s.id === genTemplateId)?.title || 'Modelo enviado pela escola'}
                    </p>
                  ) : (
                    <p className="text-slate-700">Sem arquivo de modelo (estruturação direta na tela)</p>
                  )}
                  <p className="text-xs text-slate-600">
                    Os cabeçalhos, quadros e estrutura do modelo escolhido serão preservados na minuta final.
                  </p>
                </div>

                {/* Resumo 3: Currículo e Fontes Selecionadas */}
                <div className="p-4 rounded-xl border border-slate-300 bg-[#F8FAFC] space-y-2 text-sm md:col-span-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-[#1558B0]">
                      3. Arquivos e fontes selecionados ({genSourceIds.length})
                    </p>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setGenStep(2)}
                        className="text-xs font-semibold text-[#1558B0] hover:underline cursor-pointer"
                      >
                        + Subir fonte
                      </button>
                      <button
                        type="button"
                        onClick={() => setGenStep(3)}
                        className="text-xs font-semibold text-[#1558B0] hover:underline cursor-pointer"
                      >
                        Alterar seleção
                      </button>
                    </div>
                  </div>
                  {genSourceIds.length === 0 ? (
                    <p className="text-xs text-slate-600">
                      Nenhum arquivo adicional marcado — será usado o perfil pedagógico cadastrado de {student.displayName}.
                    </p>
                  ) : (
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-800">
                      {selectableContentSources
                        .filter((s) => genSourceIds.includes(s.id))
                        .map((s) => (
                          <li key={s.id} className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            <span className="truncate font-medium">{s.title}</span>
                          </li>
                        ))}
                    </ul>
                  )}
                  <p className="text-xs text-slate-600 pt-1 border-t border-slate-200">
                    <strong>Observações de atividades incluídas:</strong> {genAppIds.length} registro(s) ·{' '}
                    <strong>Modo:</strong>{' '}
                    {genUseAi && aiExternalEnabled ? 'Elaboração assistida por IA' : 'Extração estruturada local'}
                  </p>
                </div>
              </div>

              {busy && (
                <div
                  role="status"
                  className="p-4 rounded-xl border border-[#2B7DE9] bg-[#F2F7FF] text-[#0B1E3B] text-sm flex items-center gap-3"
                >
                  <Loader2 className="w-5 h-5 text-[#1558B0] animate-spin shrink-0" />
                  <span>
                    <strong>Elaborando a minuta do documento...</strong> Estamos organizando as informações do estudante, do currículo e das fontes selecionadas.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Wizard Navigation Footer (Voltar / Avançar / Gerar) */}
          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            {genStep > 1 ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setError('');
                  setWizStepMessage('');
                  setGenStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4) : 1));
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-slate-300 bg-white hover:border-[#1558B0] text-[#0B1E3B] text-sm font-semibold min-h-[44px] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar para Etapa {genStep - 1}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPanelMode('list');
                  setGenStep(1);
                  setError('');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold min-h-[44px] cursor-pointer"
              >
                Cancelar
              </button>
            )}

            {/* keys distintas: sem elas o React reaproveita o mesmo <button> e, no clique que leva à
                Etapa 4, ele já vira type="submit" e envia o formulário, pulando a revisão. */}
            {genStep < 4 ? (
              <button
                key="wizard-next"
                type="button"
                disabled={wizUploading}
                onClick={() => {
                  setError('');
                  setWizStepMessage('');
                  if (genStep === 1 && genTemplateOrigin === 'upload_now' && wizTplFile) {
                    setError('Clique em "Enviar modelo e selecionar" antes de avançar, ou selecione o modelo em branco do site.');
                    return;
                  }
                  if (genStep === 1 && genTemplateOrigin === 'upload_now' && !wizTplFile) {
                    setError('Selecione e envie o arquivo do modelo da sua escola, ou marque "Usar modelo em branco do site".');
                    return;
                  }
                  setGenStep((prev) => (prev < 4 ? ((prev + 1) as 1 | 2 | 3 | 4) : 4));
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2B7DE9] hover:bg-[#1D6AD4] text-white text-sm font-bold min-h-[44px] cursor-pointer"
              >
                <span>
                  Avançar para Etapa {genStep + 1} · {DOC_WIZARD_STEPS[genStep].title}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                key="wizard-submit"
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2B7DE9] hover:bg-[#1D6AD4] text-white font-display text-sm font-bold min-h-[48px] shadow-sm disabled:opacity-60 cursor-pointer"
              >
                {busy ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Elaborando minuta...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#FACC15]" />
                    <span>{panelMode === 'revise' ? 'Gerar nova versão revisada' : 'Gerar documento agora'}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      )}

      {/* Main Split: List of Documents & Sources + Human Review Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Documents and Sources */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <h3 className="font-display text-sm font-bold text-[#0B1E3B] mb-3">Documentos do estudante</h3>
            {documents.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                Nenhum documento ainda. Use “Cadastrar documento existente” ou “Elaborar documento”.
              </p>
            ) : (
              <ul className="space-y-2">
                {documents.map((doc) => {
                  const active = selectedDoc?.id === doc.id;
                  return (
                    <li key={doc.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDoc(doc);
                          setEditingPayload(JSON.parse(JSON.stringify(doc.content)));
                        }}
                        className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                          active ? 'border-[#2B7DE9] bg-[#F2F7FF]' : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                          <span className="font-semibold text-[#0B1E3B]">
                            {doc.docType === 'estudo_de_caso' ? 'Estudo de Caso' : doc.docType === 'paee' ? 'PAEE' : 'PEI'}
                          </span>
                          <span className="font-mono tabular-nums">v{doc.versionNumber}</span>
                        </div>
                        <p className="text-sm font-semibold text-[#0B1E3B] leading-snug">{doc.title}</p>
                        <p className="text-xs text-slate-600 mt-1">
                          {doc.status === 'minuta'
                            ? 'Minuta para revisão'
                            : doc.status === 'revisada_pela_equipe'
                            ? 'Revisada pela equipe'
                            : 'Existente'}
                          {doc.bimester ? ` · ${doc.bimester}` : ''} · {doc.authorName || 'Equipe'}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <h3 className="font-display text-sm font-bold text-[#0B1E3B] mb-3">Fontes e modelos anexados</h3>
            {sources.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">Nenhuma fonte anexada ainda.</p>
            ) : (
              <ul className="divide-y divide-slate-200">
                {sources.map((src) => (
                  <li key={src.id} className="py-2.5 first:pt-0 last:pb-0 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#0B1E3B]">{src.title}</p>
                        <p className="text-slate-500 mt-0.5">
                          {SOURCE_KIND_LABELS[src.sourceKind]} · v{src.versionNumber} · {src.status === 'substituido' ? 'Versão anterior' : 'Ativo'}
                        </p>
                      </div>
                      {!isDemo && src.originalFilename && (
                        <a
                          href={`/api/files/${src.id}/download`}
                          className="text-[#2B7DE9] hover:underline font-medium shrink-0"
                        >
                          Baixar
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right column: Human Review & Delivery Workspace */}
        <div className="lg:col-span-8">
          {!selectedDoc || !editingPayload ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-[#0B1E3B]">Selecione um documento para revisar</p>
              <p className="text-xs mt-1">Aqui você confere origem, pendências, conflitos e baixa o arquivo editável.</p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
              {/* Review Header */}
              <div className="border-b border-slate-200 pb-4 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#2B7DE9] mb-1">
                    {selectedDoc.status === 'minuta'
                      ? 'Minuta para revisão da equipe escolar'
                      : selectedDoc.status === 'revisada_pela_equipe'
                      ? 'Versão revisada pela equipe escolar'
                      : 'Documento institucional existente'}
                    {' · '}
                    Versão {selectedDoc.versionNumber}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#0B1E3B]">{selectedDoc.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Autoria: {selectedDoc.authorName}
                    {selectedDoc.informedDate ? ` · Data: ${selectedDoc.informedDate}` : ''}
                    {selectedDoc.reviewedByName ? ` · Revisado por: ${selectedDoc.reviewedByName}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setShowOriginDetails((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {showOriginDetails ? 'Ocultar origens' : 'Consultar origens'}
                  </button>
                  {selectedDoc.hasOutputFile && (
                    <a
                      href={
                        isDemo
                          ? `/api/demo/documents/${selectedDoc.id}/download${
                              getStoredDemoSessionId() ? `?demoSession=${encodeURIComponent(getStoredDemoSessionId())}` : ''
                            }`
                          : `/api/documents/${selectedDoc.id}/download`
                      }
                      download
                      onClick={() =>
                        setNotice(`Download de "${selectedDoc.title}" (.${selectedDoc.outputFileExt || 'docx'}) iniciado.`)
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0B1E3B] text-white text-xs font-semibold hover:bg-[#132D54]"
                    >
                      <Download className="w-3.5 h-3.5 text-[#FACC15]" />
                      Baixar {(selectedDoc.outputFileExt || 'docx').toUpperCase()} editável
                    </a>
                  )}
                </div>
              </div>

              {/* PEI Greeting */}
              {editingPayload.guidanceGreeting && (
                <div className="p-3.5 rounded-lg border border-[#2B7DE9]/30 bg-[#F2F7FF] text-sm text-[#0B1E3B]">
                  <strong>{editingPayload.guidanceGreeting}</strong> confira abaixo o mapeamento por fonte, as prioridades e os campos pendentes antes de registrar a revisão da equipe.
                </div>
              )}

              {/* Non-editable PDF / Missing Template Notice (Criterion F) */}
              {!editingPayload.templateEditableUsed && (
                <div className="p-4 rounded-lg border border-[#F59E0B] bg-[#FEF3C7] text-sm text-[#78350F] flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#0B1E3B]">Arquivo original não preenchido automaticamente</p>
                    <p className="mt-1">{editingPayload.templateFormatNote}</p>
                    <p className="mt-1 text-xs font-medium">
                      O conteúdo estruturado por campo/eixo permanece disponível abaixo para cópia ou revisão; anexe o modelo editável em DOCX (ou XLSX para PEI) para gerar o arquivo fiel.
                    </p>
                  </div>
                </div>
              )}

              {/* Missing Requested Files (e.g. estudo-de-caso-educacao-inclusiva) */}
              {editingPayload.missingRequestedFiles?.length > 0 && (
                <div className="p-3.5 rounded-lg border border-amber-300 bg-amber-50 text-xs text-amber-950 space-y-1">
                  <p className="font-bold">Arquivos de orientação solicitados:</p>
                  {editingPayload.missingRequestedFiles.map((m, i) => (
                    <p key={i}>• {m}</p>
                  ))}
                </div>
              )}

              {/* Source Priority Conflicts */}
              {editingPayload.conflicts?.length > 0 && (
                <div className="p-4 rounded-lg border border-red-200 bg-red-50 space-y-2">
                  <p className="text-xs font-bold text-red-900 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    Divergência entre fontes detectada (prioridade aplicada: PAEE &gt; Estudo de Caso &gt; Escopo-Sequência &gt; Guia)
                  </p>
                  {editingPayload.conflicts.map((cf, i) => (
                    <div key={i} className="bg-white border border-red-200 rounded p-3 text-xs text-slate-800 space-y-1">
                      <p className="font-bold">{cf.topic}</p>
                      <p>
                        <strong>Prioridade aplicada ({cf.higherPrioritySource}):</strong> {cf.higherPriorityValue}
                      </p>
                      <p className="text-slate-600">
                        <strong>Fonte preterida ({cf.lowerPrioritySource}):</strong> {cf.lowerPriorityValue}
                      </p>
                      <p className="text-[#0B1E3B]">{cf.resolutionNote}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Estudo de Caso Axes */}
              {editingPayload.axes && editingPayload.axes.length > 0 && (
                <div className="space-y-4">
                  <h4 className="font-display text-sm font-bold text-[#0B1E3B]">Relatório pedagógico por eixo</h4>
                  {editingPayload.axes.map((ax, idx) => {
                    const meta = ORIGIN_META[ax.originKind] || ORIGIN_META.relato_identificado;
                    return (
                      <div key={ax.axisNumber} className={`p-4 rounded-lg border ${meta.border} space-y-2.5`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h5 className="font-display text-sm font-bold text-[#0B1E3B]">{ax.title}</h5>
                          <span className={`text-xs font-semibold ${meta.text}`}>{meta.label}</span>
                        </div>
                        <textarea
                          rows={4}
                          disabled={isDemo}
                          value={ax.narrativeParagraphs.join('\n\n')}
                          onChange={(e) => {
                            const updatedAxes = [...(editingPayload.axes || [])];
                            updatedAxes[idx] = {
                              ...ax,
                              narrativeParagraphs: e.target.value.split(/\n{2,}/).filter(Boolean),
                            };
                            setEditingPayload({ ...editingPayload, axes: updatedAxes });
                          }}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm leading-relaxed"
                        />
                        {showOriginDetails && (
                          <div className="text-xs text-slate-600 space-y-1">
                            <p>
                              <strong>Origem:</strong> {ax.originReference}
                            </p>
                            {ax.reportedByBreakdown.estudante && (
                              <p>
                                <strong>Relato do estudante:</strong> {ax.reportedByBreakdown.estudante}
                              </p>
                            )}
                            {ax.reportedByBreakdown.familia && (
                              <p>
                                <strong>Relato da família:</strong> {ax.reportedByBreakdown.familia}
                              </p>
                            )}
                            {ax.reportedByBreakdown.equipe && (
                              <p>
                                <strong>Relato da equipe:</strong> {ax.reportedByBreakdown.equipe}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* PAEE Supports */}
              {editingPayload.paeeSupports && editingPayload.paeeSupports.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-display text-sm font-bold text-[#0B1E3B]">Apoios, responsabilidades e resultados (PAEE)</h4>
                  {editingPayload.paeeSupports.map((sup) => (
                    <div key={sup.id} className="p-4 rounded-lg border border-slate-200 bg-[#F6F8FB] space-y-1.5 text-sm">
                      <div className="flex flex-wrap justify-between gap-2 text-xs font-semibold text-[#0B1E3B]">
                        <span>Barreira / necessidade: {sup.barrierOrNeed}</span>
                        <span>
                          Apoio {sup.availabilityStatus} · Responsabilidade {sup.responsibilityStatus} ({sup.responsibleRole})
                        </span>
                      </div>
                      <p className="font-medium text-slate-900">{sup.supportType}</p>
                      <p className="text-xs text-slate-600">
                        Resultado {sup.outcomeStatus}: {sup.outcomeDescription}
                        {showOriginDetails ? ` · Origem: ${sup.originReference}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* PEI Objectives */}
              {editingPayload.peiObjectives && editingPayload.peiObjectives.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-display text-sm font-bold text-[#0B1E3B]">Objetivos individualizados do PEI</h4>
                  {editingPayload.peiObjectives.map((obj, idx) => {
                    const meta = ORIGIN_META[obj.originKind] || ORIGIN_META.sugestao_pedagogica;
                    return (
                      <div key={obj.id} className={`p-4 rounded-lg border ${meta.border} space-y-3`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#0B1E3B]">
                            {obj.subject} · {obj.bimester} ·{' '}
                            <span className={meta.text}>{meta.label}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => onUsePeiObjectiveInActivity(selectedDoc, obj.id, obj.adaptedObjective)}
                            className="px-3 py-1 rounded-lg bg-[#2B7DE9] text-white text-xs font-semibold hover:bg-[#1D6AD4] cursor-pointer"
                          >
                            Gerar atividade a partir deste objetivo
                          </button>
                        </div>

                        <div className="text-xs bg-white border border-slate-200 rounded p-3 space-y-1">
                          <p>
                            <strong>Habilidade (fonte):</strong>{' '}
                            {obj.skillCode ? (
                              <span className="font-mono">({obj.skillCode})</span>
                            ) : (
                              <span className="text-amber-800 font-semibold">Pendente — sem fonte curricular com código</span>
                            )}{' '}
                            {obj.skillDescription}
                          </p>
                          {obj.aesCode && (
                            <p>
                              <strong>AES:</strong> <span className="font-mono">{obj.aesCode}</span> — {obj.aesDescription}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Objetivo individualizado (editável na revisão)</label>
                          <textarea
                            rows={2}
                            disabled={isDemo}
                            value={obj.adaptedObjective}
                            onChange={(e) => {
                              const arr = [...(editingPayload.peiObjectives || [])];
                              arr[idx] = { ...obj, adaptedObjective: e.target.value };
                              setEditingPayload({ ...editingPayload, peiObjectives: arr });
                            }}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-700">
                          <p>
                            <strong>Estratégias:</strong> {obj.strategies}
                          </p>
                          <p>
                            <strong>Recursos e participação:</strong> {obj.resources} · {obj.participationModes}
                          </p>
                          <p>
                            <strong>Acompanhamento e critérios:</strong> {obj.monitoringInstruments} · {obj.successCriteria}
                          </p>
                          <p>
                            <strong>Relação Barreira → Apoio → Resultado ({obj.outcomeType}):</strong> {obj.barrier} →{' '}
                            {obj.supportOrStrategy} → {obj.outcomeText}
                          </p>
                        </div>
                        {showOriginDetails && (
                          <p className="text-xs text-slate-500">Origem: {obj.originReference}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Field-by-Field Review Table */}
              {editingPayload.fields?.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-display text-sm font-bold text-[#0B1E3B]">Conferência por campo / célula</h4>
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F6F8FB] text-slate-600 border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-3 font-semibold">Campo / Local</th>
                          <th className="py-2.5 px-3 font-semibold">Situação</th>
                          <th className="py-2.5 px-3 font-semibold">Conteúdo</th>
                          <th className="py-2.5 px-3 font-semibold">Origem / Motivo</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {editingPayload.fields.map((f) => (
                          <tr key={f.fieldKey} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-medium text-[#0B1E3B]">
                              {f.label}
                              <span className="block text-slate-500 font-normal">{f.location}</span>
                            </td>
                            <td className="py-2.5 px-3 whitespace-nowrap font-semibold">
                              {f.status === 'preservado' && <span className="text-[#0B1E3B]">Preservado</span>}
                              {f.status === 'preenchido' && <span className="text-emerald-700">Preenchido</span>}
                              {f.status === 'pendente' && <span className="text-amber-700">Pendente</span>}
                            </td>
                            <td className="py-2.5 px-3 text-slate-800">{f.value || '— (em branco)'}</td>
                            <td className="py-2.5 px-3 text-slate-600">
                              {f.originReference} · {f.statusReason}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Narrative Gaps & Pending Items */}
              {(editingPayload.narrativeGaps?.length > 0 || editingPayload.pendingItems?.length > 0) && (
                <div className="p-4 rounded-lg border border-amber-300 bg-amber-50 text-xs text-amber-950 space-y-1.5">
                  <p className="font-bold">Pendências e lacunas identificadas para decisão da equipe:</p>
                  {editingPayload.narrativeGaps.map((g, i) => (
                    <p key={`g_${i}`}>• Lacuna narrativa: {g}</p>
                  ))}
                  {editingPayload.pendingItems.map((p, i) => (
                    <p key={`p_${i}`}>• Pendência: {p}</p>
                  ))}
                </div>
              )}

              {/* Original vs Generated File Comparison Report */}
              {editingPayload.comparisonReport && (
                <div className="p-4 rounded-lg border border-slate-200 bg-[#F6F8FB] text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-[#0B1E3B] flex items-center gap-1.5">
                      <FileSpreadsheet className="w-4 h-4 text-[#2B7DE9]" />
                      Comparação automática: Modelo original × Arquivo gerado ({editingPayload.comparisonReport.originalFormat})
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 tabular-nums">
                    <div>
                      <span className="text-slate-500 block">Pré-preenchidos preservados</span>
                      <strong className="text-sm text-[#0B1E3B]">{editingPayload.comparisonReport.preservedPrefilledCount}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Fórmulas preservadas</span>
                      <strong className="text-sm text-[#0B1E3B]">{editingPayload.comparisonReport.preservedFormulasCount}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Mesclagens preservadas</span>
                      <strong className="text-sm text-[#0B1E3B]">{editingPayload.comparisonReport.preservedMergesCount}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Campos preenchidos</span>
                      <strong className="text-sm text-[#0B1E3B]">{editingPayload.comparisonReport.filledFieldsCount}</strong>
                    </div>
                  </div>
                  <p className="text-slate-600">{editingPayload.comparisonReport.visualInspectionNote}</p>
                </div>
              )}

              {/* Action Footer: Save Minuta vs Register Team Review */}
              {!isDemo && selectedDoc.status !== 'existente' && (
                <div className="border-t border-slate-200 pt-4 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleSaveReview(false)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-[#0B1E3B] hover:border-[#2B7DE9] cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Salvar minuta
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleSaveReview(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2B7DE9] text-white text-sm font-semibold hover:bg-[#1D6AD4] cursor-pointer"
                  >
                    <FileCheck2 className="w-4 h-4" />
                    Registrar como revisada pela equipe
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
