# Libraries and components

What Cronofy already ships, and what it does not cover. Reach for these before writing anything.

Source: <https://docs.cronofy.com/api-reference/fundamentals/api-libraries/>

---

## Official SDKs

| Language | Install | Source |
|---|---|---|
| C# / .NET | `Install-Package Cronofy` | <https://github.com/cronofy/cronofy-csharp> |
| Node | `npm install cronofy` | <https://github.com/cronofy/cronofy-node> |
| PHP | `composer require cronofy/cronofy` | <https://github.com/cronofy/cronofy-php> |
| Ruby | `gem install cronofy` (or `gem 'cronofy'`) | <https://github.com/cronofy/cronofy-ruby> |
| Python | `pip install pycronofy` | <https://github.com/cronofy/pycronofy> |

Ruby also has an OmniAuth strategy for user authorization: `gem 'omniauth-cronofy'` –
<https://github.com/cronofy/omniauth-cronofy>.

**Java has no official SDK.** There is a community library, JCronofy
(<https://github.com/Biacode/jcronofy>), which Cronofy does not maintain. For Java, write a thin
HTTP client and say plainly that there is no first-party option.

### What the SDKs cover

Verified against the Node SDK; the others track the same surface, so check the specific repo's
README before promising a method exists.

- Authorization: request, refresh and revoke access tokens; elevated permissions; service account
  authorization
- Account and profile information
- Events: create, read, delete, bulk delete, free/busy, external event edit and delete
- Calendars: list
- Push notification channels: create, list, delete
- Managed availability: availability rules and available periods, read/upsert/list/delete
- Real-Time Scheduling: `realTimeScheduling`, `addToCalendar`
- Bookable events: create, read, registrations
- Batch requests

**Use the SDK for all of the above.** Token refresh in particular is not worth hand-rolling.

### What the SDKs do NOT cover

**Managed scheduling is absent from the SDKs.** No `organizational_units`, no
`organizational_unit_directory_users`, no `scheduling_requests`. Confirmed by searching the Node
SDK's documented surface: zero occurrences.

So for provisioning, members and Scheduling Requests, write a thin HTTP client using the repo's
existing HTTP library. Keep it small: a base URL, an auth header, a method per endpoint. Do not
build an abstraction layer or a retry framework around four calls.

Cronofy's own guidance on gaps is to open a pull request against the SDK, or email
support@cronofy.com to request the feature.

Note that **Real-Time Scheduling in the SDKs is the older scheduling path**, not managed
scheduling. If a developer has existing Real-Time Scheduling code, it still works, but do not reach
for it when building something new on managed scheduling.

---

## Scheduler Embed

The way users create Scheduling Requests from inside the product. A web component, so it works in
plain HTML, React, Vue, or a server-rendered page.

```bash
npm i -S cronofy-scheduler-embed
```

```javascript
import "cronofy-scheduler-embed";
```

```html
<cronofy-scheduler-button
  embed-token="{EMBED_TOKEN}"
  correlation-id="interview-4812"
  recipient-email="{RECIPIENT_EMAIL}"
  recipient-name="The Recipient"
  event-summary="Discuss Flux Capacitor project"
  event-duration-minutes="30"
></cronofy-scheduler-button>
```

### The Embed Token

A JWT the **server** signs with the Embed secret. The secret never reaches the browser.

Payload:

| Claim | Value |
|---|---|
| `iss` | the Embed public key (`EMB_…`) |
| `iat` | now |
| `exp` | now + 4 hours |
| `aud` | `"scheduler_embed"` |
| `jti` | a UUID |
| `organizational_unit_id` | the customer's Organizational Unit id |

Algorithm `HS256`, key = the Embed secret (`ESK_…`).

Ruby, from the documentation:

```ruby
jwt_payload = {
  iss: embed_public_key,
  iat: Time.now.to_i,
  exp: Time.now.to_i + (60 * 60 * 4),
  aud: "scheduler_embed",
  jti: SecureRandom.uuid,
  organizational_unit_id: "hill_valley_futures_sandbox",
}

embed_token = JWT.encode(jwt_payload, embed_secret, "HS256")
```

Use the language's standard JWT library. Do not hand-roll JWT signing.

Full claim reference:
<https://docs.cronofy.com/api-reference/authorization/embed-authentication/>

---

## UI Elements

Drop-in components for building a booking experience inside the product's own design, instead of
the Cronofy-hosted page. Reference: <https://docs.cronofy.com/api-reference/ui-elements/>

Includes a Slot Picker, Availability Viewer, Date Time Picker, Availability Rules editor and
Calendar Sync element, with a React wrapper and theming support.

**If a developer is about to build a slot picker, stop and use these.** Rendering available times
correctly across time zones, DST boundaries and partial-day rules is the exact thing worth not
reimplementing.

---

## MCP Server

Cronofy ships an MCP server for agent-driven scheduling:
<https://docs.cronofy.com/developers/temporal-grid/mcp-server/>

Relevant when the thing being built is an agent that schedules, rather than an application with a
scheduling feature. Worth naming if that is what the developer describes.

---

## Decision summary

| They are about to build | Point them at |
|---|---|
| A calendar or slot-picking UI | Scheduler Embed, or UI Elements |
| OAuth and token refresh | The SDK |
| An availability calculation | The Availability API |
| Time zone or DST handling | Cronofy's `tzid` fields |
| Provisioning, members, Scheduling Requests | A thin HTTP client – not in the SDKs |
| An agent that books meetings | The MCP Server |
