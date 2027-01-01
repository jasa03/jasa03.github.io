// An illustration of the same example used in the Economic MPC case study.
if (new URLSearchParams(location.search).get('focus') === 'data') {
  const figure = document.querySelector('.blueprint');
  figure.className = 'dispatch-figure';
  figure.setAttribute('aria-label','Interactive electricity dispatch example with synthetic data');
  figure.innerHTML = `<figcaption><span class="label">Economic dispatch · Demo</span><strong>How far ahead should we plan?</strong></figcaption>
  <div class="chart-tools"><span>Forecast horizon</span><div role="group" aria-label="Example forecast horizon">
    <button data-hours="1">1 h</button><button data-hours="3">3 h</button><button data-hours="6">6 h</button></div></div>
  <div class="chart-legend"><span>Generated (MW)</span><span>Purchased (MW)</span></div>
  <svg id="power-bars" role="img" viewBox="0 0 520 205" xmlns="http://www.w3.org/2000/svg"></svg>
  <div class="forecast-total"><span role="status"></span><small>Synthetic data</small></div>
  <button class="inspect">View dispatch model</button>`;
  function draw(hours){
    figure.querySelectorAll('[data-hours]').forEach(b=>b.setAttribute('aria-pressed',String(hours===Number(b.dataset.hours))));
    const {schedule,cost}=dispatchExample.simulate(hours);
    const plot=figure.querySelector('#power-bars');
    const x=i=>62+i*58;
    const y=mw=>166-2*mw;
    plot.innerHTML=[0,20,40,60,80].map(t=>`<path d="M51 ${y(t)}H516" stroke="#c4d4ed" stroke-width="1"/><text x="40" y="${y(t)+5}" text-anchor="end">${t}</text>`).join('')+
     schedule.map((d,i)=>`<g><title>Hour ${d.hour} · ${d.generation} MW generated, ${d.purchases} MW purchased</title>
      <rect x="${x(i)}" y="${y(d.load)}" width="36" height="${2*d.load}" rx="3" fill="#91b5fd"/>
      <rect x="${x(i)}" y="${y(d.generation)}" width="36" height="${2*d.generation}" fill="#154bd9"/>
      <text x="${x(i)+18}" y="193" text-anchor="middle">${d.hour}h</text></g>`).join('');
    plot.setAttribute('aria-label','Eight hourly power requirements. '+schedule.map(d=>d.hour+'h, '+d.generation+' MW generated and '+d.purchases+' MW bought').join('. '));
    figure.querySelector('[role=status]').textContent = '$'+cost.toLocaleString('en-CA')+' CAD over 8 hours';
  }
  draw(3);
  document.querySelector('#project').addEventListener('close',()=>{
    const horizon = document.querySelector('#horizon');
    if (horizon) draw(Number(horizon.value));
  });
  figure.addEventListener('click',e=>{
    if (e.target.dataset.hours) draw(Number(e.target.dataset.hours));
    if (e.target.classList.contains('inspect')) {
      openStudy('mpc');
    }
  });
}
