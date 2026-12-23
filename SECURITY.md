# Security Policy

## Supported Version

WebStudio is a single-version project. The current state of the `main` branch is the only supported version.

## Reporting a Vulnerability

If you discover a security vulnerability in this project, please report it responsibly.

**Do not open a public GitHub issue for security vulnerabilities.** Public disclosure of an unpatched vulnerability puts all users at risk.

### How to Report

Use GitHub's private vulnerability reporting feature:

1. Go to the repository on GitHub.
2. Click the **Security** tab.
3. Click **Report a vulnerability**.
4. Fill in the details of the vulnerability.

GitHub will route your report directly to the repository maintainers without public disclosure.

### What to Include in Your Report

A useful report includes:

- A clear description of the vulnerability.
- The file(s), function(s), or endpoint(s) affected.
- Steps to reproduce the issue, including any inputs or conditions required.
- The potential impact — what could an attacker accomplish?
- Any proof-of-concept code or screenshots, if available.

**Do not include live exploit payloads or instructions sufficient to attack systems you do not own.**

### What Happens Next

After receiving your report:

- The maintainer will acknowledge receipt as soon as practicable.
- The severity will be assessed and a fix timeline communicated.
- A fix will be developed and tested privately.
- A patched release will be deployed.
- Credit will be given to the reporter in the release notes unless you prefer anonymity.

## Scope

This project is a **frontend-only design showcase**. It has no user authentication, no database, no payment processing, and no personal data collection. The only server-side component is a single API availability check (`GET /api/health`).

Vulnerabilities of interest include:

- Cross-site scripting (XSS) in any rendered content
- Sensitive data exposure in API responses
- Supply-chain vulnerabilities in dependencies
- Security header misconfigurations on the production deployment

Out of scope (this project does not implement these surfaces):

- Authentication or session management
- SQL injection or database attacks
- Payment or financial data

## Dependency Vulnerabilities

If the vulnerability is in a third-party dependency (npm package), please also report it to the upstream package maintainer. You may still report it here so we can update or mitigate the dependency.
