# Decisions

Why the plugin works the way it does. Most of this was settled by running it against a real Sandbox
and watching where it went wrong, so read the reason before undoing anything here. The commit
history has the detail behind each one.

## What it is

- **A Claude Code plugin.** The first version was a chat wizard on the docs site. It couldn't see
  the developer's code or run anything, and those two things are most of the value.
- **The getting-started guide as a conversation.** It follows
  [the guide](https://docs.cronofy.com/developers/getting-started/) step for step, under the guide's
  names. Someone who leaves the chat and opens the docs should recognize what they already did.
- **It doesn't write the developer's integration.** It names the line where a call belongs and hands
  over tested code for the parts that are identical in every codebase and easy to get wrong, such as
  webhook signature verification. Their controllers, error handling and job queues stay theirs.
- **It never hand-builds what Cronofy ships.** Booking UIs, availability math, token refresh and
  time zone handling come from the SDKs, the Embed and UI Elements. Managed scheduling is the one
  exception, because the SDKs don't cover it yet, so a thin client is written for it.

## How the conversation runs

- **A booked meeting comes before any preference question.** Asking "are you evaluating or building
  this for real?" up front gets a guess from someone who hasn't seen anything work. The same
  question after a booking gets a real answer, or turns out not to matter.
- **One question comes first: how far along they are.** It's a fact the repo can't show, and it
  decides whether the next step is sign-up or a booked meeting. The test for any question is whether
  the answer can be read some other way, and whether it changes what happens next.
- **It opens with the objective and three linked steps.** An earlier version led with an observation
  about the repo ("Express app, candidates moving through interview stages"), which read as an
  audit.
- **The plugin gives no time estimates.** "About five minutes" is a promise it can't keep, and when
  it takes 12 the number is what people remember.
- **No definitions of things developers already know**, like what a Sandbox is for. The one gloss
  kept is the Internal Application warning, because that one is a trap.
- **Every point someone can skip to stands on its own.** People who skip a step also skip the
  orientation in it, so nothing refers back to a step they may not have read.
- **It names their project only where that's load-bearing.** Otherwise it uses their domain words,
  such as interview and candidate.
- **It never asks whether someone is technical.** It reads that from how they behave.

## Credentials

- **The plugin starts a local form and links to it.** Editing `.env` by hand stays available as a
  one-line alternative. Credentials never go in the chat.
- **The form gets a sentence of introduction before the link.** A bare localhost URL asking for a
  token is exactly what people are told to distrust.
- **The form's exit code is read.** `0` saved, `1` never started, `2` timed out after 15 minutes with
  nothing written. Treating any exit as success meant carrying on with no credentials.
- **The first API call confirms the credentials.** The form closing, or the developer saying they're
  done, can both be wrong about whether the values work.
- **Only what's needed now is collected.** Embed keys wait until someone picks the Embed, and the
  callback URL waits until webhooks.

## After the booking

- **The menu is the guide's remaining cards, plus inviting a colleague.** Selection Rules and
  Templates, the Embed, and building your own booking page, all under the guide's names. Inviting a
  colleague is the one addition the guide doesn't make.
- **"Wire it into my code" isn't on the menu.** It's always reachable through the open question, and
  offering it first pushes people to build before they've seen enough.
- **"Nothing yet" is a good outcome.** Someone who books a meeting and stops has learned what they
  came for.

## Reference content

- **The docs own anything they already say.** The bundled references keep only what the docs don't:
  traps, behavior verified against a live environment, and safety rules. Where a reference restated
  a maintained page, it now links to it.
- **Recruiting and HR vocabulary stays bundled.** A reference that needs a fetch fails whenever the
  fetch does. The other product types link to the guide's own mapping.
- **Never guess a hostname, and never paste an application ID the developer didn't give.** A token
  sent to a guessed host is a leaked token, and a hardcoded id from one account is a dead link for
  everyone else.

## Verified against a live environment

Things the docs don't say, or that only showed up by running it.

| Finding | Used in |
|---|---|
| `correlation_id` is an Embed attribute. Sent on an API-created Scheduling Request, it's accepted and has no effect, so store `scheduling_request_id` instead | `managed-scheduling-api.md`, Step 5c |
| `event.duration` and `buffer` are echoed back on create. `minimum_notice` and `event.location` were not, with the shapes sent | `managed-scheduling-api.md`, Step 5b |
| `simple_available_slots_url` takes `POST`. A `GET` returns `404`, which looks like the endpoint not existing. An earlier version of this file got that wrong | Step 5d, `managed-scheduling-api.md` |
| `POST /v1/scheduling_requests/query` reads a request back by id. `slot_selection` reads `pending` before anyone has booked | Step 3b |
| `/v1/userinfo` accepts an Organizational Unit token and returns `cronofy.type: organizational_unit` | Not used yet |
| Organizational Unit tokens last 3600 seconds. An expired one returns `401` with `Token Expired - you must refresh your token`, which also confirms the host is right | `sandbox.md`, Step 3a |
| No SDK covers managed scheduling | `libraries-and-components.md` |
| The sign-up form asks for a data center, so later dashboard links depend on that choice | Step 1 |
| Both dashboard links redirect through sign-in and land on the right page afterwards | Step 1 |
| A webhook verifier that re-stringifies parsed JSON passes the published test vector and fails on real payloads | Step 5e, `managed-scheduling-api.md` |
| `writeFileSync` only applies `mode` when it creates a file, so `.env` needs an explicit `chmod` | `credential-form.js` |

## Not done yet

- **Trim the API reference.** `managed-scheduling-api.md` restates endpoints the API reference owns.
  The calls on the way to a first booking (list members, create a request) should stay bundled.
  Provisioning, adding members, the full parameter list and the webhook payload catalog could become
  links. It's the riskiest cut, because those shapes are what stops the plugin inventing.
- **Review `libraries-and-components.md`** for the same duplication.
- **Ship the webhook verifier as an asset**, like the credential form, so it's the same tested code
  every time instead of being rewritten per session.
- **Rehearse Step 5 end to end.** Steps 1 to 4 have been rehearsed. Of the Step 5 pieces, only
  webhook verification has been built and run.
- **Get updates to people who already installed.** Installing again serves a cached copy, so for now
  updating means clearing the cache (see the README).
- **A listing in Claude Code's plugin marketplace.**
