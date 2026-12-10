# Teste de autenticação Google

## Requisitos

- Projeto Supabase ativo.
- Provider Google habilitado em Authentication → Providers → Google.
- Client ID e Client Secret do OAuth Web Client cadastrados no Supabase.
- URI de callback do Supabase cadastrada em Authorized redirect URIs no Google Cloud:
  https://fbhhfwrzenrvnilkzbaa.supabase.co/auth/v1/callback
- No Supabase Authentication → URL Configuration, adicionar os endereços de retorno usados pela aplicação:
  - Desenvolvimento: http://localhost:3000/
  - GitHub Pages: https://roleplaygamehistorias.github.io/rpg/

## Executar localmente

1. Copie .env.example para .env.local.
2. Preencha NEXT_PUBLIC_SUPABASE_URL com a URL do projeto e NEXT_PUBLIC_SUPABASE_ANON_KEY com a chave publicável (ou anon legacy). Nunca use service_role no navegador.
3. Instale dependências: npm install.
4. Inicie: npm run dev.
5. Abra http://localhost:3000/ e clique em Entrar com Google.

## Fluxo esperado

O navegador inicia o OAuth com Google, retorna ao Supabase Auth e o Supabase redireciona para a URL da aplicação. A própria página troca o código OAuth por uma sessão usando o cliente Supabase no navegador. Não há mais uma rota de callback server-side.

A página exibe o usuário autenticado; sair encerra a sessão. O trigger handle_new_auth_user da migration inicial deve criar automaticamente o registro em public.profiles. A confirmação desse registro no banco será feita após o primeiro login de teste.

## Segurança

A chave publicável/anon pode estar no frontend; nunca colocar a chave service_role, Client Secret do Google ou outros segredos em variáveis NEXT_PUBLIC_*, no repositório ou no chat. O acesso aos dados deve continuar protegido pelas políticas RLS do Supabase.
