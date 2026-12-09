# O Mago Orquestrador (skill)

Skill no formato aberto Agent Skills (`SKILL.md` e `references/`). Ela orquestra tarefas de software com nove papéis especializados.

## Instalar

Requer Node.js 16.7 ou superior. Execute nesta pasta:

```sh
node install.js                                   # todos os providers, no seu usuário
node install.js --providers claude codex          # só alguns providers
node install.js --project ../meu-projeto          # dentro de um projeto, não no usuário
node install.js --link                            # cria link: edições aqui valem na hora
node install.js --uninstall                       # remove a skill
```

O instalador copia apenas `SKILL.md` e `references/`. Se já existir uma versão diferente no destino, ele não a substitui, a menos que você use `--force`. Mesmo com `--force`, ele nunca apaga uma pasta que contenha outra skill. Para trocar um link por cópia, use `--force` sem `--link`.

| Provider | Pasta usada | Observação |
|---|---|---|
| Claude Code | `~/.claude/skills/` | |
| Codex | `~/.agents/skills/` | |
| Gemini CLI | `~/.agents/skills/` | alias de `~/.gemini/skills/` |
| GitHub Copilot | `~/.agents/skills/` | |
| Grok Build | `~/.grok/skills/` | se `claude` também for instalado, usa `~/.claude/skills/` (o Grok lê essa pasta) |
| Cursor | `~/.cursor/skills/` | se `claude` também for instalado, usa `~/.claude/skills/` (o Cursor lê essa pasta) |

Com `--project`, as pastas são as mesmas, mas dentro do projeto (por exemplo, `.agents/skills/`).

Reinicie o agente ou recarregue as skills (`/skills reload` no Copilot) para que a skill apareça.

## Manter

Edite `SKILL.md` e os papéis em `references/`. Ao adicionar ou renomear um papel, atualize a tabela do `SKILL.md`. Depois, rode `node install.js --force` para atualizar as cópias instaladas. Com `--link`, não é preciso reinstalar.
