# <App name>

<One or two sentences: what problem it solves and for whom.>

- **Owner**: <name, email>
- **Status**: version 1, agreed with the owner on <date>

## Who uses it
| Role | Who | Can do |
|---|---|---|
| user | <e.g. everyone in the Finance team> | <e.g. record and edit their own hours> |
| manager | <e.g. team leads> | <e.g. see everyone's hours, download CSV> |
| admin | <e.g. the owner> | <e.g. everything, plus delete old records> |

## Screens
1. **<Screen name>** (`/<path>`, role: <role>): <what the user sees and does>
2. …

## Data
| Item | Field | Type | Required | Class | Why we need it |
|---|---|---|---|---|---|
| <e.g. Time entry> | <day> | date | yes | personal | <which day was worked> |
| | <minutes> | whole number, 1–1440 | yes | personal | <time worked> |

**Data classification of the app**: <highest class>
**Who sees what**: <e.g. people see only their own entries; managers see all entries of the team; nobody else>
**Retention**: <e.g. entries older than 24 months are deleted by an admin action>

## Rules
- <e.g. at most 24 hours per day>
- <e.g. entries can be changed only in the current and previous month>

## Decided for you (standard setup)
Company sign-in with Microsoft account, data stored in the company database, works on phone and desktop,
built to company security and accessibility standards.

## Not in version 1 (later)
- <ideas mentioned but not built>
