/**
 * Groups for the Labs (/labs/), CTFs (/ctfs/), Coding (/coding/) and Linux (/linux/) sections. The pages themselves are MDX
 * files in src/content/labs, src/content/ctfs, src/content/coding and src/content/linux; this file names each group, says where it lives and how it is
 * described on the index pages. A group's folder name in src/content/... must match its `dir`.
 */

export interface WriteupGroup {
  /** Folder under src/content/<collection>/, e.g. 'ad-homelab' or 'azure-soc/sentinel'. */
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
    dir: 'netwatch',
    title: 'NetWatch',
    kicker: 'Suricata · Kafka · Postgres · Grafana',
    summary: 'A home-lab pipeline from Suricata alerts through Kafka into Postgres and Grafana. In progress: a live sensor VM now feeds it, with a page on everything that went wrong along the way.',
    links: [{ label: 'GitHub', href: 'https://github.com/by-tayo/netwatch' }],
  },
  {
    dir: 'azure-soc',
    title: 'Azure SOC Lab',
    kicker: 'Microsoft Sentinel · KQL',
    summary: 'Microsoft Sentinel, a live honeypot, KQL, and a GeoIP attack map.',
    links: [{ label: 'GitHub', href: 'https://github.com/by-tayo/azure-soclab' }],
  },
  {
    dir: 'azure-soc/sentinel',
    title: 'Microsoft Sentinel',
    kicker: 'Defending Azure · TryHackMe',
    summary: 'Deploying Sentinel, ingesting data, writing analytics rules, and investigating incidents.',
    links: [{ label: 'GitHub', href: 'https://github.com/by-tayo/azure-soclab/tree/main/defending-azure' }],
  },
  {
    dir: 'azure-soc/kql',
    title: 'KQL',
    kicker: 'Defending Azure · TryHackMe',
    summary: 'Kusto Query Language from the first search to joins, unions, parse, and saved functions.',
    links: [{ label: 'GitHub', href: 'https://github.com/by-tayo/azure-soclab/tree/main/defending-azure/kql' }],
  },
  {
    dir: 'azure-soc/xdr',
    title: 'Microsoft XDR',
    kicker: 'Defending Azure · TryHackMe',
    summary: 'Defender XDR cases for defense evasion, privilege escalation, lateral movement, execution, and credential access.',
    links: [{ label: 'GitHub', href: 'https://github.com/by-tayo/azure-soclab/tree/main/defending-azure/xdr' }],
  },
  {
    dir: 'azure-soc/challenges',
    title: 'Azure Security Challenges',
    kicker: 'Defending Azure · TryHackMe',
    summary: 'Five CTF-style challenge rooms that close out the path. Writeups coming soon.',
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
    summary: 'Eleven medium problems: the challenge, the approach, and the built-ins behind each one.',
    links: [{ label: 'LeetCode', href: 'https://leetcode.com/u/tortiz' }],
  },
  {
    dir: 'leetcode-sql',
    title: 'SQL Mediums',
    kicker: 'LeetCode · SQL',
    summary: 'Nine medium problems on ranking, grouping, joins, and window functions, with the concepts behind each one.',
    links: [{ label: 'LeetCode', href: 'https://leetcode.com/u/tortiz' }],
  },
]

/** Linux notes, one group per skill. */
export const linuxGroups: WriteupGroup[] = [
  {
    dir: 'levels',
    title: 'Commands by Level',
    kicker: 'Quick lookup',
    summary: 'The main commands on one page: Basics, Everyday, and Hacker use.',
  },
  {
    dir: 'navigating',
    title: 'Navigating the Filesystem',
    kicker: 'pwd · cd · ls · cp · mv · rm',
    summary: 'Moving between directories, how the Linux tree is arranged, and creating, copying, and removing files.',
  },
  {
    dir: 'help',
    title: 'Getting Help',
    kicker: 'man · --help',
    summary: 'Looking up a command and its options without leaving the terminal.',
  },
  {
    dir: 'finding',
    title: 'Finding Things',
    kicker: 'which · locate · find · ps',
    summary: 'Tracking down programs, files, and running processes, and when to use each tool.',
  },
  {
    dir: 'reading',
    title: 'Reading and Searching Files',
    kicker: 'cat · head · tail · less · grep · sed',
    summary: 'Reading all or part of a file, following a log, and pulling out the lines that matter.',
  },
  {
    dir: 'permissions',
    title: 'Permissions',
    kicker: 'chmod · chown · umask · SUID',
    summary: 'Reading and changing who can use a file, handing it to another user, safer defaults, and special permissions.',
  },
  {
    dir: 'networking',
    title: 'Networking',
    kicker: 'ifconfig · ip · ss · dig · dhclient',
    summary: 'Reading and changing interfaces, a MAC address lab, listing connections, and looking up DNS records.',
  },
  {
    dir: 'software',
    title: 'Software',
    kicker: 'apt · repositories · Synaptic · git',
    summary: 'Adding, updating, and removing programs, where they come from, and the git commands for everyday work.',
  },
  {
    dir: 'processes',
    title: 'Processes',
    kicker: 'ps · top · nice · kill · at · msfconsole',
    summary: 'Seeing what is running, changing its priority, stopping it, scheduling it for later, and the msfconsole basics.',
  },
  {
    dir: 'services-logs',
    title: 'Services, Logs, and Access',
    kicker: 'systemctl · tail -F · setfacl · authorized_keys',
    summary: 'Restarting a service and waiting for it, following a log that gets replaced, and letting one user or one key in without opening everything.',
  },
  {
    dir: 'exercises',
    title: 'Practice Labs',
    kicker: 'Hands-on',
    summary: 'Guided exercises for navigation, log reading, a private lab network, software, permissions, and processes, with answers to check against.',
  },
]
