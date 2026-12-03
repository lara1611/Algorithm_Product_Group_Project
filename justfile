# justfile

# --- Project taskrunner ---
#
# Requirements:
#   - just
#   - Node.js (pnpm preferred, npm fallback)
#   - Python (uv preferred, python3/pip fallback)
#
# Structure:
#   project/
#   ├── justfile
#   ├── frontend/
#   │   └── package.json
#   └── backend/
#       └── pyproject.toml
#
# --------------------------

set windows-shell := ["pwsh.exe", "-NoLogo", "-Command"]
set unstable
set lists
set dotenv-load

# Tooling availability
# `which()` returns a list when `set lists` is enabled, so compare with `[]`.
has_uv := if which("uv") != [] { "true" } else { "false" }
has_pnpm := if which("pnpm") != [] { "true" } else { "false" }
system_python := if os_family() == "windows" { "python" } else { "python3" }

# Python virtual environment
venv := ".venv"
venv_bin := if os_family() == "windows" { venv + "/Scripts" } else { venv + "/bin" }
venv_python := venv_bin + "/python"

# Specific calls based on tools
py := if has_uv == "true" { "uv run python" } else { venv_python }
py_tool := if has_uv == "true" { "uv run" } else { venv_python + " -m" }
js := if has_pnpm == "true" { "pnpm" } else { "npm" }

# --- Meta ---

default:
    @just --list

doctor:
    @echo "uv:      {{has_uv}}"
    @echo "pnpm:    {{has_pnpm}}"
    @echo "py:      '{{py}}'"
    @echo "js:      '{{js}}'"

# --- Installation ---

# Install all dependencies
[group("install")]
install: install-backend install-frontend

# Set up the Python venv and install modules
[group("install")]
[working-directory: "backend"]
install-backend:
    {{ if has_uv == "true" {
        "uv sync"
    } else {
        system_python + " -m venv " + venv + " && " +
        venv_python + " -m pip install --upgrade pip && " +
        venv_python + " -m pip install -e . --group dev"
    }
    }}

# Install node_modules
[group("install")]
[working-directory: "frontend"]
install-frontend:
    {{js}} install

# --- Run ---

# Run frontend and backend development servers together
[group("run")]
[parallel]
dev: dev-backend dev-frontend

# Uvicorn server for FastAPI
[group("run")]
[working-directory: "backend"]
dev-backend:
    {{py}} -m uvicorn app.main:app --reload --port 4567

# Vite server for React webapp
[group("run")]
[working-directory: "frontend"]
dev-frontend:
    {{js}} run dev -- --host

# --- Test ---

[group("test")]
test: test-frontend test-backend

[group("test")]
[working-directory: "backend"]
test-backend *args:
    {{py_tool}} pytest {{args}}

[group("test")]
[working-directory: "frontend"]
test-frontend:
    {{js}} run test

# --- Lint ---

[group("lint")]
lint: lint-frontend lint-backend

[group("lint")]
[working-directory: "backend"]
lint-backend:
    {{py_tool}} ruff check .

[group("lint")]
[working-directory: "frontend"]
lint-frontend:
    {{js}} run lint

# --- Format

[group("format")]
format: format-frontend format-backend

[group("format")]
[working-directory: "backend"]
format-backend:
    {{py_tool}} ruff check --fix .
    {{py_tool}} ruff format .

[group("format")]
[working-directory: "frontend"]
format-frontend:
    {{js}} run format

[group("format")]
format-check: format-check-frontend format-check-backend

[group("format")]
[working-directory: "backend"]
format-check-backend:
    {{py_tool}} ruff format --check .

[group("format")]
[working-directory: "frontend"]
format-check-frontend:
    {{js}} run format:check

# --- Typecheck ---

[group("typecheck")]
typecheck: typecheck-frontend typecheck-backend

[group("typecheck")]
[working-directory: "backend"]
typecheck-backend:
    {{py_tool}} mypy .

[group("typecheck")]
[working-directory: "frontend"]
typecheck-frontend:
    {{js}} run typecheck

# --- Build ---

[group("build")]
build: build-frontend build-backend

[group("build")]
[working-directory: "backend"]
build-backend:
    {{ if has_uv == "true" { "uv build" } else { venv_python + " -m build" } }}

[group("build")]
[working-directory: "frontend"]
build-frontend:
    {{js}} run build

# --- All together ---

# Run all CI
[group("ci")]
check: format-check lint typecheck test

# --- Cleanup ---

# Remove build outputs and tool caches (preserves dependencies)
[group("clean")]
clean: clean-frontend clean-backend

# Also remove installed dependencies (.venv and node_modules)
[group("clean")]
clean-all: clean clean-deps

[group("clean")]
[unix]
[working-directory: "backend"]
clean-backend:
    rm -rf dist build .pytest_cache .mypy_cache .ruff_cache .coverage *.egg-info
    find . -path ./.venv -prune -o -type d -name __pycache__ -prune -exec rm -rf {} +

[group("clean")]
[windows]
[working-directory: "backend"]
clean-backend:
    foreach ($p in 'dist','build','.pytest_cache','.mypy_cache','.ruff_cache','.coverage') { if (Test-Path $p) { Remove-Item -Recurse -Force $p } }
    Get-ChildItem -Path . -Filter '*.egg-info' -Directory -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force
    Get-ChildItem -Recurse -Directory -Filter __pycache__ -ErrorAction SilentlyContinue | Where-Object { $_.FullName -notmatch '[\\/]\.venv[\\/]' } | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue

[group("clean")]
[unix]
[working-directory: "frontend"]
clean-frontend:
    rm -rf dist build coverage .vite

[group("clean")]
[windows]
[working-directory: "frontend"]
clean-frontend:
    foreach ($p in 'dist','build','coverage','.vite') { if (Test-Path $p) { Remove-Item -Recurse -Force $p } }

[group("clean")]
[unix]
clean-deps:
    rm -rf backend/{{venv}} frontend/node_modules

[group("clean")]
[windows]
clean-deps:
    foreach ($p in 'backend/{{venv}}','frontend/node_modules') { if (Test-Path $p) { Remove-Item -Recurse -Force $p } }
