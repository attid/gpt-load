# Active personal branches

Схема — см. `docs/fork-overlay-workflow.md`. `main` строго зеркалит
`upstream/main` (`tbphp/gpt-load`). Runtime-сборка `deploy` всегда
пересоздается из `main` и перечисленных ниже веток; вручную в `deploy` не
коммитим.

| Branch | Type | Purpose | Upstream PR |
|---|---|---|---|
| `local/meta` | local | Этот реестр и fork-overlay workflow | n/a |
| `local/ci-deploy` | local | Workflow `deploy-image.yml`: сборка образа из `deploy` и публикация в `ghcr.io/attid/gpt-load` | n/a |
| `feat/opencode-session-header` | feat | `x-opencode-session` для каналов OpenCode: клиентское значение, иначе стабильный id диалога; для probe — per-credential | n/a |
| `feat/access-keys-column-picker` | feat | Кнопка «Columns» в списке Access keys: скрывать все столбцы, кроме Name и Actions, выбор хранится в браузере как в Request logs; пикер вынесен в общий `AppColumnPicker` | n/a |
| `feat/expose-upstream-model` | feat | Настройка `expose_upstream_model` (системный дефолт + переопределение на группу): в ответах реальная upstream-модель вместо алиаса | n/a |

## Recipe для пересборки `deploy`

Новая личная ветка добавляется в таблицу выше и в массив `branches` ниже —
массив и есть то, что реально входит в `deploy`.

```bash
git fetch upstream
git checkout main
git merge --ff-only upstream/main

branches=(
  local/meta
  local/ci-deploy
  feat/expose-upstream-model
  feat/opencode-session-header
  feat/access-keys-column-picker
)

for branch in "${branches[@]}"; do
  git checkout "$branch"
  git rebase main || break
done

git checkout deploy
git reset --hard main
for branch in "${branches[@]}"; do
  git merge --no-ff "$branch" -m "deploy: include $branch"
done
```

## Когда удалять ветку

- Если upstream реализовал то же самое, ветка удаляется из списка и recipe.
- Если локальное поведение больше не требуется, ветка снимается до следующей
  пересборки `deploy`.
