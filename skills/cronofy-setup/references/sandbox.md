# Getting a Sandbox

The Sandbox lets a developer build and test the whole integration without connecting a real
calendar. It is an Organizational Unit Cronofy creates, called **Hill Valley Futures**, with test
members, Selection Rules and a Template already in place.

**These steps happen in the Cronofy dashboard. You cannot do them.** Give them to the developer,
then wait for what you need back. Do not try to automate sign-up.

Reference: <https://docs.cronofy.com/developers/getting-started/set-up-a-sandbox/>

---

## The steps

Send them to <https://docs.cronofy.com/developers/getting-started/set-up-a-sandbox/>, which is
maintained and carries screenshots. In outline: sign up, create an application (**not** an Internal
Application — the page warns about it and it is still the usual wrong turn), create the Sandbox from
the **Organizational Units** tab, set a callback URL, and look at the members. The Organizational
Unit id is `hill_valley_futures_sandbox` and **Doc Brown** is the member the documentation uses as
a host.

Two things that page will not do, and you must:

- **Ask which data center they chose at sign-up.** It is a one-time choice in the sign-up form, and
  every API call afterwards needs the matching host. Nothing later reminds them.
- **Ask for the values below.** The page shows where each one lives; it does not tell them to
  collect them, and a developer who has finished the page still has nothing written down.

For the callback URL, a request inspector or temporary webhook testing site is enough while
developing. Swap it for their real endpoint once the build has a webhook route.

---

## What to collect

Ask for these once, and have them stored safely before anything is pasted anywhere:

| Needed | Where it is | For |
|---|---|---|
| Data center | chosen at sign-up | every API call |
| Organizational Unit access token | Hill Valley Futures page, under **API authorizations** | provisioning-free API calls |
| Client secret | Application management | webhook HMAC verification |
| Embed public key (`EMB_…`) | Hill Valley Futures page, under **Embed authorization** | only if using the Embed |
| Embed secret (`ESK_…`) | same place | only if using the Embed |

**Before they paste anything:** confirm the project's `.env` (or equivalent) is gitignored, and have
them put the values there. Read from the environment. Never write a credential into a source file,
a test fixture, a commit, or a reply. If the repository has secret scanning, say so — it will block
the commit, which is the correct outcome but a confusing surprise.

---

## Data centers

Six public ones. <https://docs.cronofy.com/developers/temporal-grid/data-centers/> lists each with
its API host, its dashboard host and its SDK identifier, which is more than a copy here would carry.

What matters while you work: they are entirely separate instances, so a token from one returns `401`
against another. That reads like an expired or malformed token and sends people down the wrong
path. **Confirm the data center before debugging any auth failure.**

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
# No credentials involved — just checks the host exists and answers.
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

`200` means both are right, and the member list is what Step 3a needs. `401` almost always means
the wrong data center rather than a bad token.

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
