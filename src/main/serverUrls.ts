import { networkInterfaces } from "os";

type UrlEntry = { url: string; label: string };
export type ServerUrls = { physical: UrlEntry[]; others: UrlEntry[] };

const ETHERNET_PATTERN = /^Ethernet|^イーサネット|^Local Area Connection/i;
const WIFI_PATTERN = /^Wi-Fi|^無線LAN|^無線|^WLAN/i;
const VPN_PATTERN = /VPN|TAP-|tun\d|ProtonVPN|OpenVPN|WireGuard|NordVPN/i;

function getNicLabel(name: string): string {
  if (WIFI_PATTERN.test(name)) {
    return "Wi-Fi";
  }
  if (ETHERNET_PATTERN.test(name)) {
    return "Ethernet";
  }
  if (VPN_PATTERN.test(name)) {
    return "VPN";
  }
  return name;
}

function isPhysicalNic(name: string): boolean {
  return ETHERNET_PATTERN.test(name) || WIFI_PATTERN.test(name);
}

export function createServerUrls(port: number): ServerUrls {
  const nets = networkInterfaces();
  const physical: UrlEntry[] = [];
  const others: UrlEntry[] = [];

  for (const [name, iface] of Object.entries(nets)) {
    for (const addr of iface ?? []) {
      if (addr.family === "IPv4" && !addr.internal) {
        const url = `http://${addr.address}:${port}`;
        const label = getNicLabel(name);
        if (isPhysicalNic(name)) {
          physical.push({ url, label });
        } else {
          others.push({ url, label });
        }
      }
    }
  }

  return { physical, others };
}
