// Standalone, illustrative economic MPC example. Each interval is one hour.
// Demand and generation are in MW. Costs are in CAD/MWh.
const dispatchExample = (() => {
  const load = [40, 45, 60, 70, 65, 55, 50, 40];
  const prices = [30, 35, 42, 125, 140, 105, 38, 25];
  const marginalCost = 60;
  const maxGeneration = 50;
  const ramp = 10;
  const step = 5;

  function simulate(horizon) {
    const schedule = [];
    let prior = 0;
    // Optimize a finite window, apply its first action, and advance the window.
    for (let t = 0; t < load.length; t++) {
      const memo = new Map();
      const end = Math.min(load.length, t + horizon);
      function best(k, previous) {
        if (k === end) return {cost: 0};
        const key = k + '/' + previous;
        if (memo.has(key)) return memo.get(key);
        let choice = {cost: Infinity};
        const lower = Math.max(0, previous - ramp);
        const upper = Math.min(load[k], previous + ramp, maxGeneration);
        for (let mw = lower; mw <= upper; mw += step) {
          const ownCost = mw*marginalCost + (load[k]-mw)*prices[k];
          const cost = ownCost + best(k+1,mw).cost;
          if (cost < choice.cost) choice = {mw, cost, ownCost};
        }
        memo.set(key, choice);
        return choice;
      }
      const next = best(t, prior);
      prior = next.mw;
      schedule.push({hour:t+1, load:load[t], price:prices[t], generation:prior, purchases:load[t]-prior, cost:next.ownCost});
    }
    return {schedule, cost:schedule.reduce((sum,entry) => sum+entry.cost, 0)};
  }

  function attach(element) {
    const input = element.querySelector('select');
    const baseline = simulate(1);
    const dollars = n => '$'+n.toLocaleString('en-CA');
    function update() {
      const hours = Number(input.value);
      const {schedule, cost} = simulate(hours);
      element.querySelector('tbody').innerHTML = schedule.map(r =>
        '<tr><td>'+r.hour+'</td><td>'+r.load+'</td><td>$'+r.price+'</td><td>'+r.generation+'</td><td>'+r.purchases+'</td></tr>'
      ).join('');
      element.querySelector('#cost').textContent = dollars(cost)+' CAD over 8 hours';
      element.querySelector('#effect').textContent = hours===1 ?
        'Looking only at the next hour, the controller waits until prices rise before ramping up.' :
        'Ahead of the price spike, the generator ramps up to '+schedule[2].generation+' MW in hour 3. This example costs '+dollars(baseline.cost-cost)+' less than the one-hour schedule.';
    }
    input.addEventListener('change', update);
    update();
  }
  return {simulate, attach};
})();
if (typeof module !== 'undefined' && module.exports) module.exports = dispatchExample;
