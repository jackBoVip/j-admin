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

ACTION="${1:-start}"
if [[ $# -gt 0 ]]; then
  shift
fi

NACOS_SERVER_ADDR="${NACOS_SERVER_ADDR:-10.211.55.4:30848}"
NACOS_USERNAME="${NACOS_USERNAME:-nacos}"
NACOS_PASSWORD="${NACOS_PASSWORD:-}"
NACOS_NAMESPACE="${NACOS_NAMESPACE:-}"
MYSQL_HOST="${MYSQL_HOST:-10.211.55.3}"
MYSQL_PORT="${MYSQL_PORT:-3306}"
MYSQL_DATABASE="${MYSQL_DATABASE:-j_admin}"
MYSQL_USERNAME="${MYSQL_USERNAME:-}"
MYSQL_PASSWORD="${MYSQL_PASSWORD:-}"
SQL_INIT_MODE="${SQL_INIT_MODE:-always}"
REDIS_HOST="${REDIS_HOST:-10.211.55.3}"
REDIS_PORT="${REDIS_PORT:-6379}"
REDIS_PASSWORD="${REDIS_PASSWORD:-}"
BUILD_BACKEND="${BUILD_BACKEND:-1}"
HOST_ENABLED="${HOST_ENABLED:-0}"
HOST_PORT="${HOST_PORT:-7100}"
HOST_API_BASE_URL="${HOST_API_BASE_URL:-}"
JAVA_BIN="${JAVA_BIN:-java}"
PNPM_BIN="${PNPM_BIN:-pnpm}"
REDIS_SERVER_BIN="${REDIS_SERVER_BIN:-redis-server}"
MVN_REPO_LOCAL="${MVN_REPO_LOCAL:-${BACKEND_DIR}/.mvn/repository}"

resolve_command() {
  local candidate="$1"
  if [[ "${candidate}" == */* ]]; then
    printf '%s\n' "${candidate}"
    return 0
  fi

  if command -v "${candidate}" >/dev/null 2>&1; then
    command -v "${candidate}"
    return 0
  fi

  printf '%s\n' "${candidate}"
}

JAVA_CMD="$(resolve_command "${JAVA_BIN}")"
PNPM_CMD="$(resolve_command "${PNPM_BIN}")"
REDIS_SERVER_CMD="$(resolve_command "${REDIS_SERVER_BIN}")"

has_launchctl() {
  [[ "$(uname -s)" == "Darwin" ]] && command -v launchctl >/dev/null 2>&1
}

join_by_comma() {
  paste -sd, -
}

shell_join_quoted() {
  local parts=()
  local arg

  for arg in "$@"; do
    parts+=("$(printf '%q' "${arg}")")
  done

  local IFS=' '
  printf '%s' "${parts[*]}"
}

service_label() {
  printf 'com.jadmin.local.%s\n' "$1"
}

service_pid_file() {
  printf '%s/%s.pid\n' "${RUN_DIR}" "$1"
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

wait_for_http_or_port() {
  local name="$1"
  local url="$2"
  local port="$3"
  local log_file="$4"
  local attempt

  for attempt in $(seq 1 30); do
    if curl -fsS "${url}" >/dev/null 2>&1; then
      printf '[up] %s -> %s\n' "${name}" "${url}"
      return 0
    fi

    if has_launchctl \
      && lsof -tiTCP:"${port}" -sTCP:LISTEN >/dev/null 2>&1 \
      && service_pid "${name}" >/dev/null 2>&1; then
      printf '[up] %s -> port %s listening (launchctl managed)\n' "${name}" "${port}"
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

read_launchctl_pid() {
  local label="$1"
  launchctl list "${label}" 2>/dev/null | awk -F'= ' '/"PID" =/ {gsub(/[ ;]/, "", $2); print $2; exit}'
}

cleanup_service_metadata() {
  local name="$1"
  local pid_file
  local pid

  pid_file="$(service_pid_file "${name}")"

  if [[ -f "${pid_file}" ]]; then
    pid="$(cat "${pid_file}")"
    if [[ -z "${pid}" ]] || ! kill -0 "${pid}" >/dev/null 2>&1; then
      rm -f "${pid_file}"
    fi
  fi
}

service_pid() {
  local name="$1"
  local pid_file
  local pid
  local label

  pid_file="$(service_pid_file "${name}")"

  if has_launchctl; then
    label="$(service_label "${name}")"
    pid="$(read_launchctl_pid "${label}")"
    if [[ -n "${pid}" ]]; then
      printf '%s\n' "${pid}"
      return 0
    fi
  fi

  if [[ -f "${pid_file}" ]]; then
    pid="$(cat "${pid_file}")"
    if [[ -n "${pid}" ]] && kill -0 "${pid}" >/dev/null 2>&1; then
      printf '%s\n' "${pid}"
      return 0
    fi
  fi

  return 1
}

spawn_detached_shell() {
  local name="$1"
  local log_file="$2"
  local shell_body="$3"
  local pid_file
  local log_quoted

  pid_file="$(service_pid_file "${name}")"
  rm -f "${pid_file}"

  log_quoted="$(printf '%q' "${log_file}")"

  if has_launchctl; then
    local label
    label="$(service_label "${name}")"
    launchctl remove "${label}" >/dev/null 2>&1 || true
    launchctl submit -l "${label}" -- /bin/bash -lc "exec >>${log_quoted} 2>&1; ${shell_body}"
    return 0
  fi

  nohup /bin/bash -lc "exec >>${log_quoted} 2>&1; ${shell_body}" </dev/null &
  local pid="$!"
  echo "${pid}" >"${pid_file}"
  disown "${pid}" 2>/dev/null || true
}

stop_managed_process() {
  local name="$1"
  local port="${2:-}"
  local command_hint="${3:-}"
  local pid_file
  local pid
  local label

  pid_file="$(service_pid_file "${name}")"

  cleanup_service_metadata "${name}"

  if has_launchctl; then
    label="$(service_label "${name}")"
    launchctl remove "${label}" >/dev/null 2>&1 || true
    rm -f "${pid_file}"
    if [[ -n "${port}" ]]; then
      wait_for_port_release "${name}" "${port}" || true
    fi
    printf '[down] %s -> launchctl label removed\n' "${name}"
    return 0
  fi

  if [[ ! -f "${pid_file}" ]]; then
    printf '[skip] %s -> no pid file\n' "${name}"
    return 0
  fi

  pid="$(cat "${pid_file}")"
  if [[ -z "${pid}" ]]; then
    rm -f "${pid_file}"
    printf '[skip] %s -> empty pid file removed\n' "${name}"
    return 0
  fi

  if ! kill -0 "${pid}" >/dev/null 2>&1; then
    rm -f "${pid_file}"
    printf '[skip] %s -> pid %s not running\n' "${name}" "${pid}"
    return 0
  fi

  if [[ -n "${command_hint}" ]]; then
    local command_line
    command_line="$(ps -p "${pid}" -o command= || true)"
    if [[ -n "${command_line}" && "${command_line}" != *"${command_hint}"* ]]; then
      printf '[skip] %s -> pid %s does not match expected command, pid file kept\n' "${name}" "${pid}"
      return 0
    fi
  fi

  kill "${pid}" >/dev/null 2>&1 || true
  for _ in $(seq 1 20); do
    if ! kill -0 "${pid}" >/dev/null 2>&1; then
      rm -f "${pid_file}"
      if [[ -n "${port}" ]]; then
        wait_for_port_release "${name}" "${port}" || true
      fi
      printf '[down] %s -> pid %s stopped\n' "${name}" "${pid}"
      return 0
    fi
    sleep 1
  done

  kill -9 "${pid}" >/dev/null 2>&1 || true
  rm -f "${pid_file}"
  if [[ -n "${port}" ]]; then
    wait_for_port_release "${name}" "${port}" || true
  fi
  printf '[down] %s -> pid %s force stopped\n' "${name}" "${pid}"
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

start_local_redis() {
  local log_file="${LOG_DIR}/redis.log"

  cleanup_service_metadata "redis"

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

  : >"${log_file}"
  spawn_detached_shell "redis" "${log_file}" "exec $(shell_join_quoted "${REDIS_SERVER_CMD}" "${redis_args[@]}")"
  wait_for_port "redis" "127.0.0.1" "${REDIS_PORT}" "${log_file}"
}

start_java_service() {
  local name="$1"
  local module_dir="$2"
  local port="$3"
  local jar_name="$4"
  local log_file="${LOG_DIR}/${name}.log"
  local health_url="http://127.0.0.1:${port}/actuator/health"

  cleanup_service_metadata "${name}"

  if lsof -tiTCP:"${port}" -sTCP:LISTEN >/dev/null 2>&1; then
    if curl -fsS "${health_url}" >/dev/null 2>&1; then
      printf '[skip] %s -> port %s already healthy\n' "${name}" "${port}"
      return 0
    fi
    printf '[wait] %s -> port %s busy without health, waiting for release\n' "${name}" "${port}"
    wait_for_port_release "${name}" "${port}" || exit 1
  fi

  : >"${log_file}"
  local java_cmd
  java_cmd="$(shell_join_quoted \
    env \
    "NACOS_SERVER_ADDR=${NACOS_SERVER_ADDR}" \
    "NACOS_USERNAME=${NACOS_USERNAME}" \
    "NACOS_PASSWORD=${NACOS_PASSWORD}" \
    "NACOS_NAMESPACE=${NACOS_NAMESPACE}" \
    "MYSQL_HOST=${MYSQL_HOST}" \
    "MYSQL_PORT=${MYSQL_PORT}" \
    "MYSQL_DATABASE=${MYSQL_DATABASE}" \
    "MYSQL_USERNAME=${MYSQL_USERNAME}" \
    "MYSQL_PASSWORD=${MYSQL_PASSWORD}" \
    "SQL_INIT_MODE=${SQL_INIT_MODE}" \
    "REDIS_HOST=${REDIS_HOST}" \
    "REDIS_PORT=${REDIS_PORT}" \
    "REDIS_PASSWORD=${REDIS_PASSWORD}" \
    "JADMIN_CORS_ALLOWED_ORIGIN_PATTERNS=${JADMIN_CORS_ALLOWED_ORIGIN_PATTERNS}" \
    "${JAVA_CMD}" \
    -jar \
    "${BACKEND_DIR}/${module_dir}/target/${jar_name}")"

  spawn_detached_shell "${name}" "${log_file}" "exec ${java_cmd}"
  wait_for_http_or_port "${name}" "${health_url}" "${port}" "${log_file}" || exit 1
}

start_host() {
  local log_file="${LOG_DIR}/host.log"
  local host_url="http://127.0.0.1:${HOST_PORT}"
  local repo_quoted
  local host_cmd

  cleanup_service_metadata "host"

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

  if [[ -n "${HOST_API_BASE_URL}" ]]; then
    host_cmd="$(shell_join_quoted env "VITE_API_BASE_URL=${HOST_API_BASE_URL}" "${PNPM_CMD}" --filter j-mf01001-host dev)"
  else
    host_cmd="$(shell_join_quoted "${PNPM_CMD}" --filter j-mf01001-host dev)"
  fi

  repo_quoted="$(printf '%q' "${REPO_DIR}")"
  : >"${log_file}"
  spawn_detached_shell "host" "${log_file}" "cd ${repo_quoted} && exec ${host_cmd}"
  wait_for_http_or_port "j-mf01001-host" "${host_url}" "${HOST_PORT}" "${log_file}" || exit 1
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
- Control command: ${BACKEND_DIR}/scripts/local-stack.sh <start|stop|status|restart>

EOF
}

print_status_line() {
  local name="$1"
  local port="$2"
  local health_url="${3:-}"
  local pid
  local state="down"

  cleanup_service_metadata "${name}"

  if pid="$(service_pid "${name}" 2>/dev/null)"; then
    state="running pid=${pid}"
  elif lsof -tiTCP:"${port}" -sTCP:LISTEN >/dev/null 2>&1; then
    state="listening(no-managed-metadata)"
  fi

  if [[ -n "${health_url}" ]] && curl -fsS "${health_url}" >/dev/null 2>&1; then
    state="${state}, healthy"
  fi

  printf '%-14s %s\n' "${name}:" "${state}"
}

start_action() {
  if [[ -z "${NACOS_PASSWORD}" ]]; then
    echo "NACOS_PASSWORD is required. Copy ${BACKEND_DIR}/.env.local.example to ${ENV_FILE} and fill it first." >&2
    exit 1
  fi

  if [[ -z "${MYSQL_USERNAME}" ]]; then
    echo "MYSQL_USERNAME is required. Copy ${BACKEND_DIR}/.env.local.example to ${ENV_FILE} and fill it first." >&2
    exit 1
  fi

  build_backend
  start_local_redis
  start_java_service "auth-center" "auth-center" 18081 "auth-center-0.1.0-SNAPSHOT.jar"
  start_java_service "iam-center" "iam-center" 18082 "iam-center-0.1.0-SNAPSHOT.jar"
  start_java_service "system-center" "system-center" 18083 "system-center-0.1.0-SNAPSHOT.jar"
  start_java_service "gateway-api" "gateway-api" 18080 "gateway-api-0.1.0-SNAPSHOT.jar"
  start_host
  print_summary
}

stop_action() {
  stop_managed_process "host" "${HOST_PORT}" "vite"
  stop_managed_process "gateway-api" "18080" "gateway-api-0.1.0-SNAPSHOT.jar"
  stop_managed_process "system-center" "18083" "system-center-0.1.0-SNAPSHOT.jar"
  stop_managed_process "iam-center" "18082" "iam-center-0.1.0-SNAPSHOT.jar"
  stop_managed_process "auth-center" "18081" "auth-center-0.1.0-SNAPSHOT.jar"
  stop_managed_process "redis" "${REDIS_PORT}" "redis-server"
}

status_action() {
  print_status_line "gateway-api" "18080" "http://127.0.0.1:18080/actuator/health"
  print_status_line "auth-center" "18081" "http://127.0.0.1:18081/actuator/health"
  print_status_line "iam-center" "18082" "http://127.0.0.1:18082/actuator/health"
  print_status_line "system-center" "18083" "http://127.0.0.1:18083/actuator/health"
  print_status_line "redis" "${REDIS_PORT}"
  if [[ "${HOST_ENABLED}" == "1" ]] || lsof -tiTCP:"${HOST_PORT}" -sTCP:LISTEN >/dev/null 2>&1 || service_pid "host" >/dev/null 2>&1; then
    print_status_line "host" "${HOST_PORT}" "http://127.0.0.1:${HOST_PORT}"
  fi
}

restart_action() {
  stop_action
  start_action
}

case "${ACTION}" in
  start)
    start_action "$@"
    ;;
  stop)
    stop_action "$@"
    ;;
  status)
    status_action "$@"
    ;;
  restart)
    restart_action "$@"
    ;;
  *)
    echo "Usage: ${BACKEND_DIR}/scripts/local-stack.sh <start|stop|status|restart>" >&2
    exit 1
    ;;
esac
