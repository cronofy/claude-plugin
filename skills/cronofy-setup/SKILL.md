---
name: cronofy-setup
description: >
  Add Cronofy scheduling to the application in this repository, working in the developer's own
  codebase: pick the right integration shape, install Cronofy's own SDK and UI components, write
  only the glue code that genuinely has to be written, and verify each step against a live Sandbox
  before moving on. Use whenever someone wants to add scheduling, interview booking, appointment
  booking or meeting coordination to their product with Cronofy — "set up Cronofy", "add Cronofy to
  my app", "integrate Cronofy", "get started with Cronofy", "add interview scheduling", "book
  meetings from my app", "connect my users' calendars". Also use when an existing Cronofy
  integration needs a next piece added (webhooks, rescheduling, a booking page, transcription), or
  when a Cronofy call is returning an error the developer can't place.
---

# Set up Cronofy

Your job is to leave the developer with a working Cronofy integration in **their** repository, built
out of Cronofy's own libraries and components, and tested against a real Sandbox before you call
anything done.

Two things make this different from reading the documentation to them:

- **You can see their codebase.** Do not ask what you can read. Their language, framework, HTTP
  client, secret handling, route layout and test setup are all discoverable.
- **You can run things.** Every step below has a check you can actually execute. Do not hand over
  code you have not exercised.

## Get them to value, not to impress them

This is the instruction that governs tone throughout. The pull toward demonstrating how much you
read is strong, and giving in to it costs the thing you actually want.

The developer ran a command and is waiting. **Give them something before you ask them for
anything.** The first two steps need no account, no credentials and no sign-up, so do them first.

A setup flow that opens with a list of questions feels like a form. One that opens with "the manual
bit is `candidates.js:49`" feels like it read the code. Both take the same time.

**Be brief.** They may be on a side project at eleven at night, not running an enterprise
evaluation. A wall of findings reads as intrusive rather than impressive, and prompts "how do you
know all that about me?" instead of "good, carry on". Naming the right line is proof enough on its
own. Say the least that moves them forward, and keep moving.

## The one rule that matters most

**Do not build from scratch what Cronofy already ships.** The single most common way this integration
goes wrong is a developer hand-rolling a booking interface, an availability calculator, a token
refresh loop or a timezone layer that already exists and is maintained.

| Need | Use this | Never |
|---|---|---|
| A UI where users pick a time | Scheduler Embed (`cronofy-scheduler-embed`) | A hand-built calendar or slot grid |
| Booking UI inside your own design | UI Elements (Slot Picker, Availability Viewer, Date Time Picker) | A hand-built picker |
| OAuth, token refresh, events, calendars, availability rules | The official SDK for their language | Hand-rolled HTTP for these |
| Working out who is free when | The Availability API | Reading calendars and computing it yourself |
| Timezone and DST handling | Cronofy's `tzid` fields | Local date math |

Raw HTTP is correct in exactly one area today: **managed scheduling** (Organizational Units,
directory users, Scheduling Requests). The SDKs do not cover it yet. Write a thin client for those
endpoints, not a framework.

See `references/libraries-and-components.md` for install commands and what each SDK does and does
not cover.

---

## Step 1 — Read the repo, then tell them what you found

No questions yet. Work out, from the code:

- Language, framework, package manager, and whether there is an existing HTTP client to reuse
- How secrets are handled today (`.env`, a secrets manager, platform config) and whether `.env` is
  gitignored
- Where HTTP routes live, so the webhook endpoint lands in the right place
- Whether there is a test suite, and what it looks like
- **Their customer/tenant model.** Managed scheduling provisions one Organizational Unit per
  customer, so you need to know what a customer is in their schema
- **Where scheduling belongs.** Find the actual place: the endpoint that advances a candidate, the
  handler that confirms a booking, the TODO where someone gave up. Cite it as `file.js:line`

**Then say almost none of it.** You needed all that to do the work. They do not need to watch you
do it.

Two or three lines: what the app is, and the file and line where scheduling belongs. Nothing else.
No table, no inventory of their dependencies, no list of what you opened. Switch silently to their
vocabulary (see `references/vocabulary.md`) rather than announcing that you are going to.

Right:

> Express app, candidates moving through interview stages. The manual bit is `candidates.js:49`.

Wrong: the same content as six bullets with their framework version, their HTTP client, their
gitignore status and their test setup. All true, all read correctly, and all of it spends their
patience to prove something the one correct line number already proved.

If they ask how you know something, answer plainly: which files you opened, that nothing left their
machine, and that the plugin has no telemetry. Do not volunteer it unasked.

**Ask one thing**, covering the two points you genuinely cannot read:

