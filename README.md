# Cronofy for Claude Code

Try Cronofy from Claude Code: a live booking demo first, then how to build it into your app.

This plugin gives Claude Code what it needs to set up Cronofy properly: the current API reference,
which parts the SDKs cover and which they don't, and the traps the docs don't mention. It starts
with a demo, getting you to a real booked meeting against a live Sandbox and checking each step as
it goes. Nothing in your code changes during the demo. Afterwards it shows you what happened and
helps with whichever piece you want next. If you'd rather build it straight into your app, say so.

**Want to see exactly what it will do before you run it?** It's all in one readable file:
[`skills/cronofy-setup/SKILL.md`](skills/cronofy-setup/SKILL.md).

## Install

```bash
claude plugin marketplace add cronofy/claude-plugin
claude plugin install cronofy-setup@cronofy
```

Run them one after the other. They're on separate lines rather than joined with `&&` because
Windows PowerShell rejects `&&`.

Then open Claude Code in your project and say what you want:

```
set up Cronofy
```

"Add interview scheduling", "integrate Cronofy" and "book meetings from my app" all work too. You
don't need to remember the plugin's name.

Install it from a terminal before starting Claude Code. Installing from inside a running session
means restarting it before the plugin loads.

### Updating

Installing again doesn't pick up a new version on its own, because Claude Code keeps serving its
cached copy. Clear the cache in between:

```bash
claude plugin marketplace update cronofy
rm -rf ~/.claude/plugins/cache/cronofy
claude plugin install cronofy-setup@cronofy
```

On Windows, instead of the middle line, delete the folder `.claude\plugins\cache\cronofy` inside your
user folder.

## What it does

It's [the getting-started guide](https://docs.cronofy.com/developers/getting-started/) as a
conversation. It follows the guide's steps under the guide's names, but it reads your repo, makes
the calls for you and checks that each step worked.

1. **Gets you a Sandbox.** Three dashboard steps, each one a link: sign up (about two minutes),
   create an application and create a Sandbox (about a minute each). If you've done some of them
   already, it picks up where you are.
2. **Asks for one credential.** Your Sandbox's access token, through a small form on your own
   machine that writes it straight into your gitignored `.env`. You can edit the file yourself
   instead. It works out which data center you're on by itself.
3. **Books a meeting in the conversation.** It creates a real Scheduling Request against your
   Sandbox, shows you open times in your own time zone and books the one you pick. The invite lands
   in your inbox. Nothing in your code changes.
4. **Then asks what you want next.** See what happened behind the scenes and what your app would
   need, or take one of the guide's next steps: create a request with the Embed, build your own
   booking page, or use Selection Rules and Templates. You can also invite a colleague and book
   against each other, or stop there, which is a good outcome too.
5. **Does that one piece**, checks it against the Sandbox, and asks again.

## What it won't do

- **Rebuild what Cronofy already ships.** If you're about to hand-write a slot picker, it will point
  you at the Scheduler Embed or UI Elements instead. Same for OAuth, token refresh and time zone
  handling, which the SDKs already cover.
- **Invent an endpoint.** Everything comes from a bundled reference. Where that reference doesn't
  cover something, it says so and links the API reference rather than guessing.
- **Write your integration for you.** It names the line where the call belongs and gives you tested
  code for the parts that are identical in every codebase and easy to get wrong. Your controller,
  your error handling and your job queue are yours.
- **Commit anything**, or write a credential into your repo.
- **Create your account.** Sign-up and creating an application are dashboard steps. It links you to
  each one and waits.
- **Ask for a credential in the chat.** They go into your `.env` and are read from the environment.

## What you'll need

- Claude Code
- Node.js 18 or later. The plugin runs two small scripts on your machine: the credential form and
  the check that finds your data center. Run `node --version` to see what you have.
- Ideally, the repository you're adding scheduling to. Without one you still get as far as a booked
  meeting.
- A Cronofy developer account, an application and a Sandbox. You don't need them before you start,
  since the plugin links you to each step.

## Trying it out

This is an early trial and we're collecting feedback. [TESTING.md](TESTING.md) walks through it in
about 20 minutes, including a [fake ATS](https://github.com/cronofy/brightpath-ats) to test
against if you don't have a suitable project on hand.

## Early access

Provisioning Managed Organizational Units and adding members are in Cronofy's early access program
and need enabling for your organization. Contact support@cronofy.com or your account manager. The
Sandbox path works today, so you can build and test everything else while that's arranged.

## Documentation

- [Getting started](https://docs.cronofy.com/developers/getting-started/)
- [API reference](https://docs.cronofy.com/api-reference/)
- [API libraries](https://docs.cronofy.com/api-reference/fundamentals/api-libraries/)

## Feedback

If it gets something wrong, writes code that doesn't work, or sends you down a path
that wastes your time, we want to know: support@cronofy.com, or open an issue.

## License

MIT. See [LICENSE](LICENSE).
