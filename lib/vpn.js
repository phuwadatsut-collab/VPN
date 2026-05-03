import { v4 as uuidv4 } from 'uuid';

/**
 * Generate a VLESS URL from server config and user subscription
 *
 * Format:
 * vless://UUID@IP:PORT?type=TRANSPORT&encryption=ENCRYPTION&path=PATH&host=HOST&security=SECURITY#LABEL
 *
 * Example:
 * vless://a19f18cb-285b-425b-a309-dffd9cd1cfd0@170.114.45.1:80?type=ws&encryption=none&path=%2F&host=vipvpn1.didsapong.online&security=none#VIP-true-zoom-game-tom
 */
export function generateVlessUrl(server, userUuid, label) {
  const encodedPath = encodeURIComponent(server.path || '/');

  const params = new URLSearchParams({
    type: server.transport || 'ws',
    encryption: server.encryption || 'none',
    path: server.path || '/',
    host: server.host,
    security: server.security || 'none',
  });

  const fragment = encodeURIComponent(label || 'VPN');
  const url = `vless://${userUuid}@${server.ip}:${server.port}?${params.toString()}#${fragment}`;

  return url;
}

/**
 * Generate a new UUID for VPN user
 */
export function generateUuid() {
  return uuidv4();
}

/**
 * Parse a VLESS URL into its components
 */
export function parseVlessUrl(url) {
  try {
    const match = url.match(/^vless:\/\/([^@]+)@([^:]+):(\d+)\?(.+?)(?:#(.*))?$/);
    if (!match) return null;

    const [, uuid, ip, port, queryString, fragment] = match;
    const params = new URLSearchParams(queryString);

    return {
      uuid,
      ip,
      port: parseInt(port),
      type: params.get('type'),
      encryption: params.get('encryption'),
      path: params.get('path'),
      host: params.get('host'),
      security: params.get('security'),
      label: fragment ? decodeURIComponent(fragment) : '',
    };
  } catch {
    return null;
  }
}

/**
 * Calculate end date from start date and duration in days
 */
export function calculateEndDate(durationDays) {
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + durationDays);
  return endDate.toISOString().replace('T', ' ').substring(0, 19);
}

/**
 * Generate a label for the VPN subscription
 */
export function generateLabel(planName, serverName) {
  const cleanPlan = planName.replace(/\s+/g, '-');
  const cleanServer = serverName.replace(/\s+/g, '-');
  return `${cleanServer}-${cleanPlan}`;
}
