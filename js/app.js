// UI wiring for the Mortgage Stress Test. Rules and math live in calc.js.
import { $, money, pct, readForm, onInput, kpis, table, ready } from './ui.js';
import { analyze, RATES } from './calc.js';

function render() {
  const r = analyze(readForm($('#inputs')));
  const gdsLimit = pct(RATES.gdsLimit, 0);
  const tdsLimit = pct(RATES.tdsLimit, 0);

  kpis($('#kpis'), [
    { label: 'Qualifying rate', value: pct(r.qualRate / 100, 2), tone: 'main' },
    { label: 'GDS', value: pct(r.gds, 1), tone: r.gds <= RATES.gdsLimit ? 'good' : 'bad' },
    { label: 'TDS', value: pct(r.tds, 1), tone: r.tds <= RATES.tdsLimit ? 'good' : 'bad' },
    { label: 'Largest mortgage that passes', value: money(r.maxMortgage, 0) },
  ]);

  $('#verdict').textContent = r.passes
    ? `Passes both tests at the ${pct(r.qualRate / 100, 2)} qualifying rate. The largest mortgage that passes is ${money(r.maxMortgage, 0)}.`
    : `Fails at the qualifying rate: GDS is ${pct(r.gds, 1)} against ${gdsLimit}, and TDS is ${pct(r.tds, 1)} against ${tdsLimit}. The largest mortgage that passes is ${money(r.maxMortgage, 0)}.`;

  table($('#table'), ['Measure', 'Amount'], [
    ['Monthly principal and interest at the contract rate', money(r.paymentContract)],
    ['Monthly principal and interest at the qualifying rate', money(r.paymentQual)],
    [`Largest mortgage under the GDS limit (${gdsLimit})`, money(r.maxByGDS, 0)],
    [`Largest mortgage under the TDS limit (${tdsLimit})`, money(r.maxByTDS, 0)],
  ], { num: [1] });
}

onInput($('#inputs'), render);
render();
ready();
