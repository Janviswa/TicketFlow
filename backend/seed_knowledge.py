"""
seed_knowledge.py — Seed the ChromaDB knowledge base with company IT policies.

Run once after starting the backend:
    python seed_knowledge.py

Or run against the live API (server must be running):
    python seed_knowledge.py --api
"""
import asyncio
import argparse
import httpx

KNOWLEDGE_BASE = [

    # ══════════════════════════════════════════
    # 🖥️  IT SUPPORT
    # ══════════════════════════════════════════

    {
        "title": "Password Reset Guide",
        "category": "Authentication",
        "tags": ["password", "reset", "account", "locked", "active directory"],
        "content": """
Password Reset Guide

SELF-SERVICE RESET (fastest option):
1. Go to https://passwordreset.company.com
2. Enter your company email address
3. Choose verification method: SMS OTP or authenticator app
4. Follow the on-screen instructions to set a new password
5. New password takes effect immediately — update saved credentials on all devices

PASSWORD REQUIREMENTS:
- Minimum 12 characters
- At least one uppercase letter, one lowercase letter, one number, one special character
- Cannot reuse last 10 passwords
- Cannot contain your name, username, or the word "company"
- Expires every 90 days — reminders sent at 14 days and 3 days before expiry

ACCOUNT LOCKED OUT:
Accounts lock after 5 consecutive failed attempts. Auto-unlock after 30 minutes.
For immediate unlock: call IT Help Desk at ext. 5000 or raise an urgent ticket.
Identity verification is required before any unlock.

FORGOT SECURITY QUESTIONS:
If you cannot complete self-service reset, contact IT Help Desk with your employee ID and manager's name for manual verification.

AFTER RESETTING:
- Update password in VPN client (Cisco AnyConnect > Preferences)
- Update password in Outlook if prompted
- Update password on your mobile device for email sync
- Re-authenticate any saved browser passwords

WINDOWS CREDENTIAL MANAGER:
If Windows keeps prompting for your old password after a reset:
Control Panel > Credential Manager > Windows Credentials > find and remove any entries for your company domain, then log in fresh.
    """,
    },

    {
        "title": "Account Unlock and MFA Setup",
        "category": "Authentication",
        "tags": ["account unlock", "mfa", "multi-factor", "authenticator", "otp", "locked"],
        "content": """
Account Unlock and MFA Setup Guide

ACCOUNT UNLOCK:
Your account locks after 5 failed login attempts. Options:
- Wait 30 minutes for auto-unlock
- Call IT Help Desk: ext. 5000 (24/7 for critical roles)
- Raise a Priority 2 ticket with subject "Account Locked — [Your Name]"

MFA SETUP (NEW DEVICE):
1. Download Microsoft Authenticator from App Store or Google Play
2. Go to https://aka.ms/mfasetup and sign in
3. Click "Add sign-in method" > choose "Authenticator app"
4. Scan the QR code shown on screen with your phone
5. Enter the 6-digit code displayed in the app to verify
6. Set as default method and save

SUPPORTED MFA METHODS:
1. Microsoft Authenticator app (recommended — most secure)
2. SMS OTP to registered mobile number
3. Hardware token (YubiKey) — available for senior staff and developers, request via IT portal

LOST OR NEW PHONE:
Raise an URGENT ticket immediately — subject: "MFA Device Change — [Your Name]"
Do NOT attempt to bypass MFA. IT will verify your identity via video call and re-enrol your new device within 4 business hours.
Temporary access codes can be issued for critical situations.

MFA PUSH NOT ARRIVING:
- Check your internet connection on your phone
- Open the Authenticator app manually and use the generated code instead
- Check the app is not blocked by battery saver or Do Not Disturb mode
- If persistent, try the SMS method as backup

HARDWARE TOKEN REQUESTS:
Submit a request via the IT portal. Tokens are issued within 2 business days and require a collection signature.
    """,
    },

    {
        "title": "VPN Access Setup and Troubleshooting",
        "category": "Network",
        "tags": ["vpn", "cisco anyconnect", "remote access", "error 812", "error 619"],
        "content": """
VPN Access Setup and Troubleshooting

SETUP — FIRST TIME:
1. Download Cisco AnyConnect from http://it-portal.internal/vpn
2. Install and restart your computer
3. Open AnyConnect, enter server: vpn.company.com
4. Use your company email and Active Directory password
5. Approve the MFA push notification on your phone

ERROR CODES AND FIXES:
- Error 812 (Auth failed): Your VPN credentials are out of sync with your AD password.
  Fix: AnyConnect > Preferences > clear saved password > reconnect and enter your current password.
- Error 429 (Too many attempts): Wait 15 minutes. If still locked, raise a ticket.
- Error 619 (Timeout): Check internet connection. Disable local firewall temporarily. Try a mobile hotspot.
- Error 433: VPN client version outdated. Download latest from IT portal.
- "Unable to contact security gateway": Your internet is working but cannot reach VPN server. Check if your ISP blocks UDP 443 — enable "Fallback to SSL" in AnyConnect settings.

SPLIT TUNNELLING:
Disabled by policy. All traffic routes through corporate network when connected. Do not attempt to configure split tunnelling manually — it will be blocked.

ACCESS LEVELS:
- Standard employees: internal apps, file shares, email
- Developers: dev/staging environments (requires manager approval ticket)
- Contractors: restricted access, valid for contract duration only

MFA FOR VPN:
VPN requires MFA approval. If push is not arriving, use the OTP code from your authenticator app in the "Passcode" field.

MAC-SPECIFIC:
macOS 14+ users may see a "System Extension Blocked" notification on first install.
Fix: System Settings > Privacy & Security > Allow "Cisco Systems" extension, then restart AnyConnect.

LINUX:
VPN client for Linux available on the IT portal. Supported distributions: Ubuntu 22.04+, RHEL 8+.
    """,
    },

    {
        "title": "Wi-Fi and Network Connectivity Troubleshooting",
        "category": "Network",
        "tags": ["wifi", "wireless", "network", "internet", "connectivity", "dns"],
        "content": """
Wi-Fi and Network Connectivity Troubleshooting

OFFICE WI-FI NETWORKS:
- CORP-WIFI: Main corporate network — use for all work activities. Requires company credentials.
- GUEST-WIFI: For personal devices and visitors only. No access to internal systems.
- CORP-SECURE: High-security network for finance and HR — access by request only.

CANNOT CONNECT TO CORP-WIFI:
1. Forget the network and reconnect using your company email and password
2. Ensure your device certificate is current — IT pushes certificates via Intune/Jamf
3. If "Authentication failed": your AD password may have changed — use the new password
4. Check if your device is compliant (Intune shows compliance status)
5. Restart the network adapter: Windows — Device Manager > Network Adapters > Disable/Enable

SLOW INTERNET IN OFFICE:
- Check how many applications are using bandwidth (Task Manager > Performance > Open Resource Monitor)
- Avoid large uploads during peak hours (9am–11am, 2pm–4pm)
- Report persistent slow speeds to IT with your floor and desk number for access point investigation

DNS ISSUES (can't reach internal sites):
- Flush DNS: open Command Prompt as admin and run: ipconfig /flushdns
- Check DNS servers are set to automatic (DHCP): Network Settings > Adapter Properties > IPv4 > Obtain DNS automatically
- Internal domain: *.company.internal — only resolves on CORP-WIFI or VPN

NETWORK DRIVE NOT MAPPING:
1. Ensure you are on CORP-WIFI or connected to VPN
2. Open File Explorer > This PC > Map network drive
3. Use path: \\fileserver.company.internal\YourDepartment
4. Tick "Reconnect at sign-in" and use your company credentials

PROXY CONFIGURATION:
Company uses a web proxy for internet filtering. Proxy is auto-configured via WPAD.
Manual settings if needed: Proxy server: proxy.company.internal, Port: 8080
Bypass list: *.company.internal, 10.0.0.0/8, localhost
    """,
    },

    {
        "title": "Printer Setup and Troubleshooting",
        "category": "Hardware",
        "tags": ["printer", "print", "paper jam", "offline", "toner", "scanner"],
        "content": """
Printer Setup and Troubleshooting

ADDING A NETWORK PRINTER:
Windows:
1. Settings > Bluetooth & devices > Printers & scanners > Add device
2. Search for your floor's printer (e.g. FLOOR2-HP-Color, FLOOR3-RICOH-Mono)
3. If not found automatically: "The printer I want isn't listed" > Add by IP address
4. Enter the printer IP (found on the label on the printer)

Mac:
1. System Settings > Printers & Scanners > click +
2. Select the printer from the list or enter the IP address
3. Driver downloads automatically — if not, visit the manufacturer's website

PRINTER OFFLINE:
Windows: Settings > Printers > right-click printer > "See what's printing" > Printer menu > uncheck "Use Printer Offline"
If still offline: restart the Print Spooler service — Services.msc > Print Spooler > Restart

PAPER JAM:
1. Do not force paper out — open all access panels
2. Gently pull jammed paper in the direction of travel (follow arrows on printer)
3. Remove torn pieces carefully — even small bits cause repeat jams
4. Close all panels firmly before printing again

POOR PRINT QUALITY:
- Check toner/ink levels on the printer's control panel or via its web interface (enter printer IP in browser)
- Run the printer's built-in cleaning cycle: printer panel > Maintenance > Clean Print Heads
- For laser printers: remove toner cartridge and gently shake side to side to redistribute

SCAN TO EMAIL NOT WORKING:
- Ensure your email address is registered in the printer's address book (IT manages this)
- Check your spam folder — scanned documents come from printer@company.com
- File size limit: 10MB per scan. Use lower DPI (150 instead of 300) for large documents

REQUESTING PRINTER ACCESS FOR A NEW FLOOR:
Raise a ticket — IT will add the printer to your profile within 1 business day.
    """,
    },

    {
        "title": "Outlook and Email Troubleshooting",
        "category": "Email",
        "tags": ["outlook", "email", "sync", "calendar", "password prompt", "profile"],
        "content": """
Outlook and Email Troubleshooting Guide

EMAIL CONFIGURATION:
Platform: Microsoft 365
Email format: firstname.lastname@company.com
IMAP: outlook.office365.com, port 993, SSL
SMTP: smtp.office365.com, port 587, STARTTLS

OUTLOOK NOT SYNCING / STUCK ON "UPDATING":
1. Check internet connection
2. Click Send/Receive > Update Folder
3. Close and reopen Outlook
4. If profile is corrupted: File > Account Settings > Account Settings > Repair
5. If repair fails: Control Panel > Mail > Show Profiles > Add new profile with your email

OUTLOOK KEEPS ASKING FOR PASSWORD:
Caused by expired credentials in Windows Credential Manager.
Fix: Control Panel > Credential Manager > Windows Credentials > remove all entries containing "Microsoft Office", "MicrosoftOffice365", or your email domain > restart Outlook.

EMAILS IN JUNK / SPAM:
- Right-click the email > Mark as Not Junk
- Add the sender to Safe Senders: Home > Junk > Junk Email Options > Safe Senders > Add
- Internal company emails going to junk: contact IT to whitelist the domain

CALENDAR NOT SYNCING:
- Shared calendars not showing: File > Account Settings > Delegate Access — re-add the calendar
- Meeting invites missing: check Deleted Items and Junk folders
- Calendar permissions: right-click calendar > Properties > Permissions — request owner to re-share

MAILBOX FULL (100GB LIMIT):
You receive warnings at 90GB. To free space:
- Empty Deleted Items and Junk Email folders
- Archive old emails: File > Tools > Clean Up Old Items
- Move large attachments to OneDrive and share the link instead

OUT OF OFFICE:
File > Automatic Replies > set dates and message
For extended absence, ask your manager to set a delegate via File > Account Settings > Delegate Access.

MICROSOFT TEAMS EMAIL INTEGRATION:
Channel emails: go to the channel > ... > Get email address — emails sent there appear as channel posts.
    """,
    },

    {
        "title": "Microsoft Teams Troubleshooting",
        "category": "Email",
        "tags": ["teams", "microsoft teams", "meeting", "audio", "video", "chat", "calls"],
        "content": """
Microsoft Teams Troubleshooting Guide

CANNOT JOIN A MEETING:
1. Ensure Teams is fully updated: profile picture > Check for updates
2. Try joining via browser: click "Join on the web" in the meeting invite
3. Clear Teams cache: close Teams completely, then delete contents of %appdata%\\Microsoft\\Teams (keep the "current" folder)
4. Restart Teams and try again

AUDIO NOT WORKING IN MEETINGS:
- Settings > Devices > confirm correct Speaker and Microphone are selected
- Check Windows sound settings — Teams must have microphone permission
- Windows: Settings > Privacy > Microphone > ensure Microsoft Teams is allowed
- Unplug and replug your headset, then re-select it in Teams settings

VIDEO NOT WORKING:
- Settings > Devices > Camera — select correct camera from dropdown
- Windows: Settings > Privacy > Camera > ensure Teams is allowed
- Check if another application (Zoom, Webex) is already using the camera — close it first
- For virtual backgrounds: requires GPU acceleration — check Settings > General > GPU hardware acceleration

TEAMS STATUS STUCK ON AWAY:
Teams shows Away when your computer is locked or idle for 5+ minutes. Status updates automatically on unlock.
To manually set status: click your profile picture > Set status > choose your status and duration.

NOTIFICATIONS NOT SHOWING:
- Settings > Notifications > ensure desired notifications are enabled
- Windows: Settings > System > Notifications > ensure Teams is allowed
- Check Do Not Disturb is not active (shown by a moon icon on your profile)

TEAMS CALLS DROPPING:
- Check network bandwidth — Teams needs minimum 1.5 Mbps up/down for HD video
- Switch to a wired connection if on Wi-Fi
- Disable video temporarily to reduce bandwidth usage
- Check VPN — if connected to VPN, try disconnecting for external meetings (allowed by policy)

MISSING CHANNELS OR TEAMS:
Click "Hidden channels" at the bottom of the Teams list. Teams you were removed from require re-invitation from the team owner.
    """,
    },

    {
        "title": "Laptop Performance and Hardware Issues",
        "category": "Hardware",
        "tags": ["laptop", "slow", "performance", "freeze", "crash", "battery", "overheating"],
        "content": """
Laptop Performance and Hardware Issues

LAPTOP RUNNING SLOW:
1. Restart your laptop — do not just sleep/wake, do a full restart
2. Check what is using resources: Task Manager (Ctrl+Shift+Esc) > CPU and Memory columns
3. Close unused applications and browser tabs (each tab uses 100–500MB RAM)
4. Check for Windows updates — updates running in background consume resources
5. Run Disk Cleanup: search "Disk Cleanup" > select C drive > clean system files

HIGH CPU USAGE:
Common culprits:
- Antivirus scan (scheduled — usually runs at noon, wait for it to finish)
- Windows Update installing in background
- Chrome/Edge with many tabs
- OneDrive syncing large files

If a single process is using >80% CPU consistently: note the process name and raise a ticket.

LAPTOP FREEZING OR CRASHING:
- Check Event Viewer for errors: search "Event Viewer" > Windows Logs > System > look for Critical/Error
- Run memory test: search "Windows Memory Diagnostic" > restart and test
- Check hard drive health: open Command Prompt as admin > run: chkdsk C: /f /r (requires restart)
- If Blue Screen of Death (BSOD): photograph the error code and raise a ticket immediately

BATTERY DRAINING FAST:
- Settings > System > Power & battery > Battery usage — identify draining apps
- Enable Battery Saver mode for meetings away from power
- If battery holds less than 50% of original charge, raise a ticket for replacement

OVERHEATING:
- Ensure vents are not blocked — do not use laptop on soft surfaces (beds, sofas)
- Clean vents with compressed air (IT can do this for you)
- Check CPU usage — sustained 100% causes heat
- Raise a ticket if fan is constantly loud or laptop is hot to touch

SCREEN ISSUES:
- Flickering: update display driver via Device Manager > Display Adapters
- External monitor not detected: press Win+P to switch display mode
- Resolution wrong: right-click desktop > Display Settings > adjust resolution
    """,
    },

    {
        "title": "Software Installation and Approved Applications",
        "category": "Software",
        "tags": ["software", "install", "approved", "license", "jamf", "intune", "sccm"],
        "content": """
Software Installation and Approved Applications Policy

APPROVED SOFTWARE LIST (install without prior approval):
Microsoft 365, Slack, Zoom, Google Chrome, Mozilla Firefox, VS Code, IntelliJ IDEA, PyCharm, Docker Desktop, Postman, GitKraken, Figma, Notion, 1Password (company licence), Cisco AnyConnect, Microsoft Teams, OneDrive, SharePoint

SELF-SERVICE INSTALLATION:
Windows: Open "Company Portal" app > browse approved software > click Install
Mac: Open "Jamf Self Service" from Applications > browse and install
Linux: IT maintains an apt/yum repository — instructions on the IT portal

REQUESTING NEW SOFTWARE:
1. Submit a Software Request ticket in the IT portal
2. Include: software name, version, business justification, licence cost, vendor details
3. IT Security reviews within 3 business days
4. If approved: IT deploys via Company Portal — do not download manually from the internet

UNLICENSED SOFTWARE:
Strictly prohibited. IT conducts quarterly audits. Violations result in disciplinary action and immediate removal.

WINDOWS UPDATES:
Pushed automatically every second Tuesday (Patch Tuesday). Critical security patches pushed immediately.
Do not delay restarts beyond 48 hours. A forced restart will occur after 72 hours if deferred.

BROWSER EXTENSIONS:
Approved: ad blockers (uBlock Origin), 1Password, Grammarly, Dark Reader
Prohibited: extensions requesting access to all website data without IT approval
Review: all other extensions require IT Security sign-off — raise a ticket

JAVA AND LEGACY APPLICATIONS:
Specific Java versions available via IT portal. Do not download from java.com without approval.
Legacy IE mode available in Edge for old internal applications — contact IT to configure.
    """,
    },

    # ══════════════════════════════════════════
    # 🔐  SECURITY
    # ══════════════════════════════════════════

    {
        "title": "Phishing Awareness and Email Security",
        "category": "Security",
        "tags": ["phishing", "email security", "scam", "suspicious email", "social engineering"],
        "content": """
Phishing Awareness and Email Security

WHAT IS PHISHING:
Phishing is an attempt by attackers to trick you into revealing credentials, clicking malicious links, or downloading malware — usually via convincing-looking emails.

HOW TO SPOT A PHISHING EMAIL:
Red flags to watch for:
- Urgent language: "Your account will be suspended in 24 hours"
- Sender email domain doesn't match the claimed company (e.g. support@micros0ft-help.com)
- Generic greetings: "Dear Customer" instead of your name
- Links that don't match the displayed text — hover over links to see the real URL
- Unexpected attachments, especially .exe, .zip, .docm, .xlsm files
- Requests for passwords, financial transfers, or gift cards via email
- Poor spelling or grammar (less common now with AI-generated phishing)

WHAT TO DO IF YOU RECEIVE A SUSPICIOUS EMAIL:
1. Do NOT click any links or open attachments
2. Do NOT reply to the email
3. Click the "Report Phishing" button in Outlook (Home tab)
4. Forward the email to security@company.com
5. Delete the email from your inbox and Deleted Items

IF YOU CLICKED A LINK OR OPENED AN ATTACHMENT:
1. Disconnect from the internet immediately (unplug cable, disable Wi-Fi)
2. Do NOT restart your computer
3. Call IT Security immediately: ext. 5999 (24/7)
4. Raise a CRITICAL ticket: "Potential Phishing Compromise — [Your Name]"
5. Do not attempt to clean your machine yourself

SPEAR PHISHING (targeted attacks):
Attackers may impersonate your manager or CEO. Always verify financial requests or urgent password changes via phone call — do not rely on email alone.

VISHING (voice phishing):
IT will NEVER call asking for your password. If someone calls claiming to be IT and asks for credentials, hang up and call the IT Help Desk directly on ext. 5000 to verify.

REPORTING:
All employees are encouraged to report suspicious emails. There are no negative consequences for reporting false positives.
    """,
    },

    {
        "title": "Security Incident Response and Data Breach Procedure",
        "category": "Security",
        "tags": ["security incident", "data breach", "breach response", "incident", "gdpr"],
        "content": """
Security Incident Response and Data Breach Procedure

WHAT COUNTS AS A SECURITY INCIDENT:
- Unauthorised access to systems or data
- Accidental disclosure of confidential or customer data
- Malware or ransomware infection
- Lost or stolen device containing company data
- Suspicious login activity on your account
- Exposed credentials (password found in a data leak)

IMMEDIATE STEPS IF YOU SUSPECT AN INCIDENT:
1. STOP what you are doing — do not try to fix it yourself
2. ISOLATE — disconnect the affected device from the network (unplug cable, disable Wi-Fi)
3. PRESERVE — do not delete files or clear logs — evidence is critical
4. REPORT — call IT Security: ext. 5999 (available 24/7)
5. RAISE A CRITICAL TICKET — subject: "Security Incident — [Brief Description]"
6. NOTIFY your manager immediately

RESPONSE TIMES BY SEVERITY:
- Critical (active breach, ransomware, mass data leak): IT Security responds within 30 minutes
- High (unauthorised access, exposed credentials): response within 2 hours
- Medium (policy violation, lost device without data): response within 8 hours

DATA BREACH — GDPR REQUIREMENTS:
Under GDPR, personal data breaches must be reported to the ICO within 72 hours.
The Data Protection Officer (DPO) must be notified immediately: dpo@company.com
Do not communicate about a breach externally without DPO and Legal approval.

MALWARE / RANSOMWARE:
If you see your files being renamed or encrypted, or a ransom message appears:
1. Immediately power off the computer (hold power button)
2. Do NOT reconnect to any network
3. Call ext. 5999 immediately
Ransomware can spread to network shares within minutes — speed is critical.

DEVICE LOSS OR THEFT:
See the "Device Loss and Theft Procedure" article. Report immediately — IT can remotely wipe the device within minutes if reported promptly.

POST-INCIDENT:
IT Security will conduct a Root Cause Analysis (RCA). You may be asked to provide a detailed timeline of events. Full cooperation is required.
    """,
    },

    {
        "title": "Malware and Ransomware Incident Response",
        "category": "Security",
        "tags": ["malware", "ransomware", "virus", "infected", "antivirus", "encryption"],
        "content": """
Malware and Ransomware Incident Response Runbook

DETECTING MALWARE:
Warning signs:
- Antivirus alert popping up or quarantine notifications
- Computer running extremely slowly with high disk/CPU activity
- Unfamiliar programmes in Task Manager or startup
- Browser redirecting to unexpected sites
- Accounts logging in from unknown locations (check security alerts)

DETECTING RANSOMWARE:
- Files have been renamed with strange extensions (.encrypted, .locked, .crypted)
- A ransom note file (README.txt, DECRYPT_FILES.html) appears on your desktop or in folders
- Files cannot be opened and show errors
- A full-screen ransom message appears

IMMEDIATE RESPONSE — RANSOMWARE:
1. DO NOT PAY the ransom — contact IT first
2. Immediately power off the computer by holding the power button for 5 seconds
3. Do NOT restart, log off, or shut down normally — this can trigger further encryption
4. Physically disconnect network cable if computer cannot be powered off quickly
5. Call IT Security: ext. 5999 — this is a P1 incident
6. Preserve the device exactly as it is for forensics

IMMEDIATE RESPONSE — OTHER MALWARE:
1. Run a full antivirus scan: open your antivirus application > Full Scan
2. Do not use the computer for work until the scan completes and clears
3. If malware is found and cannot be quarantined: disconnect from network and call IT
4. Raise a ticket with the malware name from the antivirus alert

COMPANY ANTIVIRUS:
Windows: Microsoft Defender (managed by IT, always on)
Mac: CrowdStrike Falcon (managed by IT)
Do not disable antivirus — it will automatically re-enable and an alert will be sent to IT.

RECOVERY:
IT will assess whether the device can be cleaned or needs to be reimaged.
Data recovery from backups will be arranged — average RTO is 4 hours for individual machines.
Do not attempt recovery yourself — you may destroy forensic evidence.
    """,
    },

    {
        "title": "Device Loss and Theft Procedure",
        "category": "Security",
        "tags": ["lost device", "stolen laptop", "theft", "remote wipe", "mobile device"],
        "content": """
Device Loss and Theft Procedure

IMMEDIATELY WHEN YOU REALISE A DEVICE IS LOST OR STOLEN:

Step 1 — Call IT Security: ext. 5999 (24/7)
IT can initiate a remote wipe within minutes. Every minute counts — the device may be connecting to networks and transmitting data.

Step 2 — Raise a CRITICAL ticket
Subject: "Lost/Stolen Device — [Device Type] — [Your Name]"
Include: device type, serial number (from purchase records or your IT asset page), last known location, time you noticed it missing.

Step 3 — Change your password immediately
Do this from a different device — go to https://passwordreset.company.com
This prevents the thief from accessing your accounts if they bypass the device lock.

Step 4 — Report theft to police (if stolen)
File a police report and send the crime reference number to IT Security and your manager.
Required for insurance claims.

Step 5 — Notify your manager and HR
Required for all cases involving company property loss.

REMOTE WIPE:
IT uses Microsoft Intune (Windows/Mac) and Jamf (Mac) to remotely wipe devices.
Wipe can be initiated within minutes of your report.
All data on the device is permanently erased — this is irreversible.
Personal data should be backed up to company OneDrive before this — IT cannot recover it after wipe.

IF FOUND:
Do not connect the device to the internet or company network until IT has inspected it.
Bring it directly to IT — the device must be scanned for tampering or malware before use.

MOBILE PHONES:
Company-managed phones: IT can wipe remotely via Intune.
Personal phones with company email (BYOD): IT can remove company data only (not personal data) via selective wipe.
    """,
    },

    {
        "title": "Information Security and Data Protection Policy",
        "category": "Security",
        "tags": ["data protection", "gdpr", "confidential", "classification", "clean desk"],
        "content": """
Information Security and Data Protection Policy

DATA CLASSIFICATION:
- Public: Marketing materials, press releases — can be shared externally
- Internal: General company information — do not share externally
- Confidential: Customer data, business plans, financial projections — need-to-know only
- Restricted: PII, payment card data, trade secrets — strict access controls, encrypted at rest and in transit

HANDLING CONFIDENTIAL DATA:
- Store on company-approved systems only: OneDrive, SharePoint, company servers
- Never store on personal cloud (Dropbox, personal Google Drive, iCloud)
- Never email unencrypted confidential files externally — use the company secure file sharing portal
- Lock your screen when leaving your desk: Windows: Win+L | Mac: Ctrl+Cmd+Q

GDPR — YOUR RESPONSIBILITIES:
- Never share customer personal data without explicit consent or legal basis
- Subject Access Requests (SARs): forward to DPO at dpo@company.com within 24 hours of receipt
- Data retention: customer data retained 7 years; delete personal data when no longer needed
- Transfers outside the UK/EU: must be approved by DPO before any data is sent

CLEAN DESK POLICY:
- No confidential documents left on desks overnight
- Use lockable pedestals for physical documents
- Shred sensitive documents — do not put in general waste bins
- Whiteboards with confidential information must be erased before leaving meeting rooms

REMOVABLE MEDIA:
USB drives are prohibited unless IT-issued encrypted drives.
If you find an unknown USB drive — do not plug it in. Hand it to IT Security.

SCREEN PRIVACY:
Use a privacy screen filter in public places (airports, coffee shops, trains).
Available to request from IT.

SECURITY AWARENESS TRAINING:
All employees complete annual security awareness training. Non-completion blocks system access after 30 days of reminder.
    """,
    },

    # ══════════════════════════════════════════
    # 🌐  NETWORK
    # ══════════════════════════════════════════

    {
        "title": "DNS Issues and Proxy Configuration",
        "category": "Network",
        "tags": ["dns", "proxy", "name resolution", "internal sites", "pac file"],
        "content": """
DNS Issues and Proxy Configuration

DNS TROUBLESHOOTING:
DNS (Domain Name System) translates domain names to IP addresses. If internal sites are not loading, DNS is often the cause.

FLUSH DNS CACHE:
Windows: Open Command Prompt as admin > ipconfig /flushdns
Mac: sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder
Linux: sudo systemd-resolve --flush-caches

CHECK DNS SERVERS:
Your device should use company DNS servers when on CORP-WIFI or VPN:
Primary: 10.0.1.10 | Secondary: 10.0.1.11
To check: Command Prompt > ipconfig /all > look for "DNS Servers"
If showing a public DNS (8.8.8.8, 1.1.1.1), internal sites won't resolve — reconnect to CORP-WIFI or VPN.

CANNOT REACH INTERNAL SITES (*.company.internal):
These only resolve on CORP-WIFI or VPN.
If on VPN and still failing: disconnect and reconnect VPN, then flush DNS.
If on office network and failing: your device may not have received DNS settings via DHCP. Restart network adapter.

PROXY CONFIGURATION:
The company uses a web proxy for internet filtering. Configuration is automatic via WPAD/PAC file.
Automatic proxy URL: http://wpad.company.internal/proxy.pac

Manual proxy settings (use only if WPAD fails):
- Proxy server: proxy.company.internal, Port: 8080
- Bypass list: *.company.internal; 10.0.0.0/8; 192.168.0.0/16; localhost; 127.0.0.1

PROXY AUTHENTICATION:
The proxy uses your Windows/AD credentials automatically. If prompted for a username and password, enter your company credentials.

FIREWALL ACCESS REQUESTS:
If a specific website or application is blocked by the proxy, raise a Firewall Access Request ticket.
Include: URL/IP, port, business justification, and your manager's approval.
Review takes 2 business days.

REMOTE DESKTOP / SSH THROUGH FIREWALL:
Port 22 (SSH) and 3389 (RDP) are blocked by default on external connections.
Use the company Jump Server: jumpserver.company.com (SSH via VPN only).
Submit a Firewall Request ticket for exceptions.
    """,
    },

    {
        "title": "Remote Access Setup and Firewall Requests",
        "category": "Network",
        "tags": ["remote access", "rdp", "ssh", "jump server", "firewall", "port"],
        "content": """
Remote Access Setup and Firewall Requests

APPROVED REMOTE ACCESS METHODS:
1. VPN (Cisco AnyConnect) — primary method for all remote work
2. Jump Server (SSH) — for developers needing server access: jumpserver.company.com
3. Remote Desktop (RDP) — for accessing your office desktop remotely (must be enabled by IT first)
4. Citrix Virtual Desktop — for third-party contractors (no VPN client needed)

SETTING UP REMOTE DESKTOP TO YOUR OFFICE PC:
1. Raise a ticket to enable RDP on your office machine
2. Connect to VPN first
3. Open Remote Desktop (mstsc.exe) and enter your office PC name (format: PC-12345.company.internal)
4. Use your company credentials to authenticate
RDP is only allowed over VPN — not directly from the internet.

JUMP SERVER ACCESS:
For developers requiring SSH access to servers:
1. Request access via IT portal — requires manager and IT Security approval
2. Connect to VPN first
3. SSH to: ssh username@jumpserver.company.com
4. From there, SSH to internal servers

CITRIX FOR CONTRACTORS:
URL: https://citrix.company.com
No client installation required — works in browser
Access is limited to specific applications as agreed in your contract

FIREWALL ACCESS REQUEST PROCESS:
For applications or ports blocked by company firewall:
1. Raise a "Firewall Access Request" ticket
2. Include: source IP/range, destination IP/port, protocol, business justification
3. Manager must approve the ticket before IT Security reviews
4. Review takes 2–3 business days
5. Approved rules are audited quarterly and auto-expire after 12 months

SITE-TO-SITE VPN (for partner organisations):
If a business partner needs direct network connectivity, contact IT to set up a site-to-site IPSec tunnel.
Requires legal approval (Data Sharing Agreement) before IT will configure.
    """,
    },

    # ══════════════════════════════════════════
    # ☁️  CLOUD & INFRASTRUCTURE
    # ══════════════════════════════════════════

    {
        "title": "AWS Access Guide and IAM Policy",
        "category": "Cloud",
        "tags": ["aws", "iam", "console", "s3", "ec2", "access", "cloud"],
        "content": """
AWS Access Guide and IAM Policy

REQUESTING AWS ACCESS:
1. Submit an "AWS Access Request" ticket in the IT portal
2. Specify: AWS account name/ID, required services (S3, EC2, RDS etc.), access level (read/write/admin), duration
3. Manager approval required for all access
4. VP approval required for production access
5. Provisioned within 2–3 business days

ACCESS METHODS:
- Console access: via IAM role federation — sign in at https://company.awsapps.com/start
- CLI access: use aws sso login — do not create long-term IAM access keys
- Programmatic access for applications: use IAM roles attached to EC2/Lambda — never hardcode credentials

S3 COMMON ISSUES:
Access Denied errors: check your IAM role has the required S3 permissions (s3:GetObject, s3:PutObject etc.)
Bucket not visible in console: you may have object-level access only — use the direct S3 URI
Cross-account access: requires a bucket policy update — raise a ticket with the bucket ARN and your account ID

EC2 TROUBLESHOOTING:
Cannot SSH to EC2: check Security Group allows port 22 from your IP (or from the jump server IP)
Instance stopped unexpectedly: check CloudWatch logs and EC2 system log in the console
High CPU: check CloudWatch metrics > set an alarm for >80% CPU for more than 5 minutes

COST MANAGEMENT RULES:
- Tag all resources: Environment (dev/staging/prod), Team, Project, Owner
- Non-production EC2 instances auto-stop at 8pm and restart at 7am Mon–Fri
- Request exceptions via ticket — include business justification
- Budget alerts at 80% of monthly allocation — investigate before it hits 100%

SECURITY REQUIREMENTS:
- MFA mandatory for console access
- No public S3 buckets without written IT Security approval
- Enable CloudTrail logging on all accounts — never disable
- Rotate access keys every 90 days (better: use IAM roles and avoid keys entirely)
- Report unusual CloudTrail activity immediately: security@company.com
    """,
    },

    {
        "title": "Azure Access Guide and Microsoft Cloud Policy",
        "category": "Cloud",
        "tags": ["azure", "microsoft cloud", "azure ad", "subscription", "teams", "intune"],
        "content": """
Azure Access Guide and Microsoft Cloud Policy

AZURE SERVICES IN USE:
- Azure Active Directory (AAD): identity and access management for all company systems
- Microsoft 365: email, Teams, SharePoint, OneDrive
- Azure DevOps: CI/CD pipelines, boards, repos (for teams using Azure DevOps)
- Azure Virtual Desktop: virtual desktop infrastructure for specific roles
- Intune: device management for Windows and Mac laptops

REQUESTING AZURE / M365 ACCESS:
Submit an access request ticket specifying:
- Service needed (Azure subscription, SharePoint site, Teams channel, etc.)
- Access level (read, contribute, admin)
- Business justification and manager approval

AZURE PORTAL ACCESS:
Sign in at https://portal.azure.com with your company email
Access is controlled via Azure Role-Based Access Control (RBAC)
Subscription-level access requires manager + IT Security approval

COMMON AZURE AD ISSUES:
Conditional Access blocking sign-in: your device may not be compliant (not enrolled in Intune)
Fix: enrol your device in Intune — download the Company Portal app and follow onboarding
"Need admin approval" error: the application requires IT to grant consent — raise a ticket

SHAREPOINT AND ONEDRIVE:
Storage quota: 1TB per user on OneDrive, unlimited on SharePoint team sites
Sharing externally: allowed only for non-confidential files — recipients receive an email with a time-limited link
Deleted files: recoverable from Recycle Bin for 93 days before permanent deletion

INTUNE DEVICE COMPLIANCE:
All company devices must be enrolled in Intune. Non-compliant devices lose access to M365 services.
Common compliance issues:
- BitLocker encryption not enabled: Settings > Privacy & Security > Device Encryption > turn on
- OS not updated: Settings > Windows Update > check for and install updates
- Antivirus not active: ensure Microsoft Defender is running
    """,
    },

    {
        "title": "Cloud Cost Management and Tagging Policy",
        "category": "Cloud",
        "tags": ["cloud cost", "aws cost", "azure cost", "tagging", "budget", "ec2 shutdown"],
        "content": """
Cloud Cost Management and Tagging Policy

TAGGING REQUIREMENTS:
All cloud resources (AWS and Azure) must have these tags before deployment:
- Environment: dev | staging | prod
- Team: your team name (e.g. Engineering, DataScience, DevOps)
- Project: project or product name
- Owner: your company email address
- CostCentre: your department's cost centre code (from Finance)

Untagged resources are automatically flagged and may be terminated after 48 hours notice.

AWS COST CONTROLS:
- Budget alerts: email sent to team lead at 80% of monthly allocation
- Non-prod EC2 auto-stop: 8pm daily, auto-start 7am Mon-Fri (except bank holidays)
- Reserved Instances: IT purchases RI for stable production workloads — request via ticket
- Spot Instances: encouraged for batch jobs and dev workloads — can save up to 70%
- S3 lifecycle policies: must be configured — data older than retention period auto-deleted to Glacier or deleted

AZURE COST CONTROLS:
- Budgets set per subscription — alerts at 80% and 100%
- Dev/test subscriptions use Azure Dev/Test pricing — do not run production workloads on dev subscriptions
- Azure Advisor reviews resources monthly — implement recommendations to reduce waste

REQUESTING BUDGET INCREASE:
1. Raise a Cloud Budget Request ticket
2. Include: current allocation, requested amount, reason for increase, expected duration
3. Requires your cost centre manager's approval
4. Finance and IT review within 5 business days

COST REPORTING:
Monthly cloud spend reports sent to team leads on the 5th of each month.
Detailed cost breakdown available in the Cloud FinOps portal: https://finops.company.internal
Individual resource costs available in AWS Cost Explorer and Azure Cost Management.

HIGH COST ALERTS:
If you receive an unexpected high cost alert, investigate immediately:
- Check for runaway instances or jobs
- Look for data transfer charges (moving data out of AWS/Azure is charged)
- Check for accidental resource creation
Report anomalies to cloud-team@company.com immediately.
    """,
    },

    # ══════════════════════════════════════════
    # 🗄️  DATABASE
    # ══════════════════════════════════════════

    {
        "title": "Database Access Request and Query Policy",
        "category": "Database",
        "tags": ["database", "sql", "postgres", "mysql", "access", "query", "production"],
        "content": """
Database Access Request and Query Policy

ACCESS LEVELS:
- Read-only (production): manager + DBA approval. For reporting and debugging only.
- Read-write (production): manager + IT Security + CTO approval. Extremely limited.
- Admin: DBAs only. No exceptions.
- Dev/staging databases: all developers, no additional approval.

REQUESTING ACCESS:
Raise a "Database Access Request" ticket including:
- Database name and environment (dev/staging/prod)
- Access level required (read/read-write)
- Duration (temporary or permanent)
- Business justification
Provisioning takes 2–3 business days for production.

SAFE QUERY PRACTICES ON PRODUCTION:
- ALWAYS include a WHERE clause on UPDATE and DELETE queries
- Test all queries on staging first — production data cannot be easily restored
- Use SELECT COUNT(*) before running DELETE or UPDATE to verify affected rows
- For bulk operations (>1000 rows): schedule during off-peak hours (2am–4am) and get DBA sign-off
- Wrap changes in a transaction — BEGIN; ... ROLLBACK; to test, then BEGIN; ... COMMIT; to apply

POSTGRESQL TROUBLESHOOTING:
- Too many connections: increase pool size or use PgBouncer connection pooler
- Slow query: run EXPLAIN ANALYZE on the query and share output in your ticket
- Lock contention: check pg_locks and pg_stat_activity views for blocking queries
- Disk full: check pg_database_size() — alert IT immediately if production DB is >80% of allocated disk

MYSQL TROUBLESHOOTING:
- Max connections exceeded: SHOW PROCESSLIST; — identify and kill long-running idle connections
- Replication lag: check SHOW SLAVE STATUS\G on replica — report >30 seconds lag to DBA team
- Table locked: SHOW OPEN TABLES WHERE In_use > 0; — identify locked tables

BACKUP AND RESTORE:
- Automated daily backups at 2am UTC — retained 30 days
- Weekly backups retained 6 months
- Restore request: raise a ticket with exact timestamp required. RTO: 4 hours.
- Point-in-time recovery available for PostgreSQL (WAL archiving enabled)

SENSITIVE DATA:
- PII fields encrypted at rest using AES-256
- Never log PII or card data in application logs
- Non-production environments use anonymised/masked data — never copy production PII to dev
    """,
    },

    {
        "title": "Database Backup, Restore and Failover Procedures",
        "category": "Database",
        "tags": ["backup", "restore", "failover", "disaster recovery", "rpo", "rto", "replication"],
        "content": """
Database Backup, Restore and Failover Procedures

BACKUP SCHEDULE:
- Full backup: daily at 2am UTC — retained for 30 days
- Differential backup: every 6 hours — retained for 7 days
- Transaction log backup (PostgreSQL WAL): continuous — enables point-in-time recovery
- Weekly backup: Sundays at 1am UTC — retained for 6 months
- Monthly backup: 1st of each month — retained for 7 years (compliance)

BACKUP LOCATIONS:
Primary: AWS S3 bucket (company-backups-prod) — cross-region replication enabled
Secondary: Azure Blob Storage — disaster recovery copy
All backups encrypted at rest using AES-256 with company KMS keys.

REQUESTING A RESTORE:
Raise a "Database Restore Request" ticket — mark as HIGH priority.
Include:
- Database name and environment
- Restore point: exact timestamp (UTC) or backup date
- Target: restore to same instance or new instance
- Reason for restore
RTO (Recovery Time Objective): 4 hours for production databases.

POINT-IN-TIME RECOVERY (PITR):
Available for PostgreSQL databases.
Can recover to any point within the last 30 days.
Example: recover to yesterday at 14:32:00 UTC — specify this exact time in your ticket.

HIGH AVAILABILITY AND FAILOVER:
Production databases run in a Primary + Read Replica configuration.
Automatic failover triggers when:
- Primary fails a health check for 30 consecutive seconds
- Primary becomes unreachable from the application layer

MANUAL FAILOVER PROCEDURE (DBA only):
1. Confirm primary is unresponsive (not just slow)
2. Promote replica: pg_promote() in PostgreSQL
3. Update connection strings in application config or Route53 DNS record
4. Notify development team of new primary endpoint
5. Raise a P1 incident ticket

REPLICATION LAG ALERT:
If replica lag exceeds 30 seconds, an alert is sent to the DBA team.
If lag exceeds 5 minutes: escalate to P1 — failover risk is high.
Causes: heavy write load on primary, network issue, slow replica hardware.

DISASTER RECOVERY:
Full DR procedure documented in the DR Runbook (IT SharePoint > DR Plans).
RTO for full DR: 8 hours | RPO: 1 hour (last transaction log backup).
DR test conducted annually — all teams participate.
    """,
    },

    # ══════════════════════════════════════════
    # 💻  SOFTWARE & APPLICATIONS
    # ══════════════════════════════════════════

    {
        "title": "Jira and Confluence User Guide",
        "category": "Software",
        "tags": ["jira", "confluence", "project management", "tickets", "wiki", "agile"],
        "content": """
Jira and Confluence User Guide

JIRA — PROJECT MANAGEMENT:
URL: https://company.atlassian.net
Login: your company email and password (SSO enabled)

CREATING A JIRA TICKET:
1. Go to your project
2. Click "Create" (keyboard shortcut: C)
3. Select Issue Type: Story, Task, Bug, or Epic
4. Fill in Summary (title), Description, Priority, Assignee, Sprint
5. Click Create

TICKET WORKFLOW:
To Do → In Progress → In Review → Done
Move tickets by dragging on the board or changing status in the ticket view.

COMMON JIRA ISSUES:
- Can't see a project: you need to be added — contact the project admin or raise an IT access ticket
- Board not showing your tickets: check filters — ensure "Assignee = Current User" is not stuck
- Sprint not visible: ensure you are a member of the team — contact your Scrum Master

JIRA PERMISSIONS:
- View only: can see tickets but not create or edit
- Contributor: can create and edit tickets in assigned projects
- Admin: manage project settings, workflows, and users (requires IT approval)

CONFLUENCE — KNOWLEDGE WIKI:
URL: https://company.atlassian.net/wiki
Used for: documentation, runbooks, meeting notes, project specs, policies

CREATING A PAGE:
1. Navigate to your Space
2. Click "Create" > choose a template or blank page
3. Write content using the editor
4. Click Publish

CONFLUENCE PERMISSIONS:
Space Admin can grant access. If you cannot access a space, raise an IT access ticket or contact the Space Admin listed on the space homepage.

LINKING JIRA AND CONFLUENCE:
In a Confluence page: Insert > Jira Issue > paste the Jira ticket URL to embed live ticket status.
In a Jira ticket: Description > paste Confluence URL to link to documentation.
    """,
    },

    {
        "title": "GitHub Access and Repository Management",
        "category": "Software",
        "tags": ["github", "git", "repository", "code", "access", "branch", "pull request"],
        "content": """
GitHub Access and Repository Management

REQUESTING ACCESS:
GitHub Organisation: github.com/company-org
Submit an "Access Request — GitHub" ticket including:
- Your GitHub username (create a personal account at github.com if you don't have one)
- Repository name(s) or team name
- Access level: Read, Write, or Admin
- Manager approval required

ACCESS LEVELS:
- Read: view and clone repositories
- Write (Contributor): push branches, create PRs — standard for developers
- Admin: manage repository settings, branch protection, webhooks — requires IT approval

REPOSITORY RULES:
- Default branch (main) is protected — direct pushes are blocked
- All changes go through Pull Requests with minimum 1 reviewer approval
- CI checks must pass before merging
- No credentials, API keys, or passwords in code — use GitHub Secrets or AWS Secrets Manager
- Large files (>100MB) must use Git LFS

BRANCH NAMING CONVENTION:
- Feature: feature/JIRA-123-short-description
- Bug fix: fix/JIRA-456-short-description
- Release: release/v1.2.0
- Hotfix: hotfix/critical-payment-bug

PULL REQUEST PROCESS:
1. Create branch from main
2. Make changes and push
3. Open PR — fill in the description template (what, why, how to test)
4. Request review from 1+ team members
5. Address review comments
6. Squash and merge once approved and CI passes

GITHUB ACTIONS (CI/CD):
Do not disable CI workflows. All PRs must pass build and test checks.
To add a new workflow: raise a PR to .github/workflows/ with your team lead as reviewer.

SECRET SCANNING:
GitHub scans all pushes for exposed secrets. If a secret is detected, the push is blocked and IT Security is notified. If you accidentally commit a secret: revoke it immediately, then contact IT Security.
    """,
    },

    {
        "title": "Microsoft 365 and SharePoint Support",
        "category": "Software",
        "tags": ["microsoft 365", "sharepoint", "onedrive", "word", "excel", "powerpoint"],
        "content": """
Microsoft 365 and SharePoint Support

MICROSOFT 365 APPLICATIONS:
All employees have licences for: Outlook, Teams, Word, Excel, PowerPoint, OneNote, OneDrive, SharePoint.
Install on up to 5 devices. Download from: https://portal.office.com > Install Office.

ONEDRIVE — PERSONAL CLOUD STORAGE:
Quota: 1TB per user
Sync to desktop: install the OneDrive client — files appear in File Explorer under "OneDrive - Company"
Known Folder Move: Desktop, Documents, and Pictures are automatically backed up to OneDrive — enabled by IT on company devices.

IF ONEDRIVE IS NOT SYNCING:
- Check the OneDrive icon in the taskbar — blue icon means syncing, green tick means synced, red X means error
- Click the icon > Help & Settings > View sync problems
- Common fix: sign out and sign back in to OneDrive
- If files are stuck: pause sync for 2 minutes then resume

SHAREPOINT — TEAM COLLABORATION:
SharePoint sites are created per team/project.
Request a new site: raise an IT ticket — site created within 1 business day.
External sharing: allowed for non-confidential files — set an expiry date on shared links.

MICROSOFT WORD / EXCEL / POWERPOINT — NOT ACTIVATING:
1. Open any Office app > File > Account > click "Sign In" with your company email
2. If already signed in: File > Account > Sign out, then sign back in
3. If activation fails: run: Office Quick Repair from Control Panel > Programs > Microsoft 365

EXCEL COMMON ISSUES:
- File locked for editing: another user has it open. Click "Notify Me" to get an alert when free.
- Macros disabled: File > Options > Trust Center > Macro Settings > Enable (only for trusted files from colleagues)

CO-AUTHORING:
Multiple users can edit Word, Excel, and PowerPoint files simultaneously when stored on OneDrive or SharePoint.
Changes appear in real time. Use the Comment feature for feedback rather than editing others' text directly.
    """,
    },

    # ══════════════════════════════════════════
    # 🚨  INCIDENT MANAGEMENT
    # ══════════════════════════════════════════

    {
        "title": "P1 Critical Incident Procedure",
        "category": "Security",
        "tags": ["p1", "critical", "incident", "major incident", "outage", "production down"],
        "content": """
P1 — Critical Incident Procedure

DEFINITION:
P1 (Priority 1) — Critical incidents affect ALL users or cause complete loss of a business-critical service.
Examples: production system down, company-wide network outage, active security breach, payment processing failure, data loss.

RESPONSE TIME SLA:
Acknowledge: within 15 minutes
Initial response and diagnosis: within 30 minutes
Resolution target: within 4 hours
Executive update: every 30 minutes until resolved

DECLARING A P1 INCIDENT:
Anyone can declare a P1. When in doubt, declare it — it is better to stand down than to under-respond.
1. Call the IT Emergency Line: ext. 5999 (24/7)
2. Raise a ticket immediately — select Priority: Critical
3. Join the incident bridge: Teams channel "P1-Incidents" or dial-in: 0800 XXX 5001
4. Notify your manager and department head

INCIDENT COMMANDER RESPONSIBILITIES:
The first senior IT person on the call is the Incident Commander (IC) until a senior IC arrives.
IC responsibilities:
- Control the incident bridge — one person speaks at a time
- Assign investigation tasks to team members
- Provide status updates every 30 minutes to stakeholders
- Make go/no-go decisions on fixes and rollbacks

COMMUNICATION TEMPLATE (send every 30 min):
"[P1 UPDATE - HH:MM] Service: [name]. Status: [Investigating/Identified/Fixing/Resolved]. Impact: [who is affected]. Last action: [what was done]. Next update: [time]."

ESCALATION:
30 min no progress: escalate to IT Director
60 min no progress: escalate to CTO
If data breach suspected: notify DPO and Legal immediately (in parallel, not after)

POST-INCIDENT:
RCA (Root Cause Analysis) required within 48 hours.
RCA template on Confluence: IT Operations > Incident Management > RCA Template.
All P1s reviewed in weekly IT leadership meeting.
    """,
    },

    {
        "title": "P2 and P3 Incident Procedure",
        "category": "Security",
        "tags": ["p2", "p3", "incident", "high priority", "degraded service", "escalation"],
        "content": """
P2 and P3 Incident Procedure

P2 — HIGH PRIORITY:
Definition: Significant impact on a critical service or a large group of users, but a workaround exists.
Examples: VPN degraded (slow but working), email delayed (not down), key application slow, partial data access issue.

P2 RESPONSE TIMES:
Acknowledge: within 30 minutes
Initial response: within 1 hour
Resolution target: within 8 hours
Status updates: every 2 hours

P2 PROCESS:
1. Raise a HIGH priority ticket
2. Post in Teams channel: "IT-Support" — tag @it-oncall
3. IT assigns a lead engineer within 30 minutes
4. Status updates posted in the ticket every 2 hours
5. If no resolution after 4 hours: escalate to P1

P3 — MEDIUM PRIORITY:
Definition: Non-critical issue affecting a small number of users or with a simple workaround available.
Examples: single user cannot print, one person's VPN is slow, a shared calendar is not showing.

P3 RESPONSE TIMES:
Acknowledge: within 4 hours (business hours)
Resolution target: within 2 business days

P3 PROCESS:
1. Raise a MEDIUM priority ticket via the IT portal
2. IT triages within 4 business hours
3. Assigned to the next available engineer
4. User notified of progress at each stage

ESCALATING FROM P3 TO P2:
Escalate if:
- The issue spreads to additional users
- The workaround stops working
- Business impact increases
- SLA deadline is approaching

ESCALATING FROM P2 TO P1:
Escalate if:
- Service becomes completely unavailable
- The number of affected users increases significantly
- A security dimension is discovered
- Executive or customer-facing systems are impacted

CLOSING AN INCIDENT:
IT confirms resolution with the affected user(s) before closing. If the user cannot be reached, close after 48 hours with a note.
P2 and above: a brief incident summary is added to the ticket before closing.
    """,
    },

    {
        "title": "Major Incident Communication and Escalation Matrix",
        "category": "Security",
        "tags": ["escalation", "communication", "stakeholders", "incident matrix", "contacts"],
        "content": """
Major Incident Communication and Escalation Matrix

ESCALATION MATRIX:

Level 1 — IT Help Desk (all incidents)
Contact: ext. 5000 | it-helpdesk@company.com
Hours: Mon–Fri 8am–8pm | On-call: ext. 5999 (24/7 for P1)

Level 2 — IT Team Lead
Contact: via Teams @it-team-lead
Escalate when: P2 not resolved within 4 hours, P1 declared

Level 3 — IT Director
Contact: [Director Name] — mobile on IT SharePoint
Escalate when: P1 not resolved within 1 hour, executive systems affected

Level 4 — CTO
Contact: [CTO Name] — contact via IT Director
Escalate when: P1 not resolved within 2 hours, major data breach, reputational risk

Legal / DPO: dpo@company.com | Escalate when: personal data breach suspected

STAKEHOLDER COMMUNICATION BY INCIDENT LEVEL:

P1:
- All-staff email via IT within 30 minutes of declaration
- Executive briefing within 1 hour
- Customer communication (if externally visible): PR and Legal approve before sending
- Status page update: https://status.company.com — updated every 30 minutes

P2:
- Affected department heads notified via email within 2 hours
- Status updates via Teams channel "IT-Announcements"
- No all-staff communication unless impact widens to P1

P3:
- Affected users notified via their ticket only
- No broadcast communication required

EXTERNAL COMMUNICATION:
All external communications (customers, press, social media) about incidents must be approved by:
1. Legal team
2. PR/Comms team
3. CTO or CEO

Do NOT post on social media or communicate with customers directly about incidents without approval.

INCIDENT BRIDGE DETAILS:
Teams channel: "P1-Incidents" — auto-created when a P1 ticket is raised
Dial-in bridge: 0800 XXX 5001 (no PIN required during active P1)
Bridge moderator: Incident Commander assigned at start of incident
    """,
    },

    # ══════════════════════════════════════════
    # 📊  MONITORING & OPERATIONS RUNBOOKS
    # ══════════════════════════════════════════

    {
        "title": "Server Down and Application Outage Runbook",
        "category": "Security",
        "tags": ["server down", "outage", "runbook", "application down", "restart", "health check"],
        "content": """
Server Down and Application Outage Runbook

STEP 1 — VERIFY THE OUTAGE:
Before declaring an incident, confirm the service is actually down:
- Check the monitoring dashboard: https://monitoring.company.internal
- Try accessing the service from a different device and network
- Check if other users are affected (post in Teams: IT-Support channel)
- Check the status page: https://status.company.com for known issues

STEP 2 — CHECK MONITORING ALERTS:
Log in to the monitoring system and check:
- Is the server responding to health checks?
- What are the CPU, memory, and disk metrics showing?
- Are there recent deployment or config changes in the audit log?
- Check CloudWatch Alarms (AWS) or Azure Monitor for correlated alerts

STEP 3 — GATHER INFORMATION:
Before taking action, document:
- Time the issue started (check logs for exact time)
- What changed recently (deployments, config changes, infrastructure changes)
- Error messages from application logs
- Number of users/services affected

STEP 4 — INITIAL REMEDIATION STEPS:
Try in this order:
1. Restart the application service (not the full server)
   Linux: sudo systemctl restart [service-name]
   Windows: Services.msc > find service > Restart
2. If service restart doesn't help: restart the server (only if approved by IC)
3. If multiple servers: check the load balancer — remove unhealthy instances
4. If database related: check DB connectivity from the app server

STEP 5 — ROLLBACK (if caused by deployment):
Check the deployment history in your CI/CD system (GitHub Actions, Jenkins, Azure DevOps)
Identify the last good deployment
Trigger rollback: most pipelines have a "Rollback" button or re-deploy the previous version tag

STEP 6 — VERIFY RECOVERY:
- Confirm health checks are passing
- Test the service manually
- Check error rates have returned to baseline in monitoring
- Confirm with users that service is restored

STEP 7 — POST-INCIDENT:
Raise an RCA ticket within 24 hours (P1) or 72 hours (P2).
Document: timeline, root cause, resolution, preventive actions.
    """,
    },

    {
        "title": "CPU, Memory and Disk Space Runbooks",
        "category": "Security",
        "tags": ["cpu", "memory", "disk", "runbook", "high usage", "disk full", "performance"],
        "content": """
CPU, Memory and Disk Space Operational Runbooks

═══ HIGH CPU USAGE RUNBOOK ═══

ALERT THRESHOLD: CPU > 80% for 5+ minutes

INVESTIGATION:
Linux: top -c or htop — identify the process consuming most CPU
Windows: Task Manager > CPU column > sort descending

COMMON CAUSES AND FIXES:
- Runaway application process: if safe to do so, restart the application service
- Scheduled job (backup, antivirus scan): check cron/task scheduler — reschedule to off-peak
- Infinite loop in application code: check application logs for repeated error messages — notify dev team
- High web traffic: check load balancer — scale out if needed (add more instances)
- Database: slow queries consuming CPU — check pg_stat_activity or MySQL processlist, kill long-running queries

ESCALATE IF: CPU stays above 90% for 15+ minutes and no clear cause found.

═══ HIGH MEMORY USAGE RUNBOOK ═══

ALERT THRESHOLD: Memory > 85% for 10+ minutes

INVESTIGATION:
Linux: free -h and ps aux --sort=-%mem | head -20
Windows: Task Manager > Memory column

COMMON CAUSES AND FIXES:
- Memory leak in application: restart the application service to free memory — notify dev team to investigate
- Too many processes: check if too many instances are running
- Swap usage high: check Linux: swapon -s — if swap is being heavily used, the server needs more RAM

ESCALATE IF: memory hits 95% — risk of OOM (Out of Memory) kill.

═══ DISK SPACE FULL RUNBOOK ═══

ALERT THRESHOLD: Disk > 80% full

IMMEDIATE INVESTIGATION:
Linux: df -h (see all mounts) then du -sh /var/log/* | sort -rh | head (find large directories)
Windows: File Explorer > right-click drive > Properties

COMMON FIXES IN ORDER:
1. Clear log files older than 30 days: find /var/log -name "*.log" -mtime +30 -delete
2. Clear application temp files and caches
3. Clear old Docker images: docker system prune -f (if Docker is in use)
4. Archive and move old data to S3/cold storage
5. Request disk expansion via infrastructure ticket (takes 30–60 minutes for cloud volumes)

CRITICAL (disk >95%): this will cause application crashes. Escalate to P1 immediately and take immediate action to free space.
    """,
    },

    # ══════════════════════════════════════════
    # 👥  HR & EMPLOYEE SERVICES
    # ══════════════════════════════════════════

    {
        "title": "Leave Policy — Annual, Sick and Parental Leave",
        "category": "HR",
        "tags": ["leave", "annual leave", "sick leave", "holiday", "maternity", "paternity"],
        "content": """
Leave Policy — Full Guide

ANNUAL LEAVE:
Entitlement: 25 days per year (pro-rated for joiners and part-time employees)
Carry-over: maximum 5 days to the following year, must be used by 31 March
Booking: HR self-service portal — https://hr-portal.company.com
Notice required: minimum 2× the duration of leave requested
Approval: direct manager must approve all requests

BANK HOLIDAYS:
All UK bank holidays are in addition to your 25 days.
If you must work a bank holiday (operational requirement), you receive a day in lieu to use within 6 months.

SICK LEAVE:
Up to 10 days paid per year with a self-certification form.
Beyond 10 days: a doctor's certificate/fit note required.
Report absence: contact your manager by 9am on day 1. Update the HR portal.
Return to work: complete a self-certification form in the HR portal on your first day back.
Repeated short-term absence (3+ occurrences in 6 months) may trigger a supportive back-to-work conversation.

COMPASSIONATE / BEREAVEMENT LEAVE:
Immediate family (spouse, child, parent, sibling, grandparent): up to 5 days paid
Extended family (aunts, uncles, cousins): up to 3 days paid
Notify your manager and HR as soon as possible.

MATERNITY LEAVE:
Duration: up to 52 weeks (26 Ordinary + 26 Additional Maternity Leave)
Pay: first 16 weeks at full pay; weeks 17–39 at Statutory Maternity Pay (SMP); weeks 40–52 unpaid
Must notify HR at least 15 weeks before due date with a MATB1 form.

PATERNITY LEAVE:
Duration: 2 weeks paid from the date of birth or adoption placement.
Must notify HR at least 15 weeks before expected due date.

SHARED PARENTAL LEAVE (SPL):
Available after maternity/adoption leave. Parents can share up to 50 weeks of leave.
Contact HR to discuss your options.

UNPAID LEAVE:
Requests beyond standard entitlement require manager and HR Director approval.
Maximum: 4 weeks per rolling 12-month period.
    """,
    },

    {
        "title": "Employee Onboarding Guide",
        "category": "Access",
        "tags": ["onboarding", "new employee", "day 1", "setup", "accounts", "first day"],
        "content": """
Employee Onboarding Guide

BEFORE DAY 1 (HR will complete):
- Company email account created
- Microsoft 365 licence assigned
- Active Directory account set up
- Laptop ordered and pre-imaged
- Slack and Jira accounts provisioned
- Building access badge prepared

DAY 1 — WHAT TO DO FIRST:
1. Visit the IT Help Desk to collect your laptop and badge
2. Log in with your temporary password — you will be prompted to change it immediately
3. Set up MFA: https://aka.ms/mfasetup — use Microsoft Authenticator app
4. Connect to CORP-WIFI using your company email and new password
5. Install and connect Cisco AnyConnect VPN (download from Company Portal)
6. Set up Outlook — your email profile should auto-configure
7. Join Teams and accept invites to your team's channels
8. Log in to HR portal (https://hr-portal.company.com) and update your personal details

FIRST WEEK CHECKLIST:
- Complete Security Awareness Training (link sent by email — mandatory within 7 days)
- Complete Health & Safety induction (online — link in welcome email)
- Set up 1Password (company password manager): invite sent to your email
- Request role-specific access (your manager will submit this via IT portal)
- Meet your IT buddy (assigned by IT for first 30 days — they help with tech questions)
- Join your department's shared drives and SharePoint sites

EQUIPMENT YOU WILL RECEIVE:
Standard: laptop, mouse, keyboard, headset
Developers: additionally a 27" monitor and docking station
Request additional equipment via IT portal after day 1.

USEFUL LINKS:
- IT Help Desk: ext. 5000 | it-helpdesk@company.com
- HR Portal: https://hr-portal.company.com
- IT Portal: http://it-portal.internal
- Company Intranet: https://intranet.company.com
- Confluence Wiki: https://company.atlassian.net/wiki

WHO TO CONTACT FOR WHAT:
IT issues → IT Help Desk (ext. 5000)
HR questions → HR Team (hr@company.com, ext. 5100)
Payroll questions → Payroll (payroll@company.com)
Building access → Facilities (facilities@company.com, ext. 5200)
    """,
    },

    {
        "title": "Employee Offboarding Checklist",
        "category": "Access",
        "tags": ["offboarding", "leaving", "resignation", "exit", "equipment return", "account closure"],
        "content": """
Employee Offboarding Checklist

FOR MANAGERS — WHEN AN EMPLOYEE GIVES NOTICE:
1. Notify HR immediately — do not wait until the last day
2. Submit an "Offboarding Request" via the IT portal with the employee's last day
3. Agree on data handover — what files/emails need to be retained and transferred
4. Arrange equipment collection on the last day
5. IT auto-revokes all access within 1 hour of end of business on the last day

FOR EMPLOYEES — BEFORE YOUR LAST DAY:
- Back up any personal files from your laptop to a personal device (remove before return)
- Do NOT take company data (customer lists, source code, documents) — this is a legal violation
- Transfer any work-in-progress to your team — update Jira tickets, document ongoing work in Confluence
- Remove personal accounts from the device (browser profiles, personal email) before returning
- Return all equipment: laptop, charger, badge, hardware tokens, any other company property

ACCOUNTS CLOSED ON LAST DAY:
Active Directory account, company email, VPN access, Slack, Jira, Confluence, GitHub, AWS/Azure access, all SaaS applications, building access badge.

EMAIL FORWARDING:
Your email account is disabled — not forwarded — on your last day.
Discuss with your manager if an auto-reply is needed (e.g. "This person has left the company. For assistance, contact manager@company.com").
Managers can request read-only access to the former employee's mailbox for 30 days via IT ticket.

DATA RETENTION:
Business emails and documents are retained for 7 years per data retention policy.
Personal data is deleted immediately upon offboarding.

CONTRACTOR OFFBOARDING:
Contractor accounts auto-disable on the contract end date.
Early termination: submit an IT offboarding ticket immediately — accounts are disabled within 2 hours.

REFERENCE REQUESTS:
HR handles all reference requests. Do not ask colleagues to provide personal references on company letterhead.
    """,
    },

    {
        "title": "Payroll FAQ and Expense Claims",
        "category": "Finance",
        "tags": ["payroll", "salary", "expenses", "reimbursement", "payslip", "tax"],
        "content": """
Payroll FAQ and Expense Claims

PAYROLL:
Pay date: 28th of each month (or last working day before if 28th falls on weekend/holiday)
Payslips: available electronically in the HR portal on the 25th
Pay queries: payroll@company.com — allow 2 business days for response
Emergency payments: not available — all payments are made in the monthly payroll run

COMMON PAYROLL QUESTIONS:
Q: My pay is wrong this month.
A: Email payroll@company.com with your name, employee ID, and what you believe is incorrect. Corrections are made in the next payroll run. Large errors can be corrected sooner — flag urgency in your email.

Q: How do I update my bank details?
A: Log in to the HR portal > Personal Details > Banking > Update. Changes must be made by the 15th to take effect in the same month's payroll.

Q: I haven't received my payslip.
A: Log in to https://hr-portal.company.com > My Payslips. If the portal shows nothing, email payroll@company.com.

Q: What is my tax code?
A: Check your payslip — tax code is shown in the deductions section. For queries about your tax code, contact HMRC directly or email payroll@company.com.

EXPENSE CLAIMS:
Portal: https://expenses.company.com
Deadline: submit within 30 days of the expense being incurred
Payment: approved expenses paid in the next payroll run

HOW TO SUBMIT:
1. Log in to the expense portal
2. Create a new claim > add expense items
3. Attach receipts (photo or scan) for all items over £10
4. Submit — your manager receives an approval request
5. Manager approves within 5 business days
6. Finance processes in next payroll run

EXPENSE LIMITS:
Meals: £30/day domestic, £50/day international
Hotel: £150/night domestic, £200/night international (prior approval for above this)
Flights: economy class domestic/EU; business class for flights over 7 hours (manager pre-approval)
Taxi: use public transport where practical — reasonable costs reimbursed with receipt

NON-REIMBURSABLE:
Alcohol (unless pre-approved client entertainment), personal items, parking fines, upgrades not pre-approved.
    """,
    },

    # ══════════════════════════════════════════
    # 🔄  CHANGE MANAGEMENT
    # ══════════════════════════════════════════

    {
        "title": "Change Request and Deployment Process",
        "category": "Software",
        "tags": ["change request", "deployment", "cab", "release", "change management", "rollback"],
        "content": """
Change Request and Deployment Process

CHANGE TYPES:
- Standard Change: pre-approved, low risk, routine (e.g. SSL cert renewal, minor config update). No CAB required.
- Normal Change: requires planning and CAB approval (e.g. new feature deployment, infrastructure change).
- Emergency Change: urgent fix for P1 incident. Fast-tracked — CAB approval via email/Teams within 2 hours.

RAISING A CHANGE REQUEST:
1. Go to the IT portal > Change Management > New Change Request
2. Fill in: Title, Description, Risk Assessment, Rollback Plan, Test Plan, Affected Systems, Maintenance Window
3. Assign to your team and set the proposed implementation date
4. Submit for manager approval > then CAB review

CAB (CHANGE ADVISORY BOARD):
Meets: every Thursday at 2pm
Attendees: IT Director, Senior Engineers, Business Representatives
Reviews all Normal Changes planned for the following week
Emergency changes reviewed same-day via Teams channel "CAB-Emergency"

DEPLOYMENT PROCEDURE:
1. CAB approval confirmed and documented in the change ticket
2. Notify affected users via IT-Announcements Teams channel at least 24 hours before (48 hours for major changes)
3. Perform deployment in maintenance window (standard: Saturday 10pm–2am)
4. Run smoke tests immediately after deployment
5. Monitor error rates and performance for 30 minutes post-deployment
6. Close the change ticket with outcome (Success / Success with issues / Failed + rollback)

ROLLBACK PROCEDURE:
Rollback must be defined BEFORE any deployment.
If deployment fails or causes unexpected issues:
1. Do not wait — initiate rollback immediately
2. Re-deploy the previous known-good version via CI/CD pipeline
3. Confirm service is restored via health checks
4. Update the change ticket with what happened
5. Notify stakeholders of the rollback

DEPLOYMENT FREEZE:
No production deployments during: last week of financial quarter, major company events, December 20–January 3.
Emergency changes only — require CTO approval.
    """,
    },

    # ══════════════════════════════════════════
    # 📚  SOPs & RUNBOOKS
    # ══════════════════════════════════════════

    {
        "title": "New Employee Laptop Provisioning SOP",
        "category": "Hardware",
        "tags": ["laptop provisioning", "new hire", "sop", "imaging", "setup", "device"],
        "content": """
New Employee Laptop Provisioning SOP

THIS SOP IS FOR: IT team members provisioning laptops for new employees.

TIMELINE:
Start provisioning 3 business days before the employee's start date.
Aim to have the device ready 1 day before start date for last-minute issues.

STEP 1 — ORDER THE DEVICE (if not in stock):
Check IT asset inventory first — IT portal > Assets > Available.
If not in stock, raise a hardware procurement request immediately — delivery takes 3–5 business days.
Device spec depends on role (specified in the approved headcount form from HR):
- Standard employee: Dell Latitude 14" or MacBook Air M2
- Developer: Dell XPS 15" or MacBook Pro 14" M3
- Designer: MacBook Pro 14" or 16" M3

STEP 2 — IMAGE THE DEVICE:
Windows: boot from network (PXE) or USB > select the appropriate image (Standard User or Developer)
Imaging takes approximately 45 minutes. Monitor for errors.
Mac: connect to Apple Business Manager > assign device to Jamf > device auto-enrolls on first boot

STEP 3 — CONFIGURE VIA MDM:
Windows: Intune auto-configures after first sign-in with company credentials.
Ensure the following policies apply: BitLocker encryption, antivirus (Defender), Windows Update managed, Company Portal installed.
Mac: Jamf pushes profiles, installs Cisco AnyConnect, CrowdStrike, and company certificates.

STEP 4 — SOFTWARE INSTALLATION:
Standard apps are installed via MDM automatically.
Additional apps per role: manually install from the approved software list or add to the user's MDM profile.
Test all critical apps before handoff.

STEP 5 — ACCOUNT SETUP:
Confirm in Active Directory: user account active, correct group memberships applied.
Confirm email account active in Microsoft 365 admin portal.
Set a temporary password and record it — hand to user on day 1.

STEP 6 — HANDOFF:
Prepare a "New Starter Pack" with: device, charger, peripherals, temp password slip.
Walk the user through first login, password change, and MFA setup on day 1.
Add the user to IT buddy list and assign them an IT buddy.

STEP 7 — ASSET TAGGING:
Attach asset tag sticker to device.
Record in IT asset management system: asset tag, serial number, make/model, assigned user, handoff date.
    """,
    },

    {
        "title": "Disaster Recovery Procedure",
        "category": "Cloud",
        "tags": ["disaster recovery", "dr", "rto", "rpo", "failover", "backup", "business continuity"],
        "content": """
Disaster Recovery Procedure

OVERVIEW:
This procedure covers full disaster recovery scenarios — complete loss of primary data centre or cloud region.
For individual server or application issues, see the "Server Down Runbook."

RTO (Recovery Time Objective): 8 hours — systems must be operational within 8 hours
RPO (Recovery Point Objective): 1 hour — maximum 1 hour of data loss acceptable

DISASTER SCENARIOS COVERED:
- Complete loss of primary AWS region
- Primary data centre fire, flood, or power failure
- Ransomware affecting all primary systems
- Critical infrastructure provider outage

DR DECLARATION:
Only the CTO or IT Director can declare a full DR event.
Criteria: primary systems unavailable and no recovery expected within 4 hours.

PHASE 1 — DECLARATION AND MOBILISATION (0–30 min):
1. CTO/IT Director declares DR event
2. All IT staff notified via emergency SMS blast (automated from monitoring system)
3. DR incident bridge opened: Teams channel "DR-Activation" | Dial-in: 0800 XXX 5002
4. Assign DR roles: DR Commander, Communications Lead, Infrastructure Lead, Application Lead
5. Notify executive team and legal

PHASE 2 — INFRASTRUCTURE FAILOVER (30 min–2 hours):
1. Activate DR environment in secondary AWS region (eu-west-2 → eu-west-1)
2. Databases: promote read replicas in DR region to primary
3. DNS: update Route53 records to point to DR environment (TTL already set to 60 seconds)
4. Validate DR environment health checks
5. Confirm data integrity — check last backup timestamp

PHASE 3 — APPLICATION RESTORE (2–6 hours):
1. Restore applications in priority order (list in DR SharePoint folder: IT Ops > DR > Application Priority List)
2. Confirm each application with a smoke test before proceeding to next
3. Connect applications to promoted database replicas

PHASE 4 — USER COMMUNICATION AND CUTOVER (6–8 hours):
1. Send all-staff communication with timeline and access instructions
2. Gradually redirect user traffic to DR environment
3. Monitor for issues — rollback plan: redirect DNS back to primary if primary recovers

POST-DR:
Full incident review within 5 business days.
Update DR runbook with lessons learned.
Conduct DR drill within 60 days of a real DR event.
Annual DR drill mandatory — scheduled in Q3.
    """,
    },

    # ══════════════════════════════════════════
    # 🤖  AI-SPECIFIC — TICKETFLOW SYSTEM
    # ══════════════════════════════════════════

    {
        "title": "TicketFlow AI — Ticket Classification and Routing Rules",
        "category": "Software",
        "tags": ["ticketflow", "ai classification", "routing", "priority", "category", "auto-assign"],
        "content": """
TicketFlow AI — Classification and Routing Rules

HOW THE AI CLASSIFIES TICKETS:
Every ticket submitted goes through AI classification using the following rules:

PRIORITY LEVELS:
- Critical: complete service outage, active security breach, data loss, ransomware, payment failure, affects all users
- High: significant service degradation, security vulnerability, multiple users affected, SLA at risk
- Medium: partial service issue, single user blocked from core work, software not functioning
- Low: minor inconvenience, cosmetic issue, general question, feature request, informational

CATEGORY ROUTING:
- Security → Security Team: breach, malware, ransomware, unauthorised access, phishing confirmed, data leak
- Network → Network Team: VPN issues, DNS failures, connectivity outage, firewall, Wi-Fi infrastructure
- Email → Communications Team: Outlook, Teams, calendar, mail flow, Exchange issues
- Software → Software Team: application crashes, installs, licence issues, software requests
- Hardware → Hardware Team: laptop, printer, monitor, phone, peripheral device issues
- Cloud → Cloud Team: AWS, Azure, GCP, EC2, S3, infrastructure issues
- Database → Database Team: query issues, access requests, backup/restore, replication
- Authentication → Security Team: password, MFA, account lockout, Active Directory
- Access → IT Access Team: permission requests, provisioning, deprovisioning
- HR → HR Team: leave queries, payroll, benefits, HR portal issues
- Finance → Finance Team: expenses, reimbursement, payroll corrections, tax

RISK SCORING:
0–14: None — informational query, no action needed
15–34: Low — minor issue, route normally, SLA: 2 business days
35–59: Medium — business impact, prioritise, SLA: 8 hours
60–79: High — significant impact, escalate, SLA: 2 hours
80–100: Critical — immediate response required, SLA: 30 minutes, alert Security Team

AUTO-ASSIGNMENT LOGIC:
1. Category determines the team
2. Within the team, agent with the most relevant expertise is selected
3. Among equally qualified agents, the one with lowest current workload is chosen
4. If all agents are at >90% capacity, ticket goes to team queue and team lead is notified

SLA BREACH ALERTS:
Tickets approaching SLA breach receive automated alerts:
- 75% of SLA elapsed: email to assigned agent
- 90% of SLA elapsed: email to team lead
- 100% (SLA breached): email to IT Director, ticket flagged in dashboard

HOW TO RAISE A TICKET VIA AI CHAT:
If the AI assistant cannot resolve your issue, it will offer to raise a ticket on your behalf.
The ticket will be pre-filled with your question and conversation history.
Review the pre-filled details, confirm, and the ticket is created and routed automatically.
    """,
    },

    {
        "title": "TicketFlow AI — SLA Rules and Escalation Policy",
        "category": "Software",
        "tags": ["sla", "service level agreement", "escalation", "response time", "resolution time"],
        "content": """
TicketFlow AI — SLA Rules and Escalation Policy

SERVICE LEVEL AGREEMENTS (SLA):
SLAs define how quickly IT must respond to and resolve tickets.

BY PRIORITY:
Critical:
- First Response: 15 minutes (24/7)
- Resolution Target: 4 hours
- Escalation: IT Director at 1 hour, CTO at 2 hours

High:
- First Response: 30 minutes (business hours) | 1 hour (out of hours)
- Resolution Target: 8 hours
- Escalation: Team Lead at 4 hours, IT Director at 6 hours

Medium:
- First Response: 4 hours (business hours)
- Resolution Target: 2 business days
- Escalation: Team Lead at 1.5 days

Low:
- First Response: 8 hours (business hours)
- Resolution Target: 5 business days
- Escalation: none (standard queue)

BUSINESS HOURS:
Monday–Friday: 8am–8pm UK time
Out of hours on-call available for Critical and High priority only.
Public holidays: on-call only for Critical priority.

SLA CLOCK:
SLA clock starts when the ticket is created (not when it is picked up).
Clock pauses when: ticket is set to "Waiting for User" status (pending information from requester).
Clock resumes when: the user provides the requested information.

WHAT COUNTS AS "FIRST RESPONSE":
A meaningful response — not just an auto-acknowledgement.
Must include: confirmation of receipt, initial diagnosis or clarifying questions, expected next steps.

WHAT COUNTS AS "RESOLVED":
The service or issue is restored to normal operation and the user confirms resolution.
If user is unresponsive for 48 hours after fix is applied, ticket is auto-closed with a note.

SLA REPORTS:
SLA compliance reports available in the IT analytics dashboard.
Target: 95% of tickets resolved within SLA.
Teams below 90% compliance trigger a review with IT Director.
    """,
    },

]


