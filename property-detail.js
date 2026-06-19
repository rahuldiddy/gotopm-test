/* ============================================================
   Property detail renderer
   Reads one listing from data/properties.json by id or slug.
   ============================================================ */
(function () {
  "use strict";

  var DATA_URL = "data/properties.json";
  var detail = document.getElementById("propertyDetail");
  var notFound = document.getElementById("propertyNotFound");

  function isFilled(value) {
    return value !== undefined && value !== null && String(value).trim() !== "";
  }

  function toNumber(value) {
    var number = Number(value);
    return Number.isFinite(number) ? number : 0;
  }

  function normalize(value) {
    return String(value || "").trim().toLowerCase();
  }

  function money(value) {
    var rent = toNumber(value);
    if (!rent) return "Rent available on request";
    return "$" + rent.toLocaleString("en-US") + " / mo";
  }

  function text(value, fallback) {
    return isFilled(value) ? String(value).trim() : fallback;
  }

  function clearChildren(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function makeEl(tag, className, content) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (content !== undefined) el.textContent = content;
    return el;
  }

  function setHidden(node, hidden) {
    if (node) node.hidden = hidden;
  }

  function setPageTitle(property) {
    var title = text(property.title, "Property Details");
    document.title = title + " | Goto Property Management";
  }

  function imageNode(property) {
    var wrap = makeEl("div", "property-detail-media");

    if (isFilled(property.mainImage)) {
      var img = document.createElement("img");
      img.src = String(property.mainImage).trim();
      img.alt = text(property.title, "Rental property");
      wrap.appendChild(img);
      return wrap;
    }

    var fallback = makeEl("div", "property-image-fallback");
    fallback.appendChild(makeEl("span", "", "G"));
    wrap.appendChild(fallback);
    return wrap;
  }

  function addPill(parent, value) {
    if (!isFilled(value)) return;
    parent.appendChild(makeEl("span", "property-pill", String(value).trim()));
  }

  function addDetailFact(parent, label, value) {
    if (!isFilled(value) && value !== 0) return;
    var item = makeEl("li");
    item.appendChild(makeEl("span", "", label));
    item.appendChild(makeEl("strong", "", String(value)));
    parent.appendChild(item);
  }

  function detailFacts(property) {
    var list = makeEl("ul", "detail-facts");
    var beds = toNumber(property.beds);
    var baths = toNumber(property.baths);
    var sqft = toNumber(property.sqft);

    addDetailFact(list, "Bedrooms", beds ? beds : "");
    addDetailFact(list, "Bathrooms", baths ? baths : "");
    addDetailFact(list, "Square Feet", sqft ? sqft.toLocaleString("en-US") : "");
    addDetailFact(list, "City", property.city);
    addDetailFact(list, "Area", property.area);
    addDetailFact(list, "Availability", property.availability);
    addDetailFact(list, "Status", property.status);

    return list;
  }

  function safeLink(value) {
    return isFilled(value) ? String(value).trim() : "#";
  }

  function renderProperty(property) {
    var main = makeEl("div", "property-detail-main");
    var content = makeEl("div", "property-detail-content");
    var kicker = makeEl("div", "property-detail-kicker");
    var title = makeEl("h2", "", text(property.title, "Rental Property"));
    var locationParts = [property.city, property.area].filter(isFilled).map(function (item) {
      return String(item).trim();
    });
    var location = makeEl("p", "property-location", locationParts.length ? locationParts.join(" - ") : "Dallas-Fort Worth, Texas");
    var description = makeEl("p", "property-detail-description", text(property.description || property.shortDescription, "Details for this rental will be updated as they become available."));
    var side = makeEl("aside", "property-detail-side");
    var price = makeEl("p", "property-price", money(property.rent));
    var actions = makeEl("div", "detail-actions");
    var apply = makeEl("a", "btn btn-primary", "Apply Now");
    var showing = makeEl("a", "btn btn-ghost", "Request Showing");

    addPill(kicker, property.status);
    addPill(kicker, property.availability);

    apply.href = safeLink(property.applyUrl);
    showing.href = safeLink(property.showingUrl);
    if (apply.href !== window.location.href.split("#")[0] + "#") apply.rel = "noopener noreferrer";
    if (showing.href !== window.location.href.split("#")[0] + "#") showing.rel = "noopener noreferrer";

    actions.appendChild(apply);
    actions.appendChild(showing);

    main.appendChild(imageNode(property));
    if (kicker.children.length) content.appendChild(kicker);
    content.appendChild(title);
    content.appendChild(location);
    content.appendChild(description);
    main.appendChild(content);

    side.appendChild(price);
    side.appendChild(detailFacts(property));
    side.appendChild(actions);
    side.appendChild(makeEl("p", "detail-note", "Application and showing links are placeholders or external links configured with the property listing. No payment or application processing is handled on this website."));

    clearChildren(detail);
    detail.appendChild(main);
    detail.appendChild(side);
    setHidden(detail, false);
    setHidden(notFound, true);
    setPageTitle(property);
  }

  function showNotFound() {
    clearChildren(detail);
    setHidden(detail, true);
    setHidden(notFound, false);
  }

  function findProperty(properties) {
    var params = new URLSearchParams(window.location.search);
    var id = params.get("id");
    var slug = params.get("slug");

    if (!id && !slug) return null;

    return properties.find(function (property) {
      if (id && normalize(property.id) === normalize(id)) return true;
      if (slug && normalize(property.slug) === normalize(slug)) return true;
      return false;
    }) || null;
  }

  function init() {
    if (!detail) return;

    fetch(DATA_URL, { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) throw new Error("Unable to load properties");
        return response.json();
      })
      .then(function (data) {
        var properties = Array.isArray(data) ? data : [];
        var property = findProperty(properties);

        if (!property) {
          showNotFound();
          return;
        }

        renderProperty(property);
      })
      .catch(showNotFound);
  }

  init();
})();
