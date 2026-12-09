---
name: ai-product-safety
description: Keep AI System product claims, AI integrations, data handling, and execution capabilities within explicitly approved scope.
version: 1.0.0
---

# Skill: AI product scope and safety

## When to use

Use when designing or implementing AI features, model/API integrations, automation, user data flows, product copy, or claims about security and capabilities.

## Product truth

- Distinguish implemented functionality from concepts, roadmap items, prototypes, and experiments.
- Do not invent model providers, supported models, pricing, quotas, latency, accuracy, or availability.
- Do not promise that AI output is correct, deterministic, or guaranteed.
- Describe material limitations and the need for human review where relevant.

## Credentials and configuration

- Never commit API keys, provider tokens, passwords, private keys, or user credentials.
- Use environment variables or an explicitly approved secrets manager for runtime configuration.
- Do not expose server-side secrets in browser JavaScript, HTML, public configuration, logs, or error messages.
- Do not add a new provider or external service without an explicit product/architecture decision.
- Document required configuration without including real secret values.

## User data and external actions

Before adding a feature that collects, stores, transmits, or processes user data, define:

- What data is collected and why.
- Where it is stored and for how long.
- Which external providers receive it.
- Who can access it.
- How deletion, access control, and failure handling work.

Before adding an AI agent that can send messages, publish content, spend money, change accounts, or modify external systems, require explicit authorization boundaries, confirmation for consequential actions, auditability, and a safe failure mode.

## Trading and financial separation

AI System's public product repository is not the trading engine. Do not add exchange credentials, order execution, strategy logic, or live trading features here unless the user explicitly defines and approves a separate integration design.

Never enable real-money execution by implication. A general request to build an AI tool is not authorization to connect financial accounts or execute transactions.

## Validation

- Check that secrets are not present in the diff.
- Verify that client-side code does not contain server credentials.
- Confirm external data flows match the approved design.
- Ensure UI copy accurately labels unavailable, experimental, and production features.
- Document limitations and human-approval points.