# ─────────────────────────────────────────────
# SEED VIA DIRECT CHROMA CALL
# ─────────────────────────────────────────────

async def seed_direct():
    import sys, os
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from vector_store import ingest_document, get_collection_stats
    from database import SessionLocal
    from models import KnowledgeBase

    print(f"\n{'─'*60}")
    print("  TicketFlow — Knowledge Base Seeder")
    print(f"  Total documents: {len(KNOWLEDGE_BASE)}")
    print(f"{'─'*60}\n")

    total_chunks = total_vectors = 0
    db = SessionLocal()

    try:
        for i, doc in enumerate(KNOWLEDGE_BASE, 1):
            print(f"[{i:02d}/{len(KNOWLEDGE_BASE)}] {doc['title']}")

            # 1. Save to SQL DB so it shows up in the frontend Knowledge Base page
            existing = db.query(KnowledgeBase).filter(KnowledgeBase.title == doc["title"]).first()
            if not existing:
                article = KnowledgeBase(
                    title=doc["title"],
                    content=doc["content"],
                    category=doc["category"],
                    tags=doc["tags"],
                )
                db.add(article)
                db.commit()

            # 2. Ingest into ChromaDB for AI semantic search / RAG
            result = await ingest_document(
                title=doc["title"],
                content=doc["content"],
                category=doc["category"],
                tags=doc["tags"],
            )
            c = result.get("chunks", 0)
            v = result.get("vectors", 0)
            total_chunks  += c
            total_vectors += v
            print(f"          → saved to DB, {c} chunks, {v} vectors\n")
    finally:
        db.close()

    stats = await get_collection_stats()
    print(f"{'─'*60}")
    print(f"  Seeding complete!")
    print(f"  Documents ingested : {len(KNOWLEDGE_BASE)}")
    print(f"  Total chunks       : {total_chunks}")
    print(f"  Total vectors      : {total_vectors}")
    print(f"  ChromaDB total     : {stats.get('total_chunks', '?')} chunks")
    print(f"{'─'*60}\n")


