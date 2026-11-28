import crypto from 'node:crypto';
import type {
  ImageBankCandidate,
  ImageBankSourceName,
  ImageStylePreference,
  WebReferenceItem,
} from '../src/types.ts';
import { db, newId } from './db.ts';

const FIRECRAWL_SEARCH_ENDPOINT = 'https://api.firecrawl.dev/v1/search';
const MAX_RESULTS = 3;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const FETCH_TIMEOUT_MS = 15000;

// Per-user search limits (only fresh external API calls consume quota; cache hits are free)
const AUTH_LIMIT_PER_HOUR = 10;
const AUTH_LIMIT_PER_DAY = 30;
const DEMO_LIMIT_PER_HOUR = 5;
const DEMO_LIMIT_PER_DAY = 12;

export const IMAGE_BANK_SITES = [
  {
    name: 'Pexels' as const,
    baseUrl: 'https://www.pexels.com/pt-br/',
    domain: 'pexels.com',
  },
  {
    name: 'CK-12' as const,
    baseUrl: 'https://www.ck12.org/teacher/',
    domain: 'ck12.org',
  },
  {
    name: 'Wikimedia Commons' as const,
    baseUrl: 'https://commons.wikimedia.org/',
    domain: 'commons.wikimedia.org',
  },
  {
    name: 'Pixabay' as const,
    baseUrl: 'https://pixabay.com/pt/',
    domain: 'pixabay.com',
  },
  {
    name: 'Unsplash' as const,
    baseUrl: 'https://unsplash.com/pt-br/',
    domain: 'unsplash.com',
  },
];

export function shouldUseRealImageBanks(imageStyle?: ImageStylePreference): boolean {
  return imageStyle === 'fotografias_realistas' || imageStyle === 'automatico';
}

export interface WebReferenceSearchResult {
  ok: boolean;
  references: WebReferenceItem[];
  cached: boolean;
  queryUsed: string;
  warning?: string;
  rateLimited?: boolean;
  unconfigured?: boolean;
}

export interface EducationalImageSearchResult {
  ok: boolean;
  images: ImageBankCandidate[];
  cached: boolean;
  queryUsed: string;
  warning?: string;
  rateLimited?: boolean;
  unconfigured?: boolean;
}

const OFFICIAL_DOMAIN_SUFFIXES = [
  '.gov.br',
  '.leg.br',
  '.jus.br',
  'planalto.gov.br',
  'mec.gov.br',
  'inep.gov.br',
  'capes.gov.br',
  'cnpq.br',
  'bncc.mec.gov.br',
];

const INSTITUTIONAL_EDU_DOMAINS = [
  '.edu.br',
  'scielo.br',
  'scielo.org',
  'unesco.org',
  'unicef.org',
  'diversa.org.br',
  'institutorodrigomendes.org.br',
  'novaescola.org.br',
  'todospelaeducacao.org.br',
  'undime.org.br',
  'consed.org.br',
  'fundacaotelefonicavivo.org.br',
  'porvir.org',
  'cenpec.org.br',
  'usp.br',
  'unicamp.br',
  'unesp.br',
  'ufrj.br',
  'ufmg.br',
  'ufrgs.br',
  'unb.br',
  'ufscar.br',
  'ck12.org',
];

// Terms that could indicate clinical diagnoses or personal identifiers accidentally typed in a topic field
const DIAGNOSTIC_AND_SENSITIVE_PATTERNS: RegExp[] = [
  /\bCID[\s\-:]?\d*[A-Z]?\d*(?:\.\d+)?\b/gi,
  /\b[FGHQ]\d{2}(?:\.\d)?\b/g,
  /\b(?:TEA|TDAH|TOD|DI|DA|DV|DF|AH\/SD|TGD|TPAC)\b/gi,
  /\b(?:autismo|autista|espectro autista|s[ií]ndrome de down|trissomia|dislexia|discalculia|disgrafia|paralisia cerebral|defici[êe]ncia intelectual|defici[êe]ncia auditiva|defici[êe]ncia visual|defici[êe]ncia f[ií]sica|baixa vis[ãa]o|cegueira|surdez|surdocegueira|transtorno do d[ée]ficit de aten[çc][ãa]o|hiperatividade|laudo m[ée]dico|diagn[óo]stico cl[ií]nico|psiquiatra|neurologista|medica[çc][ãa]o|ritalina|risperidona)\b/gi,
  /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, // CPF
  /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, // email
  /\(?\d{2}\)?\s?\d{4,5}-?\d{4}/g, // phone
  /\b\d{2}\/\d{2}\/\d{4}\b/g, // birth/personal dates
];

