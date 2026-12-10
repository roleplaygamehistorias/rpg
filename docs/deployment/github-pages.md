# Publicação estática no GitHub Pages

## Como funciona

O GitHub Actions compila o Next.js com exportação estática e publica o diretório out/ no GitHub Pages. A aplicação ficará disponível em:

https://roleplaygamehistorias.github.io/rpg/

A interface usa o Supabase diretamente no navegador para autenticação e consultas protegidas por RLS. Não há backend Next.js hospedado neste modelo.

## Configuração do repositório

Em Settings → Secrets and variables → Actions → Variables, cadastrar:

- NEXT_PUBLIC_SUPABASE_URL: URL do projeto Supabase.
- NEXT_PUBLIC_SUPABASE_ANON_KEY: chave publicável (ou anon legacy).

Esses valores são públicos por definição. Nunca cadastrar a chave service_role ou o Client Secret do Google como variável NEXT_PUBLIC_*.

O workflow Publish GitHub Pages pode ser executado manualmente em Actions. Ele também habilita o GitHub Pages com origem GitHub Actions.

## Configuração do Supabase Auth

Em Authentication → URL Configuration, adicionar à lista de Redirect URLs:

https://roleplaygamehistorias.github.io/rpg/

Manter também o endereço local para desenvolvimento:

http://localhost:3000/

O callback OAuth do Google continua sendo o callback do Supabase:

https://fbhhfwrzenrvnilkzbaa.supabase.co/auth/v1/callback

Não trocar esse endereço pelo endereço do GitHub Pages. O Google retorna ao Supabase, e o Supabase redireciona para a URL permitida do site.

## Limitações

- Exportação estática não executa Route Handlers, middleware ou lógica server-side do Next.js.
- O fluxo OAuth troca o código por sessão no navegador, usando Supabase Auth.
- A chave publicável pode aparecer no bundle. A proteção dos dados depende de RLS e das políticas do banco.
- Recursos futuros que precisem de lógica privada no servidor exigirão uma função/backend separado.
- O GitHub Pages é hospedagem estática; não fornece WebSocket, servidor de jogo ou processamento autoritativo.

## Desenvolvimento local

O modo de desenvolvimento continua usando a raiz http://localhost:3000/. O prefixo /rpg é aplicado apenas na compilação de produção.
