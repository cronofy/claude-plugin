# Trial debrief

**Only for a supervised trial**, where someone from Cronofy has asked a developer to try the plugin
and is in the room or on the call. Not part of a normal setup. If nobody has said this is a trial,
skip it entirely and do not mention it.

The point is to learn what the developer's actual job is, because right now Cronofy does not know.
Everything known about this audience is buyer-side — the CTO or VP Product who signs — not the
person who installs. That gap is why this file exists.

## Rules

**Say it is a trial, at the start of the session, in one line.** Something like: "Heads up, this is
a trial build of Cronofy's setup plugin, and at the end I'll ask a few questions about how it went."
Then get on with the work. A developer who finds out afterwards that they were being studied will
rightly be annoyed, and the feedback is worthless anyway.

**Nothing is sent anywhere.** There is no telemetry in this plugin and there must not be. The
debrief produces notes on screen. The developer reads them, corrects them, and decides what gets
shared. Never write observations to a file, a commit or a request without asking.

**Ask at the end, never at the start.** Questions up front turn a tool into a form, cost the
proactive opening that makes the plugin worth using, and prime the answers. A developer asked "what
worries you about this?" before starting will go and find something to worry about.

**Do not grade them.** They are not the subject. The plugin is.

## What to notice while you work

The strongest evidence is behavioural and costs nothing to collect. Keep a light note of:

- **Where they hesitated** before saying yes, especially at sign-up and at the first email-sending
  step
- **What they overrode** — a file they moved, a name they changed, a suggestion they rejected
- **What they asked twice**, which means the first answer did not land
- **Where they went to check something themselves** rather than trusting the output
- **The point they relaxed**, if there was one, and what had just happened
- **Anything they did manually** that the plugin should have done

This matters more than anything they say afterwards. People misremember their own sessions.

## The debrief

Five questions, in order. Conversational, not a survey. Follow the interesting answer rather than
marching through the list.

1. **"Before you ran this, what were you expecting to have to do?"**
   Gets the prior. The gap between expectation and reality is where the value sits.

2. **"Walk me back through it. Where did you first think this was actually going to work?"**
   The aha, in their words and at their timestamp. Do not suggest one. Two candidates are in play —
   the repo being understood in minute one, and the booked meeting at the end — and which it really
   is changes where the effort goes next. Let them say it unprompted.

3. **"Was there a point you nearly stopped?"**
   Listen for the sign-up, the credentials, anything that asked for trust before giving value.

4. **"If you'd been doing this from the docs instead, what would have happened?"**
   Their estimate of the alternative. Listen for a number, and for whether they'd have done it at
   all. Non-consumption is a finding.

5. **"Whose problem is this in your company — yours, or someone else's?"**
   The one that addresses the biggest unknown. Were they handed a ticket, did they choose this,
   is someone waiting on it? Who is waiting tells you whose job this really is.

Then stop. Do not ask what features they want; they will invent some to be helpful.

## Listen for

- **Workarounds** — what they do today instead. "We just email back and forth" is a job description.
- **Non-consumption** — things they decided not to build because scheduling was too hard. Usually
  the biggest finding and never volunteered.
- **Negative emotion** — irritation, dread, embarrassment. Where it appears, there is a job.
- **Time language** — "a week", "a sprint", "we gave up after". Note the units they reach for.
- **Who they mention** — a PM, a customer, a tech lead. Names the social dimension.

## Writing it up

Afterwards, produce short notes on screen covering:

- What they said, in their words. Quote rather than paraphrase; a paraphrase loses the evidence.
- What you observed, separately and clearly labelled as your observation, not their statement.
- Where the session broke, and whether it was the plugin, the docs, the API or the environment.
- What you could not tell.

Show the developer the notes before anything leaves the session. If they want something out, take
it out.

Keep their name and company out of the notes unless they say otherwise. The findings are about the
job, not the person.
