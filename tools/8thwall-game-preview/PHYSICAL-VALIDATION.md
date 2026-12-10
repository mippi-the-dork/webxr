# Private physical AR acceptance
This is a game-only test of the original engine. Do not publish the staged distribution or use it for independent tracker research. Public redistribution approval remains separate.

## First physical test: Windows quick start
1. Install Node.js 20+ and ensure npm, tar.exe and OpenSSL are on PATH. No software is required on the phone beyond its browser.
2. Run ipconfig and identify the private IPv4 address of the Wi-Fi/Ethernet interface shared with the phone.
3. If you do not already have a trusted IP-bound TLS certificate, generate a dedicated seven-day test certificate in a new directory outside the checkout:
```powershell
node tools/8thwall-game-preview/create-private-tls.mjs "$env:TEMP\ar-test-tls" 192.168.1.10
```
Replace the example IP. Import only ca.cer on your dedicated phone and explicitly trust it using the instructions below. Do not install unknown certificates, transfer key.pem, or bypass TLS warnings. Remove test CA trust and delete the generated directory when done. The generator does not install any certificate.
4. Run the launcher below using the generated cert.pem and key.pem paths. Keep the Windows firewall restricted to your private LAN; no public tunnel or port forwarding.
5. On the phone open the printed HTTPS URL, enter the printed login, tap Start AR and grant permissions. If the camera appears and Tracking ready is shown, place the board on the floor, select three tiles, exit AR, check the camera indicator, then save the diagnostic JSON. If any step fails, save the report anyway and describe the failure. This is the initial feasibility test, not full acceptance.

## Recommended Windows launch
With Node.js, Windows tar, a trusted server certificate and its key already available, run from the checkout:
```powershell
.\tools\8thwall-game-preview\start-private-windows.ps1 -LanIP 192.168.1.10 -Certificate C:\private\cert.pem -Key C:\private\key.pem
```
Replace the example IP and paths. The script stages and checks the original engine, generates a temporary password, prints the private URL and launches the server. It attempts cleanup on exit. No firewall or certificate-store changes are made. Keep firewall access restricted to your trusted LAN, and never forward the port. If interrupted forcibly, remove the printed temporary staging directory manually. Certificate issuance/trust remains manual; no public deployment.

## Windows developer setup
From PowerShell in the checkout, with Node.js/npm and tar.exe available:
```powershell
.\tools\8thwall-game-preview\prepare-windows.ps1 -Output "$env:TEMP\private-game-preview"
```
Choose a new directory for each staging run. Use the same Node HTTPS server command below with Windows paths. Set AR_PREVIEW_PASSWORD via a local environment variable; do not commit credentials. Windows staging and manifest verification passed on Windows 2025 in run 48478619441.

## Certificate trust
Use a certificate issued by a CA you control or already trust, with the actual LAN IP in its subject alternative name. Keep the CA private key and server key on the developer computer. For a dedicated test device, import only the public CA certificate using the OS certificate settings: Android typically Settings > Security > Encryption & credentials > Install a certificate > CA certificate; iOS install the certificate profile, then Settings > General > About > Certificate Trust Settings and enable full trust for that test CA. Menu labels vary by OS. Remove the test CA after testing. Never disable TLS verification or install unknown certificates. The optional generator creates a short-lived test CA locally, deletes its signing key after issuance, and does not install trust.

## Developer setup
Use a Bash environment with Node/npm and the repository checked out. From the repository root:
```sh
bash tools/8thwall-game-preview/prepare.sh /tmp/private-game-preview
```
Choose a new output path outside the checkout. Serve that directory using an existing private HTTPS host with a certificate trusted by the phone. Restrict access to authorized testers; do not use a public tunnel or GitHub Pages. Preserve original engine files and notices. No phone app or npm installation on the phone is needed. A local authenticated HTTPS server is available in serve-private.mjs. Hosting is not provisioned automatically.

