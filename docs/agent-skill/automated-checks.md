---
name: automated-checks
description: Run and maintain the dependency-free GitHub Actions quality checks for the AI-SISTEM static website.
version: 1.0.0
---

# Skill: Automated repository checks

## Scope

The workflow in `.github/workflows/quality-checks.yml` runs on pushes to `main`, pull requests targeting `main`, and manual dispatch. It does not change GitHub Pages publishing configuration.

## Seven workflow checks

1. **HTML structure** — checks production HTML pages for a doctype, one language-tagged root element, title, viewport metadata, balanced element nesting, and duplicate IDs.
2. **Internal links and assets** — verifies local `href` and `src` targets, directory index pages, and in-page fragments. External destinations are not fetched.
3. **CSS syntax balance** — checks stylesheet comments, quoted strings, and balanced braces, brackets, and parentheses. This is a lightweight syntax guard, not a complete CSS standards validator.
4. **Required repository structure** — checks required production and workflow files and confirms that `CNAME` contains `ai-sistem.ru`.
5. **Basic secret scan** — scans tracked text files for common private-key and credential patterns. It is a guardrail, not a guarantee that every secret type will be detected.
6. **Localization coverage and JavaScript syntax** — checks Russian strings in interface scripts and production HTML against the RU dictionary, verifies the dynamic localization mechanism, and runs `node --check` on the main interface scripts.
7. **Pull request gate** — runs after the six quality checks on pull requests and confirms the target branch is `main`.

## Local execution

Run from the repository root with Python 3:

```sh
python3 .github/scripts/check_site.py html
python3 .github/scripts/check_site.py links
python3 .github/scripts/check_site.py css
python3 .github/scripts/check_site.py structure
python3 .github/scripts/check_site.py secrets
python3 .github/scripts/check_site.py i18n
for file in scripts/i18n.js scripts/auth.js scripts/password-recovery.js scripts/landing.js scripts/menu-auth.js; do node --check "$file"; done
```

The Python checks use the standard library. The JavaScript syntax check requires Node.js; neither check adds a runtime dependency to the website.

## Limitations and branch protection

- External links, browser rendering, accessibility audits, and live deployment are not tested by this workflow.
- CSS validation checks delimiter/string/comment balance; it does not replace a full CSS parser.
- The secret scan is pattern-based and can produce false positives or miss unknown formats.
- GitHub Actions reports check results on pull requests. Making checks mandatory for merging requires a separate branch-protection/ruleset configuration; this workflow does not modify repository settings.
- A successful quality workflow does not prove that GitHub Pages has deployed successfully.
