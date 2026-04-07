#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
RUN_DIR="${BACKEND_DIR}/.run"

stop_process() {
  local name="$1"
  local pid_file="$2"
  local command_hint="$3"

  if [[ ! -f "${pid_file}" ]]; then
    printf '[skip] %s -> no pid file\n' "${name}"
    return 0
  fi

  local pid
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

  local command_line
  command_line="$(ps -p "${pid}" -o command= || true)"
  if [[ -n "${command_hint}" && "${command_line}" != *"${command_hint}"* ]]; then
    printf '[skip] %s -> pid %s does not match expected command, pid file kept\n' "${name}" "${pid}"
    return 0
  fi

  kill "${pid}" >/dev/null 2>&1 || true
  for _ in $(seq 1 20); do
    if ! kill -0 "${pid}" >/dev/null 2>&1; then
      rm -f "${pid_file}"
      printf '[down] %s -> pid %s stopped\n' "${name}" "${pid}"
      return 0
    fi
    sleep 1
  done

  kill -9 "${pid}" >/dev/null 2>&1 || true
  rm -f "${pid_file}"
  printf '[down] %s -> pid %s force stopped\n' "${name}" "${pid}"
}

stop_process "host" "${RUN_DIR}/host.pid" "vite"
stop_process "gateway-api" "${RUN_DIR}/gateway-api.pid" "gateway-api-0.1.0-SNAPSHOT.jar"
stop_process "system-center" "${RUN_DIR}/system-center.pid" "system-center-0.1.0-SNAPSHOT.jar"
stop_process "iam-center" "${RUN_DIR}/iam-center.pid" "iam-center-0.1.0-SNAPSHOT.jar"
stop_process "auth-center" "${RUN_DIR}/auth-center.pid" "auth-center-0.1.0-SNAPSHOT.jar"
stop_process "redis" "${RUN_DIR}/redis.pid" "redis-server"
