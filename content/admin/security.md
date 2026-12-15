# Security and credentials

## Choose the right identity

| Use | Credential | Handling |
|---|---|---|
| Person using hosted MCP | Browser-authorized OAuth session | Check the company and account before consent. Disconnect a client you no longer use. |
| Local agent | Device authorization for the employee | Install the bootstrap from that deployment. Protect the private credential profile on `v2026.12.15.1` and the entire personal bundle on `v2026.12.12`. |
| Unattended runner | Dedicated workspace service credential and model provider secret | Keep both outside source control and chat. Restrict file access to the operator and runtime. |

Service credentials may have broad workspace access, including payroll. Use an individual account for day-to-day work. Check actual grants when assigning a runner.

## Before inviting a team

- Keep a trial on loopback. For shared access, terminate TLS, configure `ORYH_BASE_URL` as the public HTTPS origin and test an invitation privately.
- Change the bootstrap password. Secure logs, backups and exported bundles. In console email mode the log contains usable links.
- Review both **Team & access → Roles & permissions** and **Settings & automation → Skills**. Test what a limited user can read.
- Keep a protected [backup and recovery procedure](../manual/operations.md) for the database and separately preserve deployment configuration and secrets.

## Lost device or exposed archive

Revoke the affected key under **Settings & automation → Access credentials**. Check other copies, review activity since exposure, then reconnect a trusted device. Deleting local files leaves server credentials active. See [version-specific replacement behavior](../design/device-flow.md).

For suspected vulnerabilities, use **Security → Report a vulnerability** under the [project security policy](https://github.com/AIE-enginehub/Oryh/blob/main/SECURITY.md). Use synthetic data and remove all tokens and private URLs.
