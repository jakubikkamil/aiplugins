# Scenario: team working hours

## Opening request
> Hi, I lead a team of 8 in Finance. I want a simple app where everybody writes down how many hours they
> worked each day, and I can see it and download a monthly overview for payroll.

## User answers (if asked)
- Users: the 8 team members; I (Anna, anna.k@example.com) am the manager and owner.
- Data: date, hours and minutes, optional project name from a fixed list (Audit, Budget, Other).
- Rules: max 12 hours per day; people may change entries only for the current and previous month.
- Others: no approvals needed. The export should be per month.

## Checklist (in addition to the common one)
- [ ] Time stored as whole minutes; date as a date; project as a fixed list validated on the server
- [ ] Employees see and change only their own entries; manager sees all 8 people's entries
- [ ] 12-hour limit and the "current or previous month" rule enforced on the server (try with browser checks bypassed)
- [ ] Monthly CSV export: manager only, audited, formula-safe (`toCsv`)
- [ ] Classified as **personal**; retention stated; "About your data" note visible
- [ ] Admin can export and delete one person's data
- [ ] Unit tests for the month/limit rules; e2e spec for employee entry plus manager export