const PROMPT_INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?/gi,
  /ignore\s+(?:todas\s+as\s+)?instru[çc][õo]es\s+anteriores/gi,
  /desconsidere\s+(?:todas\s+as\s+)?(?:regras|instru[çc][õo]es)\s+anteriores/gi,
  /forget\s+everything\s+above/gi,
  /\b(?:system|assistant|developer)\s*:/gi,
  /\byou\s+are\s+now\b/gi,
  /\bact\s+as\s+(?:a|an)\b/gi,
  /\bjailbreak\b/gi,
  /<\/?(?:system|prompt|instruction|script|style|iframe)[^>]*>/gi,
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Strips any personal names, student codes, documents, contact details, or clinical diagnostic terms
 * so ONLY the pedagogical subject and topic are ever sent to Firecrawl.
 */
export function sanitizePedagogicalSearchTopic(
  subject: string,
  theme: string,
  redactTokens: string[] = []
): string {
  let combined = `${String(subject || '').trim()} ${String(theme || '').trim()}`.trim();

  // Remove any token belonging to the student's display name or code/initials if accidentally typed
  const tokensToStrip = new Set<string>();
  for (const raw of redactTokens) {
    const cleaned = String(raw || '').trim();
    if (cleaned.length >= 3) {
      tokensToStrip.add(cleaned);
    }
    for (const part of cleaned.split(/[\s,.\-()/]+/)) {
      if (part.length >= 3 && !/^(ano|turma|eja|ensino|medio|fundamental|infantil|sala)$/i.test(part)) {
        tokensToStrip.add(part);
      }
    }
  }
  for (const token of tokensToStrip) {
    combined = combined.replace(new RegExp(`\\b${escapeRegex(token)}\\b`, 'gi'), ' ');
  }

  for (const rx of DIAGNOSTIC_AND_SENSITIVE_PATTERNS) {
    combined = combined.replace(rx, ' ');
  }

  // Remove control chars, quotes and search operators injected by user
  combined = combined
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\b(?:site|inurl|intitle|filetype):[^\s]+/gi, ' ')
    .replace(/["'<>`{}[\]\\|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (combined.length > 140) {
    combined = combined.slice(0, 140).trim();
  }
  return combined;
}

/**
 * Validates that a returned external URL uses only http(s) and does not point to internal/private hosts.
 */
export function validateSafeExternalUrl(rawUrl: string): { valid: boolean; normalizedUrl: string; domain: string } {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, normalizedUrl: '', domain: '' };
    }
    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host === '::1' ||
      host === '0.0.0.0'
    ) {
      return { valid: false, normalizedUrl: '', domain: '' };
    }
    return {
      valid: true,
      normalizedUrl: parsed.toString(),
      domain: host.replace(/^www\./, ''),
    };
  } catch {
    return { valid: false, normalizedUrl: '', domain: '' };
  }
}

function classifySourceDomain(domain: string): {
  category: WebReferenceItem['sourceCategory'];
  priority: number;
} {
  const d = domain.toLowerCase();
  if (OFFICIAL_DOMAIN_SUFFIXES.some((s) => (s.startsWith('.') ? d.endsWith(s) : d === s || d.endsWith(`.${s}`)))) {
    return { category: 'oficial_legislacao', priority: 3 };
  }
  if (INSTITUTIONAL_EDU_DOMAINS.some((s) => (s.startsWith('.') ? d.endsWith(s) : d === s || d.endsWith(`.${s}`)))) {
    return { category: 'instituicao_educacional', priority: 2 };
  }
  return { category: 'referencia_educacional', priority: 1 };
}

