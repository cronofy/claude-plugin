# Cronofy for Claude Code

Add Cronofy scheduling to your application, built and verified in your own codebase.

This plugin gives Claude Code what it needs to integrate Cronofy properly: the current API
reference, which parts the SDKs cover and which they don't, and the traps that cost people hours.
It reads your repo, writes the integration into it, and tests each step against a live Sandbox
before telling you it works.

## Install

```bash
claude plugin marketplace add Jessicalive/claude-plugin && claude plugin install cronofy-setup@cronofy
```

Then open Claude Code in your project and say what you want:

```
set up Cronofy
```

"Add interview scheduling", "integrate Cronofy" and "book meetings from my app" all work too. You
don't need to remember the plugin's name.

Install it from a terminal before starting Claude Code. Installing from inside a running session
means restarting it before the plugin loads.

## What it does

It works through the integration in order, and runs a real check at each step rather than handing
you code it hasn't exercised.

1. **Reads your repo.** Your stack, how you handle secrets, where your routes live, what a customer
   is in your schema, and the place scheduling actually belongs.
2. **Writes and tests your webhook signature verification.** No account needed. This is the piece
   most often written wrong, and it can be proven correct before you sign up for anything.
3. **Picks the integration shape with you.** Whether your users create meetings from inside your
   product, or your system creates them automatically, and where the recipient picks a time.
4. **Walks you through getting a Sandbox**, so you can build against test members without
   connecting a real calendar.
5. **Builds it into your code**, one piece at a time, checking each against the Sandbox.

## What it won't do

- **Rebuild what Cronofy already ships.** If you're about to hand-write a slot picker, it will point
  you at the Scheduler Embed or UI Elements instead. Same for OAuth, token refresh and timezone
  handling, which the SDKs already cover.
- **Invent an endpoint.** Everything comes from a bundled reference. Where that reference doesn't
  cover something, it says so and links the API reference rather than guessing.
- **Commit anything**, or write a credential into your repo.
- **Create your account.** Sign-up and creating an application are dashboard steps. It gives you the
  exact sequence and waits.

## What you'll need

Nothing to start. Steps 1 and 2 above run against your repo alone.

Before step 4 you'll need a Cronofy account, an application and a Sandbox, which takes about five
minutes at [the developer sign-up](https://app.cronofy.com/sign_up/developer). No card required.
You'll then be asked for your API host, your Organizational Unit access token and your client
secret, which go in your gitignored `.env` and are read from the environment.

## Requirements

- Claude Code
- A repository for the application you're adding scheduling to

## Trying it out

This is an early trial and we're collecting feedback. [TESTING.md](TESTING.md) walks through it in
about 20 minutes, including a [fake ATS](https://github.com/Jessicalive/brightpath-ats) to test
against if you don't have a suitable project to hand.

## Early access

Provisioning Managed Organizational Units and adding members are in Cronofy's early access program
and need enabling for your organization. Contact support@cronofy.com or your account manager. The
Sandbox path works today, so you can build and test everything else while that's arranged.

## Documentation

- [Getting started](https://docs.cronofy.com/developers/getting-started/)
- [API reference](https://docs.cronofy.com/api-reference/)
- [API libraries](https://docs.cronofy.com/api-reference/fundamentals/api-libraries/)

## Feedback

This is new. If it gets something wrong, writes code that doesn't work, or sends you down a path
that wastes your time, we want to know: support@cronofy.com, or open an issue.

## License

MIT. See [LICENSE](LICENSE).
