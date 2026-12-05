(() => {
const themes = ["theme-aurora","theme-ocean","theme-violet","theme-gold","theme-cyan"];
let current = Number(localStorage.getItem("neo-theme-index") || 0);
const applyTheme = (index) => {
  document.body.classList.remove(...themes);
  document.body.classList.add(themes[index % themes.length]);
  localStorage.setItem("neo-theme-index", String(index % themes.length));
};
applyTheme(current);

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-theme-switch]").forEach(btn => {
    btn.addEventListener("click", () => {
      current = (current + 1) % themes.length;
      applyTheme(current);
    });
  });

  const mobile = document.querySelector(".mobile-toggle");
  const nav = document.querySelector(".main-nav");
  if (mobile && nav) {
    mobile.addEventListener("click", () => nav.classList.toggle("mobile-open"));
  }

  const records = [
    {id:"DEV-24017",title:"Cleaning process deviation",dept:"Manufacturing",type:"Major / recurring",links:"CAPA-184 · SOP-MFG-042",status:"Human review"},
    {id:"DEV-23861",title:"Sampling procedure event",dept:"QC",type:"Minor",links:"SOP-QC-019 · TRN-771",status:"Closed"},
    {id:"DEV-23698",title:"Repeated OOS investigation",dept:"QC",type:"Major / recurring",links:"CAPA-177 · DEV-22910",status:"Human review"},
    {id:"DEV-23122",title:"Material reconciliation variance",dept:"Supply Chain",type:"Other",links:"CC-091 · SOP-SC-008",status:"Closed"},
    {id:"DEV-22910",title:"Cleaning validation event",dept:"Manufacturing",type:"Major / recurring",links:"CAPA-171 · SOP-MFG-021",status:"Effectiveness review"}
  ];
  const list = document.getElementById("recordResults");
  const input = document.getElementById("recordSearch");
  const btn = document.getElementById("recordSearchBtn");
  const render = (q="") => {
    if (!list) return;
    const term = q.trim().toLowerCase();
    const rows = records.filter(r => `${r.id} ${r.title} ${r.dept} ${r.type} ${r.links}`.toLowerCase().includes(term));
    list.innerHTML = rows.map(r => `
      <div class="record">
        <div><b>${r.id}</b><small>${r.dept}</small></div>
        <div><b>${r.title}</b><small>${r.type} · ${r.links}</small></div>
        <div class="open">${r.status} →</div>
      </div>`).join("") || `<div class="record"><div><b>No matched record</b><small>Refine the authorized search.</small></div></div>`;
  };
  if (list) {
    render();
    btn?.addEventListener("click", () => render(input?.value || ""));
    input?.addEventListener("keydown", e => { if (e.key === "Enter") render(input.value); });
  }

  const approvalBtn = document.getElementById("approvalBtn");
  const approvalMsg = document.getElementById("approvalMsg");
  if (approvalBtn) {
    approvalBtn.addEventListener("click", () => {
      approvalBtn.textContent = "Authorization record prepared";
      approvalBtn.disabled = true;
      if (approvalMsg) approvalMsg.textContent = "Prepared for authorized human review. No external communication was sent.";
    });
  }

  const form = document.getElementById("contactForm");
  const formMsg = document.getElementById("formMessage");
  if (form && formMsg) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const fd = new FormData(form);
      const subject = encodeURIComponent("NEO enquiry — " + (fd.get("company") || "Organization"));
      const body = encodeURIComponent(
        `Name: ${fd.get("name")}\nEmail: ${fd.get("email")}\nOrganization: ${fd.get("company") || ""}\n\nMessage:\n${fd.get("message") || ""}`
      );
      window.location.href = `mailto:metaneo0256@gmail.com?subject=${subject}&body=${body}`;
      formMsg.textContent = "Opening your email client with the NEO contact address.";
    });
  }
});
})();
