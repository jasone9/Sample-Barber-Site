(() => {
  "use strict";
  const current = document.body.dataset.page;
  const nav = [
    ["home","Home","index.html"],
    ["services","Services","services.html"],
    ["team","The Crew","team.html"],
    ["visit","Visit Us","visit.html"]
  ];
  document.getElementById("site-header").innerHTML = `
    <div class="site-header-inner shell">
      <a class="nav-brand" href="index.html" aria-label="FORME home">FORME<span>.</span></a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-navigation"><span class="menu-label">Menu</span><span class="menu-lines" aria-hidden="true"></span></button>
      <nav class="desktop-nav" id="main-navigation" aria-label="Main navigation">
        ${nav.map(([id,label,url]) => `<a href="${url}" ${current===id?'aria-current="page"':""}>${label}</a>`).join("")}
        <a class="button nav-book" href="booking.html" ${current==="booking"?'aria-current="page"':""}>Book a chair <span aria-hidden="true">↗</span></a>
      </nav>
    </div>`;
  document.getElementById("site-footer").innerHTML = `
    <div class="site-footer shell">
      <div class="footer-main">
        <div class="footer-brand"><a class="footer-wordmark" href="index.html" aria-label="FORME home">FORME<span>.</span></a><p>Good hair. Better energy.<br>A salon and barbershop for every kind of you.</p></div>
        <div class="footer-column"><h2>FIND YOUR LOOK</h2><a href="services.html#barber">Barber services</a><a href="services.html#salon">Salon services</a><a href="team.html">Meet the crew</a><a href="booking.html">Book a chair ↗</a></div>
        <div class="footer-column"><h2>MAKE YOURSELF AT HOME</h2><p>Bakersfield, California</p><p>Tue–Fri · 9 am–7 pm</p><p>Sat · 9 am–5 pm</p><p>Sun · 10 am–3 pm</p><a href="visit.html">Get to know the studio ↗</a></div>
        <div class="footer-column"><h2>A LITTLE ABOUT US</h2><p>One space. Every style.</p><p>Thoughtful cuts, color,<br>and good conversation.</p><p>Everyone welcome. Always.</p></div>
      </div>
      <div class="footer-bottom"><span>© ${new Date().getFullYear()} FORME. · A sample salon & barbershop concept.</span><span>Fictional team, imagery & prices. <a href="visit.html">About this demo</a></span></div>
    </div>`;
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.querySelector(".desktop-nav");
  const setMenu = open => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
    menu.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", event => {
    if (toggle.getAttribute("aria-expanded") !== "true") return;
    if (event.key === "Escape") { setMenu(false); toggle.focus(); }
    if (event.key === "Tab") {
      const focusable = [toggle, ...menu.querySelectorAll("a")];
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  menu.addEventListener("click", event => { if (event.target.closest("a")) setMenu(false); });
  window.matchMedia("(min-width: 601px)").addEventListener("change", event => { if (event.matches) setMenu(false); });

  function teamCard(person, full) {
    return `<article class="team-card">
      <div class="team-photo portrait-${person.portrait}"><span class="sr-only" role="img" aria-label="Fictional portrait of ${person.name}"></span><a href="booking.html?professional=${person.id}" aria-label="Book with ${person.shortName}"><span aria-hidden="true">↗</span></a></div>
      <p class="team-role">${person.role}</p><h3>${person.name}</h3>
      <p class="team-bio">${person.bio}</p>
      ${full ? `<div class="team-tags">${person.tags.map(tag=>`<span>${tag}</span>`).join("")}</div><a href="booking.html?professional=${person.id}" class="team-book">Book with ${person.shortName} <span aria-hidden="true">↗</span></a>` : ""}
    </article>`;
  }
  document.querySelectorAll("[data-team-preview]").forEach(el => {
    el.innerHTML = FORME.team.map(person => teamCard(person, false)).join("");
  });
  const teamList = document.getElementById("team-list");
  if (teamList) {
    const renderTeam = filter => {
      teamList.innerHTML = FORME.team.filter(person => filter==="all" || person.category===filter).map(person => teamCard(person, true)).join("");
    };
    renderTeam("all");
    document.querySelectorAll("[data-team-filter]").forEach(button => button.addEventListener("click", () => {
      document.querySelectorAll("[data-team-filter]").forEach(item => {
        const selected = item === button;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      renderTeam(button.dataset.teamFilter);
    }));
  }
  document.querySelectorAll("[data-service-list]").forEach(el => {
    el.innerHTML = FORME.services.filter(service=>service.category===el.dataset.serviceList).map(service=>`
      <article class="menu-item">
        <div><h3>${service.name}</h3><p>${service.description}</p><div class="menu-meta">${service.duration} MINUTES · FROM $${service.price}</div></div>
        <div class="menu-price"><span>$${service.price}</span><a href="booking.html?service=${service.id}" aria-label="Book ${service.name}">↗</a></div>
      </article>`).join("");
  });
})();
