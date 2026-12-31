type LabNodeId = "red" | "proxmox" | "rocky" | "pfsense" | "jellyfin";

export interface LabNode {
  id: LabNodeId;
  label: string;
  title: string;
  text: string;
  parent?: LabNodeId;
  position: readonly [x: number, y: number, z: number];
  width: number;
  /** Stacked rack units drawn for the block. */
  units: number;
}

export const labNodes: readonly LabNode[] = [
  { id: "red", label: "Red", title: "Red doméstica / laboratorio", text: "Conecta el laboratorio. AdGuard Home y Tailscale me sirven para experimentar con resolución de nombres y acceso privado.", position: [0, 2.2, 0], width: 1.9, units: 1 },
  { id: "proxmox", label: "Proxmox VE", title: "Proxmox VE", text: "Host de virtualización para máquinas virtuales y contenedores LXC.", parent: "red", position: [0, 0.4, 0], width: 2.2, units: 3 },
  { id: "rocky", label: "Rocky Linux", title: "VM · Rocky Linux", text: "Servicios Linux y aplicaciones contenerizadas con Docker, con supervisión de estados y registros.", parent: "proxmox", position: [-2.4, -1.8, 0.6], width: 1.4, units: 2 },
  { id: "pfsense", label: "pfSense", title: "VM · pfSense", text: "Máquina virtual destinada a prácticas de firewall y conectividad; no es el router principal de mi casa.", parent: "proxmox", position: [0, -1.8, -0.6], width: 1.4, units: 2 },
  { id: "jellyfin", label: "Jellyfin", title: "LXC · Jellyfin", text: "Servicio multimedia instalado como contenedor LXC.", parent: "proxmox", position: [2.4, -1.8, 0.6], width: 1.4, units: 1 },
];