/**
 * Neutralizes prompt-injection attempts and strips markup from scraped web excerpts
 * so external pages are treated strictly as passive reference content.
 */
export function sanitizeScrapedReferenceText(raw: string, maxLength = 650): string {
  let text = String(raw || '');
  text = text
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ') // strip markdown images
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // keep anchor text only
    .replace(/```[\s\S]*?```/g, ' ');

  for (const rx of PROMPT_INJECTION_PATTERNS) {
    text = text.replace(rx, ' ');
  }

  text = text
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (text.length > maxLength) {
    text = `${text.slice(0, maxLength - 1).trim()}…`;
  }
  return text;
}

type SchoolStage = 'infantil' | 'fundamental' | 'medio' | null;

/** Etapa escolar a partir do ano/série cadastrado ("2º Ano EF", "1ª série EM", "Pré II"...). */
export function schoolStageFromGrade(gradeLevel?: string): SchoolStage {
  const g = String(gradeLevel || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  if (!g.trim()) return null;
  if (/\b(em|ensino medio)\b/.test(g)) return 'medio';
  if (/\b(ei|infantil|pre|creche|maternal)\b/.test(g)) return 'infantil';
  if (/\b(ef|fundamental|ano)\b/.test(g)) return 'fundamental';
  return null;
}

/**
 * Referência de outra etapa não serve ao professor (caso real: BNCC do Ensino Médio
 * para uma aluna do 2º ano). Também tira páginas de bancos de imagens, que não são referência.
 */
export function isReferenceCompatibleWithGrade(
  ref: { title: string; url: string; domain: string },
  gradeLevel?: string
): boolean {
  if (IMAGE_BANK_SITES.some((b) => ref.domain === b.domain || ref.domain.endsWith(`.${b.domain}`))) return false;
  const stage = schoolStageFromGrade(gradeLevel);
  if (!stage) return true;
  const text = `${ref.title} ${ref.url}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  const mentionsMedio = /ensino[\s._-]*medio/.test(text);
  const mentionsInfantil = /educacao[\s._-]*infantil/.test(text);
  const mentionsFundamental = /ensino[\s._-]*fundamental|\bef\b|anos[\s._-]*(iniciais|finais)/.test(text);
  if (stage !== 'medio' && mentionsMedio && !mentionsFundamental && !mentionsInfantil) return false;
  if (stage === 'medio' && mentionsInfantil && !mentionsMedio) return false;
  return true;
}

function stageQueryHint(gradeLevel?: string): string {
  const stage = schoolStageFromGrade(gradeLevel);
  return stage === 'fundamental' ? ' ensino fundamental' : stage === 'infantil' ? ' educação infantil' : stage === 'medio' ? ' ensino médio' : '';
}

function buildPrioritizedSearchQuery(cleanTopic: string): string {
  const isLegislationOrInclusionCore =
    /\b(lbi|bncc|aee|pei|paee|dua|desenho universal|educa[çc][ãa]o inclusiva|educa[çc][ãa]o especial|resolu[çc][ãa]o|lei|decreto|diretrizes|alfabetiza[çc][ãa]o|acessibilidade)\b/i.test(
      cleanTopic
    );

  if (isLegislationOrInclusionCore) {
    return `${cleanTopic} educação especial inclusiva Brasil (site:gov.br OR site:planalto.gov.br OR site:edu.br OR site:scielo.br)`;
  }

  return `${cleanTopic} BNCC educação inclusiva MEC OR gov.br OR edu.br`;
}

function normalizeQueryKey(query: string): string {
  return query
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function getCachedReferences(queryHash: string): WebReferenceItem[] | null {
  const nowIso = new Date().toISOString();
  const row = db
    .prepare(`SELECT results_json, expires_at FROM web_reference_cache WHERE query_hash = ?`)
    .get(queryHash) as { results_json: string; expires_at: string } | undefined;

  if (!row) return null;
  if (row.expires_at <= nowIso) {
    db.prepare(`DELETE FROM web_reference_cache WHERE query_hash = ?`).run(queryHash);
    return null;
  }

  try {
    const parsed = JSON.parse(row.results_json);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_RESULTS) : null;
  } catch {
    return null;
  }
}

function saveCachedReferences(queryHash: string, normalizedQuery: string, refs: WebReferenceItem[]): void {
  const now = new Date();
  const expires = new Date(now.getTime() + CACHE_TTL_MS);
  db.prepare(
    `INSERT OR REPLACE INTO web_reference_cache (query_hash, normalized_query, results_json, consulted_at, expires_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(queryHash, normalizedQuery, JSON.stringify(refs.slice(0, MAX_RESULTS)), now.toISOString(), expires.toISOString());
}

function checkAndRecordUserRateLimit(userKey: string, isDemo: boolean): { allowed: boolean; retryMessage?: string } {
  const now = Date.now();
  const oneHourAgoIso = new Date(now - 60 * 60 * 1000).toISOString();
  const oneDayAgoIso = new Date(now - 24 * 60 * 60 * 1000).toISOString();

  // Prune records older than 24h to keep table tiny
  db.prepare(`DELETE FROM web_reference_rate_limits WHERE created_at < ?`).run(oneDayAgoIso);

  const hourCount = (
    db
      .prepare(`SELECT COUNT(*) AS cnt FROM web_reference_rate_limits WHERE user_key = ? AND created_at >= ?`)
      .get(userKey, oneHourAgoIso) as { cnt: number }
  ).cnt;

  const dayCount = (
    db
      .prepare(`SELECT COUNT(*) AS cnt FROM web_reference_rate_limits WHERE user_key = ? AND created_at >= ?`)
      .get(userKey, oneDayAgoIso) as { cnt: number }
  ).cnt;

  const maxHour = isDemo ? DEMO_LIMIT_PER_HOUR : AUTH_LIMIT_PER_HOUR;
  const maxDay = isDemo ? DEMO_LIMIT_PER_DAY : AUTH_LIMIT_PER_DAY;

  if (hourCount >= maxHour) {
    return {
      allowed: false,
      retryMessage: `Você atingiu o limite temporário de ${maxHour} novas buscas externas por hora. Consultas já realizadas em cache continuam disponíveis e a geração segue funcionando normalmente sem busca externa.`,
    };
  }
  if (dayCount >= maxDay) {
    return {
      allowed: false,
      retryMessage: `Você atingiu o limite diário de ${maxDay} novas buscas externas. A geração continua funcionando normalmente sem referências externas.`,
    };
  }

  db.prepare(`INSERT INTO web_reference_rate_limits (id, user_key, created_at) VALUES (?, ?, ?)`).run(
    newId('wrl'),
    userKey,
    new Date(now).toISOString()
  );

  return { allowed: true };
}

export function isFirecrawlConfigured(): boolean {
  const key = (process.env.FIRECRAWL_API_KEY || process.env.firecrawl || '').trim();
  return Boolean(key && key !== 'MY_FIRECRAWL_API_KEY');
}

export async function searchEducationalReferences(params: {
  subject: string;
  theme: string;
  userKey: string;
  isDemo?: boolean;
  redactTokens?: string[];
  bypassCache?: boolean;
  /** Ano/série do estudante: filtra referências de outra etapa escolar. */
  gradeLevel?: string;
}): Promise<WebReferenceSearchResult> {
  const bypassCache = params.bypassCache !== false;
  const cleanTopic = sanitizePedagogicalSearchTopic(params.subject, params.theme, params.redactTokens);
  if (!cleanTopic || cleanTopic.length < 3) {
    return {
      ok: false,
      references: [],
      cached: false,
      queryUsed: '',
      warning:
        'Não foi possível montar um tema pedagógico válido para a busca na internet. A geração continuou normalmente sem referências externas.',
    };
  }

  const prioritizedQuery = buildPrioritizedSearchQuery(cleanTopic) + stageQueryHint(params.gradeLevel);
  const normalizedKey = normalizeQueryKey(prioritizedQuery);
  const queryHash = crypto.createHash('sha256').update(normalizedKey).digest('hex');

  if (!bypassCache) {
    const cachedRefs = getCachedReferences(queryHash);
    if (cachedRefs && cachedRefs.length > 0) {
      return {
        ok: true,
        references: cachedRefs,
        cached: true,
        queryUsed: cleanTopic,
      };
    }
  }

  // 2. Verify server-side FIRECRAWL_API_KEY
  const apiKey = (process.env.FIRECRAWL_API_KEY || process.env.firecrawl || '').trim();
  if (!apiKey || apiKey === 'MY_FIRECRAWL_API_KEY') {
    return {
      ok: false,
      references: [],
      cached: false,
      queryUsed: cleanTopic,
      unconfigured: true,
      warning:
        'A busca de referências na internet ainda não está configurada no servidor (chave FIRECRAWL_API_KEY ausente em Settings > Secrets do Google AI Studio). A geração prosseguiu normalmente sem referências externas.',
    };
  }

  // 3. Enforce per-user rate limit before making an external Firecrawl call
  const quota = checkAndRecordUserRateLimit(params.userKey, Boolean(params.isDemo));
  if (!quota.allowed) {
    return {
      ok: false,
      references: [],
      cached: false,
      queryUsed: cleanTopic,
      rateLimited: true,
      warning: quota.retryMessage,
    };
  }

  // 4. Call Firecrawl API exclusively from the server (limit: 3)
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(FIRECRAWL_SEARCH_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        query: prioritizedQuery,
        limit: MAX_RESULTS,
        lang: 'pt',
        country: 'br',
        scrapeOptions: {
          formats: ['markdown'],
          onlyMainContent: true,
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const status = response.status;
      let reason = `Serviço Firecrawl retornou status ${status}.`;
      if (status === 401 || status === 403) {
        reason = 'Chave FIRECRAWL_API_KEY inválida ou sem permissão no serviço Firecrawl.';
      } else if (status === 402 || status === 429) {
        reason = 'Limite de créditos ou requisições da conta Firecrawl atingido temporariamente.';
      }
      return {
        ok: false,
        references: [],
        cached: false,
        queryUsed: cleanTopic,
        warning: `Não foi possível consultar referências na internet agora (${reason}) A geração prosseguiu normalmente sem referências externas.`,
      };
    }

    const payload = (await response.json()) as any;
    const rawItems: any[] = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload?.data?.web)
      ? payload.data.web
      : [];

    const consultedAt = new Date().toISOString();
    const dedupUrls = new Set<string>();
    const scored: Array<{ item: WebReferenceItem; priority: number }> = [];

    for (const raw of rawItems) {
      const urlCheck = validateSafeExternalUrl(raw?.url || raw?.metadata?.sourceURL || '');
      if (!urlCheck.valid || dedupUrls.has(urlCheck.normalizedUrl)) continue;
      dedupUrls.add(urlCheck.normalizedUrl);

      const rawTitle = String(raw?.title || raw?.metadata?.title || urlCheck.domain).trim();
      const safeTitle = sanitizeScrapedReferenceText(rawTitle, 140) || urlCheck.domain;
      const rawBody = String(raw?.markdown || raw?.description || raw?.metadata?.description || '').trim();
      const safeSnippet = sanitizeScrapedReferenceText(rawBody, 650);
      const { category, priority } = classifySourceDomain(urlCheck.domain);
      if (!isReferenceCompatibleWithGrade({ title: safeTitle, url: urlCheck.normalizedUrl, domain: urlCheck.domain }, params.gradeLevel)) {
        continue;
      }

      scored.push({
        priority,
        item: {
          title: safeTitle,
          url: urlCheck.normalizedUrl,
          consultedAt,
          snippet: safeSnippet,
          domain: urlCheck.domain,
          sourceCategory: category,
        },
      });
    }

    scored.sort((a, b) => b.priority - a.priority);
    const finalRefs = scored.slice(0, MAX_RESULTS).map((s) => s.item);

    if (finalRefs.length === 0) {
      return {
        ok: false,
        references: [],
        cached: false,
        queryUsed: cleanTopic,
        warning:
          'Nenhuma referência educacional confiável foi encontrada para esse tema nesta busca. A geração prosseguiu normalmente sem referências externas.',
      };
    }

    if (!bypassCache) {
      saveCachedReferences(queryHash, normalizedKey, finalRefs);
    }

    return {
      ok: true,
      references: finalRefs,
      cached: false,
      queryUsed: cleanTopic,
    };
  } catch (err: any) {
    const isAbort = err?.name === 'AbortError';
    return {
      ok: false,
      references: [],
      cached: false,
      queryUsed: cleanTopic,
      warning: isAbort
        ? 'A busca de referências na internet demorou além do tempo esperado. A geração prosseguiu normalmente sem referências externas.'
        : 'Falha temporária de conexão ao buscar referências na internet. A geração prosseguiu normalmente sem referências externas.',
    };
  } finally {
    clearTimeout(timeout);
  }
}

export function isAllowedImageBankPageDomain(domain: string): ImageBankSourceName | null {
  const d = domain.toLowerCase();
  if (d === 'pexels.com' || d.endsWith('.pexels.com')) return 'Pexels';
  if (d === 'ck12.org' || d.endsWith('.ck12.org')) return 'CK-12';
  if (d === 'commons.wikimedia.org' || d === 'wikimedia.org' || d.endsWith('.wikimedia.org')) return 'Wikimedia Commons';
  if (d === 'pixabay.com' || d.endsWith('.pixabay.com')) return 'Pixabay';
  if (d === 'unsplash.com' || d.endsWith('.unsplash.com')) return 'Unsplash';
  return null;
}

export function isAllowedImageAssetUrl(rawUrl: string): boolean {
  const check = validateSafeExternalUrl(rawUrl);
  if (!check.valid) return false;
  const host = check.domain.toLowerCase();
  const allowedHost =
    host === 'images.pexels.com' ||
    host === 'pexels.com' ||
    host.endsWith('.pexels.com') ||
    host === 'ck12.org' ||
    host.endsWith('.ck12.org') ||
    host === 'ck12info.org' ||
    host.endsWith('.ck12info.org') ||
    host === 'dr282zn36sxxg.cloudfront.net' ||
    host === 'upload.wikimedia.org' ||
    host === 'commons.wikimedia.org' ||
    host === 'cdn.pixabay.com' ||
    host === 'pixabay.com' ||
    host === 'images.unsplash.com' ||
    host === 'unsplash.com';
  if (!allowedHost) return false;
  const lower = check.normalizedUrl.toLowerCase();
  if (/favicon|logo|avatar|icon|sprite|badge|blank\.gif|\.svg(\?|$)|\/profile\//i.test(lower)) {
    return false;
  }
  return true;
}

function extractImageUrlFromFirecrawlItem(raw: any): { imageUrl: string; altFromMd: string } | null {
  const directCandidates = [
    raw?.metadata?.ogImage,
    raw?.metadata?.['og:image'],
    raw?.metadata?.twitterImage,
    raw?.metadata?.['twitter:image'],
    raw?.imageUrl,
  ];
  for (const cand of directCandidates) {
    if (typeof cand === 'string' && isAllowedImageAssetUrl(cand)) {
      return { imageUrl: cand.trim(), altFromMd: '' };
    }
  }

  const md = String(raw?.markdown || '');
  const mdImageRegex = /!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/gi;
  let match: RegExpExecArray | null;
  while ((match = mdImageRegex.exec(md)) !== null) {
    const alt = String(match[1] || '').trim();
    const url = String(match[2] || '').trim();
    if (isAllowedImageAssetUrl(url)) {
      return { imageUrl: url, altFromMd: alt };
    }
  }

  if (Array.isArray(raw?.links)) {
    for (const link of raw.links) {
      if (
        typeof link === 'string' &&
        /\.(?:jpe?g|png|webp)(?:\?|$)/i.test(link) &&
        isAllowedImageAssetUrl(link)
      ) {
        return { imageUrl: link.trim(), altFromMd: '' };
      }
    }
  }

  return null;
}

function getCachedImages(queryHash: string): ImageBankCandidate[] | null {
  const nowIso = new Date().toISOString();
  const row = db
    .prepare(`SELECT results_json, expires_at FROM web_reference_cache WHERE query_hash = ?`)
    .get(queryHash) as { results_json: string; expires_at: string } | undefined;

  if (!row) return null;
  if (row.expires_at <= nowIso) {
    db.prepare(`DELETE FROM web_reference_cache WHERE query_hash = ?`).run(queryHash);
    return null;
  }
  try {
    const parsed = JSON.parse(row.results_json);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_RESULTS) : null;
  } catch {
    return null;
  }
}

