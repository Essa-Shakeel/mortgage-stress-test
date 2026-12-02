# Mortgage Stress Test (Canada)

Will you qualify? GDS/TDS at the stress-test rate, and the max mortgage you can carry.

**Live demo: [essa-shakeel.github.io/mortgage-stress-test/](https://essa-shakeel.github.io/mortgage-stress-test/)**

[![Mortgage Stress Test (Canada) screenshot](assets/preview.png)](https://essa-shakeel.github.io/mortgage-stress-test/)

[![tests](https://github.com/Essa-Shakeel/mortgage-stress-test/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/mortgage-stress-test/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #24 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Housing & Real Estate.

## Features

- Qualifying rate: the higher of contract plus 2 points and the 5.25% floor
- GDS and TDS ratios against the 39% and 44% limits
- Largest mortgage that passes each test, and the lower of the two
- Monthly principal and interest at the contract and qualifying rates
- Government figures sit in one RATES object you can edit

## How it works

Qualifying rate is `max(contract rate + 2, 5.25)`. GDS is `(P&I + tax/12 + heat + 50% of condo fees) / gross monthly income`, and TDS adds other monthly debts. P&I uses semi-annual compounding at the qualifying rate, and the largest mortgage is the loan whose P&I fits the room left under each limit.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/mortgage-stress-test.git
cd mortgage-stress-test
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions. Government rates and limits change. They are editable in the tool, so verify them for the current year.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
