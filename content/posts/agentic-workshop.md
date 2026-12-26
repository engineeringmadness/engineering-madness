---
title: "Atelier"
date: 2026-12-26T10:50:09+05:30
draft: false
pinned: true
summary: "Building your Agentic Workshop"
---

![](/19.jpg)

An atelier (French: [atəlje]) is the private workshop or studio of a professional artist in the fine arts, or of an architect. 2027 will be the year when the majority of code is written not by hand but by coding agents. That means it falls to us as software engineers to build and set up our own workshops, finely attuned to our individual styles, to avoid the avalanche of AI slop.

### Why do you need a workshop

Over the last year, agents have started running for longer without losing their marbles or going off the rails. Modern coding agents can run for 45 minutes to a few hours without interruptions or steering. So what you need to build a workflow around now is staying in control — moving fast without losing track of where your work is headed.

An artist doesn't pick up a brush in an empty room. The studio is what makes the work possible: the light, the tools laid out in the order you like them, the half-finished pieces on the wall that remind you what you're making. Your workshop is the same thing, and it deserves the same care.

### Start with the Basic Capabilities

The guiding principle for coming up with a workshop is to not build things that will be handled upstream — i.e. by the harness, or more likely by the model layer itself. Several white papers published this year, including the [FreeHand paper](https://microsoft.github.io/FreeHand/) by Microsoft, as well as guidance from [OpenAI](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra), show that newer models don't need detailed skill files and prompts anymore. What we still need is to connect the various systems involved in a classic SDLC directly into the coding agent.

1. **Browser usage** - A game changer for UI development. Browser use gives your agent access to a headless browser, creating a feedback loop for vision-enabled models: make changes, view them in a browser, and check UI alignment.
2. **Issue tracker CLI / MCP** - Helps reduce guesswork by bringing in rich functional context. This is especially helpful in enterprise settings where extremely detailed user stories are written and audited by business stakeholders.
3. **Deploy CLI / MCP** - Rather than copy-pasting build pipeline logs or running pipelines manually, you can hook your deployment tool's CLI up to the coding agent itself.
4. **Inline vulnerability scanner** - An inline scanner like Semgrep or Snyk helps detect vulnerabilities before the code even leaves your developer workstation.
5. **Code graph for larger codebases** - Tools like CodeGraph / Graphify help build an AST-like representation of the entire codebase that can help the agent surface buried dependencies. I find this very helpful when I have to do *wide* refactoring tasks.

Find my workshop setup on GitHub - [Atelier](https://github.com/engineeringmadness/atelier)

### Remote Control

A good workshop isn't only useful when you're standing in it. As I highlighted earlier, agents can now run for a long time without supervision, which means a lot of dev work can happen when you're not at your desk (something that wasn't possible before). Two common ways to achieve this are:

1. **Hand-off** - A way to kick off a task from your workstation and continue that thread from your mobile device. This is done by connecting some sort of chat interface to your coding agent. This could be a proprietary app feature, as in the case of Codex / Claude, or, with open harnesses, an agent thread exposed over Telegram / Discord.
2. **Cloud agents** - Cursor was probably the first to really crack this way of working in a seamless manner. Instead of the coding agent running on your workstation, it can run inside ephemeral VMs in the cloud, connected to a web-based chat interface. This lets you not only hand off existing threads but also kick off new threads directly from your mobile device, without even needing a laptop.

### Codemode

Once your tools are wired in, the next thing you notice is how expensive they are to use. Code Mode was originally pioneered by Cloudflare, and it fixes MCP's biggest flaw: the heavy toll it takes on token usage. This is due to the fundamental design of MCP as a protocol. Take a hypothetical scenario: I want to look for open issues related to feature X of my app. Using an MCP server might involve
```
Prompt => 
Tool to List all issues like X => 
Agent reads output => 
Tool to Read content of Issue 1 => 
Agent reads output => 
Tool to Read content of Issue 2 =>
Agent reads output =>
... repeats for every remaining issue, each result a full issue body ...
```

Each read returns the full issue into context: for N matches that is 1 + 2N round trips and N large payloads. Code Mode instead runs a single agent-written script in a sandbox, with the server's tools exposed as typed methods, and only the final result crosses back to the model:

```js
const list = await issues.list({ query: "X", state: "open" });
const result = [];
for (const item of list) {
  const full = await issues.get(item.number); // stays in the sandbox
  if (full.body.includes("X")) {
    result.push({ number: item.number, title: item.title });
  }
}
return result; // only this array is sent back to the model
```

### Model Advancement

Tools are half the workshop; the models are the other half, and they kept getting better. 2026 has been an amazing year for model development. While frontier models like Claude Opus and GPT Astra usually make all the headlines, it's the unglamorous models that stole the show this year.
- **Local AI** - They became usable for basic tasks. Qwen, Muse, and Inkling have made genuinely usable AI available fully offline, especially on higher-end MacBooks.
- **Mid-sized models** - Models like DeepSeek Flash, Muse Ember, GLM Flash, and MiniMax have absolutely sunk the cost per task to ridiculous levels. While they don't offer frontier-like performance, with a proper workshop setup these models work really well with some guidance from the top.
- **System-one models** - A new kind of model family emerged with the launch of Jev / Clef, a set of decision models. These models don't output free text; instead, they're given an input prompt and a fixed set of choices, and they output whichever choice best matches the prompt. They excel at text classification and issue triaging. Similarly, Cloudflare released another family of extraction models purpose-built to convert image or text input into a structured JSON schema.

#### Death of Persona-Based Sub-agents

Better models don't just change what you can do — they change what you no longer need. The clearest example is something we spent most of last year building.

Having dedicated, persona-based sub-agent definitions was all the rage in 2025 and early 2026. This meant writing detailed, role-specific prompts for a Product Manager subagent, a Tester subagent, a Code Review subagent, a DevOps subagent, and so on — each with its own system prompt and tool allowlist. At its peak, teams kept a whole org chart as prompt files: `pm.md`, `architect.md`, `reviewer.md`, `devops.md`, each loaded into its own fresh agent.

The pattern became popular mainly because of two problems: *drift* (the agent forgets what it's doing and spirals out) and *context rot* (once the context window fills past roughly 50%, output quality starts to degrade). Creating sub-agents ensured a fresh context window for each phase of the SDLC, plus a dedicated agent thread instead of running every phase on one lengthy main thread. The research lines up with that intuition: Chroma's [Context Rot](https://research.trychroma.com/context-rot) study measures performance degrading as inputs grow, and frameworks like CrewAI and AutoGen made persona-based teams the default.

That pattern is now fading on two fronts. First, the new generation of models has largely solved both drift and context rot. Second, Claude Code released a new system called Dynamic Workflows / Ultracode that can create sub-agents dynamically when the main thread demands one. These sub-agents don't have fixed system prompts or tool allowlists — the main thread decides those on the fly. With frontier models, it's even possible to skip sub-agents altogether and complete work end-to-end without hitting drift. (And if you do reach for multi-agent setups anyway, the [MAST paper](https://arxiv.org/abs/2503.13657) is a good reminder of how often they fail in practice.)

That raises the real question: how do we orchestrate *between* main agent threads? My prediction is that 2027 is going to be the year some form of Agent Multiplexer becomes mainstream, whether terminal-based (Rex / Herdr) or thread-based (T3 Code / Orca).
There's a quieter lesson in all of this, too: pruning is part of the craft. Every time the models or the harness absorb something we used to configure by hand, we get to reset the setup and make room for whatever the work needs next.

So keep tending to your atelier. As the models get stronger and the harnesses absorb more of what we once bolted on ourselves, the pieces of the workshop that still matter are the ones that reflect *how you* build — the tools, habits, and guardrails that carry your taste through the work. That's why personalizing it is the point, not a nice-to-have. Software development has always been a craft, and the personal touch is what keeps it from flattening into assembly-line output — the Software Factory. The agent can write the code; the workshop is how you make sure it still feels like yours.
