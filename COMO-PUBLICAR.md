# Minha agenda: como colocar no ar e usar no celular

## 1. Publicar de graça (5 minutos)

**Opção mais fácil: Netlify Drop**
1. No computador, acesse **app.netlify.com/drop** e crie uma conta grátis.
2. Arraste a pasta `agenda` inteira (com index.html, sw.js, manifest.json e os ícones) para a página.
3. Em segundos você ganha um link `https://...netlify.app`. Dá pra trocar o nome em *Site settings → Change site name*.
4. Para atualizar depois: arraste a pasta de novo em *Deploys*.

**Alternativa: GitHub Pages** — crie um repositório, envie os arquivos e ative em *Settings → Pages*.

## 2. Instalar no iPhone como app
1. Abra o link no **Safari**.
2. Toque em Compartilhar → **Adicionar à Tela de Início**.
3. Abra pelo ícone novo (é obrigatório abrir pelo ícone para ter notificações no iPhone).
4. Toque na engrenagem → **Ativar notificações** → Permitir → **Testar**.

No Android: abra no Chrome → menu ⋮ → **Instalar app**.

## 3. Sobre os lembretes
- Os avisos do app chegam quando ele está aberto ou foi usado há pouco (o iPhone pausa web apps fechados).
- Para lembretes **garantidos** (provas, contas, compromissos): Ajustes → **Exportar lembretes para o calendário (.ics)**.
  O calendário do celular passa a avisar mesmo com tudo fechado. Exporte de novo quando adicionar coisas importantes.

## 4. Login
- Na primeira vez você cria usuário e senha. Marque "Manter conectada" para não precisar digitar sempre.
- Esqueceu? Toque em "Esqueci a senha": aparece sua dica, e dá para criar um novo acesso sem perder a agenda.
- O login é uma trava de privacidade do aparelho (os dados não ficam num servidor).

## 5. Seus dados
- Ficam salvos no próprio aparelho de forma permanente, até você apagar (duas cópias: localStorage + IndexedDB).
- No iPhone, use sempre pelo ícone da Tela de Início: assim o Safari não limpa os dados.
- Computador e celular **não sincronizam sozinhos**: use Ajustes → Baixar backup / Importar backup para levar de um para o outro.
- Faça backup de vez em quando — se limpar os dados do navegador, a agenda some.
