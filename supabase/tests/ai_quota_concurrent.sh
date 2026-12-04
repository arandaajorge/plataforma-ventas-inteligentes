#!/usr/bin/env bash
set -euo pipefail
db=(psql -X -h localhost -U postgres -d postgres -v ON_ERROR_STOP=1 -Atq)
"${db[@]}" -c "truncate public.ai_usage_monthly,public.ai_global_usage; update public.ai_global_limits set monthly_request_limit=3;"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
pids=()
for i in $(seq 1 20); do
  if (( i % 2 )); then workspace=00000000-0000-0000-0000-000000000001; else workspace=00000000-0000-0000-0000-000000000002; fi
  "${db[@]}" -c "select public.reserve_ai_request('$workspace','00000000-0000-0000-0000-000000000003');" > "$tmp/$i" &
  pids+=("$!")
done
for pid in "${pids[@]}"; do wait "$pid"; done
test "$(grep -hxc t "$tmp"/* | awk '{s+=$1} END{print s}')" = 3
test "$("${db[@]}" -c 'select sum(reserved_requests) from public.ai_global_usage')" = 3
test "$("${db[@]}" -c 'select sum(reserved_requests) from public.ai_usage_monthly')" = 3
test "$("${db[@]}" -c 'select max(reserved_requests)<=2 from public.ai_usage_monthly')" = t
echo "Concurrent quota checks passed"
