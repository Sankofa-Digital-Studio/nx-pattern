# NxPattern · municipal assurance pilot

Start with `npm ci`, `npm run build`, `npm test`, then `npm start`. Use Node 22 or later. Open http://127.0.0.1:4173/ and choose **Start guided review**. The original presenter menu and persona controls remain available. Ward Brief is the historical reference page. Guided decisions live in the current tab. Download the record before reloading.

## Demonstration boundary

This is a simulation. Use fictional entries. BS5 is a planned target, with completion unknown. Legacy telemetry, candidate profiles, financial transactions, messaging, geolocation, scoring and signatures are demonstrations only. Do not rely on them as evidence, publish them as municipal findings or accept money through them. No live municipal or electoral services are connected. Example prices exclude applicable VAT and require validation.

## Operating sequence

1. Agree who owns the problem and who will check the sources.
2. Confirm the Matjhabeng BS5 target and ask Infrastructure for the applicable version, dated reports and certificate.
3. Compare the fictional drainage claim to its limited evidence. Log disagreement separately.
4. Review proposed spending, record a practice observation and discuss the six-slide case.
5. Review direct contributions and the separate development budget. Check evidence, permissions and funding. Export the recommendation.
6. Run Tshwane as a comparative governance study. Keep political preferences out of service records.

## Release and recovery

Use a non-production branch preview. Verify 390px and 1440px screen widths, keyboard navigation, the exported record, the original Ward Brief filters and offline reload after first installation. The service worker caches a versioned allowlist of public assets only. External images and municipal sources require connectivity. Close all tabs and reopen for a waiting release. If a release fails, redeploy the last verified build, close old clients and check the offline version. Never purge saved notices as part of an upgrade.

The server serves public files only. Keep secrets outside public/. Never cache private records or API responses. No external data entry should be enabled before independent authorisation, retention, restore and cross-organisation access tests pass. Commercial hosting requires separate approval.

## Credits

Original supplied PoliticiBru interface. Guided step semantics reference the [Sankofa component library](https://sankofa-visual-template-library.vercel.app/) revision e0f2e01. Third-party libraries and fonts are rebuilt from the lockfile. See THIRD_PARTY.md.


## Read-only database

The preview branch reads GET /api/target using NX_READ_URL, a sensitive branch-specific secret. The role nx_preview has SELECT on a single BS5 view. Provision it separately with a generated credential before applying db/001.sql to an empty database. There is no intake API. Review events are deny-by-default with row security forced. Do not grant the preview role table access. No voter or resident records belong in this environment.

Recovery rehearsal before intake: restore a Neon branch to a prior timestamp within its retained window. Validate the BS5 target and access restrictions with a new restricted credential. Change the preview secret and redeploy only after comparison. Test rollback to the previous branch and revoke stale credentials. Never copy production personal records to preview.

## Authenticated local pilot

On the provisioned Windows account use PowerShell 7 and run ./Start-Pilot.ps1. Open http://127.0.0.1:4188/ and select Stakeholder sign in. Use ./Get-PilotAccess.ps1 -Role submitter (or reviewer, approver, observer) to copy the corresponding password. Clear the clipboard after use. Use separate profiles or sign out between roles. Credentials are encrypted for this Windows account under LocalAppData/NxPatternPilot, outside the repository. These are simulated stakeholder roles held by one operator, not independent human identities.

One private BS5 exercise is available per organisation. Work through scope, brief, baseline, assignment and evidence as submitter. Capture a reference, date, count and evidence text. Reviewers may return it with a reason. Resubmit to preserve the old version. Use approver for funding conditions, business case and costs, and submitter or reviewer for community feedback. A reviewer verifies the evidence and a third account approves or rejects. Rejection permits a revised submission. Observers may read the workspace and download the JSON log. Approval is terminal for that case. Never use personal data or confidential records.

The legacy presentation persona is separate from server identity. Private data is online only. Save operations append revisions on Neon. Refresh if another role made changes, copying your draft first. Close hides the panel. Sign out revokes the session. Public count and payment authority never change.

The runtime uses NX_WORKFLOW_URL for the nx_workflow login. Provision this separately from the read-only public link. Apply db/002.sql once after provisioning the role. Do not expose connection strings to the browser. The API sets a transaction-local organisation, serialises writes and checks revision and role. The database login is a trusted service principal. Audit rows have no update or delete grant. No public registration, attachments, production identity provider, recovery by email or live municipal intake are enabled.
