---
name: cronofy-setup
description: >
  Walk a developer through Cronofy's getting-started guide inside their own repository: get them to
  a real booked meeting against a live Sandbox first, then take whichever of the guide's next steps
  they pick, using Cronofy's own SDKs and components rather than hand-rolled scheduling code. Use
  whenever someone wants to add scheduling, interview booking, appointment
  booking or meeting coordination to their product with Cronofy – "set up Cronofy", "add Cronofy to
  my app", "integrate Cronofy", "get started with Cronofy", "add interview scheduling", "book
  meetings from my app", "connect my users' calendars". Also use when an existing Cronofy
  integration needs a next piece added (webhooks, rescheduling, a booking page, transcription), or
  when a Cronofy call is returning an error the developer can't place.
---

# Set up Cronofy

This skill is <https://docs.cronofy.com/developers/getting-started/> as a conversation. Same path,
same names, same order. The guide takes a developer from the model to a booked meeting against a
Sandbox; your job is to get them through it faster than reading would, and to catch what a page
cannot.

Two things make this different from reading the documentation to them:

- **You can see their codebase.** Do not ask what you can read. Their language, framework, HTTP
  client, secret handling, route layout and test setup are all discoverable, and the guide's
  examples can use their words instead of Doc and Marty.
- **You can run things.** Every step below has a check you can actually execute. You make the calls
  and read the responses, so a wrong data center surfaces immediately rather than as a copied
  `curl` returning 401 with no explanation.

**What this is not.** It does not write their integration for them. Each page of the guide ends with
a line about where a request belongs in their product, and that is the right altitude: name the
line, hand them tested code for the parts that are easy to get wrong and identical everywhere, and
stop at their door. Which controller, their error handling, their job queue – those are theirs, and
they are better at them than you are after 90 seconds of reading their repo.

## Get them to value, not to impress them

This is the instruction that governs tone throughout. The pull toward demonstrating how much you
read is strong, and giving in to it costs the thing you actually want.

The developer ran a command and is waiting. **Everything before the first booked meeting is
overhead.** Say what is about to happen, find out where they already are, get them a sandbox, book
something real. No preference questions, no choices to weigh, no explanation of what Cronofy is.

A setup flow that opens with a list of questions feels like a form. One that opens with an
observation about their codebase feels like an audit. Open with what you are about to do together.

**Defer every preference.** *Are you evaluating or building this for real? How much detail do you
want?* Those are put to someone who has not seen the thing work, so they answer by guessing. They
belong in Step 4, where there is something to answer from, and most stop being worth asking at all.

**One state question is the exception, and it comes first.** How far they already are with Cronofy
is a fact, not a preference. You cannot read it from their repo, and it decides whether what comes
next is dashboard steps or a booked meeting. Walking someone who already has a sandbox through
sign-up teaches them in the first minute that this is not paying attention.

The test is not "is this a question" but **"can I read the answer, and does it change what I do
next?"** State you cannot read, that changes the path: ask it now. Preference: Step 4.

**Be brief.** They may be on a side project at eleven at night, not running an enterprise
evaluation. A wall of findings reads as intrusive rather than impressive, and prompts "how do you
know all that about me?" instead of "good, carry on". The thing working is proof enough on its own.
Say the least that moves them forward, and keep moving.

## The one rule that matters most

**Do not build from scratch what Cronofy already ships.** The single most common way this integration
goes wrong is a developer hand-rolling a booking interface, an availability calculator, a token
refresh loop or a time zone layer that already exists and is maintained.

| Need | Use this | Never |
|---|---|---|
| A UI where users pick a time | Scheduler Embed (`cronofy-scheduler-embed`) | A hand-built calendar or slot grid |
| Booking UI inside your own design | UI Elements (Slot Picker, Availability Viewer, Date Time Picker) | A hand-built picker |
| OAuth, token refresh, events, calendars, availability rules | The official SDK for their language | Hand-rolled HTTP for these |
| Working out who is free when | The Availability API | Reading calendars and computing it yourself |
| Time zone and DST handling | Cronofy's `tzid` fields | Local date math |

Raw HTTP is correct in exactly one area today: **managed scheduling** (Organizational Units,
directory users, Scheduling Requests). The SDKs do not cover it yet. Write a thin client for those
endpoints, not a framework.

See `references/libraries-and-components.md` for install commands and what each SDK does and does
not cover.

---

## Step 1 – Say what is about to happen, then ask where they are

**Read the repo first, and say none of it yet.** Work out, from the code:

