# Technical specification

Version 1.12. This is a shortened public version. Internal identifiers, folder names and account details are left out.

## 1. Real app and demo

| Part | Real app (private) | This demo |
|---|---|---|
| Interface and business rules | Yes | The same |
| Database | JSON documents, readable only by the owner | In memory, gone on reload |
| Receipts from email and calendar visits | Daily job | Sample entries |
| CSV import | User's own file | Built-in sample file |
| Backup | Daily and monthly copies | Not needed |
| Excel export | Yes | Yes |

## 2. Architecture

```mermaid
flowchart LR
  S[Receipt scanner app] -->|PDF by email| M[Mailbox folder]
  B[Bills and online orders] --> M
  M -->|read only| J[Daily job, AI agent]
  C[Calendar] -->|read only| J
  J -->|adds new documents| D[(App database)]
  J -->|copies| K[(Cloud backup)]
  A[Web app: interface and all business rules] <--> D
  F[CSV file] --> A
  A --> X[Excel export]
```

- **Web app:** HTML, CSS and JavaScript without a framework. All calculations run in the browser.
- **Database:** JSON documents built into the hosting platform (Claude artifacts). Changes reach the open page without a refresh.
- **Daily job:** a scheduled AI agent reads new receipts and finished appointments, records them, and makes a backup. It may only add documents and never changes the user's entries.
- **Demo:** the same app with the database replaced by a small in-memory version with the same interface (`demoBaza` in `js/demo-data.js`).

## 3. Data model

| Collection | Content |
|---|---|
| `mes/YYYY-MM` | All entries of one month, `{tx: {id: entry}}` |
| `mejl/<id>` | One document per processed email or appointment; also proof that it was already handled |
| `sif/...` | Codebooks: places, shops, item types, categories, rules, items with a chosen type, bills, accounts, devices, car, balance checks, settings |

Entries are grouped by month, so one read returns a whole month. A deleted entry keeps the value `null`, so that a repeated import does not bring it back.

### Entry

| Field | Meaning |
|---|---|
| `d`, `h`, `t` | Date, time on the receipt, time of recording |
| `v`, `f`, `p` | Displayed place, company name, shop |
| `l` | Lines: amount `a`, item type `va`, name `n`, quantity `q`, gift `za` and `po` |
| `tip` | Empty for an expense, `u` for income, `p` for a transfer (`od` from, `u` to, `iz` amount) |
| `r` | Account: `tekuci` current, `kes` cash, `stednja` savings, `devizni` foreign currency |
| `s` | Source: receipt, email, calendar, automatic bill or manual |
| `j`, `g` | One-off or yearly cost, left out of the monthly average |
| `za`, `po` | Gift: person and occasion, stored with a line or with the whole entry. Without `po` it is a birthday. |
| `pr` | Amount needs to be checked |
| `um` | Earlier entries that this one replaces |
| `pv` | Balance check to which the entry belongs |
| `nb` | Time at which the bank had not charged the entry yet, so it moves to the next check |
| `ev`, `ku` | Amount in euros and exchange rate |
| `hold`, `skip`, `dup` | Waiting for a decision, skipped, and the reason |

```json
{ "d": "2027-01-09", "v": "Office software", "l": [{ "a": 10900, "va": "softver" }], "g": 1 }
```

### Bill

| Field | Meaning |
|---|---|
| `n`, `iz`, `va` | Name, expected amount, item type |
| `dan`, `mes` | Day of the month; with `mes` the bill is yearly |
| `val`, `ev`, `ku` | Currency, amount in euros, exchange rate |
| `poc`, `do`, `pret` | Valid from, valid until, and the bill it continues |
| `kw` | Words by which a payment is recognised |

## 4. Business rules

### 4.1 Classification
The first rule that applies wins:
1. a manual correction for that item;
2. a rule whose word starts a word in the item name, longer words first;
3. the type stored with the line, or the default type of the shop.

Accents, letter case and item codes are ignored.

### 4.2 Balances
- **Displayed balance:** the sum of the last entered balances. Only the user changes it.
- **Expected balance:** the entered balance plus later income, minus later expenses, with transfers. It is used for the balance check, forecast, purchase check and savings.
- For entries on the same day, the time of purchase is compared with the time of the balance entry. If it is not known, the time of recording is used.

### 4.3 Balance check

```
difference = previous balance + income − expenses ± transfers − actual balance
```

| Result | Meaning |
|---|---|
| Actual balance is lower | An expense or a transfer is probably missing |
| Actual balance is higher | An income is missing, or an expense was recorded twice or at a higher amount |
| Match | Difference below 1 RSD; 200 RSD for the foreign currency account, because of exchange rates |

For the latest check, the app looks for up to three entries that add up exactly to the difference: purchases of the same day recorded with a later time, and automatic bills the bank has not charged yet. The user confirms, and only `pv` or `nb` is written.

A new check takes over all unresolved checks in a row for the same accounts, so there is never more than one open difference per account group. Missing cash is recorded automatically as unassigned cash.

### 4.4 Forecast
- **Bills:** every unpaid bill of the month. A payment is matched by keyword, then by the closest amount.
- **Variable costs:** the median of the last three full months for each category. In the current month, what is already spent is subtracted, never below zero.
- **Income:** only income that is switched on and not yet due. Late income is not counted until it is confirmed.
- **Left out of the typical month:** one-off and yearly costs.

