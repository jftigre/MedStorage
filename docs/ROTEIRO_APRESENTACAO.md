# Roteiro de apresentação — MedStorage (Projeto 1.2)

Esta é uma divisão sugerida entre os cinco integrantes, alinhada diretamente aos
**cinco critérios da rubrica do Projeto 1.2 (10 pontos)**. A equipe pode trocar
as falas conforme a disponibilidade. As telas devem ser abertas na ordem
indicada (tempo total sugerido: **10 a 12 minutos**).

---

## 1. Arquitetura e Organização do Projeto (2,0 pts) — João Felipe Fiari Tigre

- **Tempo sugerido:** ~2 min
- **Tela:** portal inicial (`/`) + editor de código (`web/src/`).

**Fala sugerida:**

> O MedStorage é uma aplicação web para organização pessoal de medicamentos,
> posologia informada pelo usuário, lotes, datas de validade e alertas de
> reposição. O sistema **não** recomenda doses nem substitui orientação médica.
> Na Fase 1.2, migramos a aplicação para **Next.js 15 (App Router)**, **React 19**
> e **TypeScript com `strict: true`** na pasta `web/`, preservando o legado da
> Fase 1.1 intacto em `vanilla/`. Organizamos o código por responsabilidade:
> rotas em `app/` com route groups `(public)` e `(protected)`, interface em
> `components/`, sessão em `contexts/`, hooks do TanStack Query em
> `hooks/queries/`, validação em `schemas/`, acesso exclusivo ao Supabase em
> `services/`, contratos em `types/` e regras de cálculo puras em `utils/`.

**Demonstração:**
1. Mostrar o portal (`/`) com os pilares e atalhos.
2. Mostrar rapidamente no editor a árvore `web/src/`, destacando `middleware.ts`,
   `app/(public)/`, `app/(protected)/`, `services/` e `utils/calculosEstoque.ts`.

---

## 2. Back-end e Autenticação com Supabase (2,0 pts) — Felipe Santos de Oliveira Flôr

- **Tempo sugerido:** ~2,5 min
- **Telas:** tentativa de acesso a `/dashboard` sem sessão (aba anônima) →
  `/cadastro` ou `/login` → `/medicamentos` + editor (`web/supabase/migrations/`
  e `web/src/middleware.ts`) + painel do Supabase.

**Fala sugerida:**

> A autenticação usa **Supabase Auth** (`auth.users`) no cadastro, login e
> logout, sem armazenar senhas em tabelas próprias. Para proteger as rotas
> privadas no servidor, implementamos o `middleware.ts` com `@supabase/ssr`
> validando o usuário via `supabase.auth.getUser()`: sem sessão, qualquer acesso
> a `/dashboard`, `/medicamentos`, `/alertas`, `/perfil` ou `/simulador` é
> redirecionado para `/login`; com sessão ativa, `/login` e `/cadastro`
> redirecionam para `/dashboard`. No PostgreSQL, versionamos três migrations:
> o esquema (`profiles`, `medicamentos` e `lotes`), a trigger que cria o perfil
> automaticamente no cadastro e as políticas de **Row Level Security (RLS)** nas
> três tabelas, garantindo que cada conta acesse apenas seus próprios registros
> (e lotes somente dos próprios medicamentos).

**Demonstração:**
1. Em aba anônima, acessar `/dashboard` e mostrar o redirecionamento imediato
   para `/login`.
2. Fazer login (ou cadastro) e mostrar o acesso liberado e o perfil carregado da
   tabela `profiles`.
3. Mostrar rapidamente `0001_schema.sql`, `0002_trigger_profile.sql`,
   `0003_rls.sql` e `seed.sql`.
4. Mostrar os registros persistidos no painel do Supabase (e, se houver duas
   contas preparadas, evidenciar o isolamento por RLS) e testar o botão **Sair**
   (logout).

---

## 3. Componentes React e Interface de Usuário (2,0 pts) — Lucas Francelino de Pontes

- **Tempo sugerido:** ~2 min
- **Telas:** `/apresentacao`, `/dashboard`, `/medicamentos` e `/alertas`
  (alternando para largura mobile `375px` no DevTools).

**Fala sugerida:**

> Construímos a interface com **Tailwind CSS** (sem CDN), **shadcn/ui** e ícones
> **lucide-react**, preservando a identidade visual em tons de teal da Fase 1.1
> com tokens semânticos (`brand`, `ok`, `warn`, `danger`) e fontes `Epilogue` e
> `Lexend` via `next/font`. Criamos componentes reutilizáveis por domínio — como
> `CardIndicador`, `MedicamentoCard`, `StatusBadge`, `ListaAlertas`, `Navbar`,
> `AjusteFonte` (`A-`/`A+`) e os componentes de feedback `Loading`, `EmptyState`
> e `ErrorState` — garantindo consistência visual, acessibilidade e
> responsividade em desktop e mobile.

**Demonstração:**
1. Passar rapidamente por `/apresentacao` e ir para `/dashboard` mostrando
   saudação, avatar, cards indicadores e os botões de acessibilidade `A-` / `A+`.
2. Abrir `/medicamentos` e `/alertas` exibindo `MedicamentoCard`, `StatusBadge`
   e `ListaAlertas` (lotes vencidos em vermelho e a vencer em até 30 dias em
   âmbar).
