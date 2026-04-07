#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
REPO_DIR="$(cd "${BACKEND_DIR}/../.." && pwd)"
RUN_DIR="${BACKEND_DIR}/.run"
LOG_DIR="${RUN_DIR}/logs"
ENV_FILE="${BACKEND_DIR}/.env.local"

mkdir -p "${RUN_DIR}" "${LOG_DIR}"

if [[ -f "${ENV_FILE}" ]]; then
  set -a
  # shellcheck disable=SC1090
  source "${ENV_FILE}"
  set +a
fi

NACOS_SERVER_ADDR="${NACOS_SERVER_ADDR:-10.211.55.4:30848}"
NACOS_USERNAME="${NACOS_USERNAME:-nacos}"
NACOS_PASSWORD="${NACOS_PASSWORD:-}"
NACOS_NAMESPACE="${NACOS_NAMESPACE:-}"
REDIS_HOST="${REDIS_HOST:-127.0.0.1}"
REDIS_PORT="${REDIS_PORT:-6379}"
REDIS_PASSWORD="${REDIS_PASSWORD:-}"
BUILD_BACKEND="${BUILD_BACKEND:-1}"
HOST_ENABLED="${HOST_ENABLED:-0}"
HOST_PORT="${HOST_PORT:-7100}"
HOST_API_BASE_URL="${HOST_API_BASE_URL:-}"
JAVA_BIN="${JAVA_BIN:-java}"
PNPM_BIN="${PNPM_BIN:-pnpm}"
MVN_REPO_LOCAL="${MVN_REPO_LOCAL:-${BACKEND_DIR}/.mvn/repository}"

if [[ -z "${NACOS_PASSWORD}" ]]; then
  echo "NACOS_PASSWORD is required. Copy ${BACKEND_DIR}/.env.local.example to ${ENV_FILE} and fill it first." >&2
  exit 1
fi

join_by_comma() {
  paste -sd, -
}

collect_local_origins() {
  local origins=(
    "http://localhost:${HOST_PORT}"
    "http://127.0.0.1:${HOST_PORT}"
  )
  local ip

  if command -v ifconfig >/dev/null 2>&1; then
    while read -r ip; do
      [[ -z "${ip}" || "${ip}" == "127.0.0.1" ]] && continue
      origins+=("http://${ip}:${HOST_PORT}")
    done < <(ifconfig | awk '/inet / {print $2}' | sort -u)
  elif command -v ip >/dev/null 2>&1; then
    while read -r ip; do
      [[ -z "${ip}" || "${ip}" == "127.0.0.1" ]] && continue
      origins+=("http://${ip}:${HOST_PORT}")
    done < <(ip -4 -o addr show | awk '{split($4, a, "/"); print a[1]}' | sort -u)
  fi

  printf '%s\n' "${origins[@]}" | awk '!seen[$0]++' | join_by_comma
}

JADMIN_CORS_ALLOWED_ORIGIN_PATTERNS="${JADMIN_CORS_ALLOWED_ORIGIN_PATTERNS:-$(collect_local_origins)}"

wait_for_http() {
  local name="$1"
  local url="$2"
  local log_file="$3"
  local attempt

  for attempt in $(seq 1 30); do
    if curl -fsS "${url}" >/dev/null 2>&1; then
      printf '[up] %s -> %s\n' "${name}" "${url}"
      return 0
    fi
    sleep 1
  done

  echo "[failed] ${name} did not become ready: ${url}" >&2
  if [[ -f "${log_file}" ]]; then
    echo "--- ${name} log tail ---" >&2
    tail -n 80 "${log_file}" >&2 || true
  fi
  return 1
}

wait_for_port() {
  local name="$1"
  local host="$2"
  local port="$3"
  local log_file="$4"
  local attempt

  for attempt in $(seq 1 20); do
    if nc -z "${host}" "${port}" >/dev/null 2>&1; then
      printf '[up] %s -> %s:%s\n' "${name}" "${host}" "${port}"
      return 0
    fi
    sleep 1
  done

  echo "[failed] ${name} did not bind to ${host}:${port}" >&2
  if [[ -f "${log_file}" ]]; then
    echo "--- ${name} log tail ---" >&2
    tail -n 80 "${log_file}" >&2 || true
  fi
  return 1
}

wait_for_port_release() {
  local name="$1"
  local port="$2"
  local attempt

  for attempt in $(seq 1 15); do
    if ! lsof -tiTCP:"${port}" -sTCP:LISTEN >/dev/null 2>&1; then
      return 0
    fi
    sleep 1
  done

  echo "[failed] ${name} still occupies port ${port}" >&2
  return 1
}

start_local_redis() {
  local pid_file="${RUN_DIR}/redis.pid"
  local log_file="${LOG_DIR}/redis.log"

  if [[ "${REDIS_HOST}" != "127.0.0.1" && "${REDIS_HOST}" != "localhost" ]]; then
    printf '[skip] redis -> using %s:%s\n' "${REDIS_HOST}" "${REDIS_PORT}"
    return 0
  fi

  if lsof -tiTCP:"${REDIS_PORT}" -sTCP:LISTEN >/dev/null 2>&1; then
    printf '[skip] redis -> port %s already listening\n' "${REDIS_PORT}"
    return 0
  fi

  local redis_args=(
    --port "${REDIS_PORT}"
    --save ""
    --appendonly no
  )
  if [[ -n "${REDIS_PASSWORD}" ]]; then
    redis_args+=(--requirepass "${REDIS_PASSWORD}")
  fi

  nohup redis-server "${redis_args[@]}" >"${log_file}" 2>&1 &
  echo "$!" >"${pid_file}"
  disown "$!" 2>/dev/null || true
  wait_for_port "redis" "127.0.0.1" "${REDIS_PORT}" "${log_file}"
}

