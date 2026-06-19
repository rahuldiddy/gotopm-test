/* ============================================================
   Available rentals renderer
   Reads listings from data/properties.json.
   ============================================================ */
(function () {
  "use strict";

  var DATA_URL = "data/properties.json";
  var filters = document.getElementById("rentalFilters");
  var cityFilter = document.getElementById("filterCity");
  var bedsFilter = document.getElementById("filterBeds");
  var rentFilter = document.getElementById("filterRent");
  var availabilityFilter = document.getElementById("filterAvailability");
  var clearFilters = document.getElementById("clearRentalFilters");
  var grid = document.getElementById("propertyGrid");
  var meta = document.getElementById("rentalResultsMeta");
  var emptyState = document.getElementById("rentalsEmptyState");
  var noMatchesState = document.getElementById("rentalsNoMatchesState");
  var properties = [];

  function normalize(value) {
    return String(value || "").trim().toLowerCase();
  }

  function isFilled(value) {
    return value !== undefined && value !== null && String(value).trim() !== "";
  }

  function toNumber(value) {
    var number = Number(value);
    return Number.isFinite(number) ? number : 0;
  }

  function money(value) {
    var rent = toNumber(value);
    if (!rent) return "Rent available on request";
    return "$" + rent.toLocaleString("en-US") + " / mo";
  }

  function text(value, fallback) {
    return isFilled(value) ? String(value).trim() : fallback;
  }

  function uniqueSorted(items) {
    return Array.from(new Set(items.filter(isFilled).map(function (item) {
      return String(item).trim();
    }))).sort(function (a, b) {
      return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
    });
  }

  function clearChildren(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function setHidden(node, hidden) {
    if (node) node.hidden = hidden;
  }

  function makeEl(tag, className, content) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (content !== undefined) el.textContent = content;
    return el;
  }

  function appendOption(select, value, label) {
    if (!select) return;
    var option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    select.appendChild(option);
  }

  function detailUrl(property) {
    if (isFilled(property.slug)) {
      return "property-detail.html?slug=" + encodeURIComponent(String(property.slug).trim());
    }
    if (isFilled(property.id)) {
      return "property-detail.html?id=" + encodeURIComponent(String(property.id).trim());
    }
    return "property-detail.html";
  }

  function imageNode(property, large) {
    var wrap = makeEl("div", large ? "property-detail-media" : "property-card-media");
    var status = text(property.status, "");

    if (!large && status) {
      wrap.appendChild(makeEl("span", "property-status", status));
    }

    if (isFilled(property.mainImage)) {
      var img = document.createElement("img");
      img.src = String(property.mainImage).trim();
      img.alt = text(property.title, "Rental property");
      img.loading = large ? "eager" : "lazy";
      wrap.appendChild(img);
      return wrap;
    }

    var fallback = makeEl("div", "property-image-fallback");
    fallback.appendChild(makeEl("span", "", "G"));
    wrap.appendChild(fallback);
    return wrap;
  }

  function factItems(property) {
    var facts = [];
    var beds = toNumber(property.beds);
    var baths = toNumber(property.baths);
    var sqft = toNumber(property.sqft);

    if (beds) facts.push(beds + " bed" + (beds === 1 ? "" : "s"));
    if (baths) facts.push(baths + " bath" + (baths === 1 ? "" : "s"));
    if (sqft) facts.push(sqft.toLocaleString("en-US") + " sqft");
    if (isFilled(property.availability)) facts.push(String(property.availability).trim());
    return facts;
  }

  function renderCard(property) {
    var card = makeEl("article", "property-card");
    var body = makeEl("div", "property-card-body");
    var title = makeEl("h2", "", text(property.title, "Rental Property"));
    var locationParts = [property.city, property.area].filter(isFilled).map(function (item) {
      return String(item).trim();
    });
    var location = makeEl("p", "property-location", locationParts.length ? locationParts.join(" - ") : "Dallas-Fort Worth, Texas");
    var price = makeEl("p", "property-price", money(property.rent));
    var description = makeEl("p", "property-card-description", text(property.shortDescription, "Details for this rental will be updated as they become available."));
    var facts = makeEl("ul", "property-facts");
    var link = makeEl("a", "btn btn-primary", "View Details");

    factItems(property).forEach(function (fact) {
      facts.appendChild(makeEl("li", "", fact));
    });

    link.href = detailUrl(property);

    card.appendChild(imageNode(property, false));
    body.appendChild(title);
    body.appendChild(location);
    body.appendChild(price);
    if (facts.children.length) body.appendChild(facts);
    body.appendChild(description);
    body.appendChild(link);
    card.appendChild(body);
    return card;
  }

  function selectedRentRange() {
    var value = rentFilter ? rentFilter.value : "";
    if (!value) return null;
    var parts = value.split("-");
    return {
      min: parts[0] ? Number(parts[0]) : 0,
      max: parts[1] ? Number(parts[1]) : Infinity
    };
  }

  function propertyMatches(property) {
    var city = cityFilter ? cityFilter.value : "";
    var beds = bedsFilter ? bedsFilter.value : "";
    var availability = availabilityFilter ? availabilityFilter.value : "";
    var rentRange = selectedRentRange();
    var propertyAvailability = property.availability || property.status || "";

    if (city && normalize(property.city) !== normalize(city)) return false;
    if (beds && String(toNumber(property.beds)) !== beds) return false;
    if (availability && normalize(propertyAvailability) !== normalize(availability)) return false;
    if (rentRange) {
      var rent = toNumber(property.rent);
      if (!rent || rent < rentRange.min || rent > rentRange.max) return false;
    }

    return true;
  }

  function renderProperties(list) {
    clearChildren(grid);
    list.forEach(function (property) {
      grid.appendChild(renderCard(property));
    });
  }

  function renderMeta(count, total) {
    if (!meta) return;
    if (!total) {
      meta.textContent = "";
      return;
    }
    meta.textContent = count === total
      ? count + " rental" + (count === 1 ? "" : "s") + " shown."
      : count + " of " + total + " rental" + (total === 1 ? "" : "s") + " shown.";
  }

  function applyFilters() {
    var filtered = properties.filter(propertyMatches);
    renderProperties(filtered);
    renderMeta(filtered.length, properties.length);
    setHidden(grid, !filtered.length);
    setHidden(noMatchesState, !properties.length || filtered.length > 0);
  }

  function resetFilters() {
    if (cityFilter) cityFilter.value = "";
    if (bedsFilter) bedsFilter.value = "";
    if (rentFilter) rentFilter.value = "";
    if (availabilityFilter) availabilityFilter.value = "";
    applyFilters();
  }

  function hydrateFilters() {
    var cities = uniqueSorted(properties.map(function (property) { return property.city; }));
    var beds = uniqueSorted(properties.map(function (property) {
      var count = toNumber(property.beds);
      return count ? String(count) : "";
    }));
    var availability = uniqueSorted(properties.map(function (property) {
      return property.availability || property.status || "";
    }));

    cities.forEach(function (city) { appendOption(cityFilter, city, city); });
    beds.forEach(function (bed) {
      appendOption(bedsFilter, bed, bed + " bedroom" + (bed === "1" ? "" : "s"));
    });
    availability.forEach(function (value) { appendOption(availabilityFilter, value, value); });
  }

  function showEmptyState() {
    setHidden(filters, true);
    setHidden(meta, true);
    setHidden(grid, true);
    setHidden(noMatchesState, true);
    setHidden(emptyState, false);
  }

  function showLoadError() {
    setHidden(filters, true);
    setHidden(meta, true);
    setHidden(grid, true);
    setHidden(noMatchesState, true);
    setHidden(emptyState, false);
    if (emptyState) {
      var heading = emptyState.querySelector("h2");
      var copy = emptyState.querySelector("p");
      if (heading) heading.textContent = "Rental listings could not be loaded";
      if (copy) copy.textContent = "Please refresh the page or contact us for current availability.";
    }
  }

  function init() {
    if (!grid) return;

    fetch(DATA_URL, { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) throw new Error("Unable to load properties");
        return response.json();
      })
      .then(function (data) {
        properties = Array.isArray(data) ? data : [];

        if (!properties.length) {
          showEmptyState();
          return;
        }

        setHidden(emptyState, true);
        setHidden(filters, false);
        setHidden(meta, false);
        hydrateFilters();
        applyFilters();
      })
      .catch(showLoadError);
  }

  if (filters) filters.addEventListener("change", applyFilters);
  if (clearFilters) clearFilters.addEventListener("click", resetFilters);

  init();
})();
