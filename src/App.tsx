import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRightLeft,
  BookOpen,
  Building2,
  ClipboardCheck,
  HelpCircle,
  Home,
  KeyRound,
  LayoutGrid,
  Lock,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import { apiJson } from './api';
import { ActivitiesTab } from './components/ActivitiesTab';
import { DevelopmentTab } from './components/DevelopmentTab';
import { DocumentsTab } from './components/DocumentsTab';
import { EntranceView } from './components/EntranceView';
import { FeedbackModal } from './components/FeedbackModal';
import { HelpCenterView } from './components/HelpCenterView';
import { HomeDashboard, type HomeActionTarget } from './components/HomeDashboard';
import { LuminextAdminView } from './components/LuminextAdminView';
import { PedagogicalProfileTab } from './components/PedagogicalProfileTab';
import { SchoolAdminModal } from './components/SchoolAdminModal';
import { StudentOverviewTab } from './components/StudentOverviewTab';
import type {
  ActivityKind,
  ApplicationFeedback,
  DemoProfileInfo,
  DemoProfileMode,
  PedagogicalActivity,
  PedagogicalDocument,
  RecentWorkspaceItem,
  SourceRecord,
  Student,
  UpdateAlert,
  UserSummary,
  WorkspaceInvitation,
  WorkspaceSummary,
} from './types';

type ProfileTab = 'visao_geral' | 'perfil' | 'documentos' | 'atividades' | 'desenvolvimento';
type MainViewMode = 'inicio' | 'estudante' | 'ajuda';
type AppFontScale = 'md' | 'lg' | 'xl';

