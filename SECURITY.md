# Security Policy

## Reporting a vulnerability

Please do not report security vulnerabilities in public issues or discussions. Use GitHub's private vulnerability reporting feature for this repository, if available. Otherwise, contact a repository maintainer privately through GitHub.

Include the affected component, steps to reproduce, potential impact, and any suggested mitigation. Avoid including real credentials, personal data, or other sensitive information in the report.

We will review reports and follow up through the private reporting channel. Please allow maintainers time to investigate and prepare a fix before sharing vulnerability details publicly.

## Supported versions

Security fixes are currently intended for the latest version on the default branch. No other versions are formally supported.

## Protecting credentials

Keep Gemini and Supabase credentials in local environment files. Never commit `.env` files, API keys, or production secrets. If a credential is exposed, revoke or rotate it immediately.