# Vocabulary

Cronofy's model is general. The developer's is not. Translate once, then speak theirs.

Introduce the Cronofy term alongside their word the first time it appears, then drop it:

> "I'll provision an Organizational Unit for each hiring company — that's Cronofy's container for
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

| Cronofy | Theirs |
|---|---|
| Organizational Unit | The hiring company, or one of its business units |
| Members | Recruiters, interviewers, hiring managers |
| Accounts | Each interviewer's connected calendars |
| Selection Rules | Interview panels, and pools of interviewers |
| Templates | Interview types and stages — phone screen, final panel |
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

## CRM and sales platforms

| Cronofy | Theirs |
|---|---|
| Organizational Unit | The company selling through the product, or one of its sales teams |
| Members | Sales reps, account executives, customer success managers |
| Accounts | Each rep's connected calendars |
| Selection Rules | Sales teams and territories, sharing meetings between reps |
| Templates | Discovery call, demo |
| Scheduling Request | A sales or customer meeting |
| Recipient | The prospect or customer contact |

## Healthtech

| Cronofy | Theirs |
|---|---|
| Organizational Unit | A clinic, practice, or provider group |
| Members | Clinicians and practitioners |
| Accounts | Each clinician's connected calendars |
| Selection Rules | Care teams, and the practitioners for a specialty |
| Templates | Appointment types — initial consultation, follow-up |
| Scheduling Request | An appointment |
| Recipient | The patient |

---

## Something else

The mapping is mechanical once two questions are answered:

1. **Who is the customer?** That is the Organizational Unit. If the product is single-tenant or
   used by one organization only, there may be exactly one.
2. **Who gets scheduled, and who gets invited?** The first group are members; the second is the
   recipient.

If the product does not fit — the people being scheduled are not the customer's staff, say, or
there is no recurring meeting type — say so rather than forcing it onto one of the tables above,
and work from the two questions directly.

---

## Terms to avoid when talking to a developer

Cronofy's marketing language is not integration language. Building an integration is not the moment
for "temporal infrastructure" or "the temporal grid". Name the thing being built.
