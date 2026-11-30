# Getting a Sandbox

The Sandbox lets a developer build and test the whole integration without connecting a real
calendar. It is an Organizational Unit Cronofy creates, called **Hill Valley Futures**, with test
members, Selection Rules and a Template already in place.

**These steps happen in the Cronofy dashboard. You cannot do them.** Give them to the developer,
then wait for what you need back. Do not try to automate sign-up.

Reference: <https://docs.cronofy.com/developers/getting-started/set-up-a-sandbox/>

---

## The steps

**Step 1 of the skill has them, with the links.** Sign up, create an application, create a sandbox.
<https://docs.cronofy.com/developers/getting-started/set-up-a-sandbox/> is the maintained version
with screenshots, for anyone who wants to follow along on the page.

Two details worth having while you work: the Organizational Unit id is `hill_valley_futures_sandbox`,
and **Doc Brown** is the member the documentation uses as a host.

**The callback URL is not part of this.** It is set on the same page, which makes it tempting to do
while they are there, but nothing until the webhook piece needs it and a URL set now is a URL that
points nowhere. Leave it until 5e, then a request inspector or temporary webhook testing site is
enough while developing.

---

## What to collect, and when

Each value is collected by the step that needs it, never all at once:

| Needed | Where it is | Collected | How |
|---|---|---|---|
| Organizational Unit access token | Hill Valley Futures page, under **API authorizations** | Step 2 | `credential-form.js` (default) |
| Data center | Nowhere on screen | Step 2, detected | `detect-data-center.js` |
| Client secret | The application's page | 5e, webhooks | `credential-form.js --fields secret` |
| Embed public key (`EMB_…`) | Hill Valley Futures page, under **Embed authorization** | 5c, the Embed | `credential-form.js --fields embed` |
| Embed secret (`ESK_…`) | Same place | 5c, the Embed | Same form |

**Before they paste anything:** confirm the project's `.env` (or equivalent) is gitignored, and have
them put the values there. Read from the environment. Never write a credential into a source file,
a test fixture, a commit, or a reply. If the repository has secret scanning, say so – it will block
the commit, which is the correct outcome but a confusing surprise.

---

## Data centers

Six public ones. <https://docs.cronofy.com/developers/temporal-grid/data-centers/> lists each with
its API host, its dashboard host and its SDK identifier, which is more than a copy here would carry.

What matters while you work: they are entirely separate instances, so a token from one returns `401`
against another. That reads like an expired or malformed token and sends people down the wrong
path. **Confirm the data center before debugging any auth failure.**

`assets/detect-data-center.js` finds it from the token, so nobody has to remember. It calls
`GET /v1/userinfo` (which accepts an Organizational Unit token, verified 2026-11-30) on the host in
`.env` and then the six public hosts, and stops at the first that answers `200` or `Token Expired`.
If none do, the token is most likely from an environment not on this list, which the next section
covers.

### Environments that are not on this list

The six above are the public production data centers. Some developers are not on any of them:
Cronofy staff testing against an internal environment, and customers given a dedicated or
pre-production instance. Their API host is whatever that environment's hostname is, and it will not
appear in any public documentation.

**Never guess a hostname, and never derive one by pattern from a public host.** Sending an access
token to a host that turns out not to be Cronofy's is a credential disclosure, and a plausible
guess is exactly how that happens. If the configured host is a placeholder, a label such as
`NONPROD` or `STAGING`, or anything that is not a resolvable hostname, stop and ask.

Ways the developer can find the real one:

- The address bar of the dashboard they signed up on. An internal dashboard at `app-<env>.…`
  usually pairs with an API host at `api-<env>.…`, but confirm rather than assume.
- Whoever gave them access to the environment.
- Existing configuration in their own project or deployment, if something already calls that
  environment.

Confirm it resolves before sending anything to it:

```bash
# No credentials involved – just checks the host exists and answers.
curl -s -o /dev/null -w '%{http_code}\n' --max-time 10 "https://$CRONOFY_API_HOST/v1/account"
```

`401` is the expected and healthy answer here: the host is real and wants authentication. A DNS
failure or a timeout means the hostname is wrong, or the environment is only reachable from a
particular network or VPN. Ask instead of retrying variations.

---

## First live check

Before writing any application code, confirm the token and host work together:

```bash
curl -s -o /dev/null -w '%{http_code}\n' \
  -H "Authorization: Bearer $CRONOFY_ACCESS_TOKEN" \
  "https://$CRONOFY_API_HOST/v1/organizational_unit_members"
```

`200` means both are right, and the member list is what Step 3a needs.

**On a `401`, read the body before diagnosing anything.** It says which problem it is, in plain
English, and the status code on its own does not:

- **`Token Expired - you must refresh your token`** – the token is stale, not wrong. Organizational
  Unit access tokens last **3600 seconds**. Anyone who collected one, went to a meeting and came
  back will see this, and so will anyone picking up yesterday's half-finished setup. For a Sandbox,
  the fix is to copy the current token from the Hill Valley Futures page again. For a provisioned
  Organizational Unit, refresh it with the refresh token stored at provisioning time.

  **This one also clears the host.** That instance recognized the token well enough to know it had
  expired, which a different data center could not, since it would never have seen the token at
  all. So `Token Expired` is good news about everything except the token, and nobody should be
  re-checking their hostname after it.
- **Anything else** – suspect the data center. A token from one instance returns `401` against
  another, and that reads like a bad token to anyone who does not know the instances are separate.

Reading the body costs one line and saves sending someone to re-verify a data center that was never
wrong. Both strings verified against a live environment, 2026-11-30.

---

## What the Sandbox does not cover

The Sandbox holds at most 20 people.

**Provisioning Organizational Units and adding members are early access** and must be enabled per
organization through support@cronofy.com or an account manager. The Sandbox is the way to build and
prove Scheduling Requests, webhooks and the Embed while that is arranged. Say this before a
developer builds around provisioning and hits a 403.

In production the application provisions an Organizational Unit per customer over the API and uses
the access token it gets back, exactly as the Sandbox's token is used here. Before going live, the
application needs verifying:
<https://docs.cronofy.com/developers/faqs/application-management/verify-application/>
