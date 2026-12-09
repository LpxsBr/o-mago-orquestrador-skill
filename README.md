# O Mago Orquestrador

Skill de orquestração com nove papéis em `references/`, no formato aberto Agent Skills. Funciona em Claude Code, Codex, Gemini CLI, GitHub Copilot, Grok Build, Cursor e outros agentes compatíveis por meio de `SKILL.md`.

![tmo](assets/img/tmo.png)

## Instalar com `npx skills`

Com Node.js 22.20 ou superior disponível, execute:

```sh
npx skills add LpxsBr/o-mago-orquestrador --skill o-mago-orquestrador
```

O CLI [`skills`](https://github.com/vercel-labs/skills) baixa a skill e pergunta em quais agentes instalar, sem adicionar dependências ao projeto. Por padrão, instala no projeto atual. Use `-g` para instalar no seu usuário, valendo em todos os projetos.

Para selecionar agentes e pular as perguntas, use `-a` e `-y`:

```sh
npx skills add LpxsBr/o-mago-orquestrador --skill o-mago-orquestrador -g -a claude-code codex gemini-cli github-copilot grok cursor -y
```

As opções de agente incluem `claude-code`, `codex`, `gemini-cli`, `github-copilot`, `grok` e `cursor`. Use `-a '*'` para todos. Para ver as skills disponíveis sem instalar, use `--list`.

## Instalar a partir de uma cópia local

Com a pasta da skill em disco, informe o caminho no lugar do repositório:

```sh
npx skills add ./o-mago-orquestrador -g -a claude-code codex
```

Sem o CLI `skills`, use o instalador incluso. Ele só requer Node.js 16.7 ou superior:

```sh
node install.js --providers claude codex gemini copilot grok cursor
```

Omita `--providers` para incluir todos. As opções são `claude`, `codex`, `gemini`, `copilot`, `grok` e `cursor`. Por padrão, o instalador grava no seu usuário: Claude Code, Grok Build e Cursor leem `~/.claude/skills/`, e Codex, Gemini CLI e GitHub Copilot leem `~/.agents/skills/`. Use `--project <dir>` para instalar em um projeto, `--link` para criar um link em vez de copiar e `--uninstall` para remover.

Se já existir uma versão diferente, o instalador informa o conflito antes de escrever. Use `--force` para substituí-la. Ele nunca apaga uma pasta que contenha outra skill. Execute `node install.js --help` para consultar as opções.

## Atualizar e remover

```sh
npx skills list -g
npx skills update o-mago-orquestrador -g
npx skills remove o-mago-orquestrador -g
```

Reinicie o agente após instalar ou atualizar para que a skill seja carregada. No Copilot CLI, `/skills reload` também funciona.

## Usar e manter os papéis

O agente aciona a skill em tarefas de desenvolvimento ou quando você pede para orquestrar ou delegar. Ele analisa o pedido, seleciona os papéis pertinentes e aciona pelo menos um subagente quando a delegação está disponível e autorizada. A skill indica os papéis e o cliente fornece o mecanismo de delegação.

Edite os arquivos em `references/` diretamente. Ao adicionar ou renomear um papel, atualize também a tabela em `SKILL.md`.
