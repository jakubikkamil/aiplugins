---
name: discover-requirements
description: Turn a non-developer's app idea into a clear, agreed specification (SPEC.md) by asking a few plain-language business questions and deciding everything technical yourself. Use at the start of every new app or larger change requested by a citizen developer, or whenever an app request is vague ("I need something to track...").
---

# Discover requirements

Goal: a one-page `SPEC.md` the user agrees with, in **at most 5 questions**, asked in plain words,
two or three at a time. Everything not asked is decided by you with the defaults below.

## Step 1: restate the idea
In one or two sentences, say what you understood, then ask what is missing. Example:
> "So you'd like a simple app where everyone on your team records the hours they worked each day,
> and you can see the totals. A few quick questions so I build the right thing:"

## Step 2: ask only what you can't default
Pick from this list, most important first, and skip anything the user already said:
1. **Who uses it, and are there different kinds of users?** ("Just your team? Who should see everyone's
   entries: you only, or also team leads?") → roles
2. **What information is recorded?** ("For each entry: the date and hours. Anything else, like project or a
   short note?") → data fields
3. **What should people be able to do with it?** (record, approve, export to Excel, see totals per week or month) → screens
4. **Any rules?** (max hours per day, deadlines, approval needed, can people edit last month's entries?) → validation
5. **Who owns the app?** (the person responsible, usually the requester: name and email) → `app.yaml` owner

Never ask: which language, framework, database, hosting, colours, login method, or security measures.

## Step 3: apply defaults for everything else
| Topic | Default (do not ask) |
|---|---|
| Sign-in | Company Microsoft account for everyone, roles `user` / `manager` / `admin` as needed |
| Visibility | People see their own data; managers see their team or everyone (state which); admins manage everything |
| Data sensitivity | Classify with `data-privacy`. Working hours, absences and feedback are personal data |
| Retention | Company default from `data-privacy` (state it in SPEC.md) |
| Export | Managers can download a CSV of what they can see (when the data is used for reporting) |
| Language of the UI | The language the user writes in |
| Devices | Works on desktop and phone |
| Notifications / email / integrations | Not in version 1 (list under "Later") |

## Step 4: write SPEC.md and confirm
Write `SPEC.md` in the app folder from [assets/SPEC.template.md](assets/SPEC.template.md). Then show the user a
**short summary** (not the whole file): who, what they can do, what is stored, who sees what, and anything you
decided for them. End with: "Shall I build it like this?" Build only after a yes. Small corrections → update and go.

## Red flags: stop and explain in plain words
- Health, sick-leave reasons, salaries, religion, union membership, other special-category data → needs DPO approval (`data-privacy`).
- Customers or the public need access → company apps are internal; the platform team must be involved.
- Needs to connect to another system (SAP, HR system, email) → not in version 1; note it under "Later" and tell the user the platform team can help.

## Done when
- [ ] SPEC.md written with all sections filled, including Data classification, Who sees what, Retention
- [ ] The user said yes to the summary
