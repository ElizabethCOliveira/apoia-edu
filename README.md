# ApoIA.Edu — IA para a Educação Inclusiva

**Do planejamento à atividade em sala: um histórico pedagógico que acompanha o estudante da Educação Especial.**

O ApoIA.Edu ajuda professores e escolas a elaborar o Estudo de Caso, o PAEE e o PEI, gerar atividades acessíveis em A4 e registrar o que aconteceu em sala, tudo ligado ao perfil de cada estudante. A IA sugere; o educador revisa e decide.

| | |
| --- | --- |
| **Demo** | [apoia-edu.vercel.app](https://apoia-edu.vercel.app/) (sem cadastro, só dados fictícios) |
| **Vídeo do pitch** | [youtu.be/E_XTv19NHMk](https://youtu.be/E_XTv19NHMk) (legendado) |
| **Evento** | Hack Brasil 2026 · trilha *Acesso à educação* · time LumiNextTech |

---

## Teste rápido (2 minutos)

1. Abra a [demo](https://apoia-edu.vercel.app/) e clique em **Experimentar demonstração → Entrar como Perfil Professor(a)**.
2. Escolha **Sofia R.** e veja o **perfil pedagógico**: potencialidades, interesses, comunicação e estratégias que funcionam, sem exigir laudo.
3. Clique em **Gerar atividade a partir deste objetivo**, preencha um tema (ex.: *Contagem de 1 a 5 com animais*) e clique em **Gerar atividade / plano de aula**.
4. Veja a folha A4 adaptada (CAIXA ALTA, poucos estímulos por página). Use os **ajustes rápidos** (simplificar instruções, reduzir elementos visuais, deixar mais fácil ou mais difícil), troque a imagem de um exercício ou aumente a fonte, e exporte em **DOCX** ou **JPEG**.
5. Clique em **Registrar como foi** e confira a **linha do tempo** de evidências do estudante.

### Teste guiado: gerar os documentos oficiais

Todos os estudantes da demo têm dados fictícios prontos: escuta da família, relatos da equipe e o currículo do 2º bimestre. Não é preciso enviar nenhum arquivo.

1. No perfil de um estudante, abra **Documentos** e escolha elaborar **Estudo de Caso**, **PAEE** ou **PEI**.
2. No quadro **Teste guiado · dados fictícios**, clique em **Preencher com dados de exemplo**. O modelo oficial, o currículo e a escuta ficam marcados.
3. Avance até a Etapa 4 e gere a minuta. Cada campo mostra de onde veio a informação; o que não tem fonte fica como pendente.
4. Ordem sugerida: Estudo de Caso → PAEE → PEI. Cada documento aproveita o anterior.

> Quer explorar tudo (documentos da escola, transferência entre escolas, perfil Escola)? Veja o [guia completo da demonstração](docs/GUIA_DEMONSTRACAO.md) (15–20 min).

---

## O problema

A educação especial teve **2,5 milhões de matrículas em 2025, 82% a mais do que em 2021** (Censo Escolar 2025/Inep). A maioria desses estudantes está em classes comuns, e cada um precisa de documentos e atividades individualizados.

Imagine uma professora com dez turmas e três estudantes da Educação Especial em cada uma: são 30 estudantes com potencialidades, interesses e barreiras diferentes. Hoje ela enfrenta:

- **Fragmentação:** documentos, atividades e registros espalhados em papel, planilhas e pastas.
- **Planejamento desconectado da prática:** os objetivos do PEI e os apoios do PAEE nem sempre chegam à atividade em sala.
- **Personalização só pelo diagnóstico:** atividades pensadas pelo laudo, não pelo estudante.
- **Retrabalho documental:** as mesmas informações copiadas em vários modelos.
- **Descontinuidade:** quando o estudante muda de escola, o histórico pedagógico se perde e tudo recomeça.

## A solução

Um fluxo único, centrado no estudante:

**Perfil → Estudo de Caso → PAEE → PEI → atividades e planos de aula → registros de aplicação → revisão**

| Diferencial | Como funciona no ApoIA | Valor para a escola |
| --- | --- | --- |
| Planejamento conectado à prática | A atividade usa o objetivo do PEI e os apoios do PAEE | O que foi planejado chega à sala de aula |
| Personalização além do diagnóstico | Perfil com potencialidades, interesses, comunicação, barreiras e estratégias | Atividades pensadas para o estudante, não para o laudo |
| Acompanhamento com evidências | Registro de participação, alcance do objetivo, nível de apoio e próximo passo | Revisões bimestrais baseadas no que aconteceu |
| Modelos da própria escola | Importa DOCX, XLSX e PDF e preenche cópias dos modelos institucionais | Menos transcrição manual |
| Modelos oficiais prontos | Estudo de Caso, PAEE e PEI já disponíveis na plataforma, a partir de documentos oficiais (veja [Documentos oficiais e fontes](#documentos-oficiais-e-fontes)) | A escola começa sem precisar montar modelo |
| Referências confiáveis | Busca de referências pela API Firecrawl, priorizando fontes oficiais (`.gov.br`, MEC, Inep, BNCC) e instituições educacionais, com link e data de consulta | O professor sabe de onde veio cada referência |
| Imagens adequadas ao estudante | O professor escolhe o estilo: fotos de bancos livres (Pexels, Wikimedia Commons, Pixabay, Unsplash, CK-12), ilustrações realistas ou simplificadas, pictogramas de CAA ou sem imagens; com texto alternativo | Apoio visual coerente com o perfil |
| Ajustes rápidos | Simplificar instruções, reduzir elementos visuais, ajustar a dificuldade, trocar a imagem de um exercício e aumentar a fonte (normal, grande, ampliada) | Adaptação fina sem refazer a atividade |
| Continuidade entre escolas | Código de transferência com aprovação; documentos e registros seguem o estudante | O histórico não recomeça a cada mudança |
| Revisão humana obrigatória | Minutas com fontes identificadas, pendências e versões | A equipe valida tudo o que a IA sugere |
| Colaboração com permissões | Perfis Escola e Professor, vínculos e revogação imediata de acesso | Cada profissional vê só o que deve |

## Origem: Projeto Plural (64 escolas, ~900 professores)

O ApoIA.Edu nasce de uma experiência real na rede pública. No **Projeto Plural – Acessibilidade Curricular**, desenvolvido por Elizabeth Oliveira no Centro de Inovação da Educação Básica Paulista (CIEBP) de Itapecerica da Serra, agentes de IA criados no **Microsoft 365 Copilot** ([documentação](https://github.com/ElizabethCOliveira/ApoIA)) foram implantados para apoiar a criação de atividades acessíveis, PEI, planos de aula e guias de aprendizagem.

| Alcance | |
| --- | --- |
| Escolas públicas da rede estadual de SP | **64** |
| Municípios | **4** (Itapecerica da Serra, Juquitiba, Embu-Guaçu e São Lourenço da Serra) |
| Professores alcançados | **~900** |

**Avaliação da formação e da implantação** (634 respostas):

- ~97% avaliaram a formação como excelente ou muito boa
- 92,3% consideraram as explicações totalmente claras
- 89,3% reconheceram alta utilidade das ferramentas
- 87,9% manifestaram intenção de usar os agentes em breve

A pesquisa de acompanhamento após um bimestre de uso começou em novembro de 2026 e fica aberta até dezembro. Os retornos até agora são positivos, principalmente sobre acessibilidade curricular e planejamento docente.

> Esses números medem a formação e a percepção dos professores sobre os agentes do Copilot. Ainda não medem o ApoIA.Edu nem resultados de aprendizagem dos estudantes.

### O que essa experiência mostrou

Os agentes ajudam a criar materiais acessíveis, mas os professores precisam de algo mais completo e integrado:

- **Centralizar** atividades acessíveis, PEI, PAEE, Estudos de Caso e relatórios de avaliação num só lugar.
- **Reduzir o tempo** gasto com planejamento e documentos.
- **Acompanhar** o desenvolvimento e a aprendizagem de cada estudante.
- **Preservar o histórico pedagógico**, com transferência autorizada quando o estudante muda de escola.
- **Democratizar o acesso à IA**, sem depender da rede de ensino ter o Microsoft 365 Copilot.

O **ApoIA.Edu**, criado durante o Hack Brasil, é essa solução: transforma uma experiência regional numa plataforma com potencial nacional, para escolas públicas e privadas de todo o Brasil.

> A demo pública é **isolada e usa só dados fictícios**. Nenhum dado das escolas é usado aqui.

---

## Documentos oficiais e fontes

Os modelos e a base legal usados no ApoIA.Edu vêm de fontes oficiais. Pesquisamos os documentos da política nacional e partimos deles para montar os fluxos da plataforma.

**Fonte principal:** [MEC – Política Nacional de Educação Especial Inclusiva (PNEEI) – Documentos](https://www.gov.br/mec/pt-br/pneei/documentos)

| Referência | O que é | Onde aparece no ApoIA |
| --- | --- | --- |
| Decreto nº 12.686, de 20/10/2025 | Institui a Política Nacional de Educação Especial Inclusiva (PNEEI) e a Rede Nacional de Educação Especial Inclusiva (Reneei) | Base de todo o fluxo Estudo de Caso → PAEE → PEI |
| Portaria MEC nº 421, de 15/05/2026 | Regulamenta a PNEEI; prevê a revisão anual do PAEE e do PEI | Versões e revisões dos documentos |
| Resolução SEDUC nº 129/2025 (SP) | Modelo de Estudo de Caso da rede estadual de São Paulo (Anexo II) | Modelo de Estudo de Caso |

**Modelos em PDF incluídos no repositório** (pasta `public/assets/aistudio/`), servidos pela rota `/api/templates/sample/`:

| Arquivo | Documento |
| --- | --- |
| `MODELO_DE_DOCUMENTO_PEI_73fe446d.pdf` | Modelo de PEI (Plano Educacional Individualizado) |
| `PAEE_5eb6d2fd.pdf` | Modelo de PAEE (Plano de Atendimento Educacional Especializado) |
| `modelo-de-estudo-de-caso-2026_5e39c911.pdf` | Modelo de Estudo de Caso 2026 |

Os PDFs foram publicados com autorização da proprietária e sem metadados pessoais (autoria, datas e propriedades internas removidas). Texto, número de páginas e aparência foram preservados e conferidos.

### O que o professor precisa enviar

Os documentos de apoio já cadastrados não bastam para gerar o PAEE e o PEI.

| Documento | O que enviar, além do que já está na plataforma |
| --- | --- |
| PEI | O **currículo do bimestre**, com as habilidades, os conteúdos e as demais informações do período. Sem ele, o PEI não tem de onde tirar os objetivos da disciplina. |
| PAEE | O mesmo **currículo do bimestre**. Sem ele, o PAEE não tem a referência do que está sendo trabalhado no período. |

---

## Arquitetura

```mermaid
flowchart LR
  U[Professor / Escola<br/>navegador] --> FE[React 19 + Vite<br/>SPA]
  FE -->|/api| API[Express<br/>rotas + permissões]
  API --> DB[(SQLite<br/>better-sqlite3)]
  API --> DOC[docEngine<br/>DOCX · XLSX · PDF]
  API --> AI[aiEngine]
  AI -->|perfil anônimo| G[Google Gemini<br/>texto + ilustrações]
  API --> FC[firecrawlService]
  FC -->|tema sem dados pessoais| F[Firecrawl<br/>referências + imagens]
```

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS. Exportação A4 em JPEG via canvas (`src/utils/a4CanvasExport.ts`).
- **Backend:** Node.js 24 + Express. Autenticação por sessão em cookie `httpOnly`, senhas com `scrypt` e comparação em tempo constante.
- **Banco:** SQLite com tabelas de escolas (`workspaces`), vínculos professor–estudante, documentos, atividades, registros de aplicação, transferências e log de auditoria administrativa.
- **Documentos:** `docx`, `exceljs`, `mammoth`, `unpdf` e manipulação direta do XML do DOCX para preencher os modelos da escola mantendo tabelas e mesclagens.
- **IA:** `@google/genai`, chamado **somente no servidor**, com modelo principal e modelo reserva configuráveis, novas tentativas em erros temporários e geração de ilustrações didáticas sem texto.
- **Busca de referências e imagens:** API Firecrawl (`server/firecrawlService.ts`), chamada só no servidor. Até 3 resultados por busca, classificados como fonte oficial/legislação, instituição educacional ou referência educacional. Resultados ficam em cache por 24 h no banco e cada usuário tem limite de buscas por hora e por dia (menor na demo).

### Decisões de projeto

- **A chave da IA nunca vai para o navegador.** Toda chamada ao Gemini passa pelo servidor.
- **A IA recebe um resumo anônimo do perfil** (`buildAnonymizedStudentBrief` em `server/aiEngine.ts`): código ou iniciais do estudante, ano/série, potencialidades, interesses, barreiras e estratégias. Nunca o nome completo.
- **A busca na web não recebe dados do estudante:** antes de ir ao Firecrawl, o tema é limpo de nomes, CPF, e-mail, telefone, datas e termos de diagnóstico (CID, laudo etc.), e tentativas de injeção de instruções são bloqueadas. Só são aceitos links e imagens de domínios permitidos.
- **IA externa desligada por padrão para dados reais:** cada escola tem o campo `ai_external_enabled`, que nasce `0`. A geração com IA só acontece depois que a escola autoriza. Isso é coberto por teste em `tests/permissions.test.ts`.
- **Permissões checadas no servidor** em cada rota e no download de anexos. Ao encerrar um vínculo, o acesso é bloqueado na hora.
- **Demo pública isolada:** na Vercel (`api/index.ts`), só as rotas `/api/demo/*` ficam abertas. Contas reais ficam bloqueadas e a geração por IA tem limite por visitante e por hora.
- **SQLite:** simples para o protótipo. Na Vercel o banco fica em `/tmp` e é **temporário**, o que é intencional para a demo. Para uso real pelas escolas, o plano é migrar para um PostgreSQL gerenciado, com backup automático e criptografia.

## Como executar localmente

**Pré-requisitos:** Node.js 24.x e npm. O `better-sqlite3` compila um módulo nativo; no Linux pode exigir `build-essential` e Python 3.

```bash
git clone https://github.com/ElizabethCOliveira/apoia-edu.git
cd apoia-edu
npm install
cp .env.example .env      # e preencha GEMINI_API_KEY
npm run dev               # http://localhost:3000
```

| Variável | Obrigatória | Para que serve |
| --- | --- | --- |
| `GEMINI_API_KEY` | Para usar a IA | Chave da API Gemini ([Google AI Studio](https://aistudio.google.com/)). Sem ela, a demo funciona com os exemplos prontos. |
| `FIRECRAWL_API_KEY` | Para buscar referências e imagens | Chave da API [Firecrawl](https://www.firecrawl.dev/). Sem ela, a geração funciona sem referências externas. Na Vercel, os nomes `gemini` e `firecrawl` também são aceitos. |
| `GEMINI_MODEL` / `GEMINI_FALLBACK_MODEL` | Não | Troca o modelo principal e o reserva sem mexer no código |
| `APP_URL` | Não | URL pública usada nos links de convite e de recuperação de senha |
| `STORAGE_ROOT` | Não | Pasta do banco e dos anexos (padrão: `./storage`) |
| `LUMINEXT_ADMIN_EMAIL` / `_PASSWORD` / `_NAME` | Não | Cria o primeiro administrador. Também pode usar `npm run admin:init` |

Outros comandos:

```bash
npm test         # testes automatizados (Vitest)
npm run lint     # checagem de tipos (tsc --noEmit)
npm run build    # build do frontend em dist/
npm start        # servidor em modo produção
```

> A pasta `storage/` guarda o banco e os anexos e **nunca é servida publicamente**: todo arquivo passa por rotas autorizadas da API.

## Testes

```bash
npm test
```

Os testes rodam num banco SQLite temporário (nunca tocam em `storage/`) e cobrem o que não pode quebrar:

| Arquivo | O que garante |
| --- | --- |
| `tests/permissions.test.ts` | Professora só acessa estudante com vínculo ativo; vínculo revogado ou saída da escola bloqueiam na hora; área individual é privada; IA externa nasce desligada |
| `tests/public-demo.test.ts` | A demo pública bloqueia rotas reais (login, cadastro, admin, estudantes); cada visitante tem sessão isolada; a IA tem proteções de chave ausente e tamanho de entrada |
| `tests/activity-safety.test.ts` | Os cartões e os itens da folha do estudante nunca mostram a resposta (quantidades, número correspondente, total, pares já ligados); foto de banco de imagens só entra se mostra o que o exercício pede |
| `tests/demo-documents.test.ts` | Estudo de Caso, PAEE e PEI gerados na demo saem preenchidos no modelo oficial (identificação, elegibilidade, nível de apoio); dado factual sem fonte fica pendente e a IA só sugere campos narrativos; no teste guiado, o PAEE e o PEI usam só o currículo do bimestre e do componente escolhidos |
| `tests/web-references.test.ts` | Referências da internet compatíveis com a etapa do estudante; página de banco de imagens não conta como referência |
| `tests/auth.test.ts` | Senhas com `scrypt` e salt único; contas pendentes, bloqueadas ou com contrato vencido não entram |

O GitHub Actions roda checagem de tipos e testes a cada push (veja `.github/workflows/ci.yml`).

## Estrutura do código

| Caminho | Responsabilidade |
| --- | --- |
| `src/App.tsx`, `src/components/` | Interface e fluxos pedagógicos |
| `src/components/HomeDashboard.tsx` | Painel inicial: ferramentas, modelos e itens recentes |
| `src/components/HelpCenterView.tsx`, `FieldHelpTip.tsx` | Central de ajuda com passo a passo e dicas em cada campo |
| `server/routes.ts` | API: estudantes, documentos, atividades, ajustes rápidos, referências, escolas, transferências, demo |
| `server/aiEngine.ts` | Prompts, chamadas ao Gemini, modelo reserva e ilustrações |
| `server/officialDocumentFields.ts` | Campos dos modelos oficiais (ANEXO II, III e IV) e de onde vem cada um: versão anterior, outro documento do estudante, fontes ou perfil |
| `server/activitySafety.ts` | Proteções da folha do estudante: sem resposta nos cartões e itens, imagem coerente com o exercício |
| `server/firecrawlService.ts` | Busca de referências e imagens, limpeza do tema, domínios permitidos, cache e limites |
| `server/docEngine.ts` | Extração e preenchimento de DOCX/XLSX/PDF e exportação |
| `server/sampleTemplates.ts`, `public/assets/aistudio/` | Modelos oficiais de Estudo de Caso, PAEE e PEI |
| `server/auth.ts`, `server/db.ts` | Sessões, senhas, permissões e esquema do banco |
| `server/demo.ts` | Cenários fictícios e sessões isoladas da demonstração |
| `server.ts` | Servidor completo (local / produção) |
| `api/index.ts` | Entrada da Vercel, restrita à demonstração |

## Histórico de desenvolvimento

- **2026:** no Projeto Plural (CIEBP Itapecerica da Serra), Elizabeth cria os agentes APOIA no Microsoft 365 Copilot, sem código próprio (configuração por instruções). Eles são implantados em 64 escolas estaduais de 4 municípios, alcançando ~900 professores.
- **Novembro/2026:** começa a pesquisa de acompanhamento após um bimestre de uso.
- **09/11/2026:** documentação do agente publicada em [ElizabethCOliveira/ApoIA](https://github.com/ElizabethCOliveira/ApoIA).
- **23/11/2026:** durante o Hack Brasil, o time começa o **ApoIA.Edu**, uma plataforma nova escrita do zero com apoio de ferramentas de IA para geração de código, e publica o código neste repositório no mesmo dia.
- **24–30/11/2026:** melhorias do time (testes, CI, documentação e ajustes), registradas nos commits.
- **28/11/2026:** nova versão com busca de referências e imagens (Firecrawl), escolha do estilo de imagem, ajustes rápidos nas atividades, painel inicial, central de ajuda e modelos oficiais de PEI, PAEE e Estudo de Caso a partir dos [documentos da PNEEI](https://www.gov.br/mec/pt-br/pneei/documentos).

Nenhum código anterior ao evento foi copiado para este repositório. O agente do Copilot não tem código-fonte: ele é configurado na própria plataforma da Microsoft.

## Próximos passos

- Testes do preenchimento de modelos DOCX/XLSX e da geração com IA (com respostas simuladas).
- Rascunho da revisão bimestral do PEI a partir dos registros de aplicação.
- Banco gerenciado com backup para escalar para redes municipais.
- Auditoria de acessibilidade do próprio app (WCAG).

## Limites e responsabilidade

Protótipo funcional em validação. Os conteúdos gerados pela IA são **sugestões** e precisam ser revisados por profissionais da educação. O ApoIA **não faz diagnóstico** e não substitui a avaliação de profissionais. A preservação de formatação depende do modelo importado; não se promete compatibilidade com qualquer documento. Não divulgamos percentuais de economia de tempo ou resultados de aprendizagem que ainda não foram medidos.

## Time

Elizabeth da Conceição Oliveira · Nycollas Reydan Alves Peixoto · Jéssica Lima de Carvalho Pastor

## Licença

O código está público para que o júri e qualquer pessoa possam ler, executar e testar o projeto. A licença de reutilização será definida pelo time.
