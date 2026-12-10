# Supabase — configuração inicial

Esta etapa prepara identidade e campanhas. Ela não define fichas, atributos, habilidades ou regras narrativas, que dependem do material do responsável pela história.

## O que esta migração cria

- `profiles`: dados públicos mínimos do perfil, vinculados a `auth.users`.
- `campaigns`: campanhas persistentes, com proprietário e estado.
- `campaign_members`: vínculo entre conta e campanha, com papel `master` ou `player`.
- Trigger de criação automática de perfil quando uma conta é criada no Supabase Auth.
- Trigger que registra o criador da campanha como seu primeiro mestre.
- RLS habilitada nas três tabelas, com políticas iniciais por usuário e vínculo de campanha.

O e-mail e as credenciais permanecem no schema privado de autenticação do Supabase; não são copiados para `profiles`.

## Pré-requisitos

1. Criar um projeto Supabase para desenvolvimento.
2. Guardar a senha do banco e as chaves em um gerenciador de segredos. Não enviar credenciais pelo chat nem adicioná-las ao Git.
3. Instalar a Supabase CLI e autenticar localmente.
4. Na raiz do projeto, inicializar a estrutura Supabase se ela ainda não existir:

```bash
supabase init
```

5. Vincular o projeto local ao projeto remoto:

```bash
supabase login
supabase link --project-ref SEU_PROJECT_REF
```

## Aplicar a migração

A migração inicial está em:

`supabase/migrations/202612100001_initial_identity_and_campaigns.sql`

Para aplicar ao projeto remoto vinculado:

```bash
supabase db push
```

Para desenvolvimento local, com Docker instalado:

```bash
supabase start
supabase db reset
```

Nunca altere uma migração que já tenha sido aplicada em um ambiente compartilhado. Crie uma nova migração para mudanças posteriores.

## Configurar autenticação Google

No painel Supabase:

1. Abra **Authentication → Providers → Google** e habilite o provedor.
2. Configure as credenciais OAuth de cliente obtidas no Google Cloud Console.
3. Cadastre as URLs de callback indicadas pelo painel Supabase nas credenciais OAuth do Google.
4. Em **Authentication → URL Configuration**, defina a URL local de desenvolvimento e as URLs de produção permitidas.
5. Teste login, logout, expiração e renovação de sessão antes de liberar campanhas.

Não confunda conta Google com endereço Gmail: o usuário pode autenticar com uma Conta Google que utilize outro endereço de e-mail.

## Variáveis de ambiente da aplicação

Quando a aplicação Next.js for criada, use um arquivo local ignorado pelo Git, por exemplo `.env.local`:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Use os nomes correspondentes à versão/configuração do SDK adotado. A chave pública/anon pode estar no cliente quando RLS estiver corretamente configurada. **Nunca** exponha `service_role`, senha do banco ou segredos OAuth em variáveis `NEXT_PUBLIC_*`.

## Limites e segurança desta primeira versão

- RLS é obrigatória nas tabelas acessíveis pela API.
- A criação de campanha cria automaticamente a associação do proprietário como mestre.
- Membros da campanha podem consultar os demais membros da mesma campanha.
- Mestres podem adicionar jogadores; somente o proprietário pode nomear outro mestre.
- O proprietário não pode remover a própria associação de mestre.
- Alterações de papel não são permitidas diretamente pelo cliente nesta versão.
- O cliente não deve enviar ou definir livremente `owner_id`; o backend deve preencher com o usuário autenticado.
- As políticas são uma primeira camada de autorização. Operações administrativas e regras de negócio futuras também devem ser validadas no servidor.

## Próximas etapas

1. Criar testes de integração das políticas RLS com usuários distintos.
2. Implementar login Google e gestão de sessão no Next.js.
3. Criar fluxo seguro de convite/entrada em campanha (não habilitar autoinscrição pública).
4. Modelar personagens pessoais e seus vínculos com campanhas, sem misturar progressão entre campanhas.
5. Modelar sessões, presença, chat e eventos após validar os requisitos multiplayer.

## Monitoramento do plano gratuito

O projeto deve ter um responsável e uma rotina de verificação de atividade, estado, limites de banco, armazenamento, tráfego e Realtime. A pausa automática por inatividade e os limites do plano são políticas comerciais que podem mudar; conferir o painel e a documentação oficial do Supabase antes de definir alertas ou prometer disponibilidade. Um projeto pausado não deve ser tratado como uma cobrança recorrente automática.
