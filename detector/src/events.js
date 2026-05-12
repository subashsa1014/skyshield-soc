const EVENT_TEMPLATES = [
  {
    category: 'brute_force',
    title: 'Brute Force Login Attempt',
    description: 'Multiple failed login attempts detected from a single source',
    severity: 'high',
    descriptions: [
      'Multiple failed SSH login attempts from source IP',
      'Repeated authentication failures for admin account',
      'Dictionary attack detected against login portal',
      'Excessive failed login attempts on web application'
    ]
  },
  {
    category: 'suspicious_ip',
    title: 'Suspicious IP Access',
    description: 'Access attempt from a known malicious or suspicious IP address',
    severity: 'medium',
    descriptions: [
      'Access attempt from blacklisted IP range',
      'Connection from Tor exit node detected',
      'Geolocation mismatch for user login attempt',
      'Connection from known botnet IP address'
    ]
  },
  {
    category: 'privilege_escalation',
    title: 'Privilege Escalation Attempt',
    description: 'Unauthorized attempt to gain elevated system privileges',
    severity: 'critical',
    descriptions: [
      'Non-admin user attempted to access admin panel',
      'Unauthorized sudo command execution detected',
      'Attempt to modify system security policies',
      'Privilege escalation via path traversal detected'
    ]
  },
  {
    category: 'malware_upload',
    title: 'Malware Upload Detected',
    description: 'Suspicious file upload matching known malware signatures',
    severity: 'critical',
    descriptions: [
      'Trojan signature detected in uploaded file',
      'Ransomware-like file extension pattern identified',
      'Malicious script detected in form upload',
      'Executable file with suspicious entropy uploaded'
    ]
  },
  {
    category: 'port_scan',
    title: 'Port Scanning Activity',
    description: 'Systematic probing of network ports from an external source',
    severity: 'medium',
    descriptions: [
      'Sequential port scan detected from external IP',
      'SYN scan activity on multiple ports',
      'Network enumeration attempt detected',
      'Service fingerprinting scan identified'
    ]
  },
  {
    category: 'suspicious_outbound',
    title: 'Suspicious Outbound Traffic',
    description: 'Unusual outbound network traffic detected from internal system',
    severity: 'high',
    descriptions: [
      'Large data transfer to unknown external destination',
      'C2 beacon pattern detected in outbound traffic',
      'Unusual DNS queries to suspicious domains',
      'Data exfiltration attempt via covert channel'
    ]
  }
];

export function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateIP() {
  return `${randInt(10, 223)}.${randInt(0, 255)}.${randInt(0, 255)}.${randInt(1, 254)}`;
}

export function generateDestIP() {
  return `${randInt(192, 192)}.${randInt(168, 168)}.${randInt(0, 255)}.${randInt(1, 254)}`;
}

export function generateEvent() {
  const template = randItem(EVENT_TEMPLATES);
  const sourceIP = generateIP();
  const destIP = generateDestIP();

  return {
    title: template.title,
    description: `${template.descriptions[randInt(0, template.descriptions.length - 1)]}`,  
    severity: template.severity,
    category: template.category,
    source_ip: sourceIP,
    destination_ip: destIP
  };
}
