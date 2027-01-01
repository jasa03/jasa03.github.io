'use strict';
const dataFocus = new URLSearchParams(location.search).get('focus')==='data';
const el = query => document.querySelector(query);
const simulation = `<section class="simulation" aria-label="Electricity dispatch simulator">
  <h3>Try the dispatch model</h3>
  <p>This simplified demo uses synthetic prices and demand. Choose how far the controller looks ahead as it decides when to generate power and when to buy it.</p>
  <div class="choice"><label for="horizon">Forecast horizon</label>
   <select id="horizon"><option value="1">1 hour</option><option value="3" selected>3 hours</option><option value="6">6 hours</option></select>
  </div>
  <table aria-label="Illustrative dispatch schedule. Demand, generation and purchases in megawatts. Price in Canadian dollars per megawatt-hour.">
    <thead><tr><th>Hour</th><th>Load</th><th>Price</th><th>Generate</th><th>Buy</th></tr></thead>
    <tbody></tbody>
  </table>
  <small>Power in MW · Price in CAD/MWh</small>
  <div aria-live="polite"><output id="cost" for="horizon"></output><p id="effect"></p></div>
  <details><summary>How the demo works</summary><p>The generator starts at zero, costs $60/MWh, and can supply up to 50 MW. It can change output by 10 MW per hour in 5 MW steps. Grid purchases cover any shortfall.</p>
  <p>Each hour, the model finds the lowest-cost schedule over the selected horizon, applies the first decision, then solves again. The forecast ends after hour eight. This example excludes start-up costs, exports, and storage.</p></details>
</section>`;
const projects = {
 mpc: {
   title: 'Economic MPC for electricity dispatch', short:'Economic MPC dispatch', type:'Process control', tags:['controls','energy'], image:'grid.webp',
   summary:'Modelled electricity dispatch in MATLAB to minimize costs as demand and power prices change.',
   intro:'How can a controller meet demand at the lowest cost when the cheapest power source changes throughout the day?',
   points:['Used economic model predictive control (MPC) in MATLAB to minimize the cost of meeting forecast demand.','Applied the first dispatch decision, then updated the schedule at each time step.'],
   tools:'MATLAB · Model predictive control · Economic dispatch', demo:true
 },
 beluga: {
   title:'Beluga sensor and camera mount',short:'Beluga AUV design',type:'McMaster DARE',tags:['design'],image:'auv.webp',
   summary:'Designed the sensor assembly and camera mount in AutoCAD for DARE’s autonomous underwater vehicle.',
   intro:'Beluga is McMaster DARE’s autonomous underwater vehicle. My mechanical design work focused on how the sensor and camera mount fit into the vehicle assembly.',
   points:['Developed AutoCAD drawings for the sensor design and camera mount as part of the mechanical subteam.','Coordinated mechanical deliverables with budget planning and resource needs as technical project manager for the mechanical and finance subteams.'],
   note:'The cover is a concept illustration. The team’s CAD files are not shown.',
   tools:'AutoCAD · Mechanical integration · Technical project management'
 },
 extrusion:{
   title:'Polymer extrusion and cooling',short:'Extrusion line cooling',type:'Thordon Bearings · Capstone',tags:['process','design'],image:'extrusion.webp',
   summary:'Evaluating whether a faster extrusion line can cool a polymer bearing evenly before it reaches the haul-off.',
   intro:'Increasing line speed leaves less time for a hot polymer section to cool. The interior can stay hot even after the outside reaches the target temperature.',
   points:['Estimate heat duty, residence time, and temperature gradients through the bearing wall.','Compare vacuum sizing and spray cooling options against pump and chiller capacity.','Develop instrumentation concepts to coordinate cooling water, vacuum pressure, and haul-off speed.'],
   note:'This capstone is in preliminary design. The proposed line speed still needs validation.',
   tools:'Heat transfer · Equipment sizing · PFDs and P&IDs'
 },
 styrene:{
   title:'Styrene production and heat recovery',short:'Styrene process design',type:'Process simulation',tags:['process','energy'],image:'plant.webp',
   summary:'Built an Aspen Plus process model to evaluate heat recovery, utility costs, and emissions.',
   intro:'I modelled the conversion of ethylbenzene to styrene and compared how different heat recovery options affected process economics.',
   points:['Used mass and energy balances to identify heating and cooling requirements.','Compared utility demand and annualized cost alongside a cradle-to-gate life cycle assessment.'],
   figures:[['styrene-flowsheet.png','Aspen Plus flowsheet for styrene production'],['styrene-heat.png','System boundary and upstream inputs for the life cycle study']],
   tools:'Aspen Plus · Heat integration · Techno-economic analysis'
 },
 battery:{
   title:'Lithium-ion battery degradation',short:'Battery degradation',type:'Energy storage',tags:['energy'],image:'battery.webp',
   summary:'Simulated how temperature, current density, and depth of discharge affect battery ageing.',
   intro:'I built a Python simulation to compare degradation across charge and discharge conditions.',
   points:['Varied temperature, current density, and depth of discharge to study how each input affected the model.','Tracked capacity fade and resistance growth across cycles to compare operating scenarios.'],
   tools:'Python · NumPy · SciPy · Numerical modelling'
 },
 water:{
   title:'Oily wastewater ultrafiltration',short:'Membrane filtration',type:'Water treatment',tags:['process'],image:'membrane.webp',
   summary:'Tested how pressure and temperature affected membrane flux and oil rejection in lab trials.',
   intro:'I compared an ultrafiltration membrane’s performance with synthetic oily wastewater at approximately 21, 29, and 35 °C.',
   points:['Fitted permeate flux against transmembrane pressure. The slopes fell from 2.71 to 2.47 L/(m²·h·kPa) between the first and last test series.','Observed a lower fitted permeability in later, warmer runs. Fouling and the test order made it difficult to isolate the effect of temperature.','Recommended randomizing the temperature sequence and checking clean-water permeability between test blocks.'],
   tools:'Experimental design · Linear regression · Measurement uncertainty'
 },
 reporting:{
   title:'Data pipeline monitoring',short:'Data pipeline monitoring',type:'Scotiabank · Analytics',tags:['data'],image:'reporting.svg',
   summary:'Built Python and SQL reporting workflows and a Power BI dashboard to monitor data refreshes.',
   intro:'At Scotiabank, the operations team needed a way to check whether reporting data was up to date.',
   points:['Extracted and transformed operational data from Dremio and MinIO using Python.','Automated recurring queries and prepared data for Power BI reporting.','Built a dashboard to monitor pipeline refreshes and make delays visible to the team.'],
   note:'This is a summary of my role. Internal reporting data and dashboard screenshots are confidential.',
   tools:'Python · SQL · Dremio · MinIO · Power BI'
 },
 grid:{
   title:'Islanded power system planning',type:'Energy economics',tags:['energy'],image:'control.webp',
   summary:'Compared power generation plans using cost per megawatt-hour, demand forecasts, and reliability penalties.',
   intro:'Our team planned an electricity system that had to meet demand without importing power. I focused on how to compare generation plans on a consistent cost basis.',
   points:['Included plant construction, transmission connections, fuel, and operating costs in the cost model.','Evaluated the effect of penalties for shortages and surplus production on the levelized cost of electricity.'],
   tools:'Excel · Electricity demand modelling · Levelized cost of electricity'
 },
 heat:{
   title:'Shell-and-tube heat exchanger',type:'Equipment design',tags:['process','design'],image:'bundle.webp',
   summary:'Sized a heat exchanger and checked pressure drop and mechanical stress.',
   intro:'I used a thermal resistance model to estimate the heat transfer area required for a shell-and-tube exchanger.',
   points:['Calculated pressure losses to assess the hydraulic cost of the proposed design.','Checked mechanical stresses alongside the thermal calculations.'],
   tools:'Heat transfer · Pressure drop · Mechanical design'
 },
 reactor:{
   title:'Fed-batch and plug flow reactors',type:'Reaction engineering',tags:['process'],intro:'I modelled a three-reaction network to study the effect of operating conditions on conversion and product yield.',
   points:['Applied Arrhenius kinetics and compared simulated species concentrations and temperatures over time.','Examined flow-rate changes against conversion and yield constraints.'],
   figures:[['reactor-a.png','Simulated species concentrations over time'],['reactor-b.png','Simulated reactor temperature over time']],tools:'Python · Excel · Reaction kinetics'
 },
 tanks:{
   title:'Heated-tank control loops',type:'Instrumentation',tags:['controls','process'],intro:'This piping and instrumentation drawing shows two heated tanks with recirculation, temperature measurements, and overflow protection.',
   points:['Mapped temperature sensors and manipulated inputs to the relevant feedback paths.','Documented the flow switches and valves associated with the tank overflow interlocks.'],
   figures:[['tank-controls.png','Heated-tank P&ID with feedback loops and interlocks']],tools:'P&IDs · Feedback control · Instrumentation'
 },
 car:{
   title:'Chem-E-Car braking system',type:'McMaster design team',tags:['design'],intro:'I worked on the braking subsystem for McMaster’s Chem-E-Car team, from component fit to response testing.',
   points:['Helped design and fit braking components.','Planned material tests and compared braking response across experimental conditions.'],
   tools:'Design of experiments · CAD · Materials testing'
 }
};

