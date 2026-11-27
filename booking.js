/* Client-only sample booking; no contact data is saved or sent. */
(() => {
  "use strict";
  const content = document.getElementById("booking-content");
  const next = document.getElementById("booking-next");
  const back = document.getElementById("booking-back");
  const error = document.getElementById("booking-error");
  const summary = document.getElementById("summary-content");
  const params = new URLSearchParams(document.body.dataset.demoQuery || location.search);
  const fromService = FORME.services.find(s => s.id === params.get("service"));
  const fromPerson = FORME.team.find(p => p.id === params.get("professional"));
  const state = {
    step:0,
    category: fromService?.category || fromPerson?.category || "barber",
    service: fromService || null,
    person: fromPerson && (!fromService || fromService.category===fromPerson.category) ? fromPerson : null,
    date:null, time:null, week:0,
    details:{firstName:"",lastName:"",email:"",phone:"",notes:"",consent:false}
  };
  const escape = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const pad = value => String(value).padStart(2,"0");
  function shopNow() {
    const parts = new Intl.DateTimeFormat("en-CA",{timeZone:FORME.timezone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date());
    const values = Object.fromEntries(parts.map(p=>[p.type,p.value]));
    return {date:`${values.year}-${values.month}-${values.day}`,minutes:Number(values.hour)*60+Number(values.minute)};
  }
  function dateObject(key) { return new Date(key+"T12:00:00Z"); }
  function addDays(key,n) {
    const date = dateObject(key);
    date.setUTCDate(date.getUTCDate()+n);
    return date.toISOString().slice(0,10);
  }
  function formatDate(key,options={weekday:"short",month:"short",day:"numeric"}) {
    return new Intl.DateTimeFormat("en-US",{timeZone:"UTC",...options}).format(dateObject(key));
  }
  function formatTime(minutes) {
    const hour = Math.floor(minutes/60);
    return `${hour%12||12}:${pad(minutes%60)} ${hour>=12?"pm":"am"}`;
  }
  function slotsFor(key) {
    if (!key || !state.service || !state.person) return [];
    const weekday = dateObject(key).getUTCDay();
    const hours = FORME.hours[weekday];
    const now = shopNow();
    if (!hours || key<now.date || key>addDays(now.date,89)) return [];
    const [open,close] = hours;
    const personIndex = FORME.team.findIndex(p=>p.id===state.person.id);
    const offset = (personIndex%2)*30;
    // Fictional occupied slots demonstrate how a real schedule would behave.
    const reserved = [[open+90+offset,open+150+offset],[open+270,open+300]];
    const slots = [];
    for (let start=open; start+state.service.duration<=close; start+=30) {
      const past = key===now.date && start<=now.minutes+30;
      const busy = reserved.some(([a,b]) => start<b && start+state.service.duration>a);
      slots.push({start,available:!past&&!busy});
    }
    return slots;
  }
  function selectedTimeIsValid() {
    return slotsFor(state.date).some(slot=>slot.start===state.time&&slot.available);
  }
  function showError(message) { error.textContent=message; }
  function captureDetails() {
    const form = document.getElementById("details-form");
    if (!form) return;
    ["firstName","lastName","email","phone","notes"].forEach(key=>{state.details[key]=form.elements[key].value;});
    state.details.consent=form.elements.consent.checked;
  }
  function updateSummary() {
    const row = (label,value,detail,step) => `<div class="summary-row"><div class="summary-label"><span>${label}</span>${value&&state.step>step?`<button type="button" class="summary-edit" data-edit="${step}" aria-label="Edit ${label.toLowerCase()}">Edit</button>`:""}</div>${value?`<strong>${escape(value)}</strong>${detail?`<p>${escape(detail)}</p>`:""}`:`<span class="summary-placeholder">Still to come</span>`}</div>`;
    summary.innerHTML = row("Your service",state.service?.name,state.service?`${state.service.duration} minutes · ${state.service.category==="barber"?"Barber":"Salon"}`:null,0)
      + row("Your person",state.person?.name,state.person?.role,1)
      + row("Your time",state.date&&state.time!==null?formatDate(state.date):null,state.time!==null?`${formatTime(state.time)} · Pacific Time`:null,2)
      + `<div class="summary-total"><span>Estimated total</span><strong>${state.service?"$"+state.service.price:"—"}</strong></div><p class="summary-price-note">Starting price. Final pricing would be agreed during your consultation. No payment is collected in this demo.</p>`;
    summary.querySelectorAll("[data-edit]").forEach(button=>button.addEventListener("click",()=>{
      captureDetails(); state.step=Number(button.dataset.edit); render(true);
    }));
  }
  function serviceView() {
    return `<h2 class="step-title" tabindex="-1">What's your next look?</h2><p class="step-subtitle">Choose a service to get started. All services welcome everyone.</p>
      <div class="booking-category-tabs" role="group" aria-label="Service category">
        <button type="button" class="filter-button ${state.category==="barber"?"active":""}" data-category="barber" aria-pressed="${state.category==="barber"}">Barber <span>04</span></button>
        <button type="button" class="filter-button ${state.category==="salon"?"active":""}" data-category="salon" aria-pressed="${state.category==="salon"}">Salon <span>04</span></button>
      </div><div class="booking-options" role="group" aria-label="Choose a service">${FORME.services.filter(s=>s.category===state.category).map(s=>`
        <button class="option-card ${state.service?.id===s.id?"selected":""}" type="button" data-service="${s.id}" aria-pressed="${state.service?.id===s.id}"><span class="selection-ring" aria-hidden="true"></span><h3>${s.name}</h3><p>${s.description}</p><span class="option-price"><span>From $${s.price}</span><small>${s.duration} min</small></span></button>`).join("")}</div>`;
  }
  function personView() {
    return `<h2 class="step-title" tabindex="-1">Find your hair person.</h2><p class="step-subtitle">These are the specialists for your ${state.service.category==="barber"?"barber":"salon"} service.</p>
      <div class="professional-options" role="group" aria-label="Choose a professional">${FORME.team.filter(p=>p.category===state.service.category).map(p=>`
        <button type="button" class="option-card professional-card ${state.person?.id===p.id?"selected":""}" data-person="${p.id}" aria-pressed="${state.person?.id===p.id}">
          <span class="team-photo portrait-${p.portrait}" role="img" aria-label="Fictional portrait of ${p.name}"></span>
          <span><span class="selection-ring" aria-hidden="true"></span><h3>${p.name}</h3><p>${p.role}</p><span class="team-tags">${p.tags.map(t=>`<span>${t}</span>`).join("")}</span></span>
        </button>`).join("")}</div><p class="time-note">You've got good options. Every sample team member has their own specialties and calendar.</p>`;
  }
  function dateView() {
    const today = shopNow().date;
    const weekStart = addDays(today,state.week);
    const dates = Array.from({length:7},(_,i)=>addDays(weekStart,i));
    if (state.time!==null && !selectedTimeIsValid()) state.time=null;
    const slots = slotsFor(state.date);
    const hasSlots=slots.some(s=>s.available);
    return `<h2 class="step-title" tabindex="-1">Make some time for you.</h2><p class="step-subtitle">Sample times with ${state.person.shortName}. All times are Pacific Time.</p>
      <div class="week-navigation"><strong>${formatDate(weekStart,{month:"short",day:"numeric"})} – ${formatDate(dates[6],{month:"short",day:"numeric",year:"numeric"})}</strong><div><button class="week-button" type="button" id="previous-week" aria-label="Previous seven days" ${state.week===0?"disabled":""}>←</button><button class="week-button" type="button" id="next-week" aria-label="Next seven days" ${state.week>=84?"disabled":""}>→</button></div></div>
      <div class="date-options" role="group" aria-label="Choose a date">${dates.map(key=>{
        const closed=!FORME.hours[dateObject(key).getUTCDay()];
        const outOfRange=key>addDays(today,89);
        return `<button type="button" class="date-option ${state.date===key?"selected":""}" data-date="${key}" aria-pressed="${state.date===key}" aria-label="${formatDate(key,{weekday:"long",month:"long",day:"numeric",year:"numeric"})}${closed?", closed":""}" ${closed||outOfRange?"disabled":""}><span>${formatDate(key,{weekday:"short"})}</span><strong>${dateObject(key).getUTCDate()}</strong><small>${closed?"CLOSED":key===today?"TODAY":formatDate(key,{month:"short"})}</small></button>`;
      }).join("")}</div>
      <label class="date-alt" for="custom-date">Or pick another date <input type="date" id="custom-date" min="${today}" max="${addDays(today,89)}" value="${state.date||""}" aria-label="Choose another date"></label>
      <h3 class="time-heading">${state.date?formatDate(state.date,{weekday:"long",month:"long",day:"numeric"}):"Choose a day to see sample times"}</h3>
      <div class="time-options" role="group" aria-label="Choose a sample appointment time">${state.date?(hasSlots?slots.map(slot=>`<button type="button" class="time-option ${state.time===slot.start?"selected":""}" data-time="${slot.start}" aria-pressed="${state.time===slot.start}" ${!slot.available?'disabled aria-label="'+formatTime(slot.start)+', unavailable"':""}>${formatTime(slot.start)}</button>`).join(""):`<p class="empty-time">${!FORME.hours[dateObject(state.date).getUTCDay()]?"Mondays are for recharging. Pick another day.":"No sample times left on this day. Try another date."}</p>`):""}</div>
      <p class="time-note">Crossed-out times represent example unavailable slots. We'll leave enough time for your full ${state.service.duration}-minute service before closing.</p>`;
  }
  function detailsView() {
    const d = state.details;
    return `<h2 class="step-title" tabindex="-1">Let's put a name to the chair.</h2><p class="step-subtitle">Review your choices in the summary, then try the sample confirmation.</p>
      <form id="details-form">
        <div class="form-grid">
          <label class="field" for="first-name">First name <input id="first-name" name="firstName" autocomplete="given-name" maxlength="60" required value="${escape(d.firstName)}"></label>
          <label class="field" for="last-name">Last name <input id="last-name" name="lastName" autocomplete="family-name" maxlength="60" required value="${escape(d.lastName)}"></label>
          <label class="field field-wide" for="email">Email address <input id="email" name="email" type="email" autocomplete="email" maxlength="200" placeholder="you@example.com" required value="${escape(d.email)}"><span class="field-hint">For this demo, you can use a sample address. Nothing will be sent.</span></label>
          <label class="field field-wide" for="phone">Phone <span class="optional">Optional</span><input id="phone" name="phone" type="tel" autocomplete="tel" maxlength="30" placeholder="(555) 123-4567" value="${escape(d.phone)}"></label>
          <label class="field field-wide" for="notes">Anything we should know? <span class="optional">Optional</span><textarea id="notes" name="notes" maxlength="500" placeholder="Your hair goals, inspiration, or anything you'd like to share.">${escape(d.notes)}</textarea></label>
        </div>
        <label class="form-consent"><input type="checkbox" name="consent" required ${d.consent?"checked":""}><span>I understand this is a demo. My information stays on this page, and no real appointment or message will be created.</span></label>
      </form>`;
  }
  function render(focus=false) {
    showError("");
    document.querySelectorAll("[data-step-indicator]").forEach((item,index)=>{
      if(index===state.step)item.setAttribute("aria-current","step");else item.removeAttribute("aria-current");
      item.classList.toggle("complete",index<state.step);
    });
    content.innerHTML=[serviceView,personView,dateView,detailsView][state.step]();
    back.hidden=state.step===0;
    next.innerHTML=[`Choose your person <span aria-hidden="true">→</span>`,`Pick a date & time <span aria-hidden="true">→</span>`,`Your details <span aria-hidden="true">→</span>`,`Confirm demo appointment <span aria-hidden="true">↗</span>`][state.step];
    updateSummary();
    bindStep();
    if(focus)content.querySelector(".step-title").focus({preventScroll:false});
  }
  function reselect(selector) { render(); content.querySelector(selector)?.focus({preventScroll:true}); }
  function bindStep() {
    content.querySelectorAll("[data-category]").forEach(button=>button.addEventListener("click",()=>{
      state.category=button.dataset.category;
      if(state.service&&state.service.category!==state.category){state.service=null;state.date=null;state.time=null;}
      if(state.person&&state.person.category!==state.category)state.person=null;
      reselect('[data-category="'+state.category+'"]');
    }));
    content.querySelectorAll("[data-service]").forEach(button=>button.addEventListener("click",()=>{
      const chosen=FORME.services.find(s=>s.id===button.dataset.service);
      if(state.service?.id!==chosen.id){state.date=null;state.time=null;}
      state.service=chosen;
      if(state.person?.category!==chosen.category)state.person=null;
      reselect('[data-service="'+chosen.id+'"]');
    }));
    content.querySelectorAll("[data-person]").forEach(button=>button.addEventListener("click",()=>{
      if(state.person?.id!==button.dataset.person){state.date=null;state.time=null;}
      state.person=FORME.team.find(p=>p.id===button.dataset.person);
      reselect('[data-person="'+state.person.id+'"]');
    }));
    content.querySelectorAll("[data-date]").forEach(button=>button.addEventListener("click",()=>{
      if(state.date!==button.dataset.date)state.time=null;
      state.date=button.dataset.date;
      reselect('[data-date="'+state.date+'"]');
    }));
    content.querySelectorAll("[data-time]").forEach(button=>button.addEventListener("click",()=>{
      state.time=Number(button.dataset.time);
      reselect('[data-time="'+state.time+'"]');
    }));
    document.getElementById("previous-week")?.addEventListener("click",()=>{state.week=Math.max(0,state.week-7);render();document.getElementById("next-week").focus({preventScroll:true});});
    document.getElementById("next-week")?.addEventListener("click",()=>{state.week=Math.min(84,state.week+7);render();document.getElementById("previous-week").focus({preventScroll:true});});
    document.getElementById("custom-date")?.addEventListener("change",event=>{
      const input=event.target;
      if(!input.value||!input.validity.valid){input.reportValidity();return;}
      state.date=input.value;state.time=null;
      const days=Math.round((dateObject(state.date)-dateObject(shopNow().date))/86400000);
      state.week=Math.floor(days/7)*7;
      reselect("#custom-date");
    });
    const form=document.getElementById("details-form");
    if(form){
      form.addEventListener("input",()=>{captureDetails();showError("");});
      form.addEventListener("submit",event=>{event.preventDefault();advance();});
    }
  }
  function advance() {
    showError("");
    if(state.step===0&&!state.service){showError("Choose a service to get started.");return;}
    if(state.step===1&&!state.person){showError("Choose your barber or stylist.");return;}
    if(state.step===2&&!selectedTimeIsValid()){showError("Choose an available date and time.");return;}
    if(state.step===3) {
      captureDetails();
      const form=document.getElementById("details-form");
      if(!form.reportValidity())return;
      if(!state.details.firstName.trim()||!state.details.lastName.trim()){showError("Please enter your first and last name.");return;}
      if(!selectedTimeIsValid()){
        state.step=2;render(true);showError("That sample time has passed. Please choose another time.");return;
      }
      confirmBooking();return;
    }
    state.step++;render(true);
  }
  next.addEventListener("click",advance);
  back.addEventListener("click",()=>{captureDetails();state.step=Math.max(0,state.step-1);render(true);});

  function utcForStudioTime(key,minutes) {
    const [year,month,day]=key.split("-").map(Number);
    const target=Date.UTC(year,month-1,day,Math.floor(minutes/60),minutes%60);
    let guess=target;
    for(let attempt=0;attempt<2;attempt++) {
      const parts=new Intl.DateTimeFormat("en-CA",{timeZone:FORME.timezone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(new Date(guess));
      const p=Object.fromEntries(parts.map(part=>[part.type,part.value]));
      const observed=Date.UTC(Number(p.year),Number(p.month)-1,Number(p.day),Number(p.hour),Number(p.minute),Number(p.second));
      guess+=target-observed;
    }
    return new Date(guess).toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
  }
  function calendarText(id) {
    const stamp=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
    const icsEscape=value=>value.replace(/\\/g,"\\\\").replace(/\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;");
    // UTC export preserves the Pacific appointment time across daylight saving.
    return [
      "BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//FORME//Sample Booking//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH",
      "BEGIN:VEVENT","UID:"+id+"@forme.example","DTSTAMP:"+stamp,
      "DTSTART:"+utcForStudioTime(state.date,state.time),
      "DTEND:"+utcForStudioTime(state.date,state.time+state.service.duration),
      "SUMMARY:"+icsEscape("[DEMO] FORME — "+state.service.name+" with "+state.person.shortName),
      "DESCRIPTION:Sample calendar event only. No real appointment has been booked.",
      "STATUS:TENTATIVE","END:VEVENT","END:VCALENDAR"
    ].join("\r\n")+"\r\n";
  }
  function confirmBooking() {
    document.getElementById("booking-layout").hidden=true;
    document.querySelector(".booking-steps").hidden=true;
    const confirmation=document.getElementById("booking-confirmation");
    const id="DEMO-"+Math.random().toString(36).slice(2,8).toUpperCase();
    confirmation.innerHTML=`<div class="confirmation-mark" aria-hidden="true">✓</div><p class="eyebrow">LOOKING GOOD, ${escape(state.details.firstName.trim())}.</p><h2>Your next good hair day.<br><em>Here's how it could look.</em></h2><p>Your demo appointment is ready. Nothing has been sent to a shop or to your email, and no real time has been reserved.</p>
      <div class="confirmation-card"><dl>
        <div><dt>Your service</dt><dd>${escape(state.service.name)}</dd></div>
        <div><dt>Your person</dt><dd>${escape(state.person.name)}</dd></div>
        <div><dt>Your day</dt><dd>${formatDate(state.date,{weekday:"long",month:"long",day:"numeric",year:"numeric"})}</dd></div>
        <div><dt>Your time</dt><dd>${formatTime(state.time)} – ${formatTime(state.time+state.service.duration)}<br>Pacific Time</dd></div>
        <div><dt>Estimated price</dt><dd>From $${state.service.price} · ${state.service.duration} min</dd></div>
        <div><dt>Sample confirmation for</dt><dd>${escape(state.details.firstName.trim())} ${escape(state.details.lastName.trim())}<br>${escape(state.details.email)}</dd></div>
      </dl></div><div class="confirmation-actions"><button class="button" type="button" id="download-calendar">Save demo to calendar <span aria-hidden="true">↓</span></button><button class="button button-outline" type="button" id="change-time">Change the time <span aria-hidden="true">↗</span></button></div><a class="text-link" href="index.html">Back to the studio <span aria-hidden="true">→</span></a><p class="confirmation-id">${id} · SAMPLE ONLY</p>`;
    confirmation.hidden=false;
    confirmation.querySelector("h2").setAttribute("tabindex","-1");
    confirmation.querySelector("h2").focus();
    document.getElementById("download-calendar").addEventListener("click",()=>{
      const url=URL.createObjectURL(new Blob([calendarText(id)],{type:"text/calendar;charset=utf-8"}));
      const link=document.createElement("a");link.href=url;link.download="forme-demo-appointment.ics";
      document.body.appendChild(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    });
    document.getElementById("change-time").addEventListener("click",()=>{
      confirmation.hidden=true;
      document.getElementById("booking-layout").hidden=false;
      document.querySelector(".booking-steps").hidden=false;
      state.step=2;render(true);
    });
  }
  render();
})();