build_backend() {
  if [[ "${BUILD_BACKEND}" != "1" ]]; then
    printf '[skip] backend build -> BUILD_BACKEND=%s\n' "${BUILD_BACKEND}"
    return 0
  fi

  printf '[run] backend build -> mvn package\n'
  mvn -f "${BACKEND_DIR}/pom.xml" \
    -Dmaven.repo.local="${MVN_REPO_LOCAL}" \
    -DskipTests \
    package
}

start_java_service() {
  local name="$1"
  local module_dir="$2"
  local port="$3"
  local jar_name="$4"
  local pid_file="${RUN_DIR}/${name}.pid"
  local log_file="${LOG_DIR}/${name}.log"
  local health_url="http://127.0.0.1:${port}/actuator/health"

  if lsof -tiTCP:"${port}" -sTCP:LISTEN >/dev/null 2>&1; then
    if curl -fsS "${health_url}" >/dev/null 2>&1; then
      printf '[skip] %s -> port %s already healthy\n' "${name}" "${port}"
      return 0
    fi
    printf '[wait] %s -> port %s busy without health, waiting for release\n' "${name}" "${port}"
    wait_for_port_release "${name}" "${port}" || exit 1
  fi

  nohup env \
    NACOS_SERVER_ADDR="${NACOS_SERVER_ADDR}" \
    NACOS_USERNAME="${NACOS_USERNAME}" \
    NACOS_PASSWORD="${NACOS_PASSWORD}" \
    NACOS_NAMESPACE="${NACOS_NAMESPACE}" \
    REDIS_HOST="${REDIS_HOST}" \
    REDIS_PORT="${REDIS_PORT}" \
    REDIS_PASSWORD="${REDIS_PASSWORD}" \
    JADMIN_CORS_ALLOWED_ORIGIN_PATTERNS="${JADMIN_CORS_ALLOWED_ORIGIN_PATTERNS}" \
    "${JAVA_BIN}" -jar "${BACKEND_DIR}/${module_dir}/target/${jar_name}" \
    >"${log_file}" 2>&1 &
  echo "$!" >"${pid_file}"
  disown "$!" 2>/dev/null || true
  wait_for_http "${name}" "${health_url}" "${log_file}" || exit 1
}

start_host() {
  local pid_file="${RUN_DIR}/host.pid"
  local log_file="${LOG_DIR}/host.log"
  local host_url="http://127.0.0.1:${HOST_PORT}"

  if [[ "${HOST_ENABLED}" != "1" ]]; then
    return 0
  fi

  if lsof -tiTCP:"${HOST_PORT}" -sTCP:LISTEN >/dev/null 2>&1; then
    if curl -fsS "${host_url}" >/dev/null 2>&1; then
      printf '[skip] host -> port %s already healthy\n' "${HOST_PORT}"
      return 0
    fi
    printf '[wait] host -> port %s busy without response, waiting for release\n' "${HOST_PORT}"
    wait_for_port_release "host" "${HOST_PORT}" || exit 1
  fi

  (
    cd "${REPO_DIR}"
    if [[ -n "${HOST_API_BASE_URL}" ]]; then
      nohup env \
        VITE_API_BASE_URL="${HOST_API_BASE_URL}" \
        "${PNPM_BIN}" --filter j-mf01001-host dev \
        >"${log_file}" 2>&1 &
    else
      nohup "${PNPM_BIN}" --filter j-mf01001-host dev >"${log_file}" 2>&1 &
    fi
    echo "$!" >"${pid_file}"
    disown "$!" 2>/dev/null || true
  )

  wait_for_http "j-mf01001-host" "${host_url}" "${log_file}" || exit 1
}

print_summary() {
  cat <<EOF

Local stack is ready.

- Gateway: http://127.0.0.1:18080
- Auth: http://127.0.0.1:18081
- IAM: http://127.0.0.1:18082
- System: http://127.0.0.1:18083
- Redis: ${REDIS_HOST}:${REDIS_PORT}
- Nacos: ${NACOS_SERVER_ADDR}
- Host enabled: ${HOST_ENABLED}
- Host URL: http://127.0.0.1:${HOST_PORT}
- Demo account: demo-admin / Admin@12345
- Logs: ${LOG_DIR}
- Stop command: ${BACKEND_DIR}/scripts/stop-local-stack.sh

EOF
}

build_backend
start_local_redis
start_java_service "auth-center" "auth-center" 18081 "auth-center-0.1.0-SNAPSHOT.jar"
start_java_service "iam-center" "iam-center" 18082 "iam-center-0.1.0-SNAPSHOT.jar"
start_java_service "system-center" "system-center" 18083 "system-center-0.1.0-SNAPSHOT.jar"
start_java_service "gateway-api" "gateway-api" 18080 "gateway-api-0.1.0-SNAPSHOT.jar"
start_host
print_summary