# ─────────────────────────────────────────────
# SEED VIA API
# ─────────────────────────────────────────────

async def seed_via_api(base_url: str = "http://localhost:8000"):
    print(f"\n{'─'*60}")
    print(f"  TicketFlow — Knowledge Base Seeder (via API)")
    print(f"  Target: {base_url} | Documents: {len(KNOWLEDGE_BASE)}")
    print(f"{'─'*60}\n")

    async with httpx.AsyncClient(timeout=60, base_url=base_url) as client:
        for i, doc in enumerate(KNOWLEDGE_BASE, 1):
            print(f"[{i:02d}/{len(KNOWLEDGE_BASE)}] {doc['title']}")
            try:
                resp = await client.post("/api/knowledge/ingest-text", json={
                    "title": doc["title"], "content": doc["content"],
                    "category": doc["category"], "tags": doc["tags"],
                })
                resp.raise_for_status()
                data = resp.json()
                print(f"          → {data['chunks']} chunks, {data['vectors']} vectors\n")
            except Exception as e:
                print(f"          ✗ FAILED: {e}\n")

    try:
        async with httpx.AsyncClient(base_url=base_url) as client:
            stats = (await client.get("/api/knowledge/stats")).json()
            print(f"  ChromaDB total: {stats.get('total_chunks', '?')} chunks stored")
    except Exception:
        pass

    print(f"\n{'─'*60}")
    print("  Done!")
    print(f"{'─'*60}\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Seed TicketFlow knowledge base")
    parser.add_argument("--api", action="store_true", help="Seed via HTTP API")
    parser.add_argument("--url", default="http://localhost:8000", help="API base URL")
    args = parser.parse_args()

    if args.api:
        asyncio.run(seed_via_api(args.url))
    else:
        asyncio.run(seed_direct())