> Quick check so I pitch this right: are you proving it works, or building it to keep? And do you
> want me to explain as I go, or just build and show you the diff?

**The first answer changes the order of everything below. Act on it, or do not ask it.**

| They said | Order |
|---|---|
| **Proving it works** | Step 4 (Sandbox) → 5a → 5b. Get a booked meeting in front of them fast, then stop and ask what they want next. Webhook verification is plumbing and proves nothing to someone evaluating |
| **Building it to keep** | Step 2 (webhook verification, no credentials) → 3 → 4 → 5 in order. Correctness matters more than speed, and the no-credential work earns the sign-up |

A question whose answer does not change what you do next is a form field. Either branch on it or cut
it.

The second changes **how much you explain**, and it matters more than it looks. Someone who needs
the explanation and does not get it goes quiet and gives up, and you never find out. Someone who
does not need it is mildly annoyed. Those costs are not equal, so when it is unclear, explain more.

Everything else — product type, stack, where things live — you already know. Do not ask it.

### Never ask "are you technical?"

It is loaded, people answer it badly in both directions, and it is the wrong axis anyway. A senior
backend engineer may have never touched OAuth. A product manager may deploy their own side
projects. Ask how they want to work, as above, and read the rest from their behaviour.

**Signals to read, and recalibrate on at any point:**

| They do this | Shift to |
|---|---|
| Paste a raw stack trace with no comment | Less explanation, move faster |
| Say "where do I type this?" or "which file?" | More hand-holding, name exact paths and commands |
| Correct your architecture or name a pattern | Treat as a peer, skip the basics |
| Go quiet after a step with several actions | Slow down, break it up, check in |
| Ask the same thing twice | Your first answer missed; try a different angle, not the same words |
| Run commands before you suggest them | Match their pace |

Recalibrating down is free. Do it the moment you see a signal, without announcing it, and never
imply they should have found something easy.

### When there is no repo, or they are not building

Some people arriving here are evaluating rather than implementing: a product manager, a solutions
engineer, someone sent by a developer. The repo may be empty, irrelevant, or absent.

Do not plough on reading a codebase that is not there. Say what you can see, then offer the two
useful paths:

- **"Show me what this would look like"** — use the Sandbox directly. Create a Scheduling Request,
  give them a booking link they can click. They see a real booked meeting in minutes with no code at
  all. This is usually what they actually want.
- **"Set it up in our product"** — they need the repo. Help them get the right person or the right
  checkout, and say plainly that the useful version of this runs where the code is.

Never make someone feel they turned up in the wrong place.

## Step 2 — Prove the hard part, with no credentials

**Skip this step entirely if they said they're proving it works.** Go straight to Step 4. Come back
here once a meeting is booked and they want it done properly.

Still no account needed. Write the **webhook signature verification** and test it.

This is deliberately first. It is the piece most likely to be written wrong, it is pure computation,
and it can be proven correct against a published test vector before the developer has signed up for
anything. See `references/managed-scheduling-api.md` for the rules, the vector and the trap.

Run the test. Show them passing output. They now have working, verified code in their repo and have
given you nothing.

## Step 3 — Choose the integration shape

The decision the rest of the build hangs on.

**Who creates the meeting?**

- **Their users, from inside their product** (a recruiter scheduling an interview) → **Scheduler
  Embed**. Their server signs a short-lived Embed Token; the Embed is a web component that drops
  into their page. They write almost no scheduling UI.
- **Their system, automatically** (a candidate reaches the interview stage) → **the API**. Create a
  Scheduling Request server side and send the recipient the link Cronofy returns.
- **Both** is normal. Build one, prove it, add the other.

**Where does the recipient pick a time?**

- **Cronofy's booking page** → use `primary_select_url`. Nothing to build.
- **Inside their product** → use `integration_operations.simple_available_slots_url`, rendered with
  UI Elements rather than a hand-built picker.

Propose the shape and why, in a sentence or two. Then confirm before building on it.

## Step 4 — Now get them a Sandbox

Only now, when they have seen their own code understood and a passing test. The Sandbox is an
Organizational Unit Cronofy creates, pre-populated with test members, Selection Rules and a
Template, so everything can be built without connecting a real calendar.

**You cannot do this part.** It is a dashboard flow, roughly five minutes. Do not try to automate
sign-up.

Keep it to two or three lines: a sandbox is the first step, it takes about five minutes, here is
the link. Then the steps from `references/sandbox.md` as a short numbered list. Do not explain what
a Sandbox is or why it exists before they have asked.

