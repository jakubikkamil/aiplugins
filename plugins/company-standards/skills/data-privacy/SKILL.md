---
name: data-privacy
description: Rules for personal and confidential data in internal company apps (GDPR-aligned) - classification, data minimisation, who may see whose data, audit log, retention, export and deletion. Use whenever an app stores information about people (names, emails, working hours, absences, performance, feedback, health, salaries) or any confidential business data, and when designing database tables.
---

# Data and privacy

Many internal apps hold data about colleagues: working hours, absences, feedback, skills.
In the EU that is **personal data** under GDPR. These rules make every app compliant by default,
without the citizen developer needing to know the law.

## 1. Classify every field (write it into SPEC.md)
| Class | Examples | Extra rules |
|---|---|---|
| **public** | office addresses, published policies | none |
| **internal** (default) | project names, room bookings | sign-in required (always) |
| **confidential** | budgets, contracts, customer data | role-restricted reads, audit changes |
| **personal** | anything about an identifiable person: name + hours, absences, ratings, comments about people | all rules below |
| **special category**: STOP | health, sick-leave reasons, religion, union membership, ethnicity, biometrics, criminal records, salaries | **Do not build.** Tell the user in plain words that this needs approval from the data protection officer (TODO(company): DPO contact) and the platform team first. |

Set `dataClassification` in `app.yaml` to the highest class in the app. Details and edge cases:
[references/data-classification.md](references/data-classification.md).

## 2. Rules for personal data (MUST)
1. **Collect only what the purpose needs.** Every field in SPEC.md has a reason. Free-text "notes" fields
   about other people are avoided; a note about one's own work is fine.
2. **Default visibility: people see their own data.** Wider access (manager sees team, HR sees all) is a role,
   enforced in the query, and written in SPEC.md under "Who sees what".
3. **Audit every change and export**: `audit()` with field names only, never the values.
4. **No personal data in logs, URLs or error messages.**
5. **Retention**: delete or anonymise personal records after the retention period in SPEC.md.
   Default: TODO(company), e.g. 24 months for working-time records. Implement it as an admin action
   "Delete records older than …" that writes an audit entry.
6. **People's rights**: an `admin` can export all data about one person (CSV) and delete it on request.
   Build both when the app stores personal data.
7. **Tell people**: the app shows a short "About your data" note (what is stored, why, who sees it, how long)
   linked in the footer or on the first page.
8. **Stay inside the company**: no copying personal data to external services, spreadsheets in personal
   drives, or AI tools.

## 3. Database design for personal data
- An owner column (`ownerId` → `user.id`, `onDelete: "cascade"`) on every personal table, so a person's
  data can be found and deleted.
- `createdAt`/`updatedAt` on every table, needed for retention.
- Store measured values precisely: minutes as integers, dates as `date`.

## Done when
- [ ] SPEC.md has a "Data" section: each field, its class, its purpose; plus "Who sees what" and "Retention"
- [ ] `app.yaml` `dataClassification` set
- [ ] No special-category data, or written DPO approval noted in SPEC.md
- [ ] Owner filter enforced on every read of personal data; wider access only through roles
- [ ] `audit()` on create/update/delete/export of personal data
- [ ] "About your data" note visible; admin export and delete for one person exist (if personal data is stored)
