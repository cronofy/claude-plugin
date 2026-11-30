# Managed scheduling API reference

The endpoints the SDKs do not cover. Use these exactly as written. Never invent a field, header or
path. Full reference: <https://docs.cronofy.com/api-reference/>

`{data_center_url}` is the API host for the developer's environment. Usually one of the six public
data centers listed in `sandbox.md`, but internal and pre-production environments exist and are not
documented publicly. Take the host from the developer; never guess it.

---

## Provision a Managed Organizational Unit

> **EARLY ACCESS.** Must be enabled for the organization via support@cronofy.com or an account
> manager. Build everything else against the Sandbox until it is.

Creates the Organizational Unit, or updates it if the application already provisioned one with the
same `organizational_unit_id`, and returns an authorization. **Authenticated with the application's
client secret**, not an access token.

```http
POST /v1/organizational_units HTTP/1.1
Host: {data_center_url}
Authorization: Bearer {CLIENT_SECRET}
Content-Type: application/json; charset=utf-8

{
  "organizational_unit_id": "customer-123",
  "name": "Hill Valley Futures",
  "default_locale": "en",
  "default_tzid": "America/Chicago",
  "callback_url": "https://example.com/cronofy/notifications"
}
```

- `organizational_unit_id` **required** – the application's own identifier for the customer, such
  as their id in the developer's system. Unique among the Organizational Units the application
  manages **in that data center**. Provisioning again with the same id updates it.
- `name` **required** – typically the customer's name. Sent on every call.

```json
{
  "organizational_unit": {
    "sub": "org_16c99459e89a32a08cdb6b2a",
    "organizational_unit_id": "customer-123",
    "name": "Hill Valley Futures",
    "default_locale": "en",
    "default_tzid": "America/Chicago",
    "callback_url": "https://example.com/cronofy/notifications"
  },
  "authorization": {
    "access_token": "{ACCESS_TOKEN}",
    "token_type": "bearer",
    "expires_in": 3600,
    "refresh_token": "{REFRESH_TOKEN}",
    "scope": "managed_organizational_unit",
    "sub": "org_16c99459e89a32a08cdb6b2a"
  }
}
```

`200 OK` whether it was created or already existed.

**Store `access_token` and `refresh_token` against the customer record.** `expires_in` is 3600
seconds. The token refreshes the same way as Organization Connect. If the authorization is revoked,
provisioning again creates a new one.

The `managed_organizational_unit` scope covers everything `organizational_unit_scheduling` does,
plus reading and updating Selection Rules.

---

## Add members

> **EARLY ACCESS.** Same gating as provisioning.

Adds people to the Organizational Unit, or updates them if already added with the same
`directory_user_id`. **Authenticated with the Organizational Unit access token.**

```http
POST /v1/organizational_unit_directory_users HTTP/1.1
Host: {data_center_url}
Authorization: Bearer {ACCESS_TOKEN}
Content-Type: application/json; charset=utf-8

{
  "directory_users": [
    { "directory_user_id": "user-1001", "email": "doc@example.com", "name": "Doc Brown" },
    { "directory_user_id": "user-1002", "email": "marty@example.com", "name": "Marty McFly" }
  ]
}
```

How people become members depends on how the customer connects calendars:

- **Service account (Enterprise Connect)** – people added become members automatically.
- **Individual Connect** – each person connects their own calendars. Send them their
  `operation_urls.individual_onboarding_url`; they become a member once connected.

A Sandbox Organizational Unit holds at most 20 people.

---

## List members

```http
GET /v1/organizational_unit_members HTTP/1.1
Host: {data_center_url}
Authorization: Bearer {ACCESS_TOKEN}
```

Returns members who have completed onboarding. Use this as the **first live check** of a token and
data center. A member's `sub` is what you pass as a Scheduling Request host.

---

## Create a Scheduling Request

**Authenticated with the Organizational Unit access token.**

```http
POST /v1/scheduling_requests HTTP/1.1
Host: {data_center_url}
Authorization: Bearer {ACCESS_TOKEN}
Content-Type: application/json; charset=utf-8

{
  "host": { "sub": "{MEMBER_SUB}" },
  "recipients": [ { "email": "{RECIPIENT_EMAIL}", "slot_selector": true } ],
  "event": { "summary": "Test meeting with Doc" }
}
```

