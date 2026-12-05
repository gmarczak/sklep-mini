#!/usr/bin/env bash
# Tworzy backlog projektu (GitHub Projects + issues) przez GitHub CLI.
# Uruchom RAZ w katalogu repozytorium, po zalogowaniu:
#   gh auth login
#   gh auth refresh -s project
#   bash scripts/utworz-backlog.sh
set -euo pipefail

PROJECT_TITLE="Sklep mini - backlog"
OWNER="@me"

gh project create --owner "$OWNER" --title "$PROJECT_TITLE" >/dev/null
echo "Utworzono projekt: $PROJECT_TITLE"

issue() {
  gh issue create --title "$1" --body "$2" --project "$PROJECT_TITLE"
}

issue "Założenie repozytorium i README" \
  "Repozytorium na GitHubie, README z opisem projektu i instrukcją uruchomienia."
issue "Aplikacja webowa z endpointami / i /products" \
  "Prosta aplikacja Node.js z dwoma endpointami."
issue "Testy jednostkowe" \
  "Minimum 2 testy jednostkowe (node:test)."
issue "Pipeline CI" \
  "Workflow GitHub Actions: build, testy na Pull Requestach, raport z wyników."
issue "Pipeline CD" \
  "Automatyczne wdrożenie na Azure App Service, działająca publiczna aplikacja."
issue "Prezentacja projektu" \
  "Krótkie demo aplikacji i omówienie pipeline'u."

echo "Gotowe. Zadania są w GitHub Projects. W commitach i PR-ach pisz np. 'Closes #3'."
