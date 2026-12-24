/**
 * Groups for the Labs (/labs/), CTFs (/ctfs/) and Coding (/coding/) sections. The pages themselves are MDX
 * files in src/content/labs, src/content/ctfs and src/content/coding; this file names each group, says where it lives and how it is
 * described on the index pages. A group's folder name in src/content/... must match its `dir`.
 */

export interface WriteupGroup {
  /** Folder under src/content/<collection>/, e.g. 'ad-homelab' or 'tryhackme/byte-lotus'. */
  dir: string
  title: string
  /** One line for the index card. */
  summary: string
  /** Short label shown above the title, e.g. the platform. */
  kicker?: string
  links?: { label: string; href: string }[]
}

export const labGroups: WriteupGroup[] = [
  {
    dir: 'ad-homelab',
    title: 'Active Directory Homelab',
    kicker: 'Windows Server · pfSense · VMware',
    summary: 'Server 2022 domain controller, DNS, DHCP, NAT, and bulk user provisioning, plus pfSense OpenVPN and a TrueNAS storage node.',
    links: [{ label: 'GitHub', href: 'https://github.com/by-tayo/ad-homelab' }],
  },
  {
    dir: 'azure-soc',
    title: 'Azure SOC Lab',
    kicker: 'Microsoft Sentinel · KQL',
    summary: 'Microsoft Sentinel, a live honeypot, KQL, and a GeoIP attack map.',
    links: [{ label: 'GitHub', href: 'https://github.com/by-tayo/azure-soclab' }],
  },
]

/** Labs that exist but are not written up yet. Shown on /labs/ without pages. */
export const labsInProgress: WriteupGroup[] = [
  {
    dir: 'gcp-labs',
    title: 'GCP Labs',
    summary: 'Compute, IAM, networking, and containerized deployment on Google Cloud.',
    links: [{ label: 'GitHub', href: 'https://github.com/by-tayo/gcp-labs' }],
  },
  {
    dir: 'packet-tracer',
    title: 'Cisco Packet Tracer',
    summary: 'Routing, switching, VLANs, and access control.',
  },
]

export const ctfGroups: WriteupGroup[] = [
  {
    dir: 'tryhackme/byte-lotus',
    title: 'Byte Lotus',
    kicker: 'TryHackMe',
    summary: 'A multi-stage room across the full attack chain: reconnaissance, exploitation, privilege escalation, and both flags.',
    links: [{ label: 'Room', href: 'https://tryhackme.com/room/bytelotus' }],
  },
  {
    dir: 'reference',
    title: 'Reference',
    kicker: 'Shared across writeups',
    summary: 'The methodology, tools, and terminology the writeups rely on.',
  },
]

export const codingGroups: WriteupGroup[] = [
  {
    dir: 'leetcode-javascript',
    title: 'JavaScript Mediums',
    kicker: 'LeetCode · JavaScript',
    summary: 'Five medium problems: the challenge, the approach, and the built-ins behind each one.',
    links: [{ label: 'LeetCode', href: 'https://leetcode.com/u/tortiz' }],
  },
]