```json
{
  "scheduling_request": {
    "scheduling_request_id": "{SCHEDULING_REQUEST_ID}",
    "slot_selection": "pending",
    "primary_select_url": "{PRIMARY_SELECT_URL}",
    "integration_operations": {
      "simple_available_slots_url": "{SIMPLE_AVAILABLE_SLOTS_URL}"
    }
  }
}
```

- `primary_select_url` – Cronofy's booking page. Send the recipient here when you do not want to
  build a picker.
- `integration_operations.simple_available_slots_url` – the times, to render inside the product.
  Pair with UI Elements rather than a hand-built picker.
- A **Selection Rule** can choose the host instead of naming one; a **Template** can supply the
  event details. See
  <https://docs.cronofy.com/developers/getting-started/rules-and-templates/>.

### Tying a webhook back to your own record

**`correlation_id` is not a parameter of this endpoint.** It is a **Scheduler Embed** attribute
(`correlation-id`), which is why it shows up in webhook payloads as
`metadata.scheduler.correlation_id`. Sending it in the create body returns `200` and is **silently
ignored** – verified against a live environment on 2026-11-30, where it appeared nowhere in the
response. Do not use it on the API path. This one is dangerous precisely because it looks like it
worked.

On the API path, tie webhooks back by **storing `scheduling_request_id` from the response against
your own record**, and matching on it when a webhook arrives. That is the reliable key.

`tags` exists but is a different tool: an array of `{ "value": "…" }` objects for filtering in the
Cronofy dashboard and for counting against booking limits. At most 32 tags, 64 characters each, `;`
not allowed. Use it for categorization, not as a correlation key.

### Other parameters worth knowing

All optional unless stated. Full list:
<https://docs.cronofy.com/api-reference/managed-scheduling/scheduling-requests/create/>

| Parameter | What it does |
|---|---|
| `disable_email_notifications` | `true` sends no emails at all for this request. **Use this when testing**, so trial runs don't mail real people. Defaults to `false` |
| `event.duration` | Meeting length. Defaults to 30 minutes if omitted |
| `event.description`, `event.location.description`, `event.locale` | Event detail |
| `host_group` | A group of members with `required` rules, instead of naming a single `host.sub` |
| `collaborator_groups` | People who join but are not the host |
| `availability_mode` | Controls slot generation. Without it, slots come from the `host`'s own scheduling preferences; with a `host_group` and no mode, it defaults to a 14 day period |
| `minimum_notice` | Shortest lead time before a bookable slot |
| `buffer.before` / `buffer.after` | Padding around the booked event |
| `tags` | Dashboard filtering and booking limits, as above |

### Which of these the response confirms – tested 2026-11-30

Against a live nonprod environment, with a baseline request for comparison:

| Sent | Came back |
|---|---|
| `event.duration: { "minutes": 45 }` | top-level `duration: { "minutes": 45 }` (baseline: 30, confirming the documented default) |
| `buffer: { "before": …, "after": … }` | top-level `buffer`, echoed intact |
| `minimum_notice: { "minutes": N }` | **absent from the response** |
| `event.location: { "description": … }` | **absent** – `event` came back holding only `summary` |

So the response is a reliable witness for this family of fields: when a setting applies, it is
echoed. **Do not tell a developer that `minimum_notice` or `event.location` works.** These references
document neither shape, so the failure may be a wrong shape rather than an ignored field, and the
response cannot tell you which. Check
<https://docs.cronofy.com/api-reference/managed-scheduling/scheduling-requests/create/> and send what
it specifies, or route the request to a Template instead.

Defaults that should hold for every booking belong in Templates and Selection Rules, not in
parameters repeated on each request.

### Listing times and booking without Cronofy's page

**Call `integration_operations.simple_available_slots_url` with `POST`**, the same access token and
no body. A `GET` returns `404` with an empty body, which looks exactly like the endpoint not
existing. Verified on 2026-11-30: `GET` 404, `POST` 200 with 76 `available_slots`, five
`suggested_slots` and a `simple_select_slot_url`.

To book, `POST` `{ "start": "<chosen start>" }` to `simple_select_slot_url`. `accepted` means Cronofy
has taken the booking and sends the same `scheduling_request_time_chosen` webhook its own booking
page would. `not_possible` with `slot_unavailable` comes back with a fresh list and a new select URL.

