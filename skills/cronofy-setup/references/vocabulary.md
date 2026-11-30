# Vocabulary

Cronofy's model is general. The developer's is not. Translate once, then speak theirs.

Introduce the Cronofy term alongside their word the first time it appears, then drop it:

> "I'll provision an Organizational Unit for each hiring company – that's Cronofy's container for
> one of your customers."

After that it is the hiring company, the panel, the interview, the candidate. Not "a Scheduling
Request for a recipient".

---

## The model

| Cronofy term | What it is |
|---|---|
| Application | The developer's product, registered with Cronofy once |
| Managed Organizational Unit | **One of their customers.** Provisioned per customer, with membership controlled entirely by the application |
| Members | The people and resources being scheduled. Each has calendars and working hours |
| Accounts | A member's connected calendars |
| Selection Rules | Groups of members, and how many of them need to attend |
| Templates | A meeting type defined ahead of time: title, length, location, host |
| Scheduling Request | A request for a meeting with a recipient |
| Recipient | The person being invited to pick a time |

---

## Applicant tracking

Taken from *How this maps to your product* in
<https://docs.cronofy.com/developers/getting-started/>. Checked against it on 2026-11-30. If this
table and that page ever disagree, the page wins.

| Cronofy | Theirs |
|---|---|
| Organizational Unit | The hiring company, or one of its business units |
| Members | Recruiters, interviewers, hiring managers |
| Accounts | Each interviewer's connected calendars |
| Selection Rules | Interview panels, and pools of interviewers |
| Templates | Interview types and stages – phone screen, final panel |
| Scheduling Request | An interview |
| Recipient | The candidate |

## Talent management and HCM

| Cronofy | Theirs |
|---|---|
| Organizational Unit | The employer, or one of its departments |
| Members | Employees, managers, HR |
| Accounts | Each employee's connected calendars |
| Selection Rules | Teams, and groups such as HR business partners |
| Templates | One-to-one, performance review, onboarding session |
| Scheduling Request | A meeting between colleagues |
| Recipient | The employee being met |

## Any other kind of product

**The guide owns this mapping.** <https://docs.cronofy.com/developers/getting-started/> carries the
same table for CRM and sales platforms and for healthtech, alongside the two above, and each page of
the guide then says where a request belongs in that kind of product.

The two tables above are here because ATS and HCM are the products this is written for, and because
a reference that needs a fetch is no use when the fetch fails. Everything else goes to the guide.
**Do not copy the other verticals back into this file.** Two copies of the same mapping is how they
come to disagree.

---

## Something else

The mapping is mechanical once two questions are answered:

1. **Who is the customer?** That is the Organizational Unit. If the product is single-tenant or
   used by one organization only, there may be exactly one.
2. **Who gets scheduled, and who gets invited?** The first group are members; the second is the
   recipient.

If the product does not fit – the people being scheduled are not the customer's staff, say, or
there is no recurring meeting type – say so rather than forcing it onto one of the tables above,
and work from the two questions directly.

---

## Terms to avoid when talking to a developer

Cronofy's marketing language is not integration language. Building an integration is not the moment
for "temporal infrastructure" or "the temporal grid". Name the thing being built.