export default function App() {
  const [booting, setBooting] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [demoProfile, setDemoProfile] = useState<DemoProfileInfo | null>(null);
  const [user, setUser] = useState<UserSummary | null>(null);
  const [workspaces, setWorkspaces] = useState<WorkspaceSummary[]>([]);
  const [pendingInvites, setPendingInvites] = useState<WorkspaceInvitation[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>('');

  const [students, setStudents] = useState<Student[]>([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [viewMode, setViewMode] = useState<MainViewMode>('inicio');
  const [activeTab, setActiveTab] = useState<ProfileTab>('visao_geral');
  const [docSubAction, setDocSubAction] = useState<
    'none' | 'add_existing' | 'elaborate_estudo' | 'elaborate_paee' | 'elaborate_pei'
  >('none');
  const [activityInitialKind, setActivityInitialKind] = useState<ActivityKind>('atividade');
  const [initialActivityId, setInitialActivityId] = useState<string | null>(null);

  // Recent Workspace Items (Home Dashboard)
  const [recentItems, setRecentItems] = useState<RecentWorkspaceItem[]>([]);

  // Accessibility: Platform Font Zoom (WCAG 2.2 AA text resize support)
  const [fontScale, setFontScale] = useState<AppFontScale>(() => {
    try {
      const saved = window.localStorage.getItem('apoia_font_scale');
      if (saved === 'lg' || saved === 'xl') return saved;
    } catch {
      // ignore storage errors
    }
    return 'md';
  });

  useEffect(() => {
    const html = document.documentElement;
    if (fontScale === 'md') {
      html.removeAttribute('data-font-scale');
    } else {
      html.setAttribute('data-font-scale', fontScale);
    }
    try {
      window.localStorage.setItem('apoia_font_scale', fontScale);
    } catch {
      // ignore storage errors
    }
  }, [fontScale]);

  // Student Overview Data
  const [sources, setSources] = useState<SourceRecord[]>([]);
  const [documents, setDocuments] = useState<PedagogicalDocument[]>([]);
  const [activities, setActivities] = useState<PedagogicalActivity[]>([]);
  const [applications, setApplications] = useState<ApplicationFeedback[]>([]);
  const [alerts, setAlerts] = useState<UpdateAlert[]>([]);

  // Route & Admin Login State (/admin & /definir-senha)
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [adminLoginEmail, setAdminLoginEmail] = useState('');
  const [adminLoginPassword, setAdminLoginPassword] = useState('');
  const [adminLoginError, setAdminLoginError] = useState('');
  const [adminLoginLoading, setAdminLoginLoading] = useState(false);
  const [hasMasterAdmin, setHasMasterAdmin] = useState(true);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showCreateStudent, setShowCreateStudent] = useState(false);
  const [newStdName, setNewStdName] = useState('');
  const [newStdCode, setNewStdCode] = useState('');
  const [newStdGrade, setNewStdGrade] = useState('');
  const [newStdClass, setNewStdClass] = useState('');
  const [showSchoolAdmin, setShowSchoolAdmin] = useState(false);
  const [schoolAdminInitialTab, setSchoolAdminInitialTab] = useState<'equipe' | 'transferencias'>('equipe');
  const [feedbackActivity, setFeedbackActivity] = useState<PedagogicalActivity | null>(null);
  const [preselectedPeiObjective, setPreselectedPeiObjective] = useState<{
    docId: string;
    objectiveId: string;
    objectiveText: string;
    subject: string;
    bimester: string;
  } | null>(null);

  // Create School / Accept Invite inline form
  const [showJoinOrCreateSchool, setShowJoinOrCreateSchool] = useState(false);
  const [newSchoolName, setNewSchoolName] = useState('');
  const [inviteCodeInput, setInviteCodeInput] = useState('');

  const isAdminRoute = currentPath === '/admin' || currentPath.startsWith('/admin/');
  const isDefinePasswordRoute = currentPath === '/definir-senha';

  const navigateTo = (targetPath: string) => {
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setCurrentPath(targetPath.split('?')[0] || '/');
  };

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (isAdminRoute) {
      apiJson<{ hasMasterAdmin: boolean }>('/api/luminext/status')
        .then((res) => setHasMasterAdmin(res.hasMasterAdmin))
        .catch(() => {});
    }
  }, [isAdminRoute]);

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.id === activeWorkspaceId) || workspaces[0] || null,
    [workspaces, activeWorkspaceId]
  );

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || null,
    [students, selectedStudentId]
  );

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.displayName.toLowerCase().includes(q) ||
        s.codeOrInitials.toLowerCase().includes(q) ||
        s.gradeLevel.toLowerCase().includes(q)
    );
  }, [students, studentSearch]);

  const loadSession = async () => {
    setBooting(true);
    try {
      const me = await apiJson<{
        authenticated: boolean;
        user: UserSummary | null;
        workspaces: WorkspaceSummary[];
        pendingInvitations: WorkspaceInvitation[];
      }>('/api/auth/me');
      if (me.authenticated && me.user) {
        setUser(me.user);
        setWorkspaces(me.workspaces);
        setPendingInvites(me.pendingInvitations || []);
        setActiveWorkspaceId((prev) =>
          prev && me.workspaces.some((w) => w.id === prev) ? prev : me.workspaces[0]?.id || ''
        );
      } else {
        setUser(null);
      }
    } finally {
      setBooting(false);
    }
  };

  useEffect(() => {
    loadSession();
  }, []);

  const loadWorkspaceRecent = async (wsId: string) => {
    if (!wsId || isDemo) return;
    try {
      const res = await apiJson<{ items: RecentWorkspaceItem[] }>(`/api/workspaces/${wsId}/recent`);
      setRecentItems(res.items || []);
    } catch {
      setRecentItems([]);
    }
  };

  const loadWorkspaceStudents = async (wsId: string) => {
    if (!wsId || isDemo) return;
    try {
      const res = await apiJson<{ students: Student[] }>(`/api/workspaces/${wsId}/students`);
      setStudents(res.students);
      setSelectedStudentId((prev) =>
        prev && res.students.some((s) => s.id === prev) ? prev : res.students[0]?.id || ''
      );
      loadWorkspaceRecent(wsId);
    } catch {
      setStudents([]);
      setSelectedStudentId('');
      setRecentItems([]);
    }
  };

  useEffect(() => {
    if (user && activeWorkspaceId && !isDemo) {
      loadWorkspaceStudents(activeWorkspaceId);
    }
  }, [user, activeWorkspaceId, isDemo]);

  const loadStudentOverview = async (studentId: string) => {
    if (!studentId || isDemo) return;
    try {
      const res = await apiJson<{
        student: Student;
        sources: SourceRecord[];
        documents: PedagogicalDocument[];
        activities: PedagogicalActivity[];
        applications: ApplicationFeedback[];
        alerts: UpdateAlert[];
      }>(`/api/students/${studentId}/overview`);
      setSources(res.sources);
      setDocuments(res.documents);
      setActivities(res.activities);
      setApplications(res.applications);
      setAlerts(res.alerts);
      if (activeWorkspaceId) {
        loadWorkspaceRecent(activeWorkspaceId);
      }
    } catch {
      setSources([]);
      setDocuments([]);
      setActivities([]);
      setApplications([]);
      setAlerts([]);
    }
  };

  useEffect(() => {
    if (selectedStudentId && !isDemo) {
      loadStudentOverview(selectedStudentId);
    }
  }, [selectedStudentId, isDemo]);

  const applyDemoPayload = (
    res: {
      user: UserSummary;
      demoProfile: DemoProfileInfo;
      workspace: WorkspaceSummary;
      students: Student[];
      sources: SourceRecord[];
      documents: PedagogicalDocument[];
      activities: PedagogicalActivity[];
      applications: ApplicationFeedback[];
      alerts: UpdateAlert[];
    },
    preferredStudentId?: string
  ) => {
    setIsDemo(true);
    setDemoProfile(res.demoProfile);
    setUser(res.user);
    setWorkspaces([res.workspace]);
    setActiveWorkspaceId(res.workspace.id);
    setStudents(res.students);
    const chosenId =
      preferredStudentId && res.students.some((s) => s.id === preferredStudentId)
        ? preferredStudentId
        : res.students[0]?.id || '';
    setSelectedStudentId(chosenId);
    setSources(res.sources.filter((s) => s.studentId === chosenId));
    setDocuments(res.documents.filter((d) => d.studentId === chosenId));
    setActivities(res.activities.filter((a) => a.studentId === chosenId));
    setApplications(res.applications.filter((ap) => ap.studentId === chosenId));
    setAlerts([]);

    // Build Recent Items across visible demo students
    const studentNameMap = new Map(res.students.map((s) => [s.id, s.displayName]));
    const demoRecent: RecentWorkspaceItem[] = [
      ...res.activities.map((a) => ({
        id: a.id,
        itemType: (a.kind === 'plano_de_aula' ? 'plano_de_aula' : 'atividade') as RecentWorkspaceItem['itemType'],
        title: a.title,
        subtitle: a.subject || 'Atividade',
        studentId: a.studentId,
        studentDisplayName: studentNameMap.get(a.studentId) || 'Estudante',
        updatedAt: a.updatedAt,
        versionNumber: a.versionNumber || 1,
      })),
      ...res.documents.map((d) => ({
        id: d.id,
        itemType: d.docType as RecentWorkspaceItem['itemType'],
        title: d.title,
        subtitle: d.subject || 'Documento pedagógico',
        studentId: d.studentId,
        studentDisplayName: studentNameMap.get(d.studentId) || 'Estudante',
        updatedAt: d.updatedAt,
        versionNumber: d.versionNumber || 1,
      })),
    ]
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
      .slice(0, 8);
    setRecentItems(demoRecent);
  };

  const loadDemoState = async (
    preferredStudentId?: string,
    profileMode?: DemoProfileMode,
    teacherUserId?: string
  ) => {
    const params = new URLSearchParams();
    if (profileMode) params.set('profile', profileMode);
    if (teacherUserId) params.set('teacherUserId', teacherUserId);
    const qs = params.toString();
    const res = await apiJson<any>(`/api/demo/state${qs ? `?${qs}` : ''}`);
    applyDemoPayload(res, preferredStudentId);
  };

  const handleSwitchDemoProfile = async (mode: DemoProfileMode, teacherUserId?: string) => {
    const res = await apiJson<any>('/api/demo/profile', {
      method: 'POST',
      body: JSON.stringify({ mode, teacherUserId }),
    });
    setShowSchoolAdmin(false);
    applyDemoPayload(res, selectedStudentId);
    setViewMode('inicio');
  };

  const handleSelectStudentInWorkspace = async (sid: string, targetTab: ProfileTab = 'visao_geral') => {
    setSelectedStudentId(sid);
    setActiveTab(targetTab);
    setViewMode('estudante');
    setDocSubAction('none');
    setInitialActivityId(null);
    setMobileMenuOpen(false);
    if (isDemo) {
      await loadDemoState(sid);
    }
  };

  const handleHomeAction = async (action: HomeActionTarget) => {
    setMobileMenuOpen(false);
    setInitialActivityId(null);

    if (action === 'central_ajuda') {
      setViewMode('ajuda');
      return;
    }

    if (action === 'transferencias') {
      setSchoolAdminInitialTab('transferencias');
      setShowSchoolAdmin(true);
      return;
    }

    // Actions requiring a student context
    const targetSid = selectedStudentId || students[0]?.id || '';
    if (!targetSid) {
      if (canRegisterStudent) {
        setShowCreateStudent(true);
      } else {
        setViewMode('estudante');
      }
      return;
    }

    if (targetSid !== selectedStudentId) {
      setSelectedStudentId(targetSid);
      if (isDemo) {
        await loadDemoState(targetSid);
      }
    }

    setViewMode('estudante');
    switch (action) {
      case 'criar_atividade':
        setActivityInitialKind('atividade');
        setActiveTab('atividades');
        setDocSubAction('none');
        break;
      case 'plano_de_aula':
        setActivityInitialKind('plano_de_aula');
        setActiveTab('atividades');
        setDocSubAction('none');
        break;
      case 'meus_estudantes':
        setActiveTab('visao_geral');
        setDocSubAction('none');
        break;
      case 'estudo_de_caso':
        setActiveTab('documentos');
        setDocSubAction('elaborate_estudo');
        break;
      case 'pei':
        setActiveTab('documentos');
        setDocSubAction('elaborate_pei');
        break;
      case 'paee':
        setActiveTab('documentos');
        setDocSubAction('elaborate_paee');
        break;
      case 'meus_documentos':
        setActiveTab('documentos');
        setDocSubAction('none');
        break;
      case 'avaliacao':
        setActiveTab('desenvolvimento');
        setDocSubAction('none');
        break;
    }
  };

  const handleResumeRecentItem = async (item: RecentWorkspaceItem) => {
    setMobileMenuOpen(false);
    if (item.studentId !== selectedStudentId) {
      setSelectedStudentId(item.studentId);
      if (isDemo) {
        await loadDemoState(item.studentId);
      }
    }
    setViewMode('estudante');
    if (item.itemType === 'atividade' || item.itemType === 'plano_de_aula') {
      setActivityInitialKind(item.itemType === 'plano_de_aula' ? 'plano_de_aula' : 'atividade');
      setInitialActivityId(item.id);
      setActiveTab('atividades');
      setDocSubAction('none');
    } else {
      setInitialActivityId(null);
      setActiveTab('documentos');
      setDocSubAction('none');
    }
  };

  const handleLogoutOrEndDemo = async () => {
    if (isDemo) {
      await apiJson('/api/demo/end', { method: 'POST' });
      setIsDemo(false);
      setDemoProfile(null);
      setUser(null);
      setWorkspaces([]);
      setStudents([]);
      setSelectedStudentId('');
      setRecentItems([]);
      setViewMode('inicio');
      return;
    }
    await apiJson('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setWorkspaces([]);
    setStudents([]);
    setSelectedStudentId('');
    setRecentItems([]);
    setViewMode('inicio');
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorkspace) return;
    if (isDemo) {
      const res = await apiJson<{ student: Student }>('/api/demo/students', {
        method: 'POST',
        body: JSON.stringify({
          displayName: newStdName,
          codeOrInitials: newStdCode,
          gradeLevel: newStdGrade,
          classroom: newStdClass,
        }),
      });
      setShowCreateStudent(false);
      setNewStdName('');
      setNewStdCode('');
      setNewStdGrade('');
      setNewStdClass('');
      await loadDemoState(res.student.id);
      setViewMode('estudante');
      setActiveTab('perfil');
      return;
    }
    const res = await apiJson<{ student: Student }>(`/api/workspaces/${activeWorkspace.id}/students`, {
      method: 'POST',
      body: JSON.stringify({
        displayName: newStdName,
        codeOrInitials: newStdCode,
        schoolName: activeWorkspace.type === 'school' ? activeWorkspace.name : '',
        gradeLevel: newStdGrade,
        classroom: newStdClass,
      }),
    });
    setShowCreateStudent(false);
    setNewStdName('');
    setNewStdCode('');
    setNewStdGrade('');
    setNewStdClass('');
    await loadWorkspaceStudents(activeWorkspace.id);
    setSelectedStudentId(res.student.id);
    setViewMode('estudante');
    setActiveTab('perfil');
  };

  const handleCreateSchoolWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchoolName.trim()) return;
    const res = await apiJson<{ workspaceId: string; workspaces: WorkspaceSummary[] }>('/api/workspaces/school', {
      method: 'POST',
      body: JSON.stringify({ name: newSchoolName }),
    });
    setWorkspaces(res.workspaces);
    setActiveWorkspaceId(res.workspaceId);
    setNewSchoolName('');
    setShowJoinOrCreateSchool(false);
  };

  const handleAcceptInvite = async (tokenToUse: string) => {
    const res = await apiJson<{ workspaceId: string; workspaces: WorkspaceSummary[] }>('/api/workspaces/accept-invite', {
      method: 'POST',
      body: JSON.stringify({ token: tokenToUse }),
    });
    setWorkspaces(res.workspaces);
    setActiveWorkspaceId(res.workspaceId);
    setInviteCodeInput('');
    setShowJoinOrCreateSchool(false);
    await loadSession();
  };

  const handleAdminRouteLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoginError('');
    setAdminLoginLoading(true);
    try {
      const res = await apiJson<{ user: UserSummary; workspaces: WorkspaceSummary[] }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: adminLoginEmail, password: adminLoginPassword }),
      });
      setIsDemo(false);
      setDemoProfile(null);
      setUser(res.user);
      setWorkspaces(res.workspaces);
      setActiveWorkspaceId(res.workspaces[0]?.id || '');
      setAdminLoginPassword('');
    } catch (err: any) {
      setAdminLoginError(err?.message || 'Não foi possível autenticar.');
    } finally {
      setAdminLoginLoading(false);
    }
  };

  if (booting) {
    return (
      <div className="min-h-screen bg-[#E8EFF7] flex items-center justify-center text-base text-slate-600">
        Carregando ApoIA.Edu...
      </div>
    );
  }

  // Exclusive /admin route (accessible only to authenticated LumiNext Tech admins)
  if (isAdminRoute) {
    if (!user || isDemo) {
      return (
        <div className="min-h-screen bg-[#0B1E3B] text-white flex flex-col justify-between p-6">
          <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
            <span className="font-display text-lg font-bold tracking-tight">
              ApoIA.Edu · LumiNext Tech Admin
            </span>
            <button
              type="button"
              onClick={() => navigateTo('/')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer min-h-[40px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Voltar para o ApoIA.Edu
            </button>
          </div>

          <div className="max-w-md w-full mx-auto bg-white text-slate-900 rounded-xl border border-slate-200 p-7 shadow-xl space-y-5 my-10">
            <div>
              <p className="text-xs font-semibold text-[#2B7DE9] flex items-center gap-1.5 mb-1">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                Área Administrativa Exclusiva (/admin)
              </p>
              <h1 className="font-display text-2xl font-bold text-[#0B1E3B]">Acesso LumiNext Tech</h1>
              <p className="text-xs text-slate-600 mt-1">
                Entre com uma conta administradora autorizada da LumiNext Tech. Não há cadastro público de administradores.
              </p>
            </div>

            {!hasMasterAdmin && (
              <div className="p-3.5 rounded-lg bg-[#FEF3C7] border border-[#F59E0B] text-[#78350F] text-xs space-y-1">
                <p className="font-bold">Primeira conta administradora ainda não configurada</p>
                <p>
                  Configure no servidor usando as variáveis{' '}
                  <code className="font-mono">LUMINEXT_ADMIN_EMAIL</code> e{' '}
                  <code className="font-mono">LUMINEXT_ADMIN_PASSWORD</code> ou execute{' '}
                  <code className="font-mono">npm run admin:init</code>.
                </p>
              </div>
            )}

            {adminLoginError && (
              <div role="alert" className="p-3 rounded-lg border border-red-300 bg-red-50 text-red-900 text-xs">
                {adminLoginError}
              </div>
            )}

            <form onSubmit={handleAdminRouteLogin} className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  E-mail administrativo LumiNext
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={adminLoginEmail}
                  onChange={(e) => setAdminLoginEmail(e.target.value)}
                  placeholder="admin@luminext.tech"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label htmlFor="admin-pass" className="block text-xs font-semibold text-slate-700 mb-1">
                  Senha administrativa
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  required
                  value={adminLoginPassword}
                  onChange={(e) => setAdminLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={adminLoginLoading}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#2B7DE9] hover:bg-[#1D6AD4] text-white text-sm font-semibold cursor-pointer disabled:opacity-60 min-h-[44px]"
              >
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                {adminLoginLoading ? 'Autenticando...' : 'Entrar no Painel LumiNext'}
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-slate-400">
            LumiNext Tech · ApoIA.Edu Educação Inclusiva · Segurança e LGPD
          </p>
        </div>
      );
    }

    if (user.accountType !== 'luminext_admin') {
      return (
        <div className="min-h-screen bg-[#E8EFF7] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-red-200 rounded-xl p-8 text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-700 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="font-display text-xl font-bold text-[#0B1E3B]">
              403 · Acesso Restrito à LumiNext Tech
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Sua conta (<strong className="font-mono">{user.email}</strong>) não possui permissão de administradora da LumiNext Tech. Professores e gestores escolares não têm acesso à rota <code className="font-mono">/admin</code>.
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => navigateTo('/')}
                className="px-4 py-2 rounded-lg bg-[#0B1E3B] text-white text-sm font-semibold cursor-pointer min-h-[44px]"
              >
                Voltar ao espaço pedagógico
              </button>
              <button
                type="button"
                onClick={handleLogoutOrEndDemo}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold cursor-pointer min-h-[44px]"
              >
                Sair da conta
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#E8EFF7] text-slate-900 flex flex-col">
        <header className="bg-[#0B1E3B] text-white border-b border-[#1E3A63] px-6 py-4">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-[#FACC15]" aria-hidden="true" />
              <div>
                <p className="font-display text-base font-bold leading-tight">
                  ApoIA.Edu · Administração LumiNext Tech
                </p>
                <p className="text-xs text-slate-300">
                  {user.name} ({user.email})
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigateTo('/')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer min-h-[40px]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Ir para Espaço Pedagógico
              </button>
              <button
                type="button"
                onClick={handleLogoutOrEndDemo}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1E3B] text-xs font-bold cursor-pointer min-h-[40px]"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Encerrar sessão
              </button>
            </div>
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <LuminextAdminView currentUserId={user.id} />
        </main>
      </div>
    );
  }

  if (!user) {
    const searchParams = isDefinePasswordRoute ? new URLSearchParams(window.location.search) : null;
    const inviteEmail = searchParams?.get('email') || '';
    const inviteToken = searchParams?.get('token') || '';
    return (
      <EntranceView
        initialResetEmail={inviteEmail}
        initialResetToken={inviteToken}
        onClearResetRoute={() => {
          if (isDefinePasswordRoute) navigateTo('/');
        }}
        onAuthenticated={(u, ws, prefId) => {
          setIsDemo(false);
          setDemoProfile(null);
          setUser(u);
          setWorkspaces(ws);
          setActiveWorkspaceId(prefId || ws[0]?.id || '');
          setViewMode('inicio');
          if (u.accountType === 'luminext_admin') {
            navigateTo('/admin');
          }
        }}
        onStartDemo={(profile) => {
          setViewMode('inicio');
          loadDemoState(undefined, profile);
        }}
      />
    );
  }

  const canRegisterStudent =
    Boolean(activeWorkspace) &&
    (activeWorkspace!.type === 'individual' || activeWorkspace!.role === 'admin') &&
    (!isDemo || demoProfile?.mode === 'school_admin');

  const canManageTransfers =
    Boolean(activeWorkspace) &&
    activeWorkspace!.type === 'school' &&
    activeWorkspace!.role === 'admin' &&
    (!isDemo || demoProfile?.mode === 'school_admin');

  const canManageWorkspace = Boolean(activeWorkspace) && (!isDemo || demoProfile?.mode === 'school_admin');

  return (
    <div className="min-h-screen bg-[#E8EFF7] text-slate-900 flex flex-col lg:flex-row">
      {/* WCAG 2.2 AA Skip Link */}
      <a href="#main-content" className="skip-link">
        Pular para o conteúdo principal
      </a>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#071429]/60 lg:hidden no-print"
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Categorized Left Sidebar */}
      <aside
        aria-label="Menu principal de navegação"
        className={`no-print fixed inset-y-0 left-0 z-40 w-[280px] bg-[#0B1E3B] text-white flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setViewMode('inicio');
              setMobileMenuOpen(false);
            }}
            className="text-left cursor-pointer"
          >
            <span className="font-display text-lg font-bold tracking-tight block">ApoIA.Edu</span>
            <span className="text-xs text-slate-300 block">Educação Inclusiva · LumiNext Tech</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Fechar menu lateral"
            className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Workspace Switcher */}
        <div className="p-4 border-b border-white/10 space-y-2">
          <label htmlFor="ws-select" className="block text-xs font-medium text-slate-300">
            Espaço de trabalho
          </label>
          <select
            id="ws-select"
            value={activeWorkspace?.id || ''}
            disabled={isDemo}
            onChange={(e) => setActiveWorkspaceId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#132D54] border border-white/15 text-sm text-white min-h-[40px]"
          >
            {workspaces.map((w) => (
              <option key={w.id} value={w.id}>
                {w.type === 'individual' ? 'Individual: ' : 'Escola: '}
                {w.name}
              </option>
            ))}
          </select>

          {!isDemo && (
            <button
              type="button"
              onClick={() => setShowJoinOrCreateSchool((v) => !v)}
              className="text-xs text-[#93C5FD] hover:text-white underline cursor-pointer"
            >
              + Nova escola ou código de convite
            </button>
          )}

          {showJoinOrCreateSchool && !isDemo && (
            <div className="p-3 rounded-lg bg-[#071429] border border-white/15 space-y-3 text-xs mt-2">
              <form onSubmit={handleCreateSchoolWorkspace} className="space-y-1.5">
                <label className="block text-slate-300">Criar espaço de escola</label>
                <input
                  type="text"
                  value={newSchoolName}
                  onChange={(e) => setNewSchoolName(e.target.value)}
                  placeholder="Nome da escola"
                  className="w-full px-2.5 py-2 rounded bg-[#132D54] border border-white/20 text-white"
                />
                <button type="submit" className="w-full py-2 rounded bg-[#2B7DE9] font-semibold cursor-pointer">
                  Criar escola
                </button>
              </form>
              <div className="border-t border-white/10 pt-2 space-y-1.5">
                <label className="block text-slate-300">Entrar por código de convite</label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={inviteCodeInput}
                    onChange={(e) => setInviteCodeInput(e.target.value)}
                    placeholder="CONV-..."
                    className="flex-1 px-2 py-2 rounded bg-[#132D54] border border-white/20 text-white font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => handleAcceptInvite(inviteCodeInput)}
                    className="px-3 py-2 rounded bg-[#F59E0B] text-[#0B1E3B] font-bold cursor-pointer"
                  >
                    Entrar
                  </button>
                </div>
              </div>
            </div>
          )}

          {pendingInvites.length > 0 && !isDemo && (
            <div className="p-2.5 rounded-lg bg-[#FEF3C7] text-[#0B1E3B] text-xs space-y-1">
              <p className="font-bold">Convite pendente:</p>
              {pendingInvites.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between gap-2">
                  <span className="truncate">{inv.workspaceName}</span>
                  <button
                    type="button"
                    onClick={() => handleAcceptInvite(inv.token)}
                    className="px-2.5 py-1 rounded bg-[#0B1E3B] text-white font-semibold cursor-pointer"
                  >
                    Aceitar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Categorized Navigation Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {/* Category 1: Principal */}
          <div className="space-y-1">
            <p className="px-2.5 text-xs font-semibold text-slate-400">Navegação</p>
            <button
              type="button"
              onClick={() => {
                setViewMode('inicio');
                setMobileMenuOpen(false);
              }}
              aria-current={viewMode === 'inicio' ? 'page' : undefined}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors min-h-[44px] cursor-pointer ${
                viewMode === 'inicio' ? 'bg-[#2B7DE9] text-white' : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Página inicial</span>
            </button>

            <button
              type="button"
              onClick={() => handleHomeAction('criar_atividade')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors min-h-[44px] cursor-pointer ${
                viewMode === 'estudante' && activeTab === 'atividades' && activityInitialKind === 'atividade'
                  ? 'bg-[#2B7DE9] text-white'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0 text-[#FACC15]" aria-hidden="true" />
              <span>Criar atividade</span>
            </button>

            <button
              type="button"
              onClick={() => handleHomeAction('plano_de_aula')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors min-h-[44px] cursor-pointer ${
                viewMode === 'estudante' && activeTab === 'atividades' && activityInitialKind === 'plano_de_aula'
                  ? 'bg-[#2B7DE9] text-white font-semibold'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Plano de Aula</span>
            </button>

            <button
              type="button"
              onClick={() => handleHomeAction('meus_documentos')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors min-h-[44px] cursor-pointer ${
                viewMode === 'estudante' && activeTab === 'documentos'
                  ? 'bg-[#2B7DE9] text-white font-semibold'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>PEI, PAEE e Estudo</span>
            </button>

            <button
              type="button"
              onClick={() => handleHomeAction('avaliacao')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors min-h-[44px] cursor-pointer ${
                viewMode === 'estudante' && activeTab === 'desenvolvimento'
                  ? 'bg-[#2B7DE9] text-white font-semibold'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Acompanhamento</span>
            </button>
          </div>

          {/* Category 2: Meus Estudantes */}
          <div className="space-y-2.5 pt-3 border-t border-white/10">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                Estudantes ({students.length})
              </span>
              {canRegisterStudent && (
                <button
                  type="button"
                  onClick={() => setShowCreateStudent(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2B7DE9] text-white text-xs font-semibold hover:bg-[#1D6AD4] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Novo
                </button>
              )}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" aria-hidden="true" />
              <input
                type="search"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Buscar estudante..."
                aria-label="Buscar estudante"
                className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#132D54] border border-white/15 text-xs text-white placeholder:text-slate-400 min-h-[38px]"
              />
            </div>

            {filteredStudents.length === 0 ? (
              <p className="text-xs text-slate-400 py-3 text-center">
                {students.length === 0
                  ? canRegisterStudent
                    ? 'Nenhum estudante cadastrado.'
                    : 'Nenhum estudante vinculado.'
                  : 'Nenhum resultado na busca.'}
              </p>
            ) : (
              <ul className="space-y-1">
                {filteredStudents.map((st) => {
                  const active = viewMode === 'estudante' && st.id === selectedStudentId;
                  return (
                    <li key={st.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectStudentInWorkspace(st.id)}
                        className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors min-h-[44px] cursor-pointer ${
                          active ? 'bg-[#2B7DE9] text-white font-semibold' : 'text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        <span className="block truncate">{st.displayName}</span>
                        <span className="block text-xs opacity-80 truncate">
                          {[st.gradeLevel, st.classroom].filter(Boolean).join(' · ') || st.codeOrInitials || 'Perfil parcial'}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Category 3: Gestão e Suporte */}
          <div className="space-y-1 pt-3 border-t border-white/10">
            <p className="px-2.5 text-xs font-semibold text-slate-400">Gestão e suporte</p>
            {canManageTransfers && (
              <button
                type="button"
                onClick={() => {
                  setSchoolAdminInitialTab('transferencias');
                  setShowSchoolAdmin(true);
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10 min-h-[44px] cursor-pointer"
              >
                <ArrowRightLeft className="w-4 h-4 shrink-0 text-[#93C5FD]" aria-hidden="true" />
                <span>Transferências</span>
              </button>
            )}
            {canManageWorkspace && (
              <button
                type="button"
                onClick={() => {
                  setSchoolAdminInitialTab('equipe');
                  setShowSchoolAdmin(true);
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10 min-h-[44px] cursor-pointer"
              >
                <Settings2 className="w-4 h-4 shrink-0 text-[#FACC15]" aria-hidden="true" />
                <span>{isDemo ? 'Equipe e modelos' : 'Modelos e equipe'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setViewMode('ajuda');
                setMobileMenuOpen(false);
              }}
              aria-current={viewMode === 'ajuda' ? 'page' : undefined}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors min-h-[44px] cursor-pointer ${
                viewMode === 'ajuda' ? 'bg-[#2B7DE9] text-white font-semibold' : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Central de ajuda</span>
            </button>
          </div>
        </div>

        {/* User Footer */}
        <div className="p-4 border-t border-white/10 space-y-2 text-xs">
          <div className="flex items-center gap-2 text-slate-200">
            <User className="w-4 h-4 shrink-0 text-[#93C5FD]" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-semibold truncate">{user.name}</p>
              <p className="text-slate-400 truncate">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogoutOrEndDemo}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold min-h-[42px] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            {isDemo ? 'Encerrar demonstração' : 'Encerrar sessão'}
          </button>
        </div>
      </aside>

      {/* Main Viewport */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
        {/* Demo Warning Banner + Profile Switcher */}
        {isDemo && (
          <div className="no-print bg-[#FEF3C7] border-b border-[#F59E0B] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#78350F]">
            <div className="space-y-1.5">
              <p>
                <strong>Modo Demonstração (sessão isolada):</strong> teste livremente como <strong>Perfil Escola</strong> ou{' '}
                <strong>Perfil Professor(a)</strong>.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSwitchDemoProfile('school_admin')}
                  className={`px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer border ${
                    demoProfile?.mode === 'school_admin'
                      ? 'bg-[#0B1E3B] text-white border-[#0B1E3B]'
                      : 'bg-white text-[#0B1E3B] border-amber-400 hover:bg-amber-50'
                  }`}
                >
                  Perfil Escola
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchDemoProfile('teacher', demoProfile?.activeTeacherUserId)}
                  className={`px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer border ${
                    demoProfile?.mode === 'teacher'
                      ? 'bg-[#2B7DE9] text-white border-[#2B7DE9]'
                      : 'bg-white text-[#0B1E3B] border-amber-400 hover:bg-amber-50'
                  }`}
                >
                  Perfil Professor(a)
                </button>
                {demoProfile?.mode === 'teacher' && demoProfile.teachers.length > 0 && (
                  <select
                    aria-label="Selecionar professor na demonstração"
                    value={demoProfile.activeTeacherUserId}
                    onChange={(e) => handleSwitchDemoProfile('teacher', e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-amber-400 bg-white text-[#0B1E3B] font-medium max-w-full"
                  >
                    {demoProfile.teachers.map((t) => (
                      <option key={t.userId} value={t.userId}>
                        {t.name} ({t.email})
                        {t.status === 'revoked' ? ' — Acesso encerrado' : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogoutOrEndDemo}
              className="px-3 py-1.5 rounded-lg bg-[#0B1E3B] text-white font-semibold cursor-pointer shrink-0"
            >
              Sair da demonstração
            </button>
          </div>
        )}

        {/* Top Contextual Header */}
        <header className="no-print bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu lateral"
              className="lg:hidden p-2 rounded-lg border border-slate-300 text-slate-700 min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <nav aria-label="Localização atual" className="min-w-0">
              <p className="text-xs sm:text-sm text-slate-600 truncate flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-[#2B7DE9] shrink-0" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => setViewMode('inicio')}
                  className="hover:text-[#0B1E3B] hover:underline truncate cursor-pointer"
                >
                  {activeWorkspace?.name || 'ApoIA.Edu'}
                </button>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-[#0B1E3B] truncate">
                  {viewMode === 'inicio'
                    ? 'Página inicial'
                    : viewMode === 'ajuda'
                    ? 'Central de ajuda'
                    : selectedStudent?.displayName || 'Estudantes'}
                </span>
              </p>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* WCAG 2.2 AA Text Zoom Control */}
            <div
              className="hidden sm:flex items-center gap-0.5 p-1 rounded-lg border border-slate-200 bg-[#F6F8FB]"
              role="group"
              aria-label="Tamanho do texto da plataforma"
            >
              <button
                type="button"
                onClick={() => setFontScale('md')}
                aria-pressed={fontScale === 'md'}
                aria-label="Texto tamanho normal"
                className={`px-2 py-1 rounded text-xs font-bold cursor-pointer ${
                  fontScale === 'md' ? 'bg-white text-[#0B1E3B] shadow-sm' : 'text-slate-600 hover:text-[#0B1E3B]'
                }`}
              >
                A
              </button>
              <button
                type="button"
                onClick={() => setFontScale('lg')}
                aria-pressed={fontScale === 'lg'}
                aria-label="Texto tamanho grande"
                className={`px-2 py-1 rounded text-xs font-bold cursor-pointer ${
                  fontScale === 'lg' ? 'bg-white text-[#0B1E3B] shadow-sm' : 'text-slate-600 hover:text-[#0B1E3B]'
                }`}
              >
                A+
              </button>
              <button
                type="button"
                onClick={() => setFontScale('xl')}
                aria-pressed={fontScale === 'xl'}
                aria-label="Texto tamanho ampliado"
                className={`px-2 py-1 rounded text-xs font-bold cursor-pointer ${
                  fontScale === 'xl' ? 'bg-white text-[#0B1E3B] shadow-sm' : 'text-slate-600 hover:text-[#0B1E3B]'
                }`}
              >
                A++
              </button>
            </div>

            {!isDemo && user.accountType === 'luminext_admin' && (
              <button
                type="button"
                onClick={() => navigateTo('/admin')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer bg-[#0B1E3B] text-white hover:bg-[#132D54] min-h-[40px]"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#FACC15]" aria-hidden="true" />
                <span className="hidden sm:inline">Admin</span>
              </button>
            )}

            {viewMode !== 'inicio' && (
              <button
                type="button"
                onClick={() => handleHomeAction('criar_atividade')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2B7DE9] hover:bg-[#1D6AD4] text-white text-xs font-semibold whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Criar atividade</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Content Viewport */}
        <main id="main-content" tabIndex={-1} className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {viewMode === 'inicio' && (
            <HomeDashboard
              userName={user.name}
              workspace={activeWorkspace}
              students={students}
              recentItems={recentItems}
              canManageTransfers={canManageTransfers}
              canRegisterStudent={canRegisterStudent}
              isAccessRevoked={Boolean(isDemo && demoProfile?.accessRevoked)}
              onNavigateAction={handleHomeAction}
              onResumeRecentItem={handleResumeRecentItem}
              onCreateStudent={() => setShowCreateStudent(true)}
            />
          )}

          {viewMode === 'ajuda' && (
            <HelpCenterView canManageTransfers={canManageTransfers} onJumpToTool={handleHomeAction} />
          )}

          {viewMode === 'estudante' &&
            (!selectedStudent ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center space-y-4">
                <h1 className="font-display text-xl font-bold text-[#0B1E3B]">
                  {isDemo && demoProfile?.accessRevoked
                    ? 'Acesso encerrado pela escola nesta demonstração'
                    : activeWorkspace?.type === 'school' && activeWorkspace.role === 'teacher'
                    ? 'Aguardando vínculo com estudantes desta escola'
                    : 'Comece cadastrando o primeiro estudante'}
                </h1>
                <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                  {isDemo && demoProfile?.accessRevoked
                    ? 'O vínculo deste(a) professor(a) foi encerrado no Perfil Escola, bloqueando imediatamente estudantes, documentos e arquivos.'
                    : activeWorkspace?.type === 'school' && activeWorkspace.role === 'teacher'
                    ? 'Na escola, a coordenação autorizada libera o acesso pelo e-mail do(a) professor(a) e vincula os estudantes que ele(a) acompanha.'
                    : 'Cadastre o estudante uma única vez (aceita cadastro parcial, sem laudo) e acesse documentos, atividades e acompanhamento.'}
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  {isDemo && demoProfile?.mode === 'teacher' && (
                    <button
                      type="button"
                      onClick={() => handleSwitchDemoProfile('school_admin')}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B1E3B] text-white text-sm font-semibold hover:bg-[#132D54] min-h-[44px] cursor-pointer"
                    >
                      Alternar para Perfil Escola
                    </button>
                  )}
                  {canRegisterStudent && (
                    <button
                      type="button"
                      onClick={() => setShowCreateStudent(true)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2B7DE9] text-white text-sm font-semibold hover:bg-[#1D6AD4] min-h-[44px] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      Cadastrar estudante
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Student Profile Header + 5 Required Tabs */}
                <div className="no-print bg-white border border-slate-200 rounded-2xl px-5 sm:px-6 pt-5 pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
                    <div>
                      <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1E3B]">
                        {selectedStudent.displayName}
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1">
                        {[
                          selectedStudent.codeOrInitials,
                          selectedStudent.schoolName,
                          selectedStudent.gradeLevel,
                          selectedStudent.classroom,
                          selectedStudent.schoolYear ? `Ano letivo ${selectedStudent.schoolYear}` : '',
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setViewMode('inicio')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-[#0B1E3B] hover:border-[#2B7DE9] min-h-[40px] cursor-pointer"
                    >
                      <Home className="w-3.5 h-3.5" aria-hidden="true" />
                      Página inicial
                    </button>
                  </div>

                  <nav
                    aria-label="Abas do perfil do estudante"
                    className="flex overflow-x-auto gap-1 border-t border-slate-200 pt-1 -mx-1 px-1"
                  >
                    {(
                      [
                        ['visao_geral', 'Visão geral'],
                        ['perfil', 'Perfil pedagógico'],
                        ['documentos', 'Documentos'],
                        ['atividades', 'Atividades e planos'],
                        ['desenvolvimento', 'Desenvolvimento'],
                      ] as [ProfileTab, string][]
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setActiveTab(key);
                          setDocSubAction('none');
                        }}
                        className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer ${
                          activeTab === key
                            ? 'border-[#2B7DE9] text-[#0B1E3B]'
                            : 'border-transparent text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </nav>
                </div>

                {activeTab === 'visao_geral' && (
                  <StudentOverviewTab
                    student={selectedStudent}
                    sources={sources}
                    documents={documents}
                    activities={activities}
                    applications={applications}
                    alerts={alerts}
                    isDemo={isDemo}
                    onNavigateTab={(tab) => {
                      setDocSubAction('none');
                      setActiveTab(tab);
                    }}
                    onQuickAction={(action) => {
                      if (action === 'add_existing') {
                        setDocSubAction('add_existing');
                        setActiveTab('documentos');
                      } else if (action === 'elaborar_paee') {
                        setDocSubAction('elaborate_paee');
                        setActiveTab('documentos');
                      } else if (action === 'elaborar_pei') {
                        setDocSubAction('elaborate_pei');
                        setActiveTab('documentos');
                      } else if (action === 'gerar_atividade_pei') {
                        setActivityInitialKind('atividade');
                        setActiveTab('atividades');
                      } else if (action === 'registrar_feedback') {
                        if (activities[0]) {
                          setFeedbackActivity(activities[0]);
                        } else {
                          setActiveTab('desenvolvimento');
                        }
                      }
                    }}
                    onResolveAlert={async (alertId, action) => {
                      if (isDemo) {
                        setAlerts((prev) => prev.filter((a) => a.id !== alertId));
                        return;
                      }
                      await apiJson(`/api/alerts/${alertId}/resolve`, {
                        method: 'POST',
                        body: JSON.stringify({ action }),
                      });
                      await loadStudentOverview(selectedStudent.id);
                    }}
                  />
                )}

                {activeTab === 'perfil' && (
                  <PedagogicalProfileTab
                    student={selectedStudent}
                    isDemo={isDemo}
                    onUpdated={() =>
                      isDemo ? loadDemoState(selectedStudent.id) : loadWorkspaceStudents(activeWorkspaceId)
                    }
                  />
                )}

                {activeTab === 'documentos' && (
                  <DocumentsTab
                    student={selectedStudent}
                    sources={sources}
                    documents={documents}
                    applications={applications}
                    isDemo={isDemo}
                    aiExternalEnabled={Boolean(activeWorkspace?.aiExternalEnabled)}
                    initialSubAction={docSubAction}
                    onRefreshStudent={() =>
                      isDemo ? loadDemoState(selectedStudent.id) : loadStudentOverview(selectedStudent.id)
                    }
                    onUsePeiObjectiveInActivity={(doc, objId, objText) => {
                      setPreselectedPeiObjective({
                        docId: doc.id,
                        objectiveId: objId,
                        objectiveText: objText,
                        subject: doc.subject,
                        bimester: doc.bimester,
                      });
                      setActivityInitialKind('atividade');
                      setActiveTab('atividades');
                    }}
                  />
                )}

                {activeTab === 'atividades' && (
                  <ActivitiesTab
                    student={selectedStudent}
                    allStudents={students}
                    onSelectStudent={(sid) => handleSelectStudentInWorkspace(sid, 'atividades')}
                    documents={documents}
                    activities={activities}
                    isDemo={isDemo}
                    aiExternalEnabled={Boolean(activeWorkspace?.aiExternalEnabled)}
                    canToggleWorkspaceAi={Boolean(
                      activeWorkspace && (activeWorkspace.type === 'individual' || activeWorkspace.role === 'admin')
                    )}
                    onEnableWorkspaceAi={async () => {
                      if (!activeWorkspace) return;
                      if (isDemo) {
                        await apiJson('/api/demo/workspace/settings', {
                          method: 'PATCH',
                          body: JSON.stringify({ aiExternalEnabled: true }),
                        });
                        await loadDemoState(selectedStudent.id);
                      } else {
                        const res = await apiJson<{ workspaces: WorkspaceSummary[] }>(
                          `/api/workspaces/${activeWorkspace.id}/settings`,
                          {
                            method: 'PATCH',
                            body: JSON.stringify({ aiExternalEnabled: true }),
                          }
                        );
                        setWorkspaces(res.workspaces);
                      }
                    }}
                    initialKind={activityInitialKind}
                    initialActivityId={initialActivityId}
                    preselectedPeiObjective={preselectedPeiObjective}
                    onActivityCreated={(created) => {
                      setActivities((prev) => [created, ...prev.filter((a) => a.id !== created.id)]);
                    }}
                    onActivityUpdated={(updated) => {
                      setActivities((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
                    }}
                    onRefreshStudent={() =>
                      isDemo ? loadDemoState(selectedStudent.id) : loadStudentOverview(selectedStudent.id)
                    }
                    onOpenFeedbackModal={(act) => setFeedbackActivity(act)}
                  />
                )}

                {activeTab === 'desenvolvimento' && (
                  <DevelopmentTab
                    student={selectedStudent}
                    activities={activities}
                    applications={applications}
                    onOpenFeedbackModal={(act) => setFeedbackActivity(act)}
                  />
                )}
              </div>
            ))}
        </main>
      </div>

      {/* Compact Mobile Bottom Navigation Bar (< 15% viewport height, >= 44px touch targets) */}
      <nav
        aria-label="Atalhos rápidos no celular"
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 grid grid-cols-4 h-14"
      >
        <button
          type="button"
          onClick={() => setViewMode('inicio')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
            viewMode === 'inicio' ? 'text-[#2B7DE9]' : 'text-slate-600'
          }`}
        >
          <Home className="w-5 h-5" aria-hidden="true" />
          <span>Início</span>
        </button>
        <button
          type="button"
          onClick={() => handleHomeAction('criar_atividade')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
            viewMode === 'estudante' && activeTab === 'atividades' ? 'text-[#2B7DE9]' : 'text-slate-600'
          }`}
        >
          <Sparkles className="w-5 h-5" aria-hidden="true" />
          <span>Atividade</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
            viewMode === 'estudante' && activeTab !== 'atividades' ? 'text-[#2B7DE9]' : 'text-slate-600'
          }`}
        >
          <Users className="w-5 h-5" aria-hidden="true" />
          <span>Estudantes</span>
        </button>
        <button
          type="button"
          onClick={() => setViewMode('ajuda')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
            viewMode === 'ajuda' ? 'text-[#2B7DE9]' : 'text-slate-600'
          }`}
        >
          <HelpCircle className="w-5 h-5" aria-hidden="true" />
          <span>Ajuda</span>
        </button>
      </nav>

      {/* Create Student Modal */}
      {showCreateStudent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-student-title"
          className="fixed inset-0 z-50 bg-[#071429]/60 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleCreateStudent}
            className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 id="create-student-title" className="font-display text-lg font-bold text-[#0B1E3B]">
                Cadastrar estudante
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateStudent(false)}
                aria-label="Fechar janela de cadastro"
                className="p-2 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <p className="text-sm text-slate-600">
              Cadastro simples e parcial aceito. Não exige diagnóstico nem laudo médico.
            </p>
            <div>
              <label htmlFor="new-std-name" className="block text-sm font-semibold text-slate-700 mb-1">
                Nome de uso ou iniciais <span className="text-red-700">*</span>
              </label>
              <input
                id="new-std-name"
                type="text"
                required
                value={newStdName}
                onChange={(e) => setNewStdName(e.target.value)}
                placeholder="Ex.: Pedro H."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm min-h-[44px]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="new-std-code" className="block text-sm font-semibold text-slate-700 mb-1">
                  Código (opcional)
                </label>
                <input
                  id="new-std-code"
                  type="text"
                  value={newStdCode}
                  onChange={(e) => setNewStdCode(e.target.value)}
                  placeholder="Ex.: PH-5A"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono min-h-[44px]"
                />
              </div>
              <div>
                <label htmlFor="new-std-grade" className="block text-sm font-semibold text-slate-700 mb-1">
                  Ano / Série
                </label>
                <input
                  id="new-std-grade"
                  type="text"
                  value={newStdGrade}
                  onChange={(e) => setNewStdGrade(e.target.value)}
                  placeholder="Ex.: 8º Ano EF ou EJA"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm min-h-[44px]"
                />
              </div>
            </div>
            <div>
              <label htmlFor="new-std-class" className="block text-sm font-semibold text-slate-700 mb-1">
                Turma
              </label>
              <input
                id="new-std-class"
                type="text"
                value={newStdClass}
                onChange={(e) => setNewStdClass(e.target.value)}
                placeholder="Ex.: Turma A"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm min-h-[44px]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateStudent(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold min-h-[44px] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#2B7DE9] hover:bg-[#1D6AD4] text-white text-sm font-semibold min-h-[44px] cursor-pointer"
              >
                Cadastrar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* School Admin & Templates Modal */}
      {showSchoolAdmin && activeWorkspace && (
        <SchoolAdminModal
          workspace={activeWorkspace}
          students={students}
          isDemo={isDemo}
          initialTab={schoolAdminInitialTab}
          onClose={() => setShowSchoolAdmin(false)}
          onUpdatedWorkspace={(ws) => setWorkspaces(ws)}
          onChanged={() => {
            if (isDemo) {
              loadDemoState(selectedStudentId);
            } else if (activeWorkspaceId) {
              loadWorkspaceStudents(activeWorkspaceId);
            }
          }}
        />
      )}

      {/* Feedback Modal */}
      {feedbackActivity && selectedStudent && (
        <FeedbackModal
          student={selectedStudent}
          activity={feedbackActivity}
          teacherName={user.name}
          isDemo={isDemo}
          onClose={() => setFeedbackActivity(null)}
          onSaved={() => {
            if (isDemo) {
              loadDemoState(selectedStudent.id);
            } else {
              loadStudentOverview(selectedStudent.id);
            }
          }}
        />
      )}
    </div>
  );
}
