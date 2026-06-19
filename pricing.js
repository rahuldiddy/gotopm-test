/* ============================================================
   Pricing renderer
   Reads plan data from data/pricing.json.
   ============================================================ */
(function () {
  "use strict";

  var DATA_URL = "data/pricing.json";
  var pricingRoot = document.getElementById("pricingRoot");
  var emptyState = document.getElementById("pricingEmptyState");

  function isFilled(value) {
    return value !== undefined && value !== null && String(value).trim() !== "";
  }

  function text(value, fallback) {
    return isFilled(value) ? String(value).trim() : fallback;
  }

  function makeEl(tag, className, content) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (content !== undefined) el.textContent = content;
    return el;
  }

  function clearChildren(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function normalizedPlans(value) {
    return Array.isArray(value) ? value : [];
  }

  function renderPlan(plan) {
    var card = makeEl("article", "pricing-card" + (plan.featured ? " featured" : ""));
    var head = makeEl("div", "pricing-card-head");
    var title = makeEl("h3", "", text(plan.title, "Service Plan"));
    var price = makeEl("p", "pricing-price", text(plan.price, "Contact for pricing"));
    var billing = makeEl("span", "pricing-billing", text(plan.billingType || plan.billing, ""));
    var description = makeEl("p", "pricing-description", text(plan.description, "Plan details will be updated soon."));
    var features = makeEl("ul", "pricing-features");

    head.appendChild(title);
    head.appendChild(price);
    if (billing.textContent) head.appendChild(billing);
    card.appendChild(head);
    card.appendChild(description);

    normalizedPlans(plan.features).forEach(function (feature) {
      if (!isFilled(feature)) return;
      features.appendChild(makeEl("li", "", String(feature).trim()));
    });

    if (features.children.length) card.appendChild(features);
    return card;
  }

  function renderSection(title, intro, plans) {
    if (!plans.length) return null;

    var section = makeEl("section", "pricing-section");
    var head = makeEl("div", "section-head align-left");
    var eyebrow = makeEl("span", "eyebrow", "Pricing");
    var heading = makeEl("h2", "", title);
    var copy = makeEl("p", "", intro);
    var grid = makeEl("div", "pricing-grid");

    head.appendChild(eyebrow);
    head.appendChild(heading);
    head.appendChild(copy);
    section.appendChild(head);

    plans.forEach(function (plan) {
      grid.appendChild(renderPlan(plan));
    });

    section.appendChild(grid);
    return section;
  }

  function showEmpty() {
    if (pricingRoot) pricingRoot.hidden = true;
    if (emptyState) emptyState.hidden = false;
  }

  function renderPricing(data) {
    var leasingPlans = normalizedPlans(data && data.leasingPlans);
    var managementPlans = normalizedPlans(data && data.managementPlans);
    var hasPlans = leasingPlans.length || managementPlans.length;

    if (!hasPlans) {
      showEmpty();
      return;
    }

    clearChildren(pricingRoot);
    pricingRoot.hidden = false;
    if (emptyState) emptyState.hidden = true;

    var leasingSection = renderSection(
      "Leasing Services",
      "Leasing service options can be added, changed, or removed from the pricing data file.",
      leasingPlans
    );
    var managementSection = renderSection(
      "Property Management Services",
      "Management service options can be published when the business expands into those services.",
      managementPlans
    );

    if (leasingSection) pricingRoot.appendChild(leasingSection);
    if (managementSection) pricingRoot.appendChild(managementSection);
  }

  if (!pricingRoot) return;

  fetch(DATA_URL, { cache: "no-store" })
    .then(function (response) {
      if (!response.ok) throw new Error("Unable to load pricing");
      return response.json();
    })
    .then(renderPricing)
    .catch(showEmpty);
})();
