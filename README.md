# BotAluguel

Bot Discord em Node.js para vendas e alugueis dentro de servidores Discord.

Ele usa:

- `discord.js` v14
- MongoDB Atlas
- Components V2
- Pix por locador
- QR Code Pix no carrinho
- Carrinhos privados
- Transcript HTML
- Deploy preparado para Discloud

## Requisitos

- Um bot criado no Discord Developer Portal
- Uma database MongoDB Atlas
- Um servidor Discord onde voce tenha permissao de administrador

## Como Preencher O `.env`

Se o `.env` estiver vazio, preencha usando este modelo:

```env
BOT_TOKEN=
DISCORD_CLIENT_ID=
DISCORD_GUILD_ID=
DATABASE_URL=
DATABASE_NAME=bot_apostado
AUTO_REGISTER_COMMANDS=true
```

### `BOT_TOKEN`

Token do bot no Discord Developer Portal.

Caminho:

```txt
Discord Developer Portal > Applications > Seu bot > Bot > Token
```

Exemplo:

```env
BOT_TOKEN=SEU_TOKEN_DO_BOT_AQUI
```

Nunca envie esse token para ninguem.

### `DISCORD_CLIENT_ID`

ID da aplicacao do bot.

Caminho:

```txt
Discord Developer Portal > Applications > Seu bot > General Information > Application ID
```

Exemplo:

```env
DISCORD_CLIENT_ID=123456789012345678
```

### `DISCORD_GUILD_ID`

ID do servidor onde voce quer registrar os comandos rapidamente.

Para copiar o ID do servidor:

1. Ative o modo desenvolvedor no Discord.
2. Clique com o botao direito no servidor.
3. Clique em `Copiar ID do servidor`.

Exemplo:

```env
DISCORD_GUILD_ID=123456789012345678
```

Esse campo e recomendado. Sem ele, os comandos sao registrados globalmente e podem demorar mais para aparecer.

### `DATABASE_URL`

URL de conexao do MongoDB Atlas.

Exemplo:

```env
DATABASE_URL=mongodb+srv://daniel_db_user:SUA_SENHA@bancoteste.9qpdf5p.mongodb.net/?appName=BancoTeste
```

Se a URL vier assim:

```txt
mongodb+srv://daniel_db_user:<db_password>@bancoteste.9qpdf5p.mongodb.net/?appName=BancoTeste
```

troque `<db_password>` pela senha real do usuario do banco.

Evite senha com caracteres especiais como `@`, `#`, `%`, `/`, `?` e `&`. Para evitar erro de conexao, use uma senha forte com letras e numeros.

### `DATABASE_NAME`

Nome do banco usado pelo bot.

Pode deixar assim:

```env
DATABASE_NAME=bot_apostado
```

O bot cria as collections automaticamente quando for usado.

### `AUTO_REGISTER_COMMANDS`

Define se o bot registra os slash commands automaticamente ao iniciar.

Para Discloud, deixe:

```env
AUTO_REGISTER_COMMANDS=true
```

Se quiser registrar manualmente, use:

```env
AUTO_REGISTER_COMMANDS=false
```

e rode:

```powershell
npm run register
```

## Exemplo Completo De `.env`

```env
BOT_TOKEN=SEU_TOKEN_DO_BOT_AQUI
DISCORD_CLIENT_ID=123456789012345678
DISCORD_GUILD_ID=123456789012345678
DATABASE_URL=mongodb+srv://daniel_db_user:SUA_SENHA@bancoteste.9qpdf5p.mongodb.net/?appName=BancoTeste
DATABASE_NAME=bot_apostado
AUTO_REGISTER_COMMANDS=true
```

## Configurando O MongoDB Atlas

1. Entre em `MongoDB Atlas`.
2. Crie um cluster.
3. Va em `Database & Network Access`.
4. Em `Database Users`, crie um usuario e senha.
5. Em `Network Access`, libere o acesso.

Para rodar na Discloud, use:

```txt
0.0.0.0/0
```

ou a opcao `Allow Access From Anywhere`.

Para testar apenas no seu PC, pode usar `Add Current IP Address`.

## Configurando O Bot No Discord

No Discord Developer Portal, habilite:

- `SERVER MEMBERS INTENT`
- `MESSAGE CONTENT INTENT`

O bot precisa de permissoes:

- Ver canais
- Enviar mensagens
- Ler historico de mensagens
- Anexar arquivos
- Gerenciar canais
- Gerenciar cargos, caso queira entregar cargo de cliente
- Usar comandos de aplicativo

