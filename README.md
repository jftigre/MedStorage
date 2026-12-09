# 💊 MedStorage - Estoque, Validade e Compras de Medicamentos

> Aplicação web para organização pessoal do estoque e da validade de
> medicamentos. A implementação atual está em `web/`; a versão Vanilla da Fase
> 1.1 permanece preservada em `vanilla/`.

![Next.js](https://img.shields.io/badge/Next.js_15-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)
![Disciplina](https://img.shields.io/badge/IFPB-Programação_para_Web_2-2E7D32)
![Etapa](https://img.shields.io/badge/etapa-Projeto_1.2_(Next.js_+_Supabase)-teal)

🔗 **Veja a demonstração Vanilla (Fase 1.1):** [jftigre.github.io/MedStorage](https://jftigre.github.io/MedStorage/)

---

## 📸 Preview da Aplicação

<p align="center">
  <img src="./preview.png" alt="Preview da Interface do MedStorage - Dashboard Principal" width="100%" />
</p>

---

## Projeto 1.2 — Next.js e Supabase

A aplicação da Fase 1.2 fica em `web/` e utiliza **Next.js 15 (App Router)**,
**React 19**, **TypeScript (`strict: true`)**, **Tailwind CSS**, **shadcn/ui**,
**lucide-react**, **React Hook Form**, **Zod** (com expressões regulares
nomeadas), **Context API**, **TanStack Query** e **Supabase** (Auth, PostgreSQL
e Row Level Security).

### O que está implementado em `web/`

- **Autenticação e proteção de rotas:** cadastro (`/cadastro`), login (`/login`)
  e logout (`LogoutButton`, com limpeza do cache do TanStack Query) via Supabase
  Auth; proteção de rotas privadas no servidor via `web/src/middleware.ts`
  (`supabase.auth.getUser()` e lista em `web/src/lib/rotas.ts`).
- **CRUD persistido no Supabase (PostgreSQL + RLS):**
  - **Perfil (`/perfil`):** consulta e edição na tabela `profiles`, com upload
    de foto em Base64 e limite de tamanho.
  - **Medicamentos (`/medicamentos`, `/medicamentos/novo`, `/medicamentos/[id]/editar`):**
    listagem com busca por nome, badges semânticos e métricas calculadas
    (`calculosEstoque.ts`), cadastro com preview de consumo diário, edição e
    exclusão com diálogo de confirmação acessível (`ON DELETE CASCADE` para
    lotes vinculados).
  - **Lotes (`/medicamentos/[id]/editar`):** cadastro de lotes na tabela `lotes`
    com invalidação automática das queries de medicamentos e lotes.
- **Dashboard e alertas (`/dashboard`, `/alertas`):** indicadores de total de
  medicamentos, estoque crítico (`diasRestantes <= estoque_minimo_dias`) e lotes
  vencidos ou a vencer em até 30 dias (`ListaAlertas`), além de controle de
  tamanho de fonte (`A-` / `A+`).
- **Páginas informativas:** portal (`/`), apresentação (`/apresentacao`), acesso
  negado (`/acesso-negado`) e simulador (`/simulador`).

> **Escopo e pendências conhecidas:** o `/simulador` foi migrado somente como
> interface visual (sem lógica de cálculo nesta fase, conforme escopo do
> Projeto 1.2). A listagem individual com botão de exclusão de lote na tela de
> edição (`UC22`) ainda está pendente no backlog; ao excluir um medicamento,
> seus lotes são removidos automaticamente no banco via `ON DELETE CASCADE`.

### Instalação e execução da aplicação (`web/`)

**Pré-requisitos:** Node.js compatível com Next.js 15 (v20+ recomendado) e `npm`.

1. Clone o repositório e instale as dependências de `web/`:
   ```bash
   git clone https://github.com/jftigre/MedStorage.git
   cd MedStorage/web
   npm install
   ```
2. Crie um projeto no Supabase e copie a URL e a chave pública (`anon key`).
   Crie o arquivo local a partir do exemplo:
   ```bash
   cp .env.example .env.local
   ```
   Preencha `web/.env.local`:
   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=SUA_CHAVE_PUBLICA
   ```
   Nunca versione `.env.local` nem exponha a chave `service_role` no front-end.
3. Aplique as migrations no banco PostgreSQL do Supabase. No **SQL Editor**,
   execute nesta ordem:
   - `web/supabase/migrations/0001_schema.sql`
   - `web/supabase/migrations/0002_trigger_profile.sql`
   - `web/supabase/migrations/0003_rls.sql`

   Alternativamente, com o Supabase CLI inicializado e vinculado ao projeto,
   execute `supabase db push` a partir de `web/`.
4. *(Opcional — dados de demonstração)* Crie uma conta em
   **Authentication → Users** (ou pela tela `/cadastro`) e execute
   `web/supabase/seed.sql` no SQL Editor. O seed associa os registros ao usuário
   mais antigo em `auth.users`.
5. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
   Acesse `http://localhost:3000`.

Comandos disponíveis em `web/`:

| Comando | Finalidade |
| ------- | ---------- |
| `npm run dev` | Inicia o servidor de desenvolvimento Next.js. |
| `npm run lint` | Executa o ESLint (`next lint`). |
| `npm run typecheck` | Verifica os tipos TypeScript (`tsc --noEmit`). |
| `npm test` | Executa a suíte de testes automatizados com Vitest. |
| `npm run build` | Gera a build de produção do Next.js. |

### Banco de dados e Row Level Security (RLS)

As migrations versionadas em `web/supabase/migrations/` criam três tabelas:

- **`profiles`:** dados de perfil vinculados 1:1 a `auth.users` (`on delete cascade`), criados automaticamente pela trigger `handle_new_user` no cadastro.
- **`medicamentos`:** cadastro de medicamentos e posologia vinculados a `usuario_id` (`auth.users`, `on delete cascade`), com constraints `CHECK` para valores positivos.
- **`lotes`:** lotes vinculados a `medicamento_id` (`medicamentos`, `on delete cascade`), com `validade`, `quantidade`, `preco_pago`, `local_compra` e `em_promocao`.

A migration `0003_rls.sql` ativa **Row Level Security (RLS)** nas 3 tabelas e
garante isolamento completo por usuário:
- Em `profiles` e `medicamentos`, cada conta autenticada só lê, insere, atualiza
  e exclui registros cujo dono corresponde a `(select auth.uid())`.
- Em `lotes`, o acesso só é autorizado quando o `medicamento_id` pertence ao
  usuário autenticado (`EXISTS` na tabela `medicamentos`).

O arquivo `web/supabase/seed.sql` é uma carga manual de demonstração e não é
aplicado automaticamente pelo `supabase db push`.

### Critérios do Projeto 1.2 (10 pontos)

| Critério | Pontos | Onde está demonstrado em `web/` |
| -------- | :----: | ------------------------------- |
| **Arquitetura e Organização** | 2,0 | Next.js App Router com route groups `(public)`/`(protected)`, TypeScript `strict: true` e camadas separadas (`app/`, `components/`, `contexts/`, `hooks/`, `lib/`, `schemas/`, `services/`, `types/`, `utils/`). |
| **Back-end e Autenticação (Supabase)** | 2,0 | Clientes centralizados em `src/lib/supabase/`, serviços em `src/services/`, proteção SSR em `src/middleware.ts`, migrations + trigger + RLS em `supabase/migrations/`. |
| **Componentes React e UI** | 2,0 | Tailwind CSS com tokens teal (`brand`, `ok`, `warn`, `danger`), fontes `Epilogue`/`Lexend`, shadcn/ui em `src/components/ui/`, componentes de feedback, dashboard, medicamentos e layout responsivo com ajuste `A-`/`A+`. |
| **Formulários e Validação** | 2,0 | React Hook Form + `zodResolver` + RegExp nomeadas (`REGEX_EMAIL`, `REGEX_TELEFONE`, `REGEX_CPF`) em `src/schemas/` e campos acessíveis (`FormField`, `FormMessage`, `aria-invalid`, `aria-describedby`). |
| **Gerência de Estado** | 2,0 | `useState` (busca, modais, menu mobile, ajuste de fonte), Context API (`AuthProvider`/`useAuth`) e TanStack Query (`Providers`, `query-keys.ts`, hooks em `src/hooks/queries/`, invalidação de cache e Devtools). |

### Estrutura da aplicação (`web/`)

```text
web/
├── .env.example
├── components.json
├── package.json
├── supabase/
│   ├── migrations/          # 0001_schema.sql, 0002_trigger_profile.sql, 0003_rls.sql
│   └── seed.sql             # dados de demonstração para o banco
└── src/
    ├── middleware.ts        # proteção SSR de rotas via Supabase Auth (getUser)
    ├── app/                 # rotas App Router, providers e layouts (públicas/protegidas)
    ├── components/          # ui (shadcn), layout, feedback, forms, medicamentos, lotes, dashboard
    ├── contexts/            # AuthProvider / useAuth (sessão global)
    ├── hooks/queries/       # hooks TanStack Query (medicamentos, lotes, perfil)
    ├── lib/                 # clientes Supabase, query-client, query-keys, rotas e utils
    ├── schemas/             # regex nomeadas e schemas Zod (auth, perfil, medicamento, lote)
    ├── services/            # único ponto de acesso ao Supabase (auth, medicamentos, lotes, perfil)
    ├── types/               # tipos da aplicação e tipos gerados do banco (database.ts)
    └── utils/               # funções puras de cálculo de estoque e validade
```

Rotas implementadas: `/`, `/apresentacao`, `/login`, `/cadastro`,
`/dashboard`, `/medicamentos`, `/medicamentos/novo`,
`/medicamentos/[id]/editar`, `/simulador`, `/alertas`, `/perfil` e
`/acesso-negado`.

### Roteiro da apresentação

O roteiro com ordem das telas, divisão entre os integrantes, falas sugeridas e
demonstração dos cinco aspectos da rubrica está em
[`docs/ROTEIRO_APRESENTACAO.md`](docs/ROTEIRO_APRESENTACAO.md).

---

## 📌 Sumário
- [Preview da Aplicação](#-preview-da-aplicação)
- [Projeto 1.2 — Next.js e Supabase](#projeto-12--nextjs-e-supabase)
- [Ideia, Objetivo Principal & Público-Alvo](#ideia-objetivo-principal--público-alvo)
- [Instalação e execução da aplicação (`web/`)](#instalação-e-execução-da-aplicação-web)
- [Tutorial da aplicação Vanilla (Projeto 1.1)](#tutorial-da-aplicação-vanilla-projeto-11)
- [Tutorial de Navegação e Teste das Funcionalidades](#-tutorial-de-navegação-e-teste-das-funcionalidades)
- [Estrutura Real de Pastas do Repositório](#-estrutura-real-de-pastas-do-repositório)
- [Demonstração dos Critérios de Avaliação (100 Pontos)](#-demonstração-dos-critérios-de-avaliação-100-pontos)
- [Páginas da Aplicação](#-páginas-da-aplicação)
- [Funcionalidades Concluídas (Features)](#-funcionalidades-concluídas-features)
- [Equipe e Fluxo de Trabalho](#equipe)

---

## Ideia, Objetivo Principal & Público-Alvo

- **Ideia & Objetivo:** Centralizar em um único painel o controle de estoque, validade e reposição dos medicamentos de uso contínuo, ajudando o usuário a comprar na hora certa e na quantidade certa.
- **Público-Alvo:**
  - **Pessoas em uso contínuo de medicamentos:** quem toma vários medicamentos todos os dias;
  - **Familiares e cuidadores:** quem ajuda a organizar a rotina de remédios de idosos ou dependentes.
- **Problema:** O controle costuma ser feito de cabeça, em caderno ou em planilha. Quem aproveita promoções e compra grandes quantidades perde o controle de quanto tem, para quantos dias dura e se o remédio vai vencer antes de acabar. O resultado é remédio vencido, dinheiro desperdiçado e risco de interrupção do tratamento.
- **Solução & Valor:** Na implementação Vanilla da Fase 1.1 (`vanilla/`), a interface permite gerenciar medicamentos e lotes no `LocalStorage` com cálculos de estoque e alertas. Na aplicação da Fase 1.2 (`web/`), a solução foi migrada para Next.js + Supabase (Auth, PostgreSQL com RLS e proteção SSR de rotas), com CRUD de medicamentos, cadastro de lotes, perfil, dashboard e alertas conectados ao banco; o simulador permanece somente como interface visual nesta etapa.

> ⚠️ **Aviso:** o MedStorage é uma ferramenta de organização de estoque. Ele **não** oferece orientação médica nem prescreve doses. A posologia é informada pelo próprio usuário, conforme a prescrição médica.

### Pilares do produto

Os pilares abaixo descrevem o objetivo do produto; as funcionalidades presentes
em cada etapa estão identificadas nas seções da Fase 1.1 e da Fase 1.2.

| Pilar | O que faz |
| ----- | --------- |
| 📦 **Estoque** | Cadastro de medicamentos com posologia, controle por lote (validade, quantidade, preço pago, local de compra e promoção), registro e métricas automáticas. |
| ⏳ **Validade** | Acompanhamento de datas de vencimento por lote e identificação visual de caixas vencendo ou com estoque zerado. |
| 🛒 **Reposição** | Cálculo automatizado de consumo diário, dias restantes e data estimada de término do estoque a partir da posologia informada. |

---

## Tutorial da aplicação Vanilla (Projeto 1.1)

O diretório `vanilla/` preserva a implementação de referência da Fase 1.1. Ela
utiliza **Vite** como servidor de desenvolvimento e bundler ESM multi-page, e
continua podendo ser executada separadamente dos arquivos em `web/`.

### Pré-requisitos
- [Node.js](https://nodejs.org/) versão 18 ou superior instalada.
- Gerenciador de pacotes `npm`.

### Passo a passo para rodar localmente

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/jftigre/MedStorage.git
   cd MedStorage
   ```

2. **Acesse a pasta do projeto legado:**
   ```bash
   cd vanilla
   ```

3. **Instale as dependências:**
   ```bash
   npm install
   ```

4. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   O terminal exibirá o endereço local, tipicamente:
   ```text
   ➜  Local:   http://localhost:5173/
   ```

5. **Acesse no navegador:**
   Abra `http://localhost:5173/` ou `http://localhost:5173/index.html`.

### Comandos disponíveis

| Comando | Finalidade |
| ------- | ---------- |
| `npm run dev` | Inicia o servidor de desenvolvimento com Hot Module Replacement (HMR). |
| `npm run build` | Compila o bundle otimizado de produção na pasta `dist/`. |
| `npm run preview` | Executa localmente o bundle compilado em `dist/` para validação final. |

---

## 🧪 Tutorial de Navegação e Teste das Funcionalidades

Para avaliar todas as capacidades implementadas no front-end Vanilla:

1. **Página Inicial (`index.html`):**
   - Apresenta a visão geral dos pilares e cartões com atalhos diretos para todas as áreas da aplicação.
2. **Dashboard Geral (`dashboard.html`):**
   - Exibe a saudação contextual com o nome do usuário e foto/avatar.
   - Apresenta os indicadores integrados em tempo real: **Total de Medicamentos**, **Estoque Crítico** e **Lotes Vencendo**.
   - Lista na **Central de Alertas** os medicamentos com necessidade imediata de reposição.
   - **Acessibilidade:** Utilize os botões **A-** e **A+** no topo da barra de navegação para alterar o tamanho da fonte dinamicamente.
3. **Listagem Dinâmica de Medicamentos (`medicamentos.html`):**
   - Renderiza os cards de medicamentos no DOM a partir dos dados do `LocalStorage` (incluindo carga inicial automática via `seedData`).
   - Observe as métricas calculadas em tempo real: **Estoque disponível**, **Consumo diário**, **Dias restantes** e **Previsão de término**.
   - Cada card possui badge semântico de status gerado dinamicamente (`Estoque normal`, `Atenção` ou `Sem estoque`).
   - Permite excluir medicamentos e seus lotes vinculados com atualização reativa da lista.
4. **Cadastro e Edição de Medicamento (`medicamento-form.html`):**
   - **Cálculo reativo de consumo:** Digite unidades por dose e doses por dia para ver o preview do consumo diário atualizar em tempo real.
   - **Validações:** Tente submeter campos vazios ou números negativos para conferir as mensagens de erro em destaque.
   - **Edição:** Na listagem de medicamentos, clique em "Editar" em qualquer remédio para carregar o formulário pré-preenchido e salvar alterações sem duplicar registros.
5. **Cadastro e Gerenciamento de Lotes (UC04):**
   - Na seção **"3. Lotes do Medicamento"**, informe validade, quantidade, preço pago, local da compra e marque se foi adquirido em promoção.
   - Clique em **"Adicionar Lote"**: o lote é inserido imediatamente no DOM na lista `<ul id="lista-lotes">` com formatação brasileira de data e moeda, badge "Promoção" e persistência na chave `medstorage_lotes`.
   - Clique em **"Excluir"** em qualquer lote para removê-lo em tempo real.
6. **Autenticação e Cadastro Local (`cadastro.html` e `login.html`):**
   - Crie uma nova conta em `cadastro.html` com validações de e-mail e senha. Os dados são persistidos na chave `medstorage_usersDB`.
   - Faça login em `login.html` e observe a sessão ativa gravada em `medstorage_usuario`.
7. **Perfil do Usuário (`perfil.html`):**
   - Exibe os dados da sessão atual, permite alterar informações e carregar foto de perfil com conversão para Base64 via `FileReader`.
   - O botão **Logout** encerra a sessão com segurança limpando os dados ativos.
8. **Controle de Acesso e Erro 403 (`403.html`):**
   - Página com identidade visual dedicada para respostas de acesso restrito / proibido.

---

## 📁 Estrutura Real de Pastas do Repositório

O projeto adota uma arquitetura modular baseada em responsabilidades claras em `vanilla/src/`:

```text
MedStorage/
├── README.md                           # Documentação central do projeto
├── preview.png                         # Screenshot / Demonstração visual da aplicação
├── agents.md                           # Diretrizes e regras técnicas do agente
├── docs/
│   └── ROTEIRO_APRESENTACAO.md         # Roteiro da apresentação da Fase 1.2
├── web/                                # PROJETO 1.2 — NEXT.JS + SUPABASE
│   ├── package.json                    # Scripts e dependências da aplicação
│   ├── .env.example                    # Nomes das variáveis públicas necessárias
│   ├── supabase/
│   │   ├── migrations/                 # Esquema, trigger e políticas RLS
│   │   └── seed.sql                    # Dados de demonstração para o banco
│   └── src/
│       ├── middleware.ts               # Proteção SSR de rotas com Supabase Auth
│       ├── app/                        # Rotas, layouts e páginas App Router
│       ├── components/                 # Componentes de interface
│       ├── contexts/                   # Contexto de autenticação
│       ├── hooks/                      # Hooks de dados
│       ├── lib/                        # Supabase, Query Client e utilitários
│       ├── schemas/                    # Schemas Zod e expressões regulares
│       ├── services/                   # Autenticação e acesso a dados
│       ├── types/                      # Tipos TypeScript
│       └── utils/                      # Cálculos puros
└── vanilla/                            # PROJETO 1.1 — FRONT-END VANILLA
    ├── package.json                    # Scripts e dependências do Vite
    ├── vite.config.js                  # Configuração multi-page do Vite
    │
    ├── index.html                      # Índice central com atalhos de navegação
    ├── landing.html                    # Página institucional de apresentação
    ├── login.html                      # Página de login
    ├── cadastro.html                   # Página de cadastro de novos usuários
    ├── dashboard.html                  # Painel geral com indicadores e acessibilidade
    ├── medicamentos.html               # Listagem dinâmica de medicamentos
    ├── medicamento-form.html           # Cadastro e edição de remédio e lotes
    ├── simulador.html                  # Simulador de compras e economia
    ├── alertas.html                    # Painel de alertas de reposição e validade
    ├── perfil.html                     # Gerenciamento de perfil e foto do usuário
    ├── 403.html                        # Página de erro de acesso negado
    │
    └── src/
        ├── assets/
        │   └── main.css                # Estilos base e utilitários
        │
        ├── components/                 # Componentes dinâmicos gerados via DOM API
        │   ├── loteItem.js             # Linha de lote com formatação, badge e exclusão
        │   ├── medicamentoCard.js      # Card de medicamento com métricas e badges
        │   ├── navbar.js               # Barra de navegação reutilizável
        │   └── statusBadge.js          # Badge semântico (verde, amarelo, vermelho)
        │
        ├── pages/                      # Scripts de controle específicos de cada tela
        │   ├── cadastro.js             # Validação e submissão de cadastro
        │   ├── dashboard.js            # Indicadores, alertas e ajuste de fonte
        │   ├── login.js                # Validação de credenciais e sessão
        │   ├── logout.js               # Handler global para links com [data-logout]
        │   ├── medicamentoForm.js      # Controle do formulário de remédios e lotes
        │   ├── medicamentos.js         # Montagem da listagem e integração com storage
        │   └── perfil.js               # Edição de perfil e conversão de foto em Base64
        │
        ├── services/                   # Camada de acesso a dados (LocalStorage)
        │   ├── authService.js          # Sessão, cadastro e consulta de usuários
        │   ├── loteService.js          # CRUD e persistência de lotes (medstorage_lotes)
        │   ├── medicamentoService.js   # CRUD de medicamentos (medstorage_medicamentos)
        │   ├── seedData.js             # Carga inicial com dados fictícios de demonstração
        │   └── storageService.js       # Wrapper seguro com try/catch para LocalStorage
        │
        └── utils/                      # Funções puras e utilitários compartilhados
            ├── calculosEstoque.js      # Motor matemático (consumo diário, dias restantes)
            └── dom.js                  # Helper nativo para createElement e appendChild
```

---

## 🎯 Demonstração dos Critérios de Avaliação (100 Pontos)

Esta tabela mapeia diretamente como cada critério da disciplina foi implementado no código-fonte:

| Critério Acadêmico | Pontos | Onde e como está demonstrado no código |
| ------------------ | :----: | -------------------------------------- |
| **Programação Funcional** | **15 pts** | • `Array.reduce()`: soma das quantidades de todos os lotes em [calculosEstoque.js:L7](vanilla/src/utils/calculosEstoque.js#L7)<br>• `Array.map()`: transformação e enriquecimento de métricas em [calculosEstoque.js:L17](vanilla/src/utils/calculosEstoque.js#L17), atualização imutável em [medicamentoService.js:L50](vanilla/src/services/medicamentoService.js#L50) e montagem de alertas em [dashboard.js:L48](vanilla/src/pages/dashboard.js#L48)<br>• `Array.filter()`: busca de lotes vinculados ao medicamento em [loteService.js:L42](vanilla/src/services/loteService.js#L42), exclusão imutável de lote em [loteService.js:L81](vanilla/src/services/loteService.js#L81) e associação de lotes em [calculosEstoque.js:L18](vanilla/src/utils/calculosEstoque.js#L18)<br>• `Array.flatMap()`: unificação de lotes em [medicamentos.js:L10](vanilla/src/pages/medicamentos.js#L10) e [loteService.js:L13](vanilla/src/services/loteService.js#L13) |
| **Uso de ESM (ECMAScript Modules)** | **10 pts** | • Arquitetura 100% modular com `import`/`export` nativos em todos os arquivos.<br>• Separação estrita de camadas: UI em `pages/`, componentes dinâmicos em `components/`, acesso a dados em `services/` e cálculos/DOM em `utils/`.<br>• Zero poluição de escopo global. |
| **Estruturação de Dados e Persistência** | **20 pts** | • Camada centralizada de acesso em [storageService.js](vanilla/src/services/storageService.js) com tratamento seguro de exceções via `try/catch`.<br>• Persistência estruturada em chaves dedicadas: `medstorage_medicamentos`, `medstorage_lotes`, `medstorage_usersDB` e `medstorage_usuario`.<br>• Inicialização inteligente de dados padrão (`seedData.js`) no primeiro acesso. |
| **Manipulação do DOM e Componentes Dinâmicos** | **20 pts** | • Criação declarativa de componentes dinâmicos exclusivamente através da API do DOM (`document.createElement`, `appendChild`, `replaceChildren`) sem frameworks nem `innerHTML`: [medicamentoCard.js](vanilla/src/components/medicamentoCard.js), [loteItem.js](vanilla/src/components/loteItem.js), [statusBadge.js](vanilla/src/components/statusBadge.js) e [dashboard.js](vanilla/src/pages/dashboard.js).<br>• CRUD completo: Criação, Edição e Exclusão de Medicamentos + Criação e Exclusão de Lotes vinculados. |
| **Tratamento de Eventos** | **20 pts** | • `submit`: interceptação de formulários com `event.preventDefault()`, validação e feedback contextual em [medicamentoForm.js](vanilla/src/pages/medicamentoForm.js), [cadastro.js](vanilla/src/pages/cadastro.js) e [login.js](vanilla/src/pages/login.js).<br>• `input`: atualização reativa do preview de consumo diário em tempo real e remoção dinâmica de alertas de erro.<br>• `click`: seleção interativa de formas farmacêuticas, exclusão de lotes vinculados, logout em [logout.js](vanilla/src/pages/logout.js) e ajuste de fonte acessível em [dashboard.js](vanilla/src/pages/dashboard.js).<br>• `change`: upload e leitura assíncrona de imagem de perfil com `FileReader` em [perfil.js](vanilla/src/pages/perfil.js). |
| **Uso do Vite (Template Vanilla)** | **15 pts** | • Configuração multi-page estruturada em [vite.config.js](vanilla/vite.config.js) gerenciando as 11 páginas da aplicação.<br>• Código limpo sem arquivos residuais do template inicial (`main.js`, `counter.js`, `style.css` removidos).<br>• Servidor com Hot Module Replacement (HMR) e compilação de produção com `npm run build`. |

---

## 🌐 Páginas da Aplicação

| Página | Arquivo | Finalidade |
| ------ | ------- | ---------- |
| 🏠 **Home / Início** | `index.html` | Portal de acesso rápido e apresentação dos pilares |
| 📄 **Apresentação** | `landing.html` | Apresentação institucional da proposta de valor |
| 🔑 **Login** | `login.html` | Autenticação local de usuários |
| 📝 **Cadastro** | `cadastro.html` | Registro de novos usuários com validação completa |
| 📊 **Dashboard** | `dashboard.html` | Visão geral dos estoques, alertas e acessibilidade de fonte |
| 💊 **Medicamentos** | `medicamentos.html` | Listagem dinâmica gerada no DOM com métricas calculadas |
| ➕ **Formulário** | `medicamento-form.html` | Cadastro e edição de medicamentos com posologia e lotes |
| 🛒 **Simulador** | `simulador.html` | Análise de economia e compras em promoção |
| 🔔 **Alertas** | `alertas.html` | Monitoramento de prazos de validade e reposição |
| 👤 **Perfil** | `perfil.html` | Gestão de dados pessoais e foto de perfil |
| 🚫 **Acesso Negado** | `403.html` | Página de erro para acessos não autorizados |

---

## ✨ Funcionalidades Concluídas (Features)

### Etapa inicial (interface e design system)
- [x] Telas responsivas em HTML5 e Tailwind CSS para desktop e dispositivos móveis
- [x] Portal `index.html` com navegação centralizada para todas as áreas
- [x] Identidade visual consistente com paleta médica em tons de teal
- [x] Acessibilidade com botões amplos, alto contraste e suporte a leitor de tela
- [x] Badges semânticos de status padronizados (Verde, Âmbar e Vermelho)

### Projeto 1.1 (Front-end Vanilla)
- [x] CRUD de medicamentos com posologia e persistência no `LocalStorage`
- [x] Cadastro de lotes vinculados por `medicamento_id` com validade, quantidade, preço e marcação de promoção (UC04)
- [x] Exclusão dinâmica de lotes e de medicamentos em tempo real no DOM
- [x] Cálculo automático de consumo diário, dias restantes e previsão de término (`map` e `reduce`)
- [x] Renderização de componentes via DOM nativo (`document.createElement`, `replaceChildren` e `appendChild`)
- [x] Autenticação local, sessão ativa, edição de perfil e logout
- [x] Validação em tempo real de formulários com feedback de erro acessível
- [x] Dashboard dinâmico integrado a métricas de estoque e central de alertas
- [x] Controles de acessibilidade com ajuste dinâmico de tamanho de fonte (`A-` / `A+`)
- [x] Página de erro 403 personalizada
- [x] Organização arquitetural modular com ESM e Vite multi-page

---

## Equipe

- **Felipe Santos de Oliveira Flôr** — [202614320032] | [GitHub](https://github.com/FelipeBlossom) | [LinkedIn](https://www.linkedin.com/in/felipe-flor-oliveira/)
- **João Felipe Fiari Tigre** — [202614320025] | [GitHub](https://github.com/jftigre) | [LinkedIn](https://www.linkedin.com/in/joaofelipefiaritigre/)
- **Lucas Francelino de Pontes** — [202614320011] | [GitHub](https://github.com/Lucasfrancelinopontes) | [LinkedIn](https://www.linkedin.com/in/lucas-francelino-pontes)
- **Pedro Gomes de Andrade Neto** — [202614320033] | [GitHub](https://github.com/pedro-g-neto) | [LinkedIn](https://www.linkedin.com/in/pedrogneto)
- **Theo Nogueira Virginio** — [202614320013] | [GitHub](https://github.com/jftigre/MedStorage) | [LinkedIn](https://www.linkedin.com/)

---

## Fluxo de Trabalho e Metodologia

- **Quadro Kanban:** Acompanhamento das tarefas no [GitHub Projects](https://github.com/users/jftigre/projects/2).
- **Rastreabilidade:** Commits e Pull Requests associados a issues com critérios de aceitação específicos.
- **Git Flow:** Ramificações por funcionalidade a partir da branch `develop`.
