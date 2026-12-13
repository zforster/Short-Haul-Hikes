// Draws each route map and its elevation profile from a GPX file.
// No plugins: the GPX is parsed here, Leaflet only draws the map.
// Hovering (or dragging a finger along) the elevation chart shows the height
// and distance at that point, and moves a marker along the route on the map.

const R = 6371000;
const rad = (d) => (d * Math.PI) / 180;
function haversine(a, b) {
  const dLat = rad(b[0] - a[0]);
  const dLon = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

async function loadGpx(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url}`);
  const xml = new DOMParser().parseFromString(await res.text(), "application/xml");
  let nodes = xml.getElementsByTagName("trkpt");
  if (!nodes.length) nodes = xml.getElementsByTagName("rtept");
  const pts = [];
  let dist = 0;
  for (const n of nodes) {
    const p = [parseFloat(n.getAttribute("lat")), parseFloat(n.getAttribute("lon"))];
    const eleNode = n.getElementsByTagName("ele")[0];
    const ele = eleNode ? parseFloat(eleNode.textContent) : null;
    if (pts.length) dist += haversine(pts[pts.length - 1].ll, p);
    pts.push({ ll: p, ele, dist });
  }
  return pts;
}

const css = (name, fallback) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

function drawMap(el, pts) {
  const map = L.map(el, { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
  L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
    maxZoom: 16,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)',
  }).addTo(map);
  const line = pts.map((p) => p.ll);
  L.polyline(line, { color: "#fff", weight: 6, opacity: 0.9, lineJoin: "round" }).addTo(map);
  const route = L.polyline(line, { color: css("--brand-ink", "#B4450E"), weight: 3, lineJoin: "round" }).addTo(map);
  L.circleMarker(line[0], { radius: 6, color: "#fff", weight: 2.5, fillColor: css("--ink", "#1C2B2A"), fillOpacity: 1 })
    .bindTooltip("Start and finish", { direction: "top", offset: [0, -6] })
    .addTo(map);
  const end = line[line.length - 1];
  if (haversine(line[0], end) > 150) {
    L.circleMarker(end, { radius: 6, color: "#fff", weight: 2.5, fillColor: css("--ink", "#1C2B2A"), fillOpacity: 1 })
      .bindTooltip("Finish", { direction: "top", offset: [0, -6] })
      .addTo(map);
  }
  map.fitBounds(route.getBounds(), { padding: [28, 28] });
  // Let people scroll the page past the map; zoom on click.
  el.addEventListener("click", () => map.scrollWheelZoom.enable());
  el.addEventListener("mouseleave", () => map.scrollWheelZoom.disable());
  // A marker the elevation chart moves along the route.
  const cursor = L.circleMarker(line[0], {
    radius: 7, color: "#fff", weight: 3, fillColor: css("--brand", "#E8641B"), fillOpacity: 1, interactive: false,
  });
  return {
    show(ll) { cursor.setLatLng(ll); if (!map.hasLayer(cursor)) cursor.addTo(map); },
    hide() { cursor.remove(); },
  };
}

const NS = "http://www.w3.org/2000/svg";
function niceStep(range, target) {
  const raw = range / target;
  const mag = 10 ** Math.floor(Math.log10(raw));
  for (const m of [1, 2, 2.5, 5, 10]) if (raw <= m * mag) return m * mag;
  return 10 * mag;
}

function drawProfile(fig, pts, mapApi) {
  const data = pts.filter((p) => p.ele !== null && !Number.isNaN(p.ele));
  if (data.length < 2) { fig.hidden = true; return; }
  const svg = fig.querySelector(".route__svg");
  const tip = fig.querySelector(".route__tip");
  const total = data[data.length - 1].dist || 1;
  const lo = Math.min(...data.map((p) => p.ele));
  const hi = Math.max(...data.map((p) => p.ele));
  const yStep = niceStep(Math.max(hi - lo, 50), 3);
  const yMin = Math.floor(lo / yStep) * yStep;
  const yMax = Math.ceil(hi / yStep) * yStep;
  const kmStep = niceStep(total / 1000, 5);
  const M = { t: 10, r: 8, b: 24, l: 44 };
  let W = 0, H = 0, x, y;

  function render() {
    W = svg.clientWidth; H = svg.clientHeight;
    if (!W || !H) return;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    x = (d) => M.l + (d / total) * (W - M.l - M.r);
    y = (e) => M.t + (1 - (e - yMin) / (yMax - yMin)) * (H - M.t - M.b);
    let g = "";
    for (let e = yMin; e <= yMax + 0.1; e += yStep) {
      g += `<line class="route__grid" x1="${M.l}" x2="${W - M.r}" y1="${y(e)}" y2="${y(e)}"/>`;
      g += `<text class="route__tick" x="${M.l - 8}" y="${y(e) + 4}" text-anchor="end">${e} m</text>`;
    }
    for (let k = 0; k * 1000 <= total + 1; k += kmStep) {
      g += `<text class="route__tick" x="${x(k * 1000)}" y="${H - 6}" text-anchor="middle">${k} km</text>`;
    }
    const d = data.map((p, i) => `${i ? "L" : "M"}${x(p.dist).toFixed(1)},${y(p.ele).toFixed(1)}`).join("");
    g += `<path class="route__fill" d="${d}L${x(total)},${y(yMin)}L${x(0)},${y(yMin)}Z"/>`;
    g += `<path class="route__line" d="${d}"/>`;
    g += `<line class="route__hair" y1="${M.t}" y2="${H - M.b}" visibility="hidden"/>`;
    g += `<circle class="route__dot" r="4.5" visibility="hidden"/>`;
    svg.innerHTML = g;
  }

  function nearest(dist) {
    let a = 0, b = data.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (data[m].dist < dist) a = m; else b = m; }
    return dist - data[a].dist < data[b].dist - dist ? data[a] : data[b];
  }

  function move(ev) {
    const r = svg.getBoundingClientRect();
    const px = Math.min(Math.max(ev.clientX - r.left, M.l), W - M.r);
    const p = nearest(((px - M.l) / (W - M.l - M.r)) * total);
    const hair = svg.querySelector(".route__hair");
    const dot = svg.querySelector(".route__dot");
    hair.setAttribute("x1", x(p.dist)); hair.setAttribute("x2", x(p.dist)); hair.setAttribute("visibility", "visible");
    dot.setAttribute("cx", x(p.dist)); dot.setAttribute("cy", y(p.ele)); dot.setAttribute("visibility", "visible");
    tip.hidden = false;
    tip.innerHTML = `<strong>${Math.round(p.ele)} m</strong> at ${(p.dist / 1000).toFixed(1)} km`;
    const tw = tip.offsetWidth;
    tip.style.left = `${Math.min(Math.max(x(p.dist) - tw / 2, 0), W - tw)}px`;
    const th = tip.offsetHeight;
    const above = y(p.ele) - th - 12;
    tip.style.top = `${above >= 0 ? above : y(p.ele) + 12}px`;
    mapApi && mapApi.show(p.ll);
  }
  function leave() {
    svg.querySelector(".route__hair")?.setAttribute("visibility", "hidden");
    svg.querySelector(".route__dot")?.setAttribute("visibility", "hidden");
    tip.hidden = true;
    mapApi && mapApi.hide();
  }

  render();
  new ResizeObserver(render).observe(svg);
  svg.addEventListener("pointermove", move);
  svg.addEventListener("pointerdown", move);
  svg.addEventListener("pointerleave", leave);
}

document.querySelectorAll("[data-gpx]").forEach(async (el) => {
  const url = el.dataset.gpx;
  let pts;
  try {
    pts = await loadGpx(url);
    if (pts.length < 2) throw new Error("No track points in GPX");
  } catch (err) {
    el.classList.add("route__map--error");
    el.textContent = "The map couldn't load. You can still download the GPX below.";
    console.error(err);
    return;
  }
  let mapApi = null;
  try { mapApi = drawMap(el, pts); } catch (err) { console.error(err); }
  const fig = document.querySelector(`[data-profile-for="${url}"]`);
  if (fig) drawProfile(fig, pts, mapApi);
});
