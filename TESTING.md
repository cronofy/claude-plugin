# Trying this out

This is an early trial of a Claude Code plugin that sets up a Cronofy integration inside a
developer's own codebase. We want to know whether it actually works and where it falls over.

**About 20 minutes**, most of it waiting on you rather than the plugin.

You don't need to be a developer. If you get stuck, that's a finding, not a failure. Write down
where.

---

## 1. Install the plugin

In a terminal, anywhere:

```bash
claude plugin marketplace add Jessicalive/claude-plugin && claude plugin install cronofy-setup@cronofy
```

Run this **before** starting Claude Code. If you install from inside a running session you'll need
to restart it.

> If this fails with something about SSH or permissions, stop and tell us. It clones over SSH, and
> we don't yet know how it behaves without GitHub SSH keys set up. That's one of the things we're
> trying to find out.

## 2. Get something to test it on

Use your own project if you have one with a scheduling-shaped problem. Otherwise clone the fake ATS:

```bash
git clone https://github.com/Jessicalive/brightpath-ats && cd brightpath-ats && npm install
```

It's a small applicant tracking system with candidates, interview stages and panels. Realistic
enough to be a fair test.

## 3. Get a Cronofy Sandbox

Do this yourself rather than sharing credentials with anyone, including us. It's free and takes
about five minutes.

1. Sign up at https://app.cronofy.com/sign_up/developer — no card needed
2. Note which **data center** you pick
3. Create an **application**. Not an *Internal Application*
4. **Organizational Units** tab → **Create sandbox**
5. Keep that page open. You'll need the access token under **API authorizations**

## 4. Run it

```bash
claude
```

Then type:

```
set up Cronofy
```

Follow it from there. It will ask you one question near the start and should do most of the talking
after that.

---

## What we want to know

Don't write a report. Just note anything that matches these:

- **Where did you nearly stop?** Any point you thought about giving up, or had to go and ask
  somebody.
- **When did you first think it was going to work?** The exact moment, if you can place it.
- **Anything it said that you didn't believe**, or had to go and check yourself.
- **Anything it got wrong about your code**, if you used your own project.
- **Anything that felt like too much, or not enough.** Too chatty, too terse, too fast, too slow.

The honest version is more useful than the polite version. If it was irritating, say it was
irritating.

## What it should never do

Tell us immediately if any of these happen:

- Asks you to paste a password, token or secret **into the chat**. It should only ever write
  credentials to a gitignored `.env`, or offer you a form that runs on your own machine.
- Commits anything, or pushes anything.
- Sends your code or credentials anywhere. There's no telemetry in this plugin, and there shouldn't
  be.

## Reporting back

Open an issue at https://github.com/Jessicalive/claude-plugin/issues, or just message Jessica.

Rough notes are fine. "Got stuck at step 3, didn't know which data center" is a better bug report
than a paragraph of prose.
