# Roteiro de apresentação — MedStorage (Projeto 1.2)

Esta é uma divisão sugerida entre os cinco integrantes, alinhada aos cinco
aspectos da rubrica. A equipe pode trocar as falas conforme a disponibilidade.
As telas devem ser abertas na ordem indicada.

## 1. Abertura e arquitetura — João Felipe Fiari Tigre

**Tela:** portal inicial (`/`).

**Fala sugerida:**

> O MedStorage é uma aplicação para organizar medicamentos, lotes e datas de
> validade. A posologia é informada pelo próprio usuário; o sistema não
> recomenda doses nem substitui orientação profissional. Nesta etapa, a
> interface foi migrada para Next.js com App Router e TypeScript em `web/`.
> Organizamos o código em rotas, componentes, serviços, schemas, tipos e
> utilitários para separar apresentação, validação e acesso a dados.

**Demonstração:** apontar o portal e os atalhos. Mostrar rapidamente a
organização de `web/src/app/`, `components/`, `services/` e `utils/` no editor.

## 2. Supabase Auth, esquema e RLS — Felipe Santos de Oliveira Flôr

**Telas:** cadastro ou login; migrations no editor; SQL Editor do Supabase, se
houver ambiente de demonstração disponível.

**Fala sugerida:**

> Cadastro e login usam Supabase Auth. No banco, as migrations definem as
> tabelas `profiles`, `medicamentos` e `lotes`, além do trigger que cria o
> perfil e das políticas de Row Level Security. As políticas restringem o
> acesso ao perfil e aos medicamentos do usuário; os lotes são autorizados por
> meio do medicamento associado. O seed é executado separadamente e usa um
> usuário que já exista no Auth.

**Demonstração:** localizar, nesta ordem, `0001_schema.sql`,
`0002_trigger_profile.sql`, `0003_rls.sql` e `seed.sql`.

**Transparência sobre o estado atual:** o CRUD de medicamentos e lotes mostrado
na interface ainda usa `localStorage`; ele não está conectado às tabelas
PostgreSQL. As políticas RLS estão definidas nas migrations, mas não se deve
apresentar esse CRUD como persistido no Supabase nem afirmar que a RLS foi
validada com duas contas.

## 3. Componentes e interface — Lucas Francelino de Pontes

**Telas:** `/apresentacao`, `/dashboard`, `/medicamentos` e `/alertas`.

**Fala sugerida:**

> A interface foi organizada em componentes reutilizáveis e estilizada com
> Tailwind CSS. O portal dá acesso às áreas da aplicação; as telas apresentam
> os medicamentos, lotes e avisos disponíveis. Os grupos de rotas separam
> páginas públicas e protegidas, e os componentes de layout são compartilhados
> entre as páginas.

**Demonstração:** navegar do portal para as telas e mostrar um exemplo de estado
vazio ou de lista preenchida, conforme os dados de demonstração disponíveis.
Na página de alertas, explicar que os avisos atuais são derivados dos dados
locais existentes.

## 4. Formulários e validação — Pedro Gomes de Andrade Neto

**Telas:** `/cadastro`, `/login` e `/medicamentos/novo`.

**Fala sugerida:**

> Os formulários usam React Hook Form e schemas Zod para validar os dados antes
> do envio. As expressões regulares nomeadas ficam centralizadas nos schemas,
> e os campos apresentam mensagens de validação associadas ao formulário.
> Cadastro e login enviam credenciais ao Supabase Auth; os formulários de
> medicamentos usam o serviço local da aplicação.

**Demonstração:** mostrar um campo obrigatório vazio e a mensagem de validação;
depois, apontar o uso dos schemas e das expressões regulares no código.

## 5. Gerência de estado — Theo Nogueira Virginio

**Telas:** alternar entre login, dashboard e listagem de medicamentos; mostrar
o código de `providers.tsx` e dos hooks de consulta.

**Fala sugerida:**

> O estado efêmero das telas usa `useState`; o `AuthContext` acompanha o estado
> da sessão do Supabase; e o TanStack Query organiza consultas e cache. O
> QueryClient é fornecido no layout raiz e as Devtools ficam disponíveis em
> desenvolvimento. No estado atual, as consultas de medicamentos usam o
> serviço baseado em `localStorage`, não uma consulta PostgreSQL.

**Demonstração:** mostrar o `Providers` com `QueryClientProvider` e `AuthProvider`,
o contexto de autenticação e o hook `useMedicamentos`.

## Encerramento

**Tela:** voltar ao portal ou mostrar `/simulador`.

**Fala sugerida:**

> A aplicação reúne as telas principais e a estrutura da Fase 1.2. O simulador
> está disponível como interface, sem lógica de simulação implementada. O
> próximo passo de integração é conectar o CRUD de medicamentos e lotes às
> tabelas protegidas por RLS. O MedStorage é uma ferramenta de organização de
> estoque e não orienta condutas médicas.

## Checklist antes da apresentação

- Preencher `.env.local` com as credenciais públicas de um projeto Supabase de
  demonstração, sem exibir ou compartilhar chaves secretas.
- Confirmar que o cadastro/login de demonstração está acessível.
- Se for mostrar SQL, aplicar as migrations na ordem indicada no README e criar
  um usuário antes de executar o seed.
- Conferir antecipadamente se há dados no `localStorage` do navegador usado
  para a demonstração.
- Explicitar que a persistência de medicamentos e lotes ainda é local e que o
  simulador não executa cálculos.