### Private LAN option
Use a certificate whose SAN matches the private host address and whose issuer is trusted by the phone. Do not bypass certificate warnings. Set a unique password (16+ characters) in the AR_PREVIEW_PASSWORD environment variable on the host, then run:
```sh
node tools/8thwall-game-preview/serve-private.mjs /tmp/private-game-preview /path/to/cert.pem /path/to/key.pem 192.168.1.10 8443
```
Replace the example IP with your actual private LAN interface. Restrict the port to your trusted local network in the host firewall; no router port forwarding or public tunnel. On the phone use https://YOUR-LAN-IP:8443, username tester and your password. Stop the process when done. Keep the key and password outside the checkout. Certificate provisioning and trust remain manual developer setup, not a player requirement.

## First device session
1. Open the private URL in Android Chrome or iOS Safari. Record device/browser/OS and orientation.
2. Tap Start AR; grant camera/motion access. Record status and whether live rear-camera imagery appears.
3. In a textured, well-lit room, slowly aim toward the floor. Record time from granted permissions to placement readiness; target 3 s with sufficient features.
4. Place board on estimated ground plane; measure 197 mm width using a physical ruler (target error <=10 mm). This is not a tabletop detector.
5. Tap distinct tiles; confirm score increments once per tile. Observe stationary drift over 30 s (<=10 mm); quantitative jitter needs a separate measurement method, not visual estimation.
6. Interrupt tracking, verify interactions blocked and alignment confirmation required before continuing. Record recovery time (target <=2 s when recoverable).
7. Exit AR; confirm camera indicator clears. Use Retry AR and repeat ten times; if retry fails, use Reload AR engine to preserve selected tiles while creating a fresh page. Same-page engine reuse remains experimental; the prior CI retry failed because engine scale configuration was repeated. The fix configures once per page. Record whether retries succeed without reload.
8. Cancel during startup. Interactions must immediately disable; the application waits for the engine startup outcome before requesting stop. If no outcome arrives before the 20-second startup deadline, it reloads the page to abandon the pending session and attempts to preserve the board. Verify camera indicator clears. Deny camera access and repeat; record clear failure and disabled interaction. Test backgrounding and orientation changes separately.
9. If stable, try ten minutes of play. Record the diagnostic callback cadence and independently observe rendering; target >=30 rendered FPS. Callback cadence is not display FPS. Do not mark unmeasured metrics passed.
10. Remove staged files when testing ends according to applicable license obligations.

## Conventional fallback
Choose Play without AR while the engine is loading, idle or ended. Select tiles on the regular 2D board; repeated taps do not increase score. Start AR hides the regular board; exiting AR allows it again. Reload AR engine explicitly preserves selected tiles through session storage (no tracking state). This is a prototype, not yet integrated with either game.

## Diagnostic report
Open Test diagnostics and tap Copy report or Save report after a session or failure. Paste the JSON alongside the physical observations below. It contains application state, camera status callbacks, elapsed startup timing and bounded event history, not camera imagery, sensor streams, device IDs or engine internals. Startup timing starts at the Start AR gesture, so it includes permission interaction and is not the post-permission acceptance metric. The report includes update callback count, mean cadence, approximate p95 interval (1 ms buckets capped at 500+), longest interval, intervals over 33.33 ms, application readiness duration and interruptions. These are application-observed timing metrics, not display FPS, sensor timestamps or physical tracking accuracy. Terminal shutdown can close a readiness interval; use completed recovery durations for recovery acceptance. The report does not certify camera release, tracking accuracy or physical performance.

## Report
Device / OS / browser:
Camera acquisition and release:
Floor placement and measured width:
Acquisition/recovery times:
30 s drift / measured jitter:
Interaction / confirmation:
Ten start-exit cycles:
Permission denial / background / orientation:
Frame timing / endurance:
Errors and observations:
Unmeasured or blocked requirements:
