---
name: github-pages-domain
description: Diagnose and verify GitHub Pages deployment, custom-domain, DNS, and HTTPS states independently.
version: 1.0.0
---

# Skill: GitHub Pages and custom domains

## When to use

Use when investigating publishing failures, custom-domain configuration, DNS records, HTTPS availability, or deployment status for `ai-sistem.ru`.

## Important distinction

These are separate states and must be checked separately:

1. A commit exists on the publishing branch.
2. GitHub Pages build/deployment completed.
3. The custom domain is configured in repository settings.
4. DNS records point to the intended hosting provider.
5. GitHub's DNS/custom-domain check passes.
6. HTTPS certificate provisioning completes.
7. HTTPS enforcement is enabled.
8. The public website responds correctly.

Success at one stage does not prove success at the next.

## Procedure

1. Read the current `CNAME` file. Do not assume its contents.
2. Inspect GitHub Pages settings and the latest deployment/build result.
3. Inspect DNS records at the authoritative DNS provider.
4. For an apex GitHub Pages domain, compare records against GitHub's current official documentation. Do not rely on remembered IP addresses if the official guidance may have changed.
5. Check whether a `www` hostname is required by the task. Do not add it automatically.
6. Query public DNS using an independent resolver when available.
7. Test HTTP and HTTPS separately.
8. Check certificate status and GitHub's HTTPS enforcement control.
9. Record the time and exact evidence for each check.

## Change-control requirements

- Never change nameservers, delete records, proxy records, or replace DNS values without identifying the current state and the expected target.
- Obtain explicit user approval before changing DNS or hosting settings.
- Preserve unrelated MX, TXT, CAA, and service records.
- Do not enable Cloudflare proxying for GitHub Pages records as an arbitrary troubleshooting step.
- Do not claim HTTPS is active unless a valid HTTPS request succeeds and the certificate is valid.
- A tool error, timeout, or internal error is an inconclusive check, not proof of an outage.

## Completion report

Report each state as **confirmed**, **not confirmed**, or **not checked**. Include the evidence source and avoid a single vague status such as “domain connected” when only part of the chain is verified.
