# Requirements

Version 1.12 · Product Owner: Mirjana Marić

## 1. Goal

Replace a manual expense spreadsheet with an app that collects expenses with little typing, explains them down to a single item, and shows how today's decisions affect the coming months.

**User:** one person who manages a household budget in dinars, with some costs in euros.

### In scope
- Expenses, income and transfers across current accounts, cash, savings and a foreign currency account
- Automatic sorting of receipt items
- Monthly and yearly bills, reminders and family gifts
- Forecast, purchase check and savings plan
- Comparison of actual balances with recorded entries

### Out of scope
- Direct connection to banks and making payments
- Scanning receipts, which is done in a separate app
- Several users or shared budgets
- Investment advice

## 2. User stories and acceptance criteria

### US-1 Import receipts
*As a user, I want to import scanned receipts, so that I do not type them in by hand.*

- Rows with the same date, time and company become one receipt.
- If the same purchase was already typed in, the receipt replaces it and the total is not counted twice.
- Importing the same file again adds nothing.
- Before saving, the user sees how many receipts are new, replaced or skipped.

### US-2 Sort items automatically
*As a user, I want items sorted into types and categories, so that I can see what I spend on.*

- Item → item type → expense category. A change in the codebook also applies to earlier expenses.
- A manual correction takes precedence over a rule, and a longer rule over a shorter one.
- When a rule in use is deleted, the user chooses whether earlier totals stay the same.

### US-3 Enter balances
*As a user, I want the balance to change only when I enter it, so that it always matches what I saw at the bank.*

- Recording an expense does not change the displayed balance.
- The app shows the sum of entries made since the last balance.
- The user updates only the accounts that were checked.

### US-4 Find a difference
*As a user, I want to know when recorded entries do not match the real balance, so that I can find what is missing.*

- The difference is calculated each time balances are entered.
- The app says whether an expense or an income is probably missing.
- The user can add an entry, correct one, or record the rest as unassigned.
- An unresolved difference stays visible and carries over to the next check.
- If the difference comes only from timing, the app shows which entries explain it, and one click reconciles them without changing any amount or balance.

### US-5 Check a purchase
*As a user, I want to know whether I can afford something, so that I do not run short before the next income.*

- The answer is one of: it fits, wait until a date, only from savings, it is tight, it does not fit. Without a regular salary, the answer depends on how much sooner the money would run out.
- The answer explains the reason in one or two sentences.
- The user sets the reserve that must stay on current accounts and in cash.

### US-6 Plan yearly costs and gifts
*As a user, I want yearly costs included in advance, so that they do not surprise me.*

- A reminder appears 45 days ahead, or 90 days ahead for amounts from 20,000 RSD.
- Yearly costs are part of the forecast and the savings plan.
- Each item on a receipt can be marked as a gift, with a person and an occasion chosen together.
- A shared holiday budget shrinks with every gift for that occasion, whoever it is for.
- A holiday gift does not count towards the same person's birthday.

### US-7 Decide how much to save
*As a user, I want a realistic amount to set aside, so that I do not take it back the same month.*

- The suggestion never exceeds what is left after a typical month.
- The part for yearly costs is filled first; the rest is real savings.

### US-8 Review unclear entries
*As a user, I want unclear amounts put aside, so that the app never guesses on my behalf.*

- Entries that wait for a decision are listed in one place.
- An entry with an unknown amount is not counted until the amount is entered.
- An estimated amount is counted, but stays highlighted until it is confirmed.

### US-9 Maintain codebooks
*As a user, I want to correct the lists the app offers, so that they stay short and meaningful.*

- Places, shops, item types, categories, rules, gifts, accounts and bills are edited on one screen.
- A renamed place also shows the new name in earlier entries, and two places with the same name become one.
- A type that is in use can be deleted only by moving its items to another type.
- Renaming and merging can be undone, because original entries are not rewritten.
- The user decides which places are suggested in a new entry.

### US-10 Track devices
*As a user, I want to see what my devices cost after purchase and when their guarantee ends, so that I can plan and complain in time.*

- A device has a purchase date, shop, price, optional longer warranty, note and a link to its documents.
- The legal guarantee of two years is calculated from the purchase date.
- The overview shows a reminder in the last 31 days, and the "Coming up" screen in the last 92 days.
- Supplies and repairs are found by words, added from the history by hand, or removed. The purchase itself is never counted twice.
- Adding or changing a device does not change any expense, total or balance.
- A service reminder counts in the forecast. Supplies do not get their own forecast line, because they are already in the typical month.

### US-11 Plan car costs
*As a user, I want to see what service and registration have cost and what to expect, so that yearly car bills do not surprise me.*

- Each service has a date, mileage, amount and, if known, its items. Each registration has a date and total.
- The next four services are estimated from the work planned for that year and the last price paid for each item, with an adjustable yearly growth.
- Registration is estimated from its average growth over the last three years.
- An amount entered by hand replaces the estimate for that year, and clearing it brings the estimate back.
- Battery replacements show how long each battery lasted. The next one is expected between the shortest and the longest lifetime so far.
- The bills for service and registration use the amount for the year in which they fall due.
- Changes on this screen do not change any expense or balance.

## 3. Quality requirements

| Area | Requirement |
|---|---|
| Privacy | Only the owner can read or change the real data. The demo uses invented data only. |
| Accuracy | Amounts are kept to two decimals. A difference below 1 RSD counts as a match. |
| Reliability | The real data is backed up daily. A broken copy must not replace a good one. |
| Usability | Works on a computer and a phone, in light and dark theme |
| Language | The demo is available in English and Serbian |

## 4. Key product decisions

| Decision | Alternative | Reason |
|---|---|---|
| Balances are entered by hand | Calculated automatically after each expense | A calculated balance looked like the real one and caused confusion when a card payment was not yet booked |
| Unclear amounts wait for the user | Estimate and move on | One wrong guess lowers trust in every other number |
| A receipt replaces the manual entry, and the old entry is kept but not counted | Delete the old entry | The change can be traced and corrected |
| Renaming and merging are applied when data is shown | Rewrite all earlier entries | The original data stays intact and every change can be undone |
| Person and occasion are chosen in one field | Two separate fields | One choice fewer, and a gift cannot be saved without an occasion |
| Typical spending is the median of three full months | Average | One unusual month does not distort the forecast |
| One-off and yearly costs are left out of the typical month | Include everything | Otherwise a single large purchase would repeat in every future month |
| Current accounts share one difference | Track each account separately | Expenses do not record which of the current accounts was used |
| The public demo is separate from the real app | Hide the data in the real app | There is no path from the demo to private data |
