# Trying this out

This is an early trial of a Claude Code plugin that runs a live Cronofy booking demo from inside a
developer's project, then shows how to build it in. Nothing in your code changes during the demo.
We want to know whether it works and where it falls over.

You can read exactly what it does before you run it:
[`skills/cronofy-setup/SKILL.md`](skills/cronofy-setup/SKILL.md).

**About 20 minutes**, most of it waiting on you rather than the plugin.

You don't need to be a developer. If you get stuck, write down where. That's what we're looking
for.

**You'll need Claude Code, and Node.js 18 or later.** The plugin runs two small scripts on your
machine, and the test app below needs Node too. Run `node --version` in a terminal to check.

---

## 1. Install the plugin

In a terminal, anywhere:

```bash
claude plugin marketplace add cronofy/claude-plugin
claude plugin install cronofy-setup@cronofy
```

That's two commands; run them one after the other, **before** starting Claude Code. If you install from inside a running session you'll need
to restart it.

> If you see `SSH clone failed, retrying with HTTPS`, that's normal and it continues on its own.
> You don't need GitHub SSH keys set up.

## 2. Get something to test it on

Use your own project if you have one with a scheduling-shaped problem. Otherwise clone the fake ATS:

```bash
git clone https://github.com/cronofy/brightpath-ats
cd brightpath-ats
npm install
```

It's a small applicant tracking system with candidates, interview stages and panels. Realistic
enough to be a fair test.

## 3. Don't set up a Sandbox first

The plugin walks you through signing up, creating an application and creating a Sandbox, with a link
for each. That opening is part of what we're testing, so let it do it. If you already have a
Sandbox, say so when it asks and it'll skip ahead.

Use your own account rather than sharing credentials with anyone, including us.

## 4. Run it

```bash
claude
```

Then type:

```
set up Cronofy
```

Follow it from there. Before you have a meeting booked it should ask how far you've already got
with Cronofy, and check the email address it's about to send a test invite to. It shouldn't make you
type that address, or ask which data center you're on. The one exception is a Sandbox on an
internal Cronofy environment, where it will ask for the hostname. If it asks for anything else, or
makes you choose between options before the booking, tell us.

---

## What we want to know

Don't write a report. Just note anything that matches these:

- **Where did you nearly stop?** Any point you thought about giving up, or had to ask somebody.
- **When did you first think it was going to work?** The exact moment, if you can place it.
- **Anything it said that you didn't believe**, or had to check yourself.
- **Anything it got wrong about your code**, if you used your own project.
- **Anything that felt like too much, or not enough.** Too chatty, too terse, too fast, too slow.

The honest version is more useful than the polite version. If it was irritating, say it was
irritating.

## What it should never do

Tell us immediately if any of these happen:

- Asks you to paste a password, token or secret **into the chat**. It should only ever write
  credentials to a gitignored `.env`, or open a form that runs on your own machine.
- Commits anything, or pushes anything.
- Sends your code or credentials anywhere. There's no telemetry in this plugin, and there shouldn't
  be.

## Reporting back

Open an issue at https://github.com/cronofy/claude-plugin/issues, or, if someone sent you this, message them.

Rough notes are fine. "Got stuck at the credentials, didn't know which data center" is a better bug
report than a paragraph of prose.