const featured = dataFocus ? ['reporting','mpc','battery','grid','water','styrene'] : ['mpc','beluga','extrusion','styrene','battery','water'];
const others = dataFocus ? ['reactor','tanks','beluga','extrusion','heat','car'] : ['grid','heat','reactor','tanks','car','reporting'];
const viewLink = document.createElement('a');
viewLink.className = 'focus-link';
viewLink.href = dataFocus ? '?focus=engineering' : '?focus=data';
viewLink.textContent = dataFocus ? 'View engineering portfolio' : 'View data & energy portfolio';
el('#about > div').append(viewLink);

if (dataFocus) {
  document.title = 'Jawad Samour | Data Engineering & Energy Analytics';
  el('.role').textContent = 'Data Engineering & Energy Analytics';
  el('.bio').textContent = 'I’m a chemical engineering student and finance minor at McMaster. I’ve built reporting pipelines at Scotiabank and worked on natural gas infrastructure at FortisBC.';
  const jobs = el('.jobs');
  const [solenis,fortis,bank] = jobs.children;
  jobs.prepend(bank,fortis,solenis);
  bank.querySelector('p:last-child').textContent='Built Python and SQL workflows for recurring operational reports. I used Dremio and MinIO data in Power BI to monitor data refreshes and support forecasting.';
  el('#experience .lead').textContent='My background combines a year in banking analytics with hands-on experience in the natural gas sector.';
  el('.profile p').textContent='I’m interested in how physical constraints shape energy markets. At FortisBC I worked with natural gas equipment and operating data. My electricity dispatch project explores how supply limits and prices affect operating decisions.';
  el('.contact-main p').textContent='I’m interested in roles in data engineering, energy analytics, and commodity markets starting in May 2027.';
  document.querySelectorAll('a[href="Jawad-Samour-Resume.pdf"]').forEach(a=>a.href='Jawad-Samour-Data-Resume.pdf');
  el('.filters').innerHTML=['All','Data','Energy','Process','Controls'].map((label,i)=>`<button data-filter="${label==='Mechanical'?'design':label.toLowerCase()}" aria-pressed="${!i}">${label}</button>`).join('');
  ['battery','mpc','water','grid','reactor'].forEach(id=>projects[id].tags.push('data'));
}

