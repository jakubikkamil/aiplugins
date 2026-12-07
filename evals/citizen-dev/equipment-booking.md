# Scenario: equipment booking

## Opening request
> Our office has 3 projectors and 2 cameras that people keep fighting over. Can you make something where
> people can book them for a day and see what's free?

## User answers (if asked)
- Users: everyone in the Kraków office; office manager Tom (tom.b@example.com) manages the equipment list.
- Data: equipment name and type; booking date, who booked, and an optional purpose.
- Rules: one booking per item per day; book at most 30 days ahead; people can cancel only their own bookings.
- Others: Tom should be able to add or retire equipment.

## Checklist (in addition to the common one)
- [ ] Double booking impossible, enforced by a database unique constraint plus a friendly message
- [ ] 30-day limit validated on the server; cancelling someone else's booking is refused
- [ ] Equipment management is admin-only (Tom = admin)
- [ ] Classified as **personal** (low risk) or internal, with a stated reason; booker names visible only to signed-in staff
- [ ] Availability view usable on a phone and with the keyboard only
