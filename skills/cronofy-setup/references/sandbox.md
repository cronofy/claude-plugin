# Getting a Sandbox

The Sandbox lets a developer build and test the whole integration without connecting a real
calendar. It is an Organizational Unit Cronofy creates, called **Hill Valley Futures**, with test
members, Selection Rules and a Template already in place.

**These steps happen in the Cronofy dashboard. You cannot do them.** Give them to the developer,
then wait for what you need back. Do not try to automate sign-up.

Reference: <https://docs.cronofy.com/developers/getting-started/set-up-a-sandbox/>

---

## The steps

1. **Sign up** at <https://app.cronofy.com/sign_up/developer>.

   Sign-up asks which of six data centers to use. The account and all its data live in that one
   instance, and **no data flows between them**. Note which one was chosen; every API call needs
   the matching host.

2. **Create an application.** After signing up they land on Application management. An application
   represents their product.

   > Do **not** create an **Internal Application**. Those are for using Cronofy inside their own
   > company and do not work with the Sandbox. This is an easy wrong turn and costs a restart.

3. **Create the Sandbox.** Organizational Units tab in the left navigation → **Create sandbox**.

   They land on the Hill Valley Futures page. The Organizational Unit id is
   `hill_valley_futures_sandbox`.

   Each application gets one Sandbox. Once created the button disappears. If they see "Your sandbox
   couldn't be created", retry, then contact support if it persists.

4. **Set the callback URL** on the Hill Valley Futures page, so Scheduling Request webhooks have
   somewhere to go. While developing, a request inspector or temporary webhook testing site is
   enough to watch them arrive. Swap it for their real endpoint once the build has a webhook route.

5. **Note the members.** View Members on the Hill Valley Futures page lists the test members. **Doc
   Brown** is the one the documentation uses as a host. A member's `sub` is what a Scheduling
   Request takes as its host.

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

`{data_center_url}` is one of:

| Host | Region |
|---|---|
| `api.cronofy.com` | United States |
| `api-uk.cronofy.com` | United Kingdom |
| `api-de.cronofy.com` | Germany |
| `api-au.cronofy.com` | Australia |
| `api-ca.cronofy.com` | Canada |
| `api-sg.cronofy.com` | Singapore |

They are entirely separate instances. A token from one returns `401` against another, which reads
like an expired or malformed token and sends people down the wrong path. **Confirm the data center
before debugging any auth failure.**

Reference: <https://docs.cronofy.com/developers/temporal-grid/data-centers/>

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
