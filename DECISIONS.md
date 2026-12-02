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

- **The skill file is linked from the README and TESTING, so people can read it before they run
  it.** The tester ran it because he trusted the person beside him, and said he'd otherwise want to
  read what it does first. He suggested copying the skill into the test app. A link gives the same
  thing without a second copy to keep in step.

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
- **The opening says it's a demo first, and that nothing in their code changes.** The first outside
  tester read "set up Cronofy" as "it's going to write code into my project", and was surprised to
  get a booking demo, though he preferred the demo once he'd seen it. Building straight into their
  app is offered in a sentence rather than asked as a question. It says "nothing in your code
  changes" rather than "nothing runs", because the plugin does run things during the demo.
- **Each dashboard step gets a rough time estimate.** This reverses an earlier decision to give
  none, made because "about five minutes" was a promise the plugin couldn't keep. The same tester
  said he drops out at account creation unless he can see it's quick, and that's the bigger risk.
  So the estimates stay rough ("about"), sit on the dashboard steps only, where they're honest, and
  there's never a total for the whole setup.
- **No definitions of things developers already know**, like what a Sandbox is for. The one gloss
  kept is the Internal Application warning, because that one is a trap. It says why the obvious
  choice is wrong ("Internal sounds right for a test"), because a bare "not Internal" didn't stop
  the tester.
- **Anyone who made an Internal Application gets a way back, not a telling-off.** They're told it
  happens a lot and to create another, regular application. Expect it: people don't follow
  instructions, and the tester kept going and only noticed at the end.
- **Every point someone can skip to stands on its own.** People who skip a step also skip the
  orientation in it, so nothing refers back to a step they may not have read.
- **It names their project only where that's load-bearing.** Otherwise it uses their domain words,
  such as interview and candidate.
- **It never asks whether someone is technical.** It reads that from how they behave.
- **It confirms the email it already has before sending.** Claude Code usually knows the signed-in
  user's address, and `git config user.email` is the fallback, so nobody types it. It shows the
  address and waits for a yes, because a real invite sent to the wrong inbox can't be recalled.

## Credentials

- **It asks for one credential to start: the access token.** The client secret waits for webhooks
  and the Embed keys wait for the Embed, each collected by the same form when that step comes up. If
  a token is already in `.env`, the form doesn't open at all.
- **It works out the data center from the token.** Nobody remembers a one-off choice from a sign-up
  form, and nothing on screen shows it. `detect-data-center.js` tries Cronofy's six public hosts and
  stops at the first that recognizes the token.
- **When no public data center recognizes the token, it asks for the hostname.** It never calls the
  token rejected on that evidence. A token from an internal or pre-production environment looks
  exactly like a rejected one to the public hosts, and it's a valid token.
- **The plugin starts a local form and links to it.** Editing `.env` by hand stays available as a
  one-line alternative. Credentials never go in the chat.
- **The form gets a sentence of introduction before the link.** A bare localhost URL asking for a
  token is exactly what people are told to distrust.
- **The form's exit code is read.** `0` saved, `1` never started, `2` timed out after 15 minutes with
  nothing written. Treating any exit as success meant carrying on with no credentials.
- **The first API call confirms the credentials.** The form closing, or the developer saying they're
  done, can both be wrong about whether the values work.
- **The callback URL waits until webhooks**, for the same reason as the client secret.

## The first booking

- **It happens in the conversation.** The plugin lists open times in the developer's own time zone
  and books the one they pick, with Cronofy's booking page offered underneath. The guide names a chat
  as a place to offer times, and it's the same call their own product would make. It uses the guide's
  *Build your own booking page* calls earlier than the guide does, and the plugin says so when it
  offers that step later.
- **Every URL after the create call comes from the previous response.** Never built by hand, as the
  guide asks, because the format can change. The same rule applies to any code handed over later.

## After the booking

- **One message, sent only once the booking is confirmed.** A line confirming it in the developer's
  own words, a line saying which of the guide's steps they've now done, then the options.
- **The first option is what happened behind the scenes.** The calls that ran, in order, what their
  own app would need to do the same in production, and links to read further. The tester wanted
  this before anything else: his next job was telling his manager how long it would take, and he
  couldn't estimate without it. He didn't want it explained during the demo ("I just want to click
  through it"), so it lives here, as a choice.
- **Then the guide's remaining cards, then inviting a colleague.** The Embed, building your own
  booking page, and Selection Rules and Templates, in the guide's order, under its exact titles,
  each linked to its page so anyone can carry on without the chat. Numbered, so "2" is a full
  answer. Inviting a colleague comes last, as an addition the guide doesn't make. The guide's
  production and "beyond scheduling" sections aren't cards, so they're reached through the open
  question.
- **Each option is described in the developer's words.** The tester couldn't tell what "let Cronofy
  pick the host" meant. In an ATS the host is the interviewer.
- **No "book a demo" option.** It was suggested, and the tester turned it down: having just done the
  demo himself, what he wanted next was to see the code.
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
| Booking a slot through `simple_select_slot_url` returns HTTP `202` with `result: accepted`, not `200`. Selecting again on a booked request returns `409` with `no_longer_possible` | Step 3c |
| `POST /v1/scheduling_requests/query` reads a request back by ID. `slot_selection` goes from `pending` to `complete` once booked | Steps 3b and 3c |
| `/v1/userinfo` accepts an Organizational Unit token and returns `cronofy.type: organizational_unit` | `detect-data-center.js` |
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