3. Ativar o modo responsivo (`375px`) no DevTools para mostrar o menu mobile e a
   adaptação dos cards.

---

## 4. Formulários e Validação (2,0 pts) — Pedro Gomes de Andrade Neto

- **Tempo sugerido:** ~2 min
- **Telas:** `/medicamentos/novo`, `/medicamentos/[id]/editar` e `/perfil` +
  editor (`web/src/schemas/`).

**Fala sugerida:**

> Todos os formulários usam **React Hook Form** integrado a **Zod** via
> `@hookform/resolvers` e expressões regulares nomeadas centralizadas em
> `web/src/schemas/regex.ts` (`REGEX_EMAIL`, `REGEX_TELEFONE` e `REGEX_CPF`).
> Reutilizamos os componentes `FormField` e `FormMessage`, que expõem
> `aria-invalid`, `aria-describedby` e mensagens acessíveis (`role="alert"` e
> `role="status"`). No cadastro de medicamento, o consumo diário é pré-visualizado
> em tempo real; na edição, é possível atualizar o medicamento e cadastrar novos
> lotes diretamente no Supabase; no perfil, validamos telefone/CPF e o limite de
> tamanho da foto em Base64.

**Demonstração:**
1. Em `/medicamentos/novo`, tentar enviar com campos obrigatórios vazios para
   exibir as mensagens de erro acessíveis por campo; preencher os campos e
   mostrar o cálculo reativo de consumo diário, salvando o medicamento no
   Supabase.
2. Abrir a edição (`/medicamentos/[id]/editar`), atualizar um campo e cadastrar
   um lote no `LoteForm`.
3. Mostrar rapidamente `web/src/schemas/regex.ts` e `web/src/schemas/medicamento.ts`.

---

## 5. Gerência de Estado (2,0 pts) — Theo Nogueira Virginio

- **Tempo sugerido:** ~2 min
- **Telas:** `/medicamentos` (busca + exclusão com diálogo de confirmação) +
  TanStack Query Devtools + editor (`providers.tsx`, `auth-context.tsx`,
  `hooks/queries/use-medicamentos.ts`).

**Fala sugerida:**

> Dividimos a gerência de estado em três camadas: **`useState`** para estado
> local e efêmero da interface (campo de busca em `/medicamentos`, diálogo de
> confirmação de exclusão, menu mobile e ajuste de fonte); **Context API**
> (`AuthProvider` e `useAuth`) para acompanhar o estado global de sessão via
> `supabase.auth.onAuthStateChange`; e **TanStack Query** para estado de dados
> do servidor, com `QueryClientProvider` no layout raiz, chaves centralizadas em
> `query-keys.ts` e hooks de leitura e mutação que invalidam automaticamente o
> cache após criar, editar ou excluir registros. No logout, executamos
> `queryClient.clear()` para não manter dados da conta anterior em memória.

**Demonstração:**
1. Em `/medicamentos`, filtrar medicamentos pelo campo de busca (`useState`),
   abrir o diálogo `ConfirmarExclusao` e excluir o medicamento de teste criado na
   etapa anterior (mostrando a atualização imediata via invalidação de cache).
2. Abrir o **TanStack Query Devtools** para mostrar as queries cacheadas
   (`medicamentos`, `perfil`).
3. Mostrar rapidamente `web/src/app/providers.tsx`,
   `web/src/contexts/auth-context.tsx` e `web/src/hooks/queries/use-medicamentos.ts`.

---

## Encerramento (~1 min)

- **Tela:** `/simulador` e retorno ao portal (`/`).

**Fala sugerida:**

> Para fechar, a tela `/simulador` foi migrada como interface visual preparada
> para evoluções futuras, mantendo o escopo definido para a Fase 1.2 sem inventar
> regras clínicas. Todo o projeto conta com validação automatizada (`lint`,
> `typecheck`, suíte Vitest e `build`) e preserva a versão Vanilla em `vanilla/`.
> Obrigado!

---

## Notas de transparência e checklist antes da apresentação

- **Escopo explícito:**
  - O `/simulador` é apenas interface visual nesta fase (sem cálculos).
  - Caso a exclusão individual de lote (`UC22`) ainda não tenha sido mergeada
    até a apresentação, demonstrar o cadastro de lote e a exclusão do medicamento
    (que remove lotes vinculados em cascata no PostgreSQL), sem afirmar que há
    botão de exclusão individual de lote na tela de edição.
- **Preparação técnica:**
  - Confirmar `web/.env.local` preenchido com `NEXT_PUBLIC_SUPABASE_URL` e
    `NEXT_PUBLIC_SUPABASE_ANON_KEY` (sem exibir chaves na tela compartilhada).
  - Garantir que as migrations `0001_schema.sql`, `0002_trigger_profile.sql` e
    `0003_rls.sql` estejam aplicadas no projeto Supabase de demonstração.
  - Ter **duas contas de teste** prontas para demonstrar login, CRUD e
    isolamento RLS.
  - Rodar antes da aula em `web/`:
    `npm run lint`, `npm run typecheck`, `npm test` e `npm run build`.
  - Iniciar `npm run dev` com antecedência e testar uma aba normal (logada) e
    uma aba anônima (sem sessão).
