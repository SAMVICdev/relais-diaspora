#!/bin/sh
# Genere la configuration LiveKit a partir des variables d'environnement,
# puis demarre le serveur. Aucun secret n'est ecrit dans le depot.
set -eu

cat > /tmp/livekit.yaml <<EOF
port: 7880
bind_addresses:
  - ""
rtc:
  tcp_port: 7881
  port_range_start: 50000
  port_range_end: 50100
  use_external_ip: ${LIVEKIT_USE_EXTERNAL_IP:-false}
  node_ip: ${LIVEKIT_NODE_IP:-}
turn:
  enabled: ${LIVEKIT_TURN_ENABLED:-true}
  domain: ${LIVEKIT_TURN_DOMAIN:-localhost}
  udp_port: ${LIVEKIT_TURN_UDP_PORT:-3478}
  tls_port: ${LIVEKIT_TURN_TLS_PORT:-5349}
  external_tls: ${LIVEKIT_TURN_EXTERNAL_TLS:-false}
  ttl: 14400
keys:
  ${LIVEKIT_API_KEY}: ${LIVEKIT_API_SECRET}
logging:
  level: info
  json: false
EOF

exec livekit-server --config /tmp/livekit.yaml
