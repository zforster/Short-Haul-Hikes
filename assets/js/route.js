// Draws each route map and its elevation profile from a GPX file.
// No plugins: the GPX is parsed here, Leaflet only draws the map.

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

function css(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function drawMap(el, pts) {
  const map = L.map(el, { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
  L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
    maxZoom: 16,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, <a href="https://opentopomap.org">OpenTopoMap</a>',
  }).addTo(map);
  const line = pts.map((p) => p.ll);
  L.polyline(line, { color: "#fff", weight: 8, opacity: 0.85 }).addTo(map);
  const route = L.polyline(line, { color: css("--brand") || "#E8641B", weight: 4 }).addTo(map);
  const dot = (ll, label) =>
    L.circleMarker(ll, { radius: 7, color: "#fff", weight: 3, fillColor: css("--ink") || "#1C2B2A", fillOpacity: 1 })
      .bindTooltip(label, { direction: "top", offset: [0, -6] })
      .addTo(map);
  dot(line[0], "Start");
  dot(line[line.length - 1], "Finish");
  map.fitBounds(route.getBounds(), { padding: [24, 24] });
  // Let people scroll the page past the map; zoom on click or focus.
  el.addEventListener("click", () => map.scrollWheelZoom.enable());
  el.addEventListener("mouseleave", () => map.scrollWheelZoom.disable());
}

function drawProfile(fig, pts) {
  const withEle = pts.filter((p) => p.ele !== null && !Number.isNaN(p.ele));
  if (withEle.length < 2) {
    fig.hidden = true;
    return;
  }
  const W = 1000, H = 160, pad = 8;
  const total = withEle[withEle.length - 1].dist || 1;
  const lo = Math.min(...withEle.map((p) => p.ele));
  const hi = Math.max(...withEle.map((p) => p.ele));
  const span = Math.max(hi - lo, 50);
  const x = (d) => (d / total) * W;
  const y = (e) => H - pad - ((e - lo) / span) * (H - pad * 2);
  const line = withEle.map((p, i) => `${i ? "L" : "M"}${x(p.dist).toFixed(1)},${y(p.ele).toFixed(1)}`).join("");
  const svg = fig.querySelector("svg");
  svg.innerHTML =
    `<path d="${line}L${W},${H}L0,${H}Z" class="route__fill"/>` +
    `<path d="${line}" class="route__line" vector-effect="non-scaling-stroke"/>`;
  fig.querySelector(".route__min").textContent = `0 km, ${Math.round(withEle[0].ele)} m`;
  fig.querySelector(".route__max").textContent = `${(total / 1000).toFixed(1)} km, highest point ${Math.round(hi)} m`;
}

document.querySelectorAll("[data-gpx]").forEach(async (el) => {
  const url = el.dataset.gpx;
  try {
    const pts = await loadGpx(url);
    if (pts.length < 2) throw new Error("No track points in GPX");
    drawMap(el, pts);
    const fig = document.querySelector(`[data-profile-for="${url}"]`);
    if (fig) drawProfile(fig, pts);
  } catch (err) {
    el.classList.add("route__map--error");
    el.textContent = "The map couldn't load. You can still download the GPX below.";
    console.error(err);
  }
});