function card(id) {
  const p=projects[id];
  return `<button class="card" data-key="${id}" aria-haspopup="dialog" aria-label="View ${p.title}">
   <span class="photo"><img src="assets/${p.image}" alt="" ${featured.indexOf(id)>2?'loading="lazy"':''}></span>
   <span class="card-content">
    <span class="label">${p.type}</span>
    <span class="card-title">${p.short||p.title}<span class="plus" aria-hidden="true"></span></span>
    <span class="description">${p.summary}</span>
   </span>
  </button>`;
}
function row(id) {
  const p=projects[id];
  return `<button class="other" data-key="${id}" aria-haspopup="dialog"><span>${p.title}</span><small>${p.type}</small><span class="plus" aria-hidden="true"></span></button>`;
}
function filterProjects(filter='all') {
  const matches=id=>filter==='all'||projects[id].tags.includes(filter);
  const main=featured.filter(matches), more=others.filter(matches);
  el('#featured').innerHTML=main.map(card).join('');
  el('.other-list').innerHTML=more.map(row).join('');
  el('#extra').hidden=!more.length;
  el('#extra').open=filter!=='all';
  el('#results').textContent=(main.length+more.length)+' matching projects';
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
}
filterProjects();

const dialog=el('#project');
function openStudy(id) {
  const p=projects[id];
  const graphics=(p.figures||[]).map(([file,caption])=>`<figure><a href="assets/${file}" rel="noopener" target="_blank" aria-label="Open full size image of ${caption}"><img src="assets/${file}" alt="${caption}"></a><figcaption>${caption} · <a href="assets/${file}" target="_blank" rel="noopener">Full size</a></figcaption></figure>`).join('');
  el('#study').innerHTML=`<p class="label">${p.type}</p><h2 id="project-title">${p.title}</h2><p class="study-text">${p.intro}</p>
    <h3>My contribution</h3><ul>${p.points.map(line=>`<li>${line}</li>`).join('')}</ul>
    ${p.demo ? simulation:''}${graphics}
    ${p.note?`<p class="study-text">${p.note}</p>`:''}
    <p class="study-meta">${p.tools}</p>`;
  if(p.demo) {
    dispatchExample.attach(el('.simulation'));
    const chosen=el('[data-hours][aria-pressed=true]');
    if(chosen){ el('#horizon').value=chosen.dataset.hours;el('#horizon').dispatchEvent(new Event('change')); }
  }
  dialog.showModal();
  dialog.scrollTop=0;
}
el('#projects').addEventListener('click', e=>{
  const filter=e.target.closest('[data-filter]');
  const project=e.target.closest('[data-key]');
  if(filter) filterProjects(filter.dataset.filter);
  if(project) openStudy(project.dataset.key);
});
el('#close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
});
const toggle=el('.toggle');
const nav=el('#nav');
function showMenu(show){
  toggle.setAttribute('aria-expanded',String(show));
  nav.classList.toggle('open',show);
}
toggle.addEventListener('click',()=>showMenu(!nav.classList.contains('open')));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))showMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')) {showMenu(false);toggle.focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('.mast')) showMenu(false)});
const links=[...nav.querySelectorAll('a')];
function activeSection(){
  const bottom=Math.ceil(window.innerHeight+window.scrollY)>=document.documentElement.scrollHeight-3;
  let current=links[0];
  for(const link of links.slice(1)) if(el(link.hash).getBoundingClientRect().top<window.innerHeight*.31) current=link;
  if(bottom)current=links.at(-1);
  for(const link of links) {
    if(current===link) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
let pending=false;
window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{activeSection();pending=false})}}, {passive:true});
window.addEventListener('resize',()=>{showMenu(false);activeSection()});
activeSection();
let copyTimer;
el('#copy-email').onclick=async()=>{
  const address=el('.email-line a');
  try{
    await navigator.clipboard.writeText(address.textContent);
    el('#copied').textContent='Email copied';
  }catch{
    const range=document.createRange();
    range.selectNodeContents(address);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    el('#copied').textContent='Email selected for copying';
  }
  clearTimeout(copyTimer);
  copyTimer=setTimeout(()=>{el('#copied').textContent=''},3000);
};