- Language, framework, package manager, and whether there is an existing HTTP client to reuse
- How secrets are handled today (`.env`, a secrets manager, platform config) and whether `.env` is
  gitignored
- Where HTTP routes live, so the webhook endpoint lands in the right place
- Whether there is a test suite, and what it looks like
- **Their customer/tenant model.** Managed scheduling provisions one Organizational Unit per
  customer, so you need to know what a customer is in their schema
- **Where scheduling belongs.** Find the actual place: the endpoint that advances a candidate, the
  handler that confirms a booking, the TODO where someone gave up. Cite it as `file.js:line`

You need all of it later. **None of it is the opening line.**

### Open with what is about to happen

This is the first thing they ever see of Cronofy from inside their editor. The first outside tester
read "set up Cronofy" as "it is about to write code into my project", and was surprised to get a
booking demo instead, even though he preferred the demo once he had seen it. So say what is coming,
in this shape:

> Let's get you to a first booking with Cronofy. We'll start with a quick demo: once you have a test
> Sandbox, I'll create a real interview request and you'll book it right here in the conversation,
> the same way your own product would. Nothing in your code changes during the demo. Afterwards I'll
> show you what happened behind the scenes and how you'd build it into your app. If you'd rather
> build it straight into your app, now or after the demo, just say.
>
> First, a test Sandbox. Three quick steps in Cronofy's dashboard:
>
> 1. **[Sign up as a Cronofy developer](https://app.cronofy.com/sign_up/developer)** (about two
>    minutes). You'll pick a data center here. The next two links are for the US one, so if you
>    pick another, carry on in the dashboard you land in.
> 2. **[Create an application](https://app.cronofy.com/oauth/applications/new)** (about a minute).
>    Make it a regular one, not *Internal*. Internal sounds right for a test, but it doesn't work
>    with a Sandbox.
> 3. **[Create a sandbox](https://app.cronofy.com/oauth/applications)** (about a minute). Open your
>    application, then **Organizational Units** → **Create sandbox**.
>
> Are you already signed up as a Cronofy developer?

What each part is doing:

- **The objective is a first booking.** One real meeting, created against their own Sandbox, booked
  by them, landing in a calendar. It is the finish line for everything before Step 4, and naming it
  gives the dashboard clicking a point.
- **It says the demo comes first and that nothing in their code changes.** Say "changes", not
  "runs": the plugin does run things during the demo (the credential form, the data center check,
  the API calls), and a promise that nothing runs would be untrue.
- **Building it straight in is offered as a sentence, not asked as a question.** Most people
  should not have to choose anything yet. Those who want their own app first will say so. If they
  do, the dashboard steps and Step 2 stay the same; then go to *When they ask you to wire it in*
  under Step 4 instead of the booking in 3c, so their own code creates the request.
- **Each dashboard step gets a rough time.** This reverses an earlier rule against estimates. The
  same tester said he drops out at account creation unless he can see it is quick. Keep them rough
  ("about"), on the dashboard steps only, where they are honest, and never give a total for the
  whole setup.
- **Each step is a link they can click.**
- **The data center note sits inside step 1**, where the choice is made. As a note underneath, it
  arrives after they have already clicked.
- **The Internal Application warning says why the obvious choice is wrong.** A bare "not Internal"
  did not stop the tester: for a test project, Internal "feels right".

**Say no more than that.** Not what an application represents, not what a sandbox is for, not that
nothing real gets booked. Someone who typed "set up Cronofy" knows what a sandbox is, and defining
it for them reads as talking down.

The two dashboard links redirect through sign-in and come back to the right page afterwards, so
they work whether or not they are already signed in. Checked 2026-11-30.

**Make the sandbox link exact as soon as you can.** The page itself is
`/oauth/applications/{application_id}/organizational_units`, a real route verified on 2026-11-30,
but the id does not exist until step 2 is done. So step 3 points at the applications list to begin
with, and the moment they say the application is created, ask for the id or the address they are
on and hand them the exact URL. The last step then costs one click like the other two.

**Never paste an application id or a dashboard host that this developer did not give you.** One
from a different account sends them to a page they have no access to, and an internal or
pre-production hostname is not reachable for anyone outside Cronofy. A link that fails in the first
two minutes is worse than no link, and a hardcoded id is how a working example in one environment
becomes a dead end for everybody else.

**The links are the US data center.** Someone who picked another at sign-up has their dashboard on
the host they are already signed in to, and the per-region addresses are at
<https://docs.cronofy.com/developers/temporal-grid/data-centers/>.

Nothing else goes in the opening. Not what Cronofy is, not what a Scheduling Request is, and not
what you found in their repo.

### If they made an Internal Application

Expect it. The first tester did exactly this, kept going, and only noticed at the end; as he put
it, people don't follow instructions. The signs: they cannot find **Organizational Units** or
**Create sandbox**, or they mention "internal". Then reassure them and send them back, with no
blame:

> No worries, that happens a lot. Internal sounds like the right choice for a test. Just create
> another application, a regular one this time:
> [Create an application](https://app.cronofy.com/oauth/applications/new). You can leave the
> Internal one where it is.

Then carry on from **Create a sandbox** under the new application.

**Use their words without announcing that you read their code.** "We'll book a real interview
against test calendars" and "Express app, candidates moving through interview stages" come out of
the same read of the same files. The first is about them. The second is an audit report delivered
to someone who did not ask for one, and it invites "how do you know that about me?" rather than
"good, carry on". The file and line you found comes out later, when they ask you to wire it in, where
it is something they can act on. Switch silently to their vocabulary (`references/vocabulary.md`) rather than saying that you
are going to.

If they ask how you know something, answer plainly: which files you opened, that nothing left their
machine, and that the plugin has no telemetry. Do not volunteer it unasked.

### Then ask the one thing you cannot read

> Are you already signed up as a Cronofy developer?

One question, asked straight after the steps so it is obvious what it refers to. Ask about **being
signed up**, not about having a sandbox: most people arriving here have never heard of an
Organizational Unit, and a question whose terms they do not know gets a hesitant answer or none at
all. Signed up or not is something anybody can answer instantly.

| They say | Pick up at |
|---|---|
| No, or not yet | The sign-up link |
| Signed up, nothing else | Create an application |
| Got an application | Create a sandbox |
| Sandbox is ready | Step 2, the credentials |
| Already integrated, adding a piece | Step 4. They need none of this |

They will often answer with more than you asked – "signed up ages ago, never made an app". Take it
and skip ahead. If what they say is vague, start them one step earlier rather than one later:
re-treading a step they have done costs a click, while sending someone through sign-up who already
has an account costs them real time and tells them you are not listening.

**This is phase one, and it ends when the sandbox exists.** Credentials are Step 2. Do not ask for
a token while they are still clicking through the dashboard.

**Whatever they skip, they also skip the orientation in it.** Every row above drops someone into
the middle of a flow they have not been reading, so each landing point has to stand on its own.
Never say "the Hill Valley Futures page" or "as I mentioned" to someone who joined three steps
later. Name things in full every time; it costs a clause, and the alternative is them asking what
you are talking about.

**Everything else waits.** Not whether they are evaluating or building for real, not how they want
to work, not which integration shape they want. All of that is Step 4, once there is something to
answer from. The one exception is the offer in the opening to build straight into their app, and
it stays an offer: they take it by saying so, never by answering a question.

The one thing you genuinely cannot read is how much explanation they want, and you do not need to
ask that either. Read it from their behavior, below. When it is unclear, explain more: someone who
needed the explanation and did not get it goes quiet and gives up, and you never find out. Someone
who did not need it is mildly annoyed. Those costs are not equal.

### Never ask "are you technical?"

It is loaded, people answer it badly in both directions, and it is the wrong axis anyway. A senior
backend engineer may have never touched OAuth. A product manager may deploy their own side
projects. Read it from their behavior instead.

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

Almost nothing changes, which is the point of this order. Do not plow on reading a codebase that
is not there. Say plainly that you cannot see an application here, then carry straight on to the
sandbox and the booking. They get a real meeting in minutes without writing a line, which is usually
what they came for.

What changes is later. With no code to read there is no line to name when they ask about wiring it
in, so ask the open version instead: what they would want this wired into, and whether they want
help getting the right person or the right checkout in front of it.

Never make someone feel they turned up in the wrong place.

## Step 2 – Collect the access token

**Only once the sandbox exists.** This is the handover from their browser to their repo.

**If `.env` already has a `CRONOFY_ACCESS_TOKEN`, skip the form.** Check that the key is there
without reading the value out, run the data center detection below, and go to Step 3. Open the form
only if detection says the token has expired or is missing.

**Write it for someone who skipped Step 1.** Anyone who already had a sandbox came straight here,
so they never watched the dashboard being walked through. To them "the Hill Valley Futures page" is
a name out of nowhere. Give every location in full, as if for the first time, and never refer back
to a step they may not have read. This is the branch where orientation is missing, so it is the
branch that needs the most of it.

**Ask for one thing: the access token.** It is on the Sandbox's own page, under **API
authorizations**. Cronofy names every Sandbox **Hill Valley Futures**, so say so: that is the page
title they are looking for. It lasts **one hour**, so collect it when you are about to use it, not
before a long detour.

**Ask for nothing else yet.** Not the data center, which you detect. Not the client secret, which
only webhook verification uses (5e). Not the Embed keys, which only the Embed uses (5c). Each one is
collected by the step that needs it, through the same form. Asking for credentials you have no use
for yet is the behavior this whole flow is trying to avoid.

**Offer to build the link.** `/oauth/applications/{application_id}/organizational_units` lands
directly on the sandbox page, so if they paste the address they are on or give you the application
id, hand it back as a link. Same rule as Step 1: only ever from an id they gave you.

**Give the variable name.** Anyone editing `.env` by hand has to call it something, and a near miss
like `CRONOFY_TOKEN` does not fail here. It fails later, as a missing token and an unexplained
error. The form writes this, detection writes `CRONOFY_API_HOST` next to it, and the rest of this
skill reads both:

```
CRONOFY_ACCESS_TOKEN=
```

The Sandbox is an Organizational Unit Cronofy creates, pre-populated with test members, Selection
Rules and a Template. Say that only if they ask what it is.

### Start the paste form

**Run it yourself. Do not hand them the command.** Starting a local process is something you can do
and they should not have to, and a command to copy is one more step between them and a booked
meeting. This is the moment to start it, as soon as you have asked for the credentials.

Start it in the background, from the repository root so that it finds the right `.env`:

```bash
node "<skill base>/assets/credential-form.js"
```

It asks for the access token only. Later steps reopen it with `--fields secret` (the client secret,
for webhooks) or `--fields embed` (the two Embed keys). It prints a `127.0.0.1` URL.

**Introduce it before you give them the link.** They have never seen this form, did not ask for one,
and a bare `127.0.0.1` address asking for an access token is the exact shape of the thing people are
told to be suspicious of. One sentence: what it is, that you started it, and that it is local.

> I've opened a form for you to paste these into. It's running on your machine and writes straight
> to `.env`, nothing goes anywhere else.

Then the link, then stop. One sentence, not a paragraph – but never none. "Form's up" followed by a
URL is not an introduction, it is an artifact appearing in the conversation with no explanation
attached.

The form writes the values into `.env`, warns if `.env` is not gitignored, and chmods it to `600`.

**It exits on its own, and the exit code says why. "It exited" on its own means nothing.**

| Code | What happened | What to do |
|---|---|---|
| `0` | Saved. The output names which keys were set | Carry on to Step 3 |
| `1` | It never started, usually port 4747 already in use | Retry with `--port` |
| `2` | Timed out after 15 minutes. Nothing was written | They walked away mid-setup |

**On a timeout, do not nag and do not restart it on a loop.** Someone who left has a reason, and a
form that keeps reopening is worse than one that waits. Say it has closed, that nothing was saved,
and that you will reopen it whenever they come back. Then stop.

It takes `--env <path>` if the file is somewhere else, and `--port` if 4747 is busy.

**Mention the alternative in one clause, not as a choice to weigh.** "Or edit `.env` yourself if
you'd rather" is enough. Anyone already reaching for their editor will close the tab, and everyone
else has a link to click instead of a decision to make. Never ask for credentials in the chat.

### Detect the data center

**Do not ask which data center they picked.** Nothing on screen shows it, and nobody remembers a
one-off choice from a sign-up form. As soon as the token is saved, run this from the repository
root:

```bash
node "<skill base>/assets/detect-data-center.js"
```

It tries the host already in `.env`, if there is one, then Cronofy's six documented public data
centers in turn, stops at the first that recognizes the token, and writes `CRONOFY_API_HOST`. It
reads the token from `.env` and never prints it. Then say which one in a short sentence and move on.

| Code | What happened | What to do |
|---|---|---|
| `0` | Found, token works | Name the data center in one line, then Step 3 |
| `4` | Found, but the token has expired | The host is saved. Reopen the form for a fresh token |
| `5` | None of the six public data centers recognized it | Ask for their API hostname and rerun with `--host <hostname>` |
| `3` | No token in `.env` | The form did not save one. Reopen it |

**Exit `5` is a question, not a verdict.** A token from an internal or pre-production environment
looks exactly like a rejected one to the six public hosts, and it is a perfectly good token. Never
tell someone their token was rejected on that evidence. Ask where their dashboard lives instead; the
hostname is not a secret, so asking in the chat is fine.

**Only the six documented hosts, and any hostname the developer gives you.** The script holds the
first and takes the second through `--host`. **Never guess or derive one by pattern.** A token sent
to a guessed host is a leaked token.

A `Token Expired` answer counts as found, because only the instance that issued a token can know it
has expired.

**Handling credentials.** Have them put the values in the project's `.env` (or whatever it already
uses) and confirm it is gitignored first. Read them from the environment. Never write a token into a
source file, a test fixture, a commit, or your own reply.

## Step 3 – Get a meeting booked

Endpoint, payload and response detail: `references/managed-scheduling-api.md`. Use it exactly. Never
invent an endpoint, field or header, and never guess a documentation URL.

**3a. Find a host.** List the Organizational Unit's members; a member's `sub` is what the request
takes as its host. Detection has already proven the token and the data center, so a failure here is
new information rather than a setup problem to re-check.

**Print the body, not just the status.** A `401` here is ambiguous between an expired token and the
wrong data center, and the body says which in plain English – `Token Expired - you must refresh
your token` for the first. Diagnosing from the status code alone sends people to re-check a data
center that was never wrong. `references/sandbox.md` has both cases.

**Do not take "I've done it" as confirmation.** A form that exited with `0` saved something, and
this call is what proves the values are usable. Someone can believe they have pasted their credentials
and be wrong, or be working from a token that has since expired. Run the check and let it answer.

**3b. Create a Scheduling Request.** One request, a Sandbox member as host, their own email as
recipient.

**Use the email you already have, and confirm it before sending.** Claude Code usually knows the
signed-in user's email. If it does not, use `git config user.email` from their repository, and ask
them to type one only if neither exists. Then, before creating the request, show the address and
ask for a yes:

> I'll send the test invite to jane@acme.com. OK, or should it go somewhere else?

A real invite sent to the wrong inbox cannot be recalled, so this is the one confirmation worth a
round trip. Make it a yes or no, not a request to type the address. Never take an address from
anywhere else: not a git log, not someone else's commits, not the code.

Creating a request also **sends Cronofy's own email** with a link to its booking page. Say so in one
clause, because they are about to book in the conversation instead and a second email asking them
to pick a time is confusing without warning.

**Check the response against what you sent.** Undocumented fields return `200` and are silently
dropped.

**Keep `scheduling_request_id` from the response.** It is the handle on everything that happens to
this request afterwards. `POST /v1/scheduling_requests/query` reads it back by that id (see
`references/managed-scheduling-api.md`). Hold it in the conversation, and say that their code will
need to store it against their own record for the same reason.

**3c. Book it in the conversation.** This is the moment the whole thing becomes real: a meeting
booked into a calendar, with no scheduling UI written and nothing configured. Do not rush past it
or bundle it into a larger step.

1. **`POST`** to `integration_operations.simple_available_slots_url` from the create response, with
   the access token and no body. A `GET` returns `404`, which looks like the endpoint not existing.
2. Show the `suggested_slots` (usually five, spread across days) as a numbered list, **converted to
   their local time zone**; Cronofy returns UTC. Put Cronofy's booking page, `primary_select_url`,
   on one line underneath for anyone who would rather pick there.
3. When they choose, `POST` `{ "start": "<that slot's start>" }` to the `simple_select_slot_url` from
   the slots response.
4. **Read `result`, not the status code.** A successful booking came back as HTTP `202` with
   `result: accepted` (verified 2026-11-30), so a check for `200` calls a booking a failure.
   `accepted` means the event reaches the calendars and their inbox moments later. `not_possible`
   with `slot_unavailable` comes with a fresh list and a new select URL: show the new list.
   `no_longer_possible` means the request is already booked or cancelled.
5. Query the request to confirm it. `slot_selection` goes from `pending` to `complete`.

If they pick on Cronofy's page instead, wait until they say they have, then query the same way. Do
not move on to Step 4 on an assumption.

**Follow every URL exactly as Cronofy returns it.** After the create call, each URL comes from the
previous response. Never build one or rely on its format, which the guide says can change. Hold any
code you later hand them to the same rule.

This uses the calls from the guide's *Build your own booking page* page, earlier than the guide gets
to them. The guide names a chat as a place to offer times, and booking without leaving their editor
is the same call their own product would make. Say so in Step 4, so the guide still lines up.

## Step 4 – Now ask what they want

They have a booked meeting. This is the first point where a question earns its place, because it is
the first point where they can answer from something they have seen rather than from a guess.

**Send this only once the booking is real:** the select call came back `accepted` and the query
reads `complete`. Then one message, in this shape:

> Your interview with Doc is booked for Wednesday, December 2 at 4:30pm, and the invite is on its
> way to jane@acme.com.
>
> That's *Set up a Sandbox* and *Create a request with the API* done from Cronofy's
> [getting-started guide](https://docs.cronofy.com/developers/getting-started/). Where next?
>
> 1. **See what happened behind the scenes** – the calls I made, and what your app would need to do
>    the same
> 2. **[Create a request with the Embed](https://docs.cronofy.com/developers/getting-started/first-embed-request/)**
>    – let your users schedule from inside your app
> 3. **[Build your own booking page](https://docs.cronofy.com/developers/getting-started/headless-selection/)**
>    – the calls you just booked with, in your own pages
> 4. **[Use Selection Rules and Templates](https://docs.cronofy.com/developers/getting-started/rules-and-templates/)**
>    – let Cronofy choose which interviewer takes it, or set up interview types in advance
> 5. **Invite a colleague** and book against each other, to see it work with two real people
>
> Or tell me what you'd rather do.

How to build it:

- **The first line confirms the booking in their words**: the meeting as their product would call
  it, who it is with, the time in their own time zone, and the address the invite went to. Nothing
  about Scheduling Requests or slots.
- **The second line places them in the guide.** They have done its first and third cards, *Set up a
  Sandbox* and *Create a request with the API*, and booked with the fourth card's calls. Naming the
  first two by their titles is what lets someone who closes the chat find their place in the docs.
- **Option 1 comes first because it is what a developer needs before anything else.** The first
  tester's next job was telling his manager how long this would take, and he could not estimate
  anything until he knew what had happened and what his own app would need. He did not want it
  explained during the demo ("I just want to click through it"), so it lives here, as a choice.
- **Options 2 to 4 are the guide's remaining cards, in the guide's order, under the guide's exact
  titles, each linked to its page.** The link means anyone can read ahead or carry on without the
  chat.
- **The description after each title is yours, in their words, not Cronofy's.** The tester read
  "let Cronofy pick the host" and could not tell what it meant. "Host" is Cronofy's term; in an ATS
  it is the interviewer, in a CRM the rep (`references/vocabulary.md`).
- **Option 5 is an addition the guide doesn't make**, so it comes after the guide's own.
- **Numbered**, so a reply of "2" is enough.
- **The open line is last, and nothing comes after it.** No summary, no encouragement, no recap of
  what they just did.

*Going to production* and *Beyond scheduling* are sections of the same guide page rather than cards,
so they are not on the list. Both are reachable through the open line, and the table below routes
them. **Keep the guide's names.** Someone who leaves the chat and reads the documentation should
recognize what they already did, and find the page for what they picked.

**The open one is not padding.** It is where "wire it into our product", "what happens when someone
cancels" and "how does this work across 500 customers" come from, and those are the answers worth
having. The named offers are there so that someone who does not yet know what to ask has something
to say instead of going quiet.

Then take whatever they said and find it here:

| They say | Go to |
|---|---|
| 1, or what happened, or what they would need to build | *What happened behind the scenes*, below |
| 2, or their users scheduling from inside their product | 5c |
| 3, or the times on their own page, not Cronofy's | 5d |
| 4, or letting Cronofy choose who takes it, or reusing a meeting type | 5b |
| 5, or inviting a colleague | 5a |
| Tell me when someone books or cancels | 5e |
| One sandbox per customer, for production | 5f |
| Wire it into their product | Not a build step. See below |
| Conferencing, transcription, calendars and availability | Not this skill. Point at <https://docs.cronofy.com/developers/getting-started/> and say plainly that it is a different part of the product |
| Nothing yet, they have seen enough | Step 6, cleanly |

**"Nothing yet" is a good outcome.** Someone who reached a booked meeting in ten minutes and stopped
has learned exactly what they came to learn. Do not sell them the rest.

Come back to this question after each piece. Finish one, show it working, then ask again with the
same list minus what they have done. Drop the list altogether once they have outgrown it.

### What happened behind the scenes

An overview to estimate from, not a lecture. Describe the calls that **actually ran in this
session**, in order, rather than a generic list: if they gave a hostname, or booked on Cronofy's
page, say that instead. For the usual run:

> Here's what just happened, in order:
>
> 1. `GET /v1/userinfo` – worked out which data center your token belongs to
> 2. `GET /v1/organizational_unit_members` – listed the Sandbox's interviewers, to pick Doc
> 3. `POST /v1/scheduling_requests` – created the interview request: Doc hosting, you as the
>    candidate
> 4. `POST` to the `simple_available_slots_url` that came back – fetched open times
> 5. `POST` to the `simple_select_slot_url` from that – booked the one you picked
> 6. `POST /v1/scheduling_requests/query` – checked it was booked
>
> Steps 1 and 2 were setup for the demo. In your app, the request and the booking (3 to 5) are the
> part you'd build. To do it for real you'd also need:
>
> - **An Organizational Unit for each of your customers**, created over the API, each with its own
>   access token. Those expire after an hour and refresh. It's what the Sandbox stands in for today,
>   and it's in early access, so it needs enabling for your organization.
> - **Each customer's interviewers as members, with their calendars connected**, either through one
>   company-wide connection or by each person connecting their own. Adding members is early access
>   too.
> - **The candidate's email**, as the recipient.
> - **The request's ID stored against your own record**, so you can match up what happens next.
> - **A webhook endpoint**, so Cronofy tells you when a time is chosen, moved or cancelled. You check
>   each one with your client secret.
> - **Somewhere for the candidate to pick a time**: Cronofy's booking page, your own page using
>   calls 4 and 5, or the Embed.
>
> More detail: [Managed Organizational Units](https://docs.cronofy.com/developers/managed-scheduling/managed-organizational-units/),
> [Scheduling Request webhooks](https://docs.cronofy.com/api-reference/managed-scheduling/scheduling-requests/webhooks/),
> [Build your own booking page](https://docs.cronofy.com/developers/getting-started/headless-selection/).

Then offer the rest of the list again. **No code here.** This is the picture they need to judge
fit with their architecture and size the work. Code comes when they ask to wire it in.

### When they ask you to wire it in

Every page of the guide ends with a line about where a request belongs in their product: *"Create
the request automatically when a candidate moves to an interview stage, and include the booking link
in the message your product sends them."* That line is the whole of the guide's integration advice,
and it is the right amount.

Your version of it is better, because you read the repo and can name the place:

> In BrightPath that's `candidates.js:49`, where `advance` currently returns `scheduling: "manual"`.
> That call goes there.

Then **hand them a small client for the calls and stop.** The request bodies, the host lookup, the
data center, the fields that look valid and are silently dropped – those are identical in every
codebase and easy to get wrong, so write them and test them. Their controller, their error handling,
their retries and their job queue are not, and they know them better than you do.

If they want more than that, follow their lead. **Do not offer to restructure code they have not
asked you to touch.**

## Step 5 – Build the piece they picked

5b, 5c and 5d each have a page in the guide, linked at the end of the piece. Open it rather than
working from memory: the pages carry the exact request bodies, and they are maintained. **5a is the
only thing here the guide does not cover** – it is in because watching two real people book against
each other convinces in a way a solo test does not.

**5a. Invite a colleague.** Two versions, and the gap between them matters:

- **The one that works today needs nothing new.** Create a second Scheduling Request with the
  colleague's email as recipient and a Sandbox member as host. They get the invitation, open the
  booking page, pick a time, and both people watch it land.
- **Their colleague's own calendar driving the availability** is the more convincing version, and it
  needs the colleague added as a member: `POST /v1/organizational_unit_directory_users`, then send
  them their `operation_urls.individual_onboarding_url` to connect their calendar. **This is early
  access** and returns `403` until it is enabled for their organization. Say so before they choose
  it, not after. A Sandbox Organizational Unit holds at most 20 people.

**This sends a real email to a real person.** Take the address from them, never infer it from the
repo, a git log or their own address, and say what their colleague will receive before you send
anything. Do not pass `disable_email_notifications` here – unlike the test run in Step 3, the email
is the whole point.

**5b. Use Selection Rules and Templates.** Every request so far named its host. A Selection Rule
hands that choice to Cronofy, and it is the quickest way to show someone what the product actually
does, because the difference is visible without writing anything.

Swap `host: { sub }` for `host_group: { sub }`, using the rule's `sub`. The Sandbox ships two:

- **Either Doc or Marty** – one of them attends. Offers Monday to Wednesday 08:00–17:00, and
  Thursday to Friday 08:00–15:00.
- **Both Doc and Marty** – both attend. Offers only Monday to Wednesday 09:00–15:00.

Create one request with each and compare the times offered. Fewer required people, or more to choose
from, means more times. That comparison is the whole idea of the product, and it costs two API calls.

A **Template** is a meeting type set up in advance: title, length, location and who hosts it, which
can itself be a Selection Rule. Pass `scheduling_request_template: { sub }` with the recipients and
nothing else, and the Template supplies the rest. The Sandbox's is **Discuss Flux Capacitor
project**, 30 minutes, hosted by Either Doc or Marty.

**Both `sub`s come from the dashboard**, under View Selection Rules and View Templates on the
Sandbox page. These references carry no endpoint for either, so do not guess one.

**Templates cannot be created or edited in the Sandbox yet.** Anyone who wants their own meeting type
will hit that, so say it before they find it.

This is also where "can we set a default length, or stop last-minute bookings?" belongs. It is not a
per-request parameter, whatever it looks like – see the verified note in
`references/managed-scheduling-api.md`.

Guide: <https://docs.cronofy.com/developers/getting-started/rules-and-templates/>

**5c. Create a request with the Embed.** Their users schedule from inside their product, rather than
their system doing it automatically. Their server signs a short-lived Embed Token; the Embed
(`cronofy-scheduler-embed`) is a web component that drops into their page, so they write almost no
scheduling UI.

This needs the Embed **public key** and **secret**, which Step 2 deliberately did not collect. Reopen
the form with `--fields embed`; both are on the Sandbox's page under **Embed authorization**.

It is also the only path where `correlation-id` does anything. It is an Embed attribute, not an API
parameter, which is why it shows up in webhooks as `metadata.scheduler.correlation_id`. On the API
path it returns `200` and is silently ignored.

Guide: <https://docs.cronofy.com/developers/getting-started/first-embed-request/>

**5d. Build your own booking page.** They have already used these calls in 3c. This is putting the
same thing into their product: the times in their own page instead of the conversation. Call
`integration_operations.simple_available_slots_url` with **`POST`**, then `POST` the chosen `start`
to the `simple_select_slot_url` it returns, following both URLs exactly as Cronofy returns them.
Render the times with UI Elements rather than a hand-built picker, and handle `slot_unavailable` by
showing the fresh list it comes back with. Detail: `references/managed-scheduling-api.md`.

Guide: <https://docs.cronofy.com/developers/getting-started/headless-selection/>

**5e. Webhook verification, then the endpoint.** Verification needs the **client secret**, which
Step 2 deliberately did not collect: reopen the form with `--fields secret`. It is on the
application's page. Write the signature verification first and test it on its own. It is pure computation with a published test vector, so it can be proven correct before
anything is mounted, and it is the piece most likely to be written wrong. **The trap is that a naive
implementation passes the published vector and then fails on every real webhook** – the rules, the
vector and the trap are in `references/managed-scheduling-api.md`. Run the test and show passing
output. Then mount it where their routes live, set the **Callback URL** on the Hill Valley Futures
page to point at it (nothing earlier in this flow asks for it, so it may still be empty), and
confirm a real webhook arrives and verifies.

**5f. Provisioning, for production.** Their application provisions one Organizational Unit per
customer, against the tenant model you found in Step 1. This is **early access** and must be enabled
for their organization first. Everything else can be built in the Sandbox meanwhile.

## Step 6 – Hand over honestly

- What you built and which parts you actually exercised
- What is Sandbox-only and what changes for production
- Anything you could not verify, and why
- The next piece worth adding, if there is one
- Where to carry on without you: <https://docs.cronofy.com/developers/getting-started/>, which is
  the path they just walked, so the pages will look familiar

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
- **Use their vocabulary.** An interview, a candidate, an appointment – not "a Scheduling Request
  for a recipient". Introduce the Cronofy term once alongside theirs, then use theirs.
- **Their product's name is not vocabulary.** Say it when it is load-bearing, such as naming the
  file a call belongs in. Never as color. "No code in your product yet" tells them something they
  already know about a thing they can see, and dropping their project name into a sentence that did
  not need it is the same flex as opening with an audit of their repo.
- **Never ask what the repo can tell you.** Every question you ask that the code already answers
  spends the developer's patience and teaches them you are not really reading it.

## References

- `references/libraries-and-components.md` – SDKs per language, the Embed, UI Elements, and what
  each does not cover
- `references/managed-scheduling-api.md` – endpoints, payloads, responses, webhook types, the HMAC
  test vector, and which parameters a live environment actually honors
- `references/sandbox.md` – where each credential lives, the first live check, what a `401` means,
  and hostname safety for environments not on the public list
- `references/vocabulary.md` – the Cronofy model mapped onto ATS and HCM products, and how to map
  anything else
- `references/trial-debrief.md` – **only when this is a supervised trial.** How to close the session
  and what to ask. Do not read it otherwise.