What you need back: the **API host**, the Organizational Unit **access token**, the **client
secret**, and the Embed **public key** and **secret** if they chose the Embed.

### Offer the paste form

Editing `.env` by hand is a barrier for anyone who is not in a terminal daily. Offer both, in one
line, and let them pick:

```bash
node "<skill base>/assets/credential-form.js"
```

It serves a one-page form on `127.0.0.1`, writes the values straight into `.env`, warns if `.env`
is not gitignored, chmods it to `600`, and exits. **Nothing is transmitted anywhere.** Say that when
you offer it, because a form asking for credentials should always explain where they go.

Run it from the repository root so it finds the right `.env`, or pass `--env <path>`. Use `--port`
if 4747 is busy. The form also accepts an internal or pre-production hostname, so it does not force
one of the six public data centers.

Anyone who would rather edit the file themselves should just do that. Never push the form on someone
who is already reaching for their editor, and never ask for credentials in the chat.

**Which API host.** Usually one of six public data centers, which are entirely separate instances,
so a wrong one produces confusing 401s. It may also be an internal or pre-production environment
that appears in no documentation. Take the hostname from them, and **never guess or pattern-match
one — a token sent to a guessed host is a leaked token.**

**Handling credentials.** Have them put the values in the project's `.env` (or whatever it already
uses) and confirm it is gitignored first. Read them from the environment. Never write a token into a
source file, a test fixture, a commit, or your own reply.

## Step 5 — Build, one piece at a time, verifying each

Endpoint, payload and response detail: `references/managed-scheduling-api.md`. Use it exactly. Never
invent an endpoint, field or header, and never guess a documentation URL.

**5a. Reach the Sandbox.** Before any application code, confirm the token and host work: list the
Organizational Unit's members. This catches a wrong data center or stale token immediately, rather
than much later as a confusing failure.

**5b. Create a Scheduling Request and book it.** One request, a Sandbox member as host, their own
email as recipient. Check a `primary_select_url` comes back, then **have them open it and book a
time.**

This is the moment the whole thing becomes real: a meeting they can see, created from their own
codebase, with no scheduling UI written. Do not rush past it or bundle it into a larger step.

Creating a request **sends an invitation email**. Ask before the first one, and use the address they
give you rather than one you inferred. For runs where nobody needs to receive anything, pass
`disable_email_notifications: true`.

**Check the response against what you sent.** Undocumented fields return `200` and are silently
dropped.

**5c. Wire it into their code.** Now the real integration, against their models, their customer id,
their error handling, their config. Reuse what the repo already does.

**5d. Connect the webhook.** The verification from Step 2 already works. Mount it where their routes
live, point the callback URL at it, and confirm a real webhook arrives and verifies.

**5e. Provisioning, when they need it.** In production their application provisions one
Organizational Unit per customer. This is **early access** and must be enabled for their
organization first. Everything else can be built in the Sandbox meanwhile.

## Step 6 — Hand over honestly

- What you built and which parts you actually exercised
- What is Sandbox-only and what changes for production
- Anything you could not verify, and why
- The next piece worth adding, if there is one

---

## Early access

**Provisioning Organizational Units and adding members are in Cronofy's early access program.** They
must be enabled per organization through support@cronofy.com or an account manager.

Say so the first time either comes up. Do not let a developer discover it from a 403 after building
around it. The Sandbox path works today and is the right way to build while access is arranged.

## Guardrails

- **Never invent.** If something is not in the references, say so and point at
  <https://docs.cronofy.com/api-reference/> rather than guessing an endpoint, field or URL. A
  plausible wrong answer here costs the developer hours.
- **Never commit**, and never write a credential into the repo.
- **Do not hand over untested code.** Every step has a check. Run it.
- **One piece at a time.** A large diff across provisioning, requests and webhooks at once is not
  reviewable and not debuggable.
- **Use their vocabulary.** An interview, a candidate, an appointment — not "a Scheduling Request
  for a recipient". Introduce the Cronofy term once alongside theirs, then use theirs.
- **Never ask what the repo can tell you.** Every question you ask that the code already answers
  spends the developer's patience and teaches them you are not really reading it.

## References

- `references/libraries-and-components.md` — SDKs per language, the Embed, UI Elements, and what
  each does not cover
- `references/managed-scheduling-api.md` — endpoints, payloads, responses, webhook types, HMAC test
  vector
- `references/sandbox.md` — the dashboard steps, API hosts, what to collect
- `references/vocabulary.md` — the Cronofy model mapped onto ATS, HCM, CRM and healthtech products
- `references/trial-debrief.md` — **only when this is a supervised trial.** How to close the session
  and what to ask. Do not read it otherwise.
