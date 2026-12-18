![Work in progress](https://img.shields.io/badge/status-Work%20In%20Progress-8A2BE2)
![GitHub tag (latest SemVer)](https://img.shields.io/github/v/tag/cybergarage/orbit)
[![npm package](https://img.shields.io/npm/v/@cybergarage/orbit?logo=npm)](https://www.npmjs.com/package/@cybergarage/orbit)
[![Build Status](https://github.com/cybergarage/orbit/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/cybergarage/orbit/actions/workflows/test.yml)

<img src="docs/branding/img/orbit-logo-navy-blue-readme.png" alt="Orbit logo: an orbital O with a central dot and a satellite dot, beside the Orbit wordmark" width="360">

Related projects: [Orbit App](https://github.com/cybergarage/orbit-app) · [Orbit Nest](https://github.com/cybergarage/orbit-nest).

Orbit is a TypeScript agent framework for building agent applications. It
provides model and tool execution, persistent conversations, and Run lifecycle
management for desktop agents, messaging agents, and automated workflows.
The included `orbit` CLI and local web GUI use the same reusable framework.

Orbit means “orbit.” Just as a satellite fulfills its role along an orbit,
agents move work forward in line with people's goals. The name expresses the
idea of creating that path. See the [logo and name](docs/branding/style/README.md) for
the selected artwork and the original Japanese wording.

**0.9 is an evolving application-development release.** Orbit supplies the runtime;
your application supplies channel integrations, scheduling, memory policy,
authentication and notification delivery. See [capabilities and boundaries](docs/building-agents.md).

## Kindle editions

*AI Agent Design and Implementation* uses Orbit to explain how LLM-based agents work, drawing on research, standards, and open-source implementations.

<table>
  <tr>
    <td width="50%" align="center">
      <a href="https://www.amazon.com/dp/B0HPZ8HP32"><img src="docs/images/books/ai-agent-design-en.png" alt="Cover of AI Agent Design and Implementation, English edition" width="280"></a>
    </td>
    <td width="50%" align="center">
      <a href="https://www.amazon.co.jp/dp/B0HPZ4YRJS"><img src="docs/images/books/ai-agent-design-ja.png" alt="Cover of AI Agent Design and Implementation, Japanese edition" width="280"></a>
    </td>
  </tr>
  <tr>
    <td align="center"><strong>AI Agent Design and Implementation</strong><br><a href="https://www.amazon.com/dp/B0HPZ8HP32">View the English edition on Amazon.com</a></td>
    <td align="center"><strong>AIエージェントの設計と実装</strong><br><a href="https://www.amazon.co.jp/dp/B0HPZ4YRJS">View the Japanese edition on Amazon.co.jp</a></td>
  </tr>
</table>

## Install

Requires Node.js **20.19 or newer** and npm. The library uses native ESM and runs
in a trusted Node.js process, not a browser renderer.

Version 0.9.0 adds durable scheduled work, Windows storage compatibility and an
optional Apple text provider. See the [changelog](CHANGELOG.md) for additions
and upgrade notes. To use the source checkout, follow
[Development](docs/development.md).

Version **0.9.3** is the stable [GitHub release](https://github.com/cybergarage/orbit/releases/tag/v0.9.3)
and [npm package](https://www.npmjs.com/package/@cybergarage/orbit/v/0.9.3). It
includes the shared scoped initialization APIs and CLI/embedded-GUI workflows.
See [Initialization](docs/initialization.md) for the maintenance contract.

This source prepares **0.9.4-next.3**, an opt-in prerelease for testing the Core
dependency in Orbit App. Its intended npm channel is `next`, not `latest`.
Before publishing, validate the local tarball with `npm run test:package`.
The installation commands below continue to use stable 0.9.3.

As an application dependency:

```sh
npm install --save-exact @cybergarage/orbit@0.9.3
```

Or as a command-line application:

```sh
npm install --global @cybergarage/orbit@0.9.3
orbit --help
```

## Build your first agent

Start with the [persistent agent example](examples/agent/README.md).
It runs against the npm package, includes an API-key-free demo, and demonstrates:

- creating, saving and resuming conversations;
- starting a Run and waiting for its actual result;
- presenting operation previews and replying to approvals;
- requesting cancellation and closing owned resources;
- switching from a deterministic demo adapter to a real model.

For an existing application, use `OrbitApplicationService` as the main
integration boundary and import it from `@cybergarage/orbit`. Follow the
example's setup and lifetime handling: persistent storage must be initialized,
Run admission is not completion, and the host must handle approvals and close
its resources after execution settles.

Use the [application guide](docs/building-agents.md) for conversation routing,
request deduplication, reconnects, background triggers and extension points.
Use [GUI Integration](docs/gui-integration.md) for the service and event APIs.

## Try the CLI and local GUI

Configure a tool-capable model through [workspace settings](docs/settings.md),
or select your provider/model explicitly. For example, set `OPENAI_API_KEY`
through your environment, then replace `YOUR_MODEL` with an available model:

```sh
orbit exec --provider openai --model YOUR_MODEL --openai-api-key-env OPENAI_API_KEY "Describe this workspace"
```

`exec` uses an ephemeral Session. Persistent interactive and GUI sessions first
need storage initialization. On a fresh installation, with all Orbit writers
stopped, restarters disabled and exclusive control of the storage:

```sh
orbit storage initialize --writers-stopped --restarters-disabled --exclusive-storage-control
orbit gui --provider openai --model YOUR_MODEL --openai-api-key-env OPENAI_API_KEY
```

Open the exact loopback URL printed by `orbit gui`; it includes a startup token.
For existing or interrupted storage, follow [Session Storage](docs/session-storage.md)
instead of assuming a new installation. Writes, commands and MCP operations
normally require approval. Noninteractive `exec` cannot answer those prompts.
See [Managed Execution](docs/execution.md) before changing execution policy.

## Documentation

| I want to… | Start here |
| --- | --- |
| Build an application from scratch | [Agent application guide](docs/building-agents.md) and [runnable example](examples/agent/README.md) |
| Use the CLI | [CLI Reference](docs/cli.md) |
| Integrate a desktop/web frontend | [GUI Integration](docs/gui-integration.md) |
| Configure models, tools and MCP | [Settings](docs/settings.md) and [Tools](docs/tools.md) |
| Understand approval, budgets and failures | [Managed Execution](docs/execution.md) |
| Operate persistent data | [Sessions](docs/session.md), [Storage](docs/session-storage.md) and [Logs](docs/logging.md) |
| Add explicit Skills or context budgets | [Skills](docs/skills.md) and [Compaction](docs/context-compaction.md) |
| Understand versions and planned milestones | [Versioning](docs/versioning.md) |
| Contribute or publish a release | [Development](docs/development.md) |
| Review benchmark results for LongMemEval, SWE-bench, and compaction | [Evaluation history](e2e/results/README.md) |
| Evaluate local coding with Ollama and Docker | [Coding E2E evaluation](docs/e2e-evaluation.md) |
| Explore implementation and design evidence | [Documentation map](docs/README.md) and [Architecture](docs/architecture.md) |

Licensed under [Apache-2.0](LICENSE).