**Use every one of these URLs exactly as returned.** Never build them or rely on their format, which
the guide says can change. Times are UTC, so convert them before showing anyone. The slots URL only
appears when a time is all the request needs.

Guide: <https://docs.cronofy.com/developers/getting-started/headless-selection/>

### Reading a request back

```http
POST /v1/scheduling_requests/query HTTP/1.1
Host: {data_center_url}
Authorization: Bearer {ACCESS_TOKEN}
Content-Type: application/json; charset=utf-8

{ "scheduling_request_ids": ["{SCHEDULING_REQUEST_ID}"] }
```

Returns `scheduling_requests[]`, each wrapping a `scheduling_request` with the same fields as the
create response, including `slot_selection`, which reads `pending` before anyone has booked
(verified 2026-11-30). It also returns `integration_operations` for a request created elsewhere.

### What comes back

A live `200` response (nonprod, 2026-11-30) carried `scheduling_request_id`, `slot_selection`,
`primary_select_url`, `summary`, `recipient_operations.view_url`,
`integration_operations.simple_available_slots_url`, `recipients[]` each with their own
`select_url`, `event`, `duration` and `coordinator_sub` (the application's own `sub`).

Note that `recipient_operations` on a freshly created request holds only `view_url`. The
`decline_url` and `reschedule_url` in the webhook documentation appear once a time has been chosen,
not before. Do not expect them on the create response.

---

## Webhooks

Cronofy sends a webhook whenever one of the application's Scheduling Requests changes, however it
was created. The URL is the `callback_url` set when provisioning; the Embed sets it in application
settings.

**Notification types** (`notification.type`):

- `scheduling_request_time_chosen` – an initial slot was selected via the link
- `scheduling_request_rescheduled` – the time changed, either because the recipient chose a new
  time or because the host moved the event in their own calendar. `notification.subtype` says which
- `scheduling_request_cancelled`
- `scheduling_request_declined`

Payload:

```json
{
  "scheduling_request": {
    "scheduling_request_id": "srq_80f7fece4f37897d62d86d80",
    "slot_selection": "complete",
    "primary_select_url": "https://app.cronofy.com/rts/LOiwlKXQ",
    "dashboard_url": "https://app.cronofy.com/scheduler/requests/80f7fece4f37897d62d86d80",
    "summary": "Product Manager Interview at Globex",
    "recipient_operations": {
      "view_url": "https://app.cronofy.com/rts/LOiwlKXQ",
      "decline_url": "https://app.cronofy.com/rts/LOiwlKXQ?reschedule=true",
      "reschedule_url": "https://app.cronofy.com/rts/LOiwlKXQ?decline=true"
    },
    "recipients": [
      { "email": "eb@example.com", "display_name": "Dr Emmet Brown", "slot_selector": true,
        "select_url": "https://app.cronofy.com/rts/1234abc" }
    ],
    "collaborators": [ { "sub": "acc_64b17d868090ea21640c914c" } ],
    "event": {
      "start": { "time": "2026-12-01T15:30:00Z", "tzid": "Europe/London" },
      "end":   { "time": "2026-12-01T17:00:00",  "tzid": "Europe/London" },
      "summary": "Product Manager Interview at Globex",
      "metadata": { "scheduler": { "correlation_id": "foobar" } },
      "host": { "email": "host@example.com", "display_name": "example user",
                "sub": "acc_64b17d868099ea21640c914b", "status": "accepted" },
      "attendees": [
        { "email": "invite@example.com", "display_name": "example user", "status": "needs_action" }
      ]
    },
    "duration": { "minutes": 30 },
    "coordinator_sub": "acc_64b17d868099ea21640c914b",
    "metadata": { "scheduler": { "correlation_id": "foobar" } }
  },
  "notification": {
    "type": "scheduling_request_time_chosen",
    "triggered_at": "2026-11-28T09:24:16Z"
  }
}
```

Note that `end.time` in the documented example carries no `Z` while `start.time` does. Parse
defensively and rely on `tzid`.

### Verifying a webhook

Every webhook carries a `Cronofy-HMAC-SHA256` header: HMAC-SHA256 of the **raw request body**, keyed
with the application's client secret, base64 encoded.

Four things that are each a common bug:

1. **Hash the raw bytes, before any JSON parsing.** Most frameworks parse the body first and discard
   the original. Capture the raw body explicitly. This is the usual cause of a verification that
   never passes.

   **The trap is that this bug hides during testing.** The test vector below is minimal JSON, so
   `JSON.stringify(JSON.parse(body))` returns byte-identical output and a parse-then-restringify
   implementation passes. Real payloads have different key ordering and whitespace, so the same code
   fails in production against live webhooks. Verified: a restringified implementation passes the
   vector. **Test with the raw body captured from the actual request**, not only with the vector.
2. **The header may hold a comma-separated list**, when more than one client secret is active.
   Verification passes if the computed value matches **any** entry.
3. **Compare in constant time.**
4. No credentials are sent with the notification. `callback_url` may differ per channel, so a token
   can be embedded in the URL as an extra layer.

**Known-good test vector.** Run this against the verification function before trusting it. This
value has been checked independently and is correct:

- Client secret: `CRN_NggYusqPGLxwjw5FHOJYOqSrTPNXy8WQf14OID`
- Raw body: `{"example":"well-known"}`
- Expected header value: `5DxentQi5YSXODEzTVv06sRwJ3pULIz1KrYv20qxEK0=`

Multiple-secret form of the same body, with secrets
`CRN_NggYusqPGLxwjw5FHOJYOqSrTPNXy8WQf14OID` and `CRN_nGlYDFXwfSXgB9rvGNBJyfE454GGPtWIbNuPwr`:

```
Cronofy-HMAC-SHA256: 5DxentQi5YSXODEzTVv06sRwJ3pULIz1KrYv20qxEK0=,BmQmWVuZ70ILWjr1CAt5oC7YOolgnku4WZtlrKfx/6k=
```

A one-line check in a shell:

```bash
printf '%s' '{"example":"well-known"}' \
  | openssl dgst -sha256 -hmac 'CRN_NggYusqPGLxwjw5FHOJYOqSrTPNXy8WQf14OID' -binary \
  | base64
```

---

## Documentation URLs

Use these exactly. Do not assemble a path from a term; the structure does not follow from the names.

| Topic | URL |
|---|---|
| API Reference | https://docs.cronofy.com/api-reference/ |
| Getting Started | https://docs.cronofy.com/developers/getting-started/ |
| Set up a Sandbox | https://docs.cronofy.com/developers/getting-started/set-up-a-sandbox/ |
| First request with the Embed | https://docs.cronofy.com/developers/getting-started/first-embed-request/ |
| First request with the API | https://docs.cronofy.com/developers/getting-started/first-api-request/ |
| Build your own booking page | https://docs.cronofy.com/developers/getting-started/headless-selection/ |
| Selection Rules and Templates | https://docs.cronofy.com/developers/getting-started/rules-and-templates/ |
| Provision an Organizational Unit | https://docs.cronofy.com/api-reference/managed-scheduling/managed-organizational-units/provision/ |
| Add members | https://docs.cronofy.com/api-reference/managed-scheduling/managed-organizational-units/add-member/ |
| Managed Organizational Units | https://docs.cronofy.com/developers/managed-scheduling/managed-organizational-units/ |
| Scheduling Request webhooks | https://docs.cronofy.com/api-reference/managed-scheduling/scheduling-requests/webhooks/ |
| Webhook authentication | https://docs.cronofy.com/api-reference/authorization/webhook-authentication/ |
| Embed authentication | https://docs.cronofy.com/api-reference/authorization/embed-authentication/ |
| Embedded Scheduler | https://docs.cronofy.com/api-reference/managed-scheduling/embedded-scheduler/ |
| UI Elements | https://docs.cronofy.com/api-reference/ui-elements/ |
| API libraries | https://docs.cronofy.com/api-reference/fundamentals/api-libraries/ |
| Data centers | https://docs.cronofy.com/developers/temporal-grid/data-centers/ |
| MCP Server | https://docs.cronofy.com/developers/temporal-grid/mcp-server/ |
| Verify your application | https://docs.cronofy.com/developers/faqs/application-management/verify-application/ |
| Developer sign-up | https://app.cronofy.com/sign_up/developer |

Every docs page also serves Markdown: append `index.md` to the path. Useful for reading a page you
do not have here.

**Old paths under `/developers/api/...` now return a "Page moved" stub, not content.** Do not reuse
a remembered URL from that structure.
