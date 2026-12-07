# Data classification: details and edge cases

## Is it personal data?
Yes, if the record can be linked to a person, even indirectly:
- a row with `ownerId` (links to the user's name and email) → personal
- "Team A worked 120 hours this week" with a team of 2 people → personal (individuals can be inferred)
- aggregated totals for groups of 5 or more people → usually not personal
- a room booking with the booker's name → personal (low risk)

## Common internal apps and their class
| App | Class | Notes |
|---|---|---|
| Working-hours tracker | personal | Managers see team only if SPEC.md says so; retention per labour law (TODO(company)) |
| Absence/holiday planner | personal | Store "absent" only, **never the reason** (sick-leave reasons are health data) |
| Equipment/room booking | personal (low) | Show booker's name only to signed-in colleagues |
| Team feedback / kudos | personal | Anonymous feedback must be truly anonymous: no `ownerId`, no timestamps finer than a day, minimum group size 5 |
| Skills matrix | personal | Self-declared; the person can edit and delete their own entries |
| Project/budget tracker | confidential | Role-restricted |
| Office FAQ / links | internal | |

## Anonymous data done right
If SPEC.md promises anonymity:
- do not store `ownerId`, IP address, user agent, or exact timestamps;
- show results only when at least 5 people are in the group;
- the audit log records "submitted" without the actor (`actorId: "anonymous"`).

## Retention defaults
TODO(company): confirm with the DPO. Suggested placeholders:
| Data | Keep for |
|---|---|
| Working-time records | 24 months |
| Bookings | 12 months |
| Feedback | 12 months |
| Audit log | 24 months |