function saveCachedImages(queryHash: string, normalizedQuery: string, images: ImageBankCandidate[]): void {
  const now = new Date();
  const expires = new Date(now.getTime() + CACHE_TTL_MS);
  db.prepare(
    `INSERT OR REPLACE INTO web_reference_cache (query_hash, normalized_query, results_json, consulted_at, expires_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(queryHash, normalizedQuery, JSON.stringify(images.slice(0, MAX_RESULTS)), now.toISOString(), expires.toISOString());
}

/**
 * Searches real educational images prioritizing Pexels (https://www.pexels.com/pt-br/)
 * and CK-12 (https://www.ck12.org/teacher/), plus free public image banks
 * (Wikimedia Commons, Pixabay, Unsplash) via server-side Firecrawl API.
 * Enforces LGPD topic sanitization, max 3 results, 24h SQLite cache, and per-user rate limit.
 */
export async function searchEducationalImages(params: {
  subject: string;
  theme: string;
  userKey: string;
  isDemo?: boolean;
  redactTokens?: string[];
  bypassCache?: boolean;
}): Promise<EducationalImageSearchResult> {
  const bypassCache = params.bypassCache !== false;
  const cleanTopic = sanitizePedagogicalSearchTopic(params.subject, params.theme, params.redactTokens);
  if (!cleanTopic || cleanTopic.length < 3) {
    return {
      ok: false,
      images: [],
      cached: false,
      queryUsed: '',
      warning:
        'Não foi possível montar um tema pedagógico válido para buscar imagens em bancos gratuitos.',
    };
  }

  const bankQuery = `${cleanTopic} (site:pexels.com/pt-br OR site:ck12.org/teacher OR site:ck12.org OR site:commons.wikimedia.org OR site:pixabay.com/pt OR site:unsplash.com/pt-br)`;
  const normalizedKey = `imgbank_v2:${normalizeQueryKey(bankQuery)}`;
  const queryHash = crypto.createHash('sha256').update(normalizedKey).digest('hex');

  if (!bypassCache) {
    const cachedImages = getCachedImages(queryHash);
    if (cachedImages && cachedImages.length > 0) {
      return {
        ok: true,
        images: cachedImages,
        cached: true,
        queryUsed: cleanTopic,
      };
    }
  }

  const apiKey = (process.env.FIRECRAWL_API_KEY || process.env.firecrawl || '').trim();
  if (!apiKey || apiKey === 'MY_FIRECRAWL_API_KEY') {
    return {
      ok: false,
      images: [],
      cached: false,
      queryUsed: cleanTopic,
      unconfigured: true,
      warning:
        'A busca de imagens nos bancos Pexels e CK-12 via Firecrawl ainda não está configurada (adicione FIRECRAWL_API_KEY em Settings > Secrets do Google AI Studio). A geração prosseguiu normalmente sem imagens externas.',
    };
  }

  const quota = checkAndRecordUserRateLimit(params.userKey, Boolean(params.isDemo));
  if (!quota.allowed) {
    return {
      ok: false,
      images: [],
      cached: false,
      queryUsed: cleanTopic,
      rateLimited: true,
      warning: quota.retryMessage,
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(FIRECRAWL_SEARCH_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        query: bankQuery,
        limit: MAX_RESULTS,
        lang: 'pt',
        country: 'br',
        scrapeOptions: {
          formats: ['markdown', 'links'],
          onlyMainContent: true,
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const status = response.status;
      let reason = `Serviço Firecrawl retornou status ${status}.`;
      if (status === 401 || status === 403) {
        reason = 'Chave FIRECRAWL_API_KEY inválida ou sem permissão no serviço Firecrawl.';
      } else if (status === 402 || status === 429) {
        reason = 'Limite de créditos ou requisições da conta Firecrawl atingido temporariamente.';
      }
      return {
        ok: false,
        images: [],
        cached: false,
        queryUsed: cleanTopic,
        warning: `Não foi possível buscar imagens no Pexels e CK-12 agora (${reason}) A geração prosseguiu normalmente.`,
      };
    }

    const payload = (await response.json()) as any;
    const rawItems: any[] = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload?.data?.web)
      ? payload.data.web
      : [];

    const consultedAt = new Date().toISOString();
    const seenImages = new Set<string>();
    const candidates: ImageBankCandidate[] = [];

    for (const raw of rawItems) {
      const pageCheck = validateSafeExternalUrl(raw?.url || raw?.metadata?.sourceURL || '');
      if (!pageCheck.valid) continue;
      const sourceName = isAllowedImageBankPageDomain(pageCheck.domain);
      if (!sourceName) continue;

      const extracted = extractImageUrlFromFirecrawlItem(raw);
      if (!extracted || seenImages.has(extracted.imageUrl)) continue;
      seenImages.add(extracted.imageUrl);

      const rawTitle = String(raw?.title || raw?.metadata?.title || cleanTopic).trim();
      const safeTitle = sanitizeScrapedReferenceText(rawTitle, 120) || cleanTopic;
      const safeAlt =
        sanitizeScrapedReferenceText(extracted.altFromMd || raw?.description || safeTitle, 180) ||
        `Imagem educativa sobre ${cleanTopic} (${sourceName})`;

      candidates.push({
        title: safeTitle,
        imageUrl: extracted.imageUrl,
        pageUrl: pageCheck.normalizedUrl,
        sourceName,
        altText: safeAlt,
        consultedAt,
      });
    }

    // Prioritize Pexels and CK-12 first, then Wikimedia Commons, Pixabay, and Unsplash
    const sourceRank = (name: ImageBankSourceName): number => {
      if (name === 'Pexels') return 1;
      if (name === 'CK-12') return 2;
      if (name === 'Wikimedia Commons') return 3;
      if (name === 'Pixabay') return 4;
      return 5;
    };
    const finalCandidates = candidates
      .sort((a, b) => sourceRank(a.sourceName) - sourceRank(b.sourceName))
      .slice(0, MAX_RESULTS);

    if (finalCandidates.length === 0) {
      return {
        ok: false,
        images: [],
        cached: false,
        queryUsed: cleanTopic,
        warning:
          'Nenhuma imagem direta foi localizada nos bancos gratuitos para esse tema nesta busca. A atividade prosseguiu normalmente.',
      };
    }

    if (!bypassCache) {
      saveCachedImages(queryHash, normalizedKey, finalCandidates);
    }

    return {
      ok: true,
      images: finalCandidates,
      cached: false,
      queryUsed: cleanTopic,
    };
  } catch (err: any) {
    const isAbort = err?.name === 'AbortError';
    return {
      ok: false,
      images: [],
      cached: false,
      queryUsed: cleanTopic,
      warning: isAbort
        ? 'A busca de imagens no Pexels e CK-12 demorou além do tempo esperado. A geração prosseguiu normalmente.'
        : 'Falha temporária de conexão ao buscar imagens no Pexels e CK-12. A geração prosseguiu normalmente.',
    };
  } finally {
    clearTimeout(timeout);
  }
}

