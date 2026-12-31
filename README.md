# Money&Expenses (demo)

A personal finance web app that answers three everyday questions: **where did the money go, how long will it last, and can I afford this?**

This repository holds the **demo version** with made-up data, in English and Serbian, together with the product documentation. The real app is private and is not part of this repository.

**[Open the live demo](https://mimamaric.github.io/money-and-expenses-demo/)**

![Overview screen: balances, monthly spending and upcoming costs](docs/img/overview.png)

## The problem

Expenses were tracked by hand in a spreadsheet. That took time, showed totals but not single items, and could not tell whether a larger purchase was safe. Yearly costs came as a surprise, and any mismatch with the bank had to be traced manually.

## What the app does

| Need | Solution |
|---|---|
| Less typing | Receipts arrive from email, a receipt scanner or a CSV file and are sorted automatically |
| Know what is bought, not only where | Spending by single item, item type, category and shop |
| Decide on a purchase | "Can I buy it?" simulates the balance day by day and answers yes, wait until a date, or no |
| No surprises | Yearly costs and family gifts are part of the forecast, with reminders |
| Trust the numbers | Every balance entry is compared with recorded expenses, and the difference stays visible until it is resolved |
| Gifts within a budget | Each item on a receipt can be a gift for a person and an occasion, and the plan shrinks accordingly |
| Know what a device really costs | Price, supplies and repairs in one place, with a reminder before the guarantee ends |
| Plan car costs | Service and registration history, with an estimate for the next four years that feeds the forecast |
| Keep lists tidy | All codebooks are on one screen; places and types can be renamed or merged, and the change can be undone |
| Save realistically | The savings plan starts from salary, a typical month and yearly costs |

<table>
<tr>
<td><img src="docs/img/purchase-check.png" alt="Purchase check: wait until the next salary"></td>
<td><img src="docs/img/forecast.png" alt="Forecast of month-end balances"></td>
</tr>
<tr>
<td><img src="docs/img/savings.png" alt="Savings plan based on salary"></td>
<td><img src="docs/img/balances.png" alt="Account balances, balance checks and bills"></td>
</tr>
<tr>
<td><img src="docs/img/gift-by-item.png" alt="One receipt with a gift marked on a single item"></td>
<td><img src="docs/img/codebooks.png" alt="Codebooks: places in two columns"></td>
</tr>
</table>

## Try it in two minutes

1. **Import CSV:** loads a sample file with four receipts. One replaces an entry that already exists. Import it again, and all four are skipped.
2. **Can I buy it?:** change the amount to 5,000 and then to 900,000, and compare the answers.
3. **Overview, To review:** open the 1,250 RSD difference and see how the app helps to find it.
4. **New entry:** record an expense. The entered balance does not change; the app only shows what was spent since then.
5. **Codebooks, Places:** rename a place, and the new name also appears in earlier entries. "Restore names" brings the old one back.

Dates and amounts are generated relative to today, so the answers can differ slightly from day to day.

## Documentation

| Document | Content |
|---|---|
| [Requirements](docs/requirements.md) | Scope, user stories with acceptance criteria, key product decisions |
| [Technical specification](docs/technical-specification.md) | Architecture, data model, business rules, security, testing, limitations |
| [Changelog](CHANGELOG.md) | What changed in each version, from 1.0 to 1.12 |

## Roles

| Role | Who |
|---|---|
| Product Owner and Business Analyst: problem, requirements, business rules, priorities, acceptance testing | Mirjana Marić |
| Development, automated checks and drafting of the documentation | Claude (Anthropic), directed by the Product Owner |

## Run it locally

Download the repository and open `index.html` in a browser. There is nothing to install or build. An internet connection is needed only for the web fonts and for the Excel export, which loads [SheetJS](https://sheetjs.com) on demand.

```
index.html              page
css/styles.css          styles, light and dark theme
js/demo-data.js         made-up data and the in-memory database
js/app.sr.js            app, Serbian interface
js/app.en.js            app, English interface (generated from the Serbian one)
js/main.js              language choice and start
docs/                   requirements, technical specification, screenshots
```

Names in the code are in Serbian, because the app was first made for a Serbian-speaking user. The [data model](docs/technical-specification.md#3-data-model) explains the main fields in English.

## Privacy

All people, shops and amounts in the demo are invented. The demo has no server and no link to the real app. Entries live in the memory of the page and disappear on reload; only the chosen language is remembered.