## Instalar Localmente

Na pasta do projeto:

```powershell
npm install
```

Se ainda nao tiver `.env`, crie:

```powershell
Copy-Item .env.example .env
notepad .env
```

Registre os comandos:

```powershell
npm run register
```

Inicie o bot:

```powershell
npm start
```

## Como Usar No Discord

### 1. Configurar o servidor

Use:

```txt
/painel
```

O bot envia um painel no chat. Nele, configure:

- Cargo de dono
- Cargo de locador/vendedor
- Cargo de cliente
- Canal de logs
- Canal de vendas/compras
- Categoria onde os carrinhos privados serao criados

Complete todos os itens antes de liberar vendas.

### 2. Locador configurar Pix

Cada locador precisa usar:

```txt
/setup pix
```

Campos:

- `chave`: chave Pix do locador
- `nome_recebedor`: nome do titular da chave Pix, igual aparece no banco
- `cidade`: cidade do recebedor, opcional

Exemplo de chave telefone:

```txt
+5511999999999
```

O QR Code Pix usa `nome_recebedor`, nao o nome do Discord.

### 3. Criar produto

Use:

```txt
/criar
```

O bot abre um painel privado para escolher:

- Tipo: aluguel ou compra
- Status inicial: ativo ou pausado
- Locador dono do produto

Depois clique em `Abrir formulario` e preencha:

- Nome
- Valor
- Descricao
- Imagem opcional

O valor aceita virgula ou ponto:

```txt
10
10,50
10.50
```

### 4. Gerenciar produtos

Use:

```txt
/meusprodutos
```

Nesse painel o locador pode:

- Listar produtos
- Editar produto
- Pausar produto
- Ativar produto
- Postar produto no canal de vendas
- Ver status

Quando um produto postado for pausado, ativado ou editado, o card ja publicado no canal de vendas e atualizado automaticamente.

### 5. Cliente comprar ou alugar

O cliente clica no botao do produto:

- `Alugar Produto`
- `Comprar Produto`

O bot cria um carrinho privado com acesso para:

- Cliente
- Locador dono do produto
- Cargo de dono/admin configurado no painel

No carrinho aparece:

- Produto
- Valor
- Chave Pix
- QR Code Pix
- Pix Copia e Cola
- Botoes para finalizar, cancelar e gerar transcript

### 6. Finalizar venda

Depois que o locador confirmar o pagamento manualmente, ele clica em:

```txt
Finalizar compra
```

O bot:

- Gera transcript HTML
- Envia o transcript no canal de logs
- Registra a venda no MongoDB
- Entrega cargo de cliente, se configurado
- Fecha o carrinho automaticamente

## Deploy Na Discloud

O projeto ja tem:

- `discloud.config`
- `.discloudignore`

Antes de gerar o zip, confirme que o `.env` esta preenchido.


```

Envie esse zip na Discloud.

Importante: o zip inclui o `.env`, porque a Discloud precisa dele para carregar as variaveis. Nao envie esse zip para GitHub e nao compartilhe publicamente.

## Scripts Disponiveis

```powershell
npm start
```

Inicia o bot.

```powershell
npm run register
```

Registra os slash commands manualmente.

```powershell
npm run check
```


Gera o zip para deploy na Discloud.

## Problemas Comuns

### Comandos nao aparecem

Confira:

- `DISCORD_CLIENT_ID`
- `DISCORD_GUILD_ID`
- `BOT_TOKEN`
- `AUTO_REGISTER_COMMANDS=true`

Ou rode:

```powershell
npm run register
```

### Erro de MongoDB

Confira:

- `DATABASE_URL`
- Usuario e senha do banco
- `Network Access` no MongoDB Atlas
- Se a senha tem caracteres especiais na URL

### QR Code Pix invalido

Confira:

- Se a chave Pix esta correta
- Se telefone usa `+55`
- Se `nome_recebedor` e o nome do titular da chave Pix
- Se o app do banco aceita Pix Copia e Cola estatico

Rode novamente:

```txt
/setup pix
```

e preencha todos os campos.

### Unknown interaction

Esse erro geralmente acontece quando o Discord nao recebe resposta em ate poucos segundos. O carrinho ja usa resposta deferida para evitar isso. Se aparecer de novo, confira os logs da Discloud para ver se a criacao de canal, MongoDB ou QR Code travou.

## Estrutura Do Projeto

```txt
src/commands
src/events
src/components/buttons
src/components/modals
src/components/selectMenus
src/database
src/utils
src/config
```