### 4.5 Purchase check
The balance is simulated day by day: bills on their dates, variable costs evenly, income on the day it arrives. If current accounts and cash drop below zero, the rest comes from savings.

| Answer | Condition |
|---|---|
| Yes, it fits | With a regular salary, current accounts and cash stay at or above the reserve for three months |
| Wait until a date | The condition above is met only after a coming income |
| Only from savings | No coming income solves it, but savings cover the gap |
| It is tight | There is enough money, but it drops below the reserve |
| It does not fit | The money would not cover the bills of the next three months |

Without a regular salary, the answer depends on how many days sooner the money would run out.

### 4.6 Savings plan
1. Start from the salary and a typical month.
2. The amount to set aside is the lower of salary × percentage and salary − typical month, rounded down to 1,000 RSD and never below zero.
3. One twelfth of yearly costs and gifts is filled first. The rest is real savings.

### 4.7 Bills in euros and changed terms
When the price, account, currency or rate of a bill changes, the app asks from when the change applies. From a date, the old bill is closed and a new one continues it, so earlier months stay as they were. A correction of a mistake applies to the whole period.

### 4.8 Gifts
- Every person is a yearly bill with a birthday and a planned amount. A holiday is one shared bill without a birth year.
- Only the marked lines of a receipt count as gifts; the rest stay in their own categories.
- A birthday gift is considered bought when at least half of the plan is spent within 60 days of the date.
- A shared plan is reduced by every gift with that occasion, and only the remainder stays in the forecast.

### 4.9 Codebooks
- **Places:** a codebook row links the original name to a new name and a usual item type. A place is suggested if it has at least three entries, was used in the last year, or was switched on by the user.
- **Merged types:** a deleted type that is in use keeps a link `u` to the type that replaces it. Removing the link restores it.
- **Bills** are still recognised by the original name of a place, so renaming does not break them.
- Types that the app or the daily job uses by key can be renamed but not deleted.

### 4.10 CSV import
The separator (comma, semicolon or tab) and encoding (UTF-8 or Windows-1250) are detected automatically. Each receipt gets a permanent identifier from its date, time and company, so the same file can be imported again. A receipt is matched with an earlier entry by amount (up to 1 RSD), shop and date (up to 5 days).

### 4.11 Devices
- **Link to the purchase:** entry id and line number. That line is left out of later costs, because it is already the price.
- **Later costs:** lines whose name contains one of the device's words, from the purchase date on, plus lines added by hand and payments of its service reminder. Any line can be removed.
- **Deadline:** two years from purchase, or the warranty date if it is later.
- **Service reminder:** a normal yearly bill with a link `ur` to the device, so the forecast needs no separate rule.
- All of this is stored with the device. Expense entries are not changed.

### 4.12 Car
- **Service estimate:** quantity × last price paid × (1 + growth) ^ years since that price. The plan covers eight years and then repeats, which is an assumption.
- **Registration estimate:** the last amount grown by the average yearly rate of the last three years.
- **Bills:** a yearly bill with the mark `vo` (`s` service, `r` registration) has no fixed amount. It is worked out for the year in which the bill falls due, so "Coming up", savings and the forecast always agree.
- **Garage note:** the date is estimated from the mileage at the last two services. The cost stays out of the forecast until an expected amount is entered.
- **Battery:** each lifetime is the number of days between two replacements, starting from the first registration. The next replacement is expected between the shortest and the longest one. The suggested cost is the last paid amount with yearly growth.

## 5. Security and privacy
- Only the owner can read and write the real database. The platform enforces this, not the page.
- Passwords, card numbers and bank account numbers are not stored.
- Text from emails, files and the database is escaped before it is shown, so it cannot run as code.
- The daily job treats email text as data and ignores any instructions in it.
- Backups are checked for completeness before they replace an older copy.

## 6. Testing
Each release is checked with an automated browser script and then accepted by the Product Owner. For demo 1.12:

| Check | Result |
|---|---|
| All 11 screens open in both languages without page errors | Passed |
| No horizontal scrolling on a 390 px wide phone screen | Passed |
| The first CSV import records four receipts, the second skips all four | Passed |
| Recording an expense leaves the entered balance unchanged | Passed |
| Purchases of 5,000, 85,000 and 900,000 RSD give "fits", "wait" and "does not fit" (29 Dec 2026) | Passed |
| Search finds an item, and the filter resets on tab change | Passed |
| A gift marked on one item reduces the shared holiday plan by that item only | Passed |
| A renamed place appears in earlier entries, and the old name can be restored | Passed |
| A type in use is merged into another and can be split again | Passed |
| Device costs add up from recognised lines, and the purchase is not counted twice | Passed |
| Excel export contains all 15 sheets | Passed |
| The car screen, savings and "Coming up" show the same service and registration amounts | Passed |

## 7. Known limitations
- The forecast is an estimate from three months of spending. It does not predict price changes or unplanned costs.
- The exchange rate is entered by hand.
- A card payment that the bank has not booked yet can appear as a temporary difference.
- Changes to entries have no history; an earlier state can be restored only from a backup.
- The demo code contains the Serbian and English interface as two generated files. A single code base with translation files would be the next step if the demo were developed further.
