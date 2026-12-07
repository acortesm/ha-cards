/*! roborock-vacuum-card v1.1.1 | MIT | https://github.com/acortesm/ha-roborock-vacuum-card */
const EN = {
 "Aspirar y fregar": "Vacuum and mop",
 "Solo aspirar": "Vacuum only",
 "Solo fregar": "Mop only",
 "Aspirar": "Vacuum",
 "Asp. y fregar": "Vacuum & mop",
 "Fregar": "Mop",
 "Silencioso": "Quiet",
 "Equilibrado": "Balanced",
 "Turbo": "Turbo",
 "Máx.": "Max",
 "Máx. plus": "Max plus",
 "Apagado": "Off",
 "SmartPlan": "SmartPlan",
 "Personalizado": "Custom",
 "Estándar": "Standard",
 "Profundo": "Deep",
 "Rápido": "Fast",
 "Profundo+": "Deep+",
 "Bajo": "Low",
 "Suave": "Mild",
 "Medio": "Medium",
 "Moderado": "Moderate",
 "Alto": "High",
 "Intenso": "Intense",
 "Extremo": "Extreme",
 "Toda la casa": "All rooms",
 "Sin ninguna elegida, limpia toda la casa": "With none picked, it cleans the whole house",
 "En la base": "Docked",
 "Limpiando": "Cleaning",
 "En pausa": "Paused",
 "Volviendo a la base": "Returning to dock",
 "Parado": "Idle",
 "Error": "Error",
 "Cargando": "Charging",
 "Aspirador": "Vacuum",
 "Ajustes": "Settings",
 "Pasadas": "Passes",
 "Ruta de fregado": "Mop route",
 "Más ajustes": "More settings",
 "Mapa": "Map",
 "Potencia": "Power",
 "Agua": "Water",
 "Potencia y agua de cada habitación (se guardan)": "Power and water for each room (saved)",
 "Potencia y agua apagadas: sube alguna para limpiar": "Power and water are off: turn one on to clean",
 "Limpiar": "Clean",
 "Elige una o más habitaciones": "Pick one or more rooms",
 "Pausa": "Pause",
 "Reanudar": "Resume",
 "Parar": "Stop",
 "Volver a la base": "Return to dock",
 "Irá por tandas, esperando a que termine cada una. ": "It will run in batches, waiting for each one to finish. ",
 "El robot empezará ahora.": "The robot will start now.",
 "No pude leer los IDs de habitación; limpio 1 pasada.": "Could not read the room segment IDs; cleaning 1 pass.",
 "Cancelado: no se lanzan las tandas siguientes.": "Cancelled: the next batches will not run.",
 "Las tandas se ejecutan en Home Assistant: siguen aunque cierres esta página.": "Batches run in Home Assistant: they keep going even if you close this page.",
 "Las tandas se controlan desde esta página: mantén la app abierta y el teléfono desbloqueado hasta que termine.": "Batches are driven from this page: keep the app open and the phone unlocked until it finishes.",
 "Tandas en marcha en Home Assistant": "Batches running in Home Assistant",
 "El robot no empezó a limpiar: paro las tandas siguientes.": "The robot did not start cleaning: stopping the next batches.",
 "No pude confirmar que terminara: paro las tandas siguientes.": "Could not confirm it finished: stopping the next batches.",
 "sin potencia ni agua": "no power or water",
 "pasadas": "passes",
 "Tanda": "Batch",
 "y": "and",
 "No hay Áreas asignadas al aspirador.": "No Areas are assigned to the vacuum.",
 "Elige habitaciones para ajustar cada una.": "Pick rooms to adjust each one.",
 "Habitaciones": "Rooms",
 "Estado": "Status",
 "Batería": "Battery",
 "Filtro": "Filter",
 "Cepillo principal": "Main brush",
 "Cepillo lateral": "Side brush",
 "Sensores": "Sensors",
 "Limpiezas": "Cleaning count",
 "Mapa no disponible": "Map not available",
 "Toca las habitaciones para elegir dónde limpiar": "Tap rooms to pick where to clean",
 "No existe": "Entity not found:"
};
class RoborockRoomCard extends HTMLElement {
  setConfig(c) {
    if (!c.entity) throw new Error("Missing 'entity' (e.g. vacuum.roborock_xxx)");
    this._c = Object.assign({}, c);
    this._sel = new Set(); this._mode = "both"; this._passes = 1; this._confirm = false;
    this._map = null; this._mapLoaded = false; this._msg = ""; this._open = {}; this._pre = {}; this._running = false; this._cancel = false; this._prog = "";
    this._panel = null;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
  }
  getCardSize() { return 8; }
  static getStubConfig(hass) {
    const v = hass && hass.states ? Object.keys(hass.states).filter((k) => k.indexOf("vacuum.") === 0) : [];
    return { entity: v[0] || "vacuum.roborock_xxx" };
  }
  set hass(h) {
    const first = !this._hass;
    this._hass = h;
    if (!this._mapLoaded && h.callWS) { this._mapLoaded = true; this._loadMap(); }
    const sig = this._sig();
    if (first || sig !== this._lastSig) { this._lastSig = sig; this._render(); }
  }
  _sig() {
    const h = this._hass, s = h.states[this._c.entity];
    const st = (id) => (id && h.states[id] ? h.states[id].state : "");
    return [s && s.state, s && s.attributes.fan_speed, this._battery(),
      st(this._mopInt()), st(this._mopMode()), st(this._mapEnt()), st(this._scriptEnt()), ((h.states[this._mapEnt()] || {}).attributes || {}).entity_picture, JSON.stringify(this._map),
      Object.values(this._statIds()).map((id) => st(id)).join(",")].join("|");
  }
  _battery() {
    const h = this._hass, s = h.states[this._c.entity] || { attributes: {} };
    const ok = (e) => e && !["unknown", "unavailable", ""].includes(e.state) && !isNaN(parseFloat(e.state));
    let e = this._c.battery_entity ? h.states[this._c.battery_entity] : null;
    if (!ok(e)) e = h.states[`sensor.${this._prefix()}_battery`];
    if (!ok(e)) e = Object.keys(h.states).filter((k) => k.indexOf(`sensor.${this._prefix()}`) === 0 && h.states[k].attributes.device_class === "battery").map((k) => h.states[k]).find(ok);
    if (ok(e)) return Math.round(parseFloat(e.state));
    const a = s.attributes.battery_level;
    return a != null ? a : null;
  }
  _prefix() { return this._c.entity.split(".")[1]; }
  _find(domain, suffixes, cfg) {
    if (cfg) return cfg;
    for (const sf of suffixes) { const id = `${domain}.${this._prefix()}_${sf}`; if (this._hass.states[id]) return id; }
    return null;
  }
  _mapEnt() {
    if (this._c.map_entity) return this._c.map_entity;
    const pre = "image." + this._prefix();
    return Object.keys(this._hass.states).filter((k) => k.indexOf(pre) === 0).sort()[0] || null;
  }
  _scriptEnt() {
    if (this._c.script) return this._c.script;
    const id = "script.roborock_cleaning_card";
    return this._hass && this._hass.states[id] ? id : null;
  }
  _mopInt() { return this._find("select", ["mop_intensity", "water_flow"], this._c.mop_intensity_entity); }
  _mopMode() { return this._find("select", ["mop_mode", "mop_route"], this._c.mop_mode_entity); }
  _statIds() {
    const pre = "sensor." + this._prefix();
    const keys = Object.keys(this._hass.states).filter((k) => k.indexOf(pre) === 0);
    const pick = (frag) => keys.find((k) => k.indexOf(frag) >= 0) || null;
    return { filter: pick("filter_time_left"), main: pick("main_brush_time_left"), side: pick("side_brush_time_left"), sensors: pick("sensor_time_left"), count: pick("cleaning_count") };
  }
  _durH(id) {
    const st = this._hass.states[id];
    if (!st) return null;
    const v = parseFloat(st.state);
    if (isNaN(v)) return this._pretty(st.state);
    const u = String(st.attributes.unit_of_measurement || "").toLowerCase();
    let hh = v;
    if (u === "s" || u === "sec" || u === "seconds") hh = v / 3600;
    else if (u === "min" || u === "minutes") hh = v / 60;
    else if (u === "d" || u === "days") hh = v * 24;
    return Math.round(hh) + " h";
  }
  async _loadMap() {
    try {
      const r = await this._hass.callWS({ type: "config/entity_registry/get", entity_id: this._c.entity });
      const m = r && r.options && r.options.vacuum && r.options.vacuum.area_mapping;
      this._map = m || {};
    } catch (e) { this._map = {}; }
    await this._loadPre();
    this._lastSig = null; this._hass = this._hass; this._render();
  }
  async _loadPre() {
    let v = null;
    try { const r = await this._hass.callWS({ type: "frontend/get_user_data", key: "roborock_room_card" }); v = r && r.value; } catch (e) {}
    if (!v) { try { v = JSON.parse(localStorage.getItem("roborock_room_card") || "null"); } catch (e) {} }
    if (v && typeof v === "object") { this._pre = v.presets || {}; }
  }
  async _savePre() {
    const v = { presets: this._pre };
    try { localStorage.setItem("roborock_room_card", JSON.stringify(v)); } catch (e) {}
    try { await this._hass.callWS({ type: "frontend/set_user_data", key: "roborock_room_card", value: v }); } catch (e) {}
  }
  _preset(id) {
    const s = this._hass.states[this._c.entity], w = this._mopInt(), p = this._pre[id] || {};
    return { fan: p.fan || s.attributes.fan_speed, passes: p.passes || this._passes, water: p.water || (w && this._hass.states[w] ? this._hass.states[w].state : "") };
  }
  _lang() {
    const c = this._c.language || "auto";
    if (c === "en" || c === "es") return c;
    const h = this._hass || {}, l = (h.locale && h.locale.language) || h.language || "en";
    return String(l).toLowerCase().indexOf("es") === 0 ? "es" : "en";
  }
  _i(k) { return this._lang() === "en" ? (EN[k] || k) : k; }
  _isOff(v) { return String(v).toLowerCase() === "off"; }
  _mname(f, w) { const v = !this._isOff(f), m = w !== "" && !this._isOff(w); return this._i(v && m ? "Aspirar y fregar" : v ? "Solo aspirar" : m ? "Solo fregar" : ""); }
  _groups(areas) {
    const g = new Map();
    areas.filter((a) => this._sel.has(a.id)).forEach((a) => {
      const p = this._preset(a.id), k = p.fan + "|" + p.water + "|" + p.passes;
      if (!g.has(k)) g.set(k, { ids: [], names: [], fan: p.fan, water: p.water, passes: p.passes });
      g.get(k).ids.push(a.id); g.get(k).names.push(a.name);
    });
    return [...g.values()];
  }
  _areas() {
    const h = this._hass, areas = h.areas || {};
    let ids = this._map && Object.keys(this._map).length ? Object.keys(this._map) : Object.keys(areas);
    const mapped = this._map && Object.keys(this._map).length;
    const list = ids.filter((id) => areas[id]).map((id) => ({ id, name: areas[id].name, icon: areas[id].icon || "mdi:texture-box", seg: mapped ? this._map[id] : null }));
    list.sort((a, b) => a.name.localeCompare(b.name, "es"));
    return list;
  }
  _pretty(s) { s = String(s).replace(/_/g, " "); return s.charAt(0).toUpperCase() + s.slice(1); }
  _tr(s) {
    const m = { vac: "Aspirar", both: "Asp. y fregar", mop: "Fregar", quiet: "Silencioso", balanced: "Equilibrado", turbo: "Turbo", max: "Máx.", max_plus: "Máx. plus", off: "Apagado", smart_plan: "SmartPlan", custom: "Personalizado", standard: "Estándar", deep: "Profundo", fast: "Rápido", deep_plus: "Profundo+", custom_water_flow: "Personalizado", low: "Bajo", mild: "Suave", medium: "Medio", moderate: "Moderado", high: "Alto", intense: "Intenso", extreme: "Extremo" };
    const k = String(s).toLowerCase().replace(/[ -]/g, "_");
    return this._i(m[k] || this._pretty(s));
  }
  _opts(id) { const s = this._hass.states[id]; return s ? s.attributes.options || [] : []; }
  _drop(l) {
    const id = "wd" + (this._uid = (this._uid || 0) + 1), P = "M12 2.5C12 2.5 5.5 9.5 5.5 14a6.5 6.5 0 0 0 13 0C18.5 9.5 12 2.5 12 2.5z";
    return `<svg class="lv" viewBox="0 0 24 24"><defs><clipPath id="${id}"><rect x="0" y="${(20.5 - 18 * l).toFixed(2)}" width="24" height="18"/></clipPath></defs>${l > 0 ? `<path d="${P}" fill="currentColor" clip-path="url(#${id})"/>` : ""}<path d="${P}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  }
  _bars(n) {
    let r = "";
    for (let i = 0; i < 5; i++) {
      const h = 5 + 3.4 * i, x = 2.5 + 4.1 * i;
      r += `<rect x="${x.toFixed(1)}" y="${(21 - h).toFixed(1)}" width="3" height="${h.toFixed(1)}" rx="0.8" ${i < n ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.2" opacity=".5"'}/>`;
    }
    return `<svg class="lv" viewBox="0 0 24 24">${r}</svg>`;
  }
  _ic(key, o) {
    const k = String(o).toLowerCase().replace(/[ -]/g, "_");
    if (key === "water") {
      const L = { off: 0, low: 0.25, mild: 0.25, medium: 0.5, moderate: 0.5, high: 1, intense: 1, extreme: 1 };
      if (k in L) return this._drop(L[k]);
      return '<ha-icon icon="mdi:tune-variant"></ha-icon>';
    }
    if (key === "fan") {
      const L = { off: 0, quiet: 1, balanced: 2, turbo: 3, max: 4, max_plus: 5 };
      if (k in L) return this._bars(L[k]);
      if (k === "smart_plan") return '<ha-icon icon="mdi:auto-fix"></ha-icon>';
      return '<ha-icon icon="mdi:tune-variant"></ha-icon>';
    }
    const m = { mode: { vac: "mdi:robot-vacuum", both: "mdi:robot-vacuum-variant", mop: "mdi:water" }, passes: { 1: "mdi:numeric-1-box-outline", 2: "mdi:numeric-2-box-outline", 3: "mdi:numeric-3-box-outline" } };
    const g = { route: "mdi:routes" };
    const i = (m[key] && m[key][o]) || g[key];
    return i ? `<ha-icon icon="${i}"></ha-icon>` : "";
  }
  _fold(k, title, body) { return `<details data-f="${k}" ${this._open[k] ? "open" : ""}><summary>${title}<ha-icon class="chev" icon="mdi:chevron-down"></ha-icon></summary>${body}</details>`; }
  _chips(label, opts, cur, key) {
    return `<div class="row">${label ? `<div class="lbl">${label}</div>` : ""}<div class="chips">${opts.map((o) =>
      `<button class="chip ${o === cur ? "on" : ""}" data-k="${key}" data-v="${o}">${this._ic(key, o)}${/^\d$/.test(o) ? o + "x" : this._tr(o)}</button>`).join("")}</div></div>`;
  }
  _render() {
    if (!this._hass || !this.shadowRoot) return;
    const h = this._hass, s = h.states[this._c.entity];
    if (!s) { this.shadowRoot.innerHTML = `<ha-card><div style="padding:16px">${this._i("No existe")} ${this._c.entity}</div></ha-card>`; return; }
    const areas = this._areas();
    const fan = s.attributes.fan_speed, fans = s.attributes.fan_speed_list || [];
    const wid = this._mopInt(), wopts = wid ? this._opts(wid) : [], wcur = wid ? h.states[wid].state : "";
    const rid = this._mopMode(), ropts = rid ? this._opts(rid) : [], rcur = rid ? h.states[rid].state : "";
    const names = areas.filter((a) => this._sel.has(a.id)).map((a) => a.name);
    const joined = names.length > 1 ? names.slice(0, -1).join(", ") + ` ${this._i("y")} ` + names[names.length - 1] : names[0] || "";
    const isOff = (v) => String(v).toLowerCase() === "off";
    const fansD = [...fans].sort((a, b) => isOff(b) - isOff(a));
    const vacOn = fans.length ? !isOff(fan) : true, mopOn = wid ? !isOff(wcur) : false;
    const modeTxt = this._mname(fan, wid ? wcur : "");
    const groups = this._groups(areas); this._grp = groups;
    const se = this._scriptEnt(); const scriptOn = !!(se && h.states[se] && h.states[se].state === "on");
    const perRoom = this._sel.size > 0;
    const canGo = !this._running && (perRoom ? groups.every((g) => this._mname(g.fan, g.water)) : (vacOn || mopOn)); this._canGo = canGo;
    const lst = (a) => a.length > 1 ? a.slice(0, -1).join(", ") + ` ${this._i("y")} ` + a[a.length - 1] : a[0] || "";
    const grpTxt = groups.map((g) => lst(g.names) + ": " + (this._mname(g.fan, g.water) || this._i("sin potencia ni agua")) + (g.passes > 1 ? " · " + g.passes + " " + this._i("pasadas") : "")).join("<br>");
    const rooms = areas.filter((a) => this._sel.has(a.id));
    const roomRows = rooms.map((a) => { const p = this._preset(a.id);
      const mk = (key, opts, cur) => opts.map((o) => `<button class="chip ic ${o === cur ? "on" : ""}" data-pk="${key}" data-a="${a.id}" data-v="${o}" title="${this._tr(o)}" aria-label="${this._tr(o)}">${this._ic(key, o)}</button>`).join("");
      return `<details class="rr" data-f="r_${a.id}" ${this._open["r_" + a.id] ? "open" : ""}><summary class="rrh"><ha-icon icon="${a.icon}"></ha-icon><b>${a.name}</b><span class="sub2">${this._tr(p.fan)} · ${wid ? this._tr(p.water) : "-"} · ${p.passes}x</span><ha-icon class="chev" icon="mdi:chevron-down"></ha-icon></summary><div class="chips">${mk("fan", fansD, p.fan)}</div>${wid ? `<div class="chips">${mk("water", wopts, p.water)}</div>` : ""}<div class="chips">${mk("passes", ["1", "2", "3"], String(p.passes))}</div></details>`; }).join("") || `<div class="sub2">${this._i("Elige habitaciones para ajustar cada una.")}</div>`;
    const stt = { docked: this._i("En la base"), cleaning: this._i("Limpiando"), paused: this._i("En pausa"), returning: this._i("Volviendo a la base"), idle: this._i("Parado"), error: this._i("Error"), charging: this._i("Cargando") }[s.state] || this._pretty(s.state);
    const bat = this._battery();
    const me = this._mapEnt(), mapPic = me && h.states[me] ? h.states[me].attributes.entity_picture : "";
    const st8 = this._statIds();
    const cells = [
      { l: this._i("Estado"), v: stt, i: "mdi:robot-vacuum" },
      { l: this._i("Batería"), v: bat != null ? bat + "%" : "-", i: "mdi:battery" },
      { l: this._i("Potencia"), v: this._tr(fan), svg: this._ic("fan", fan) },
      wid ? { l: this._i("Agua"), v: this._tr(wcur), svg: this._ic("water", wcur) } : null,
      st8.filter ? { l: this._i("Filtro"), v: this._durH(st8.filter), i: "mdi:air-filter" } : null,
      st8.main ? { l: this._i("Cepillo principal"), v: this._durH(st8.main), i: "mdi:brush" } : null,
      st8.side ? { l: this._i("Cepillo lateral"), v: this._durH(st8.side), i: "mdi:fan" } : null,
      st8.sensors ? { l: this._i("Sensores"), v: this._durH(st8.sensors), i: "mdi:eye-outline" } : null,
      st8.count ? { l: this._i("Limpiezas"), v: h.states[st8.count].state, i: "mdi:counter" } : null
    ].filter(Boolean).slice(0, 4);
    this.shadowRoot.innerHTML = `<style>
:host{display:block}
ha-card{display:block;overflow:hidden;padding:0;background:var(--ha-card-background,var(--card-background-color,#fff));color:var(--primary-text-color,#212121);border-radius:16px}
.hdr{display:flex;justify-content:space-between;align-items:center;padding:16px 16px 10px}
.ttl{font-size:18px;font-weight:500}.clogo{width:30px;height:30px;color:var(--primary-color,#03a9f4);flex:none}.sub{color:var(--secondary-text-color,#727272);font-size:13px;margin-top:2px}
.mapwrap{position:relative;margin:0 16px;border-radius:18px;overflow:hidden;background:var(--secondary-background-color,#f1f1f1)}
.map{width:100%;height:100%;min-height:300px;object-fit:contain;display:block;padding:8px;box-sizing:border-box}
.nomap{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:190px;color:var(--secondary-text-color,#727272);font-size:13px;padding:16px;text-align:center}
.nomap ha-icon{--mdc-icon-size:42px;opacity:.6}
.ddbar{display:flex;gap:10px;margin:12px 16px 0}
.ddb{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;height:42px;border-radius:21px;border:1px solid var(--divider-color,#ccc);background:var(--secondary-background-color,#f1f1f1);color:var(--primary-text-color,#212121);font:inherit;font-size:13.5px;cursor:pointer}
.ddb.on{background:var(--primary-color);border-color:var(--primary-color);color:var(--text-primary-color,#fff)}
.ddb ha-icon{--mdc-icon-size:20px}.ddb .chev{margin-left:2px;opacity:.7}.ddb.on .chev{transform:rotate(180deg)}
.ddpanel{margin:10px 16px 0;background:var(--secondary-background-color,#f1f1f1);border:1px solid var(--divider-color,#ccc);border-radius:14px;padding:12px;color:var(--primary-text-color,#212121);max-height:320px;overflow-y:auto}
.ddpanel .ph{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:500;margin-bottom:10px}
.ddpanel .ph ha-icon{--mdc-icon-size:20px}
.ddpanel .hint{font-size:12px;opacity:.75;margin-top:10px}
.pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(90px,1fr));gap:8px;margin-top:10px}
.ptile{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:6px;padding:12px 6px;min-height:68px;border-radius:10px;border:1px solid var(--divider-color,rgba(127,127,127,.4));background:var(--secondary-background-color,rgba(127,127,127,.12));color:var(--primary-text-color,#212121);cursor:pointer;font:inherit;font-size:13px}
.ptile.on{background:var(--primary-color);border-color:var(--primary-color);color:var(--text-primary-color,#fff)}
.ptile ha-icon{--mdc-icon-size:26px}.ptile span{line-height:1.2;word-break:break-word}
.ddpanel .row{margin-top:10px}.lbl{font-size:12.5px;opacity:.8;margin-bottom:6px}
.chips{display:flex;flex-wrap:wrap;gap:6px}.ddpanel>.row{margin-bottom:10px}
.chip{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:16px;border:1px solid var(--divider-color,rgba(127,127,127,.4));background:transparent;color:var(--primary-text-color,#212121);font:inherit;font-size:12.5px;cursor:pointer}
.chip ha-icon{--mdc-icon-size:18px}
.chip .lv{width:22px;height:22px;flex:none}
.chip.on{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:var(--primary-color)}
.ddpanel details{margin-top:10px}summary{cursor:pointer;font-size:13.5px}
.ddpanel details[data-f="fan"]>summary,.ddpanel details[data-f="water"]>summary{display:flex;align-items:center;gap:8px;font-size:14px}
.ddpanel details[data-f="fan"] .lv,.ddpanel details[data-f="water"] .lv{width:22px;height:22px}
.rr{margin-top:8px;padding:8px;border:1px solid var(--divider-color,rgba(127,127,127,.4));border-radius:10px}.rrh{display:flex;align-items:center;gap:8px;margin-bottom:0;font-size:13px}details.rr[open]>summary{margin-bottom:6px}
.rrh .sub2{margin-left:auto;opacity:.7;font-size:11.5px}.sub2{opacity:.75;font-size:12px}
.chev{margin-left:auto;opacity:.7}.rrh .chev{margin-left:6px}details[open]>summary>.chev{transform:rotate(180deg)}.rr .chips{margin-top:4px}.chip.ic{padding:6px 8px}
.abar{display:flex;align-items:center;justify-content:center;gap:12px;margin:-30px 16px 0;position:relative;z-index:4}
.rbtn{width:46px;height:46px;border-radius:50%;border:1px solid var(--divider-color,#ccc);display:flex;align-items:center;justify-content:center;cursor:pointer;background:var(--secondary-background-color,#f1f1f1);color:var(--primary-text-color,#212121);font:inherit}
.rbtn ha-icon{--mdc-icon-size:22px}
.rbtn.go{width:66px;height:66px;background:var(--primary-color);color:var(--text-primary-color,#fff);border:0}
.rbtn.go ha-icon{--mdc-icon-size:32px}
.rbtn.go[disabled]{opacity:.45;cursor:default}
.pill{display:inline-flex;align-items:center;gap:4px;height:36px;padding:0 14px;border-radius:18px;border:1px solid var(--divider-color,#ccc);background:var(--secondary-background-color,#f1f1f1);color:var(--primary-text-color,#212121);font:inherit;font-size:14px;cursor:pointer}
.pill ha-icon{--mdc-icon-size:16px}
.mode{margin-top:10px;text-align:center;font-size:13px;color:var(--secondary-text-color,#727272);padding:0 16px}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px 6px;padding:14px 16px 16px}
@media(max-width:420px){.stats{grid-template-columns:repeat(2,1fr)}}
.cell .cl{font-size:11.5px;color:var(--secondary-text-color,#727272);margin-bottom:4px}
.cell .cv{display:flex;align-items:center;gap:6px;font-size:14px;font-weight:500;color:var(--primary-text-color,#212121)}
.cell .cv ha-icon{--mdc-icon-size:17px;color:var(--secondary-text-color,#727272)}
.cell .cv .lv{width:17px;height:17px;color:var(--secondary-text-color,#727272)}
.msg{margin:0 16px 12px;font-size:12px;color:var(--secondary-text-color,#727272)}
.ov{position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;z-index:9999}
.dlg{background:var(--ha-card-background,var(--card-background-color,#fff));color:var(--primary-text-color,#212121);border-radius:16px;padding:22px;max-width:340px;width:85%}
.dlg h3{margin:0 0 8px}.dlg .sub{font-size:13px}.dlg .b{display:flex;justify-content:flex-end;gap:8px;margin-top:18px}
.dlg button{padding:9px 16px;border-radius:10px;border:0;font:inherit;cursor:pointer;background:transparent;color:var(--primary-color)}
.dlg button.ok{background:var(--primary-color);color:var(--text-primary-color,#fff)}
</style>
<ha-card>
<div class="hdr"><div><div class="ttl">${s.attributes.friendly_name || this._i("Aspirador")}</div><div class="sub">${stt}${bat != null ? " · " + bat + "%" : ""}</div></div><svg class="clogo" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="26" r="16" fill="none" stroke="currentColor" stroke-width="3"/><path d="M11.9 29.2A12.5 12.5 0 0 0 36.1 29.2" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="20.5" r="4.6" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="24" cy="20.5" r="1.5" fill="currentColor"/><circle cx="24" cy="32" r="1.8" fill="currentColor"/><path d="M38.5 3.8L40 7.6L43.8 9.1L40 10.6L38.5 14.4L37 10.6L33.2 9.1L37 7.6Z" fill="currentColor"/></svg></div>
<div class="mapwrap">
${mapPic ? `<img class="map" src="${mapPic}" alt="${this._i("Mapa")}">` : `<div class="nomap"><ha-icon icon="mdi:map-outline"></ha-icon><span>${this._i("Mapa no disponible")}</span></div>`}
</div>
<div class="abar">
${!perRoom ? `<button class="pill" data-passes title="${this._i("Pasadas")}" aria-label="${this._i("Pasadas")}"><ha-icon icon="mdi:plus"></ha-icon>×${this._passes}</button>` : ""}
<button class="rbtn" data-act="pause" title="${s.state === "cleaning" ? this._i("Pausa") : this._i("Reanudar")}" aria-label="${s.state === "cleaning" ? this._i("Pausa") : this._i("Reanudar")}"><ha-icon icon="${s.state === "cleaning" ? "mdi:pause" : "mdi:pause"}"></ha-icon></button>
<button class="rbtn go" ${canGo ? "" : "disabled"} data-go title="${this._i("Limpiar") + " " + (perRoom ? joined : this._i("Toda la casa").toLowerCase())}" aria-label="${this._i("Limpiar")}"><ha-icon icon="mdi:play"></ha-icon></button>
<button class="rbtn" data-act="stop" title="${this._i("Parar")}" aria-label="${this._i("Parar")}"><ha-icon icon="mdi:stop"></ha-icon></button>
<button class="rbtn" data-act="dock" title="${this._i("Volver a la base")}" aria-label="${this._i("Volver a la base")}"><ha-icon icon="mdi:home-import-outline"></ha-icon></button>
</div>
<div class="ddbar"><button class="ddb ${this._panel === "rooms" ? "on" : ""}" data-rail="rooms" aria-label="${this._i("Habitaciones")}"><ha-icon icon="mdi:floor-plan"></ha-icon><span>${this._i("Habitaciones")}</span><ha-icon class="chev" icon="mdi:chevron-down"></ha-icon></button><button class="ddb ${this._panel === "settings" ? "on" : ""}" data-rail="settings" aria-label="${this._i("Ajustes")}"><ha-icon icon="mdi:tune-variant"></ha-icon><span>${this._i("Ajustes")}</span><ha-icon class="chev" icon="mdi:chevron-down"></ha-icon></button></div>
${this._panel === "rooms" ? `<div class="ddpanel"><div class="ph"><ha-icon icon="mdi:floor-plan"></ha-icon>${this._i("Habitaciones")}</div><div class="pgrid">${areas.map((a) => `<button class="ptile ${this._sel.has(a.id) ? "on" : ""}" data-area="${a.id}"><ha-icon icon="${a.icon}"></ha-icon><span>${a.name}</span></button>`).join("") || `<div class="sub2">${this._i("No hay Áreas asignadas al aspirador.")}</div>`}</div><div class="hint">${this._i("Toca las habitaciones para elegir dónde limpiar")}. ${this._i("Sin ninguna elegida, limpia toda la casa")}.</div></div>` : ""}
${this._panel === "settings" ? `<div class="ddpanel"><div class="ph"><ha-icon icon="mdi:tune-variant"></ha-icon>${this._i("Ajustes")}</div>${perRoom ? `<div class="lbl">${this._i("Potencia y agua de cada habitación (se guardan)")}</div>${roomRows}` : `${fans.length ? this._fold("fan", `${this._ic("fan", fan)}<span>${this._i("Potencia")}: <b>${this._tr(fan)}</b></span>`, this._chips(null, fansD, fan, "fan")) : ""}${wid ? this._fold("water", `${this._ic("water", wcur)}<span>${this._i("Agua")}: <b>${this._tr(wcur)}</b></span>`, this._chips(null, wopts, wcur, "water")) : ""}`}${rid && mopOn ? `<details data-f="adv" ${this._open.adv ? "open" : ""}><summary>${this._i("Más ajustes")}</summary>${this._chips(this._i("Ruta de fregado"), ropts, rcur, "route")}</details>` : ""}</div>` : ""}
<div class="mode">${this._prog ? this._prog : scriptOn ? this._i("Tandas en marcha en Home Assistant") : perRoom ? (grpTxt || "") : (modeTxt ? this._i("Toda la casa") + ": " + modeTxt : this._i("Potencia y agua apagadas: sube alguna para limpiar"))}</div>
<div class="stats">${cells.map((c) => `<div class="cell"><div class="cl">${c.l}</div><div class="cv">${c.svg ? c.svg : `<ha-icon icon="${c.i}"></ha-icon>`}<span>${c.v}</span></div></div>`).join("")}</div>
${this._msg ? `<div class="msg">${this._msg}</div>` : ""}
</ha-card>
${this._confirm ? `<div class="ov" data-ov><div class="dlg"><h3>${perRoom ? (this._lang() === "en" ? "Clean " + joined + "?" : "¿Limpiar " + joined + "?") : (this._lang() === "en" ? "Clean all rooms?" : "¿Limpiar toda la casa?")}</h3><div class="sub">${perRoom ? grpTxt + ". " + (groups.length > 1 ? this._i("Irá por tandas, esperando a que termine cada una. ") + (se ? this._i("Las tandas se ejecutan en Home Assistant: siguen aunque cierres esta página.") : this._i("Las tandas se controlan desde esta página: mantén la app abierta y el teléfono desbloqueado hasta que termine.")) : "") : (modeTxt ? this._i("Toda la casa") + ": " + modeTxt : this._i("Potencia y agua apagadas: sube alguna para limpiar")) + ". " + (this._passes > 1 ? this._passes + " " + this._i("pasadas") + ". " : "")}${this._i("El robot empezará ahora.")}</div><div class="b"><button data-no>${this._lang() === "en" ? "Cancel" : "Cancelar"}</button><button class="ok" data-yes>${this._i("Limpiar")}</button></div></div></div>` : ""}`;
    this._bind();
  }
  _bind() {
    const r = this.shadowRoot, on = (sel, fn) => r.querySelectorAll(sel).forEach((e) => e.addEventListener("click", () => fn(e)));
    r.querySelectorAll("details[data-f]").forEach((d) => d.addEventListener("toggle", () => { this._open[d.dataset.f] = d.open; }));
    on("[data-rail]", (e) => { const v = e.dataset.rail; this._panel = this._panel === v ? null : v; this._render(); });
    on("[data-passes]", () => { this._passes = this._passes >= 3 ? 1 : this._passes + 1; this._render(); });
    on("[data-area]", (e) => { const id = e.dataset.area; this._sel.has(id) ? this._sel.delete(id) : this._sel.add(id); this._render(); });
    on("[data-k]", (e) => {
      const k = e.dataset.k, v = e.dataset.v, h = this._hass, ent = this._c.entity;
      if (k === "passes") { this._passes = +v; this._render(); }
      else if (k === "fan") h.callService("vacuum", "set_fan_speed", { entity_id: ent, fan_speed: v });
      else if (k === "water") h.callService("select", "select_option", { entity_id: this._mopInt(), option: v });
      else if (k === "route") h.callService("select", "select_option", { entity_id: this._mopMode(), option: v });
    });
    on("[data-pk]", (e) => {
      const id = e.dataset.a, p = this._preset(id); p[e.dataset.pk] = e.dataset.pk === "passes" ? +e.dataset.v : e.dataset.v;
      this._pre[id] = p; this._savePre(); this._render();
    });
    on("[data-go]", () => { if (this._canGo) { this._confirm = true; this._render(); } });
    on("[data-no]", () => { this._confirm = false; this._render(); });
    on("[data-yes]", () => this._start());
    on("[data-act]", (e) => {
      const a = e.dataset.act, st = this._hass.states[this._c.entity].state;
      if (a === "stop" || a === "dock") {
        this._cancel = true;
        const se = this._scriptEnt();
        if (se && this._hass.states[se] && this._hass.states[se].state === "on") this._hass.callService("script", "turn_off", { entity_id: se });
      }
      const svc = a === "pause" ? (st === "cleaning" ? "pause" : "start") : a === "stop" ? "stop" : "return_to_base";
      this._hass.callService("vacuum", svc, { entity_id: this._c.entity });
    });
  }
  async _wait(pred, ms) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) {
      if (this._cancel) return false;
      if (pred(this._hass.states[this._c.entity].state)) return true;
      await new Promise((r) => setTimeout(r, 2000));
    }
    return false;
  }
  async _start() {
    const h = this._hass, ent = this._c.entity;
    this._confirm = false; this._msg = ""; this._cancel = false; this._running = true;
    try {
      if (!this._sel.size) {
        this._prog = this._i("Toda la casa"); this._render();
        const np = this._passes;
        let seg = [];
        if (this._map) Object.keys(this._map).forEach((id) => { if (this._map[id]) seg = seg.concat(this._map[id]); });
        if (np > 1 && seg.length) {
          await h.callService("vacuum", "send_command", { entity_id: ent, command: "app_segment_clean", params: [{ segments: seg.map(Number), repeat: np }] });
        } else {
          if (np > 1) this._msg = this._i("No pude leer los IDs de habitación; limpio 1 pasada.");
          await h.callService("vacuum", "start", { entity_id: ent });
        }
      } else {
        const gs = this._grp.map((g) => Object.assign({}, g));
        const scriptEnt = this._scriptEnt();
        if (gs.length > 1 && scriptEnt) {
          this._prog = this._i("Tandas en marcha en Home Assistant"); this._render();
          const w0 = this._mopInt();
          const batches = gs.map((g) => {
            let seg = [];
            g.ids.forEach((id) => { if (this._map && this._map[id]) seg = seg.concat(this._map[id]); });
            return { names: g.names, areas: g.ids, segments: seg.map(Number), fan: g.fan || "", water: g.water || "", passes: g.passes || 1 };
          });
          const vars = { vacuum: ent, batches: batches };
          if (w0) vars.water_select = w0;
          await h.callService("script", "turn_on", { entity_id: scriptEnt, variables: vars });
          this._msg = this._i("Las tandas se ejecutan en Home Assistant: siguen aunque cierres esta página.");
        } else
        for (let i = 0; i < gs.length; i++) {
          const g = gs[i];
          this._prog = `${this._i("Tanda")} ${i + 1}/${gs.length}: ${g.names.join(", ")}`; this._render();
          if (g.fan && h.states[ent].attributes.fan_speed !== g.fan) await h.callService("vacuum", "set_fan_speed", { entity_id: ent, fan_speed: g.fan });
          const w = this._mopInt();
          if (w && g.water && h.states[w].state !== g.water) await h.callService("select", "select_option", { entity_id: w, option: g.water });
          await new Promise((r) => setTimeout(r, 1500));
          let seg = [];
          g.ids.forEach((id) => { if (this._map && this._map[id]) seg = seg.concat(this._map[id]); });
          const np = g.passes;
          if (np > 1 && seg.length) {
            await h.callService("vacuum", "send_command", { entity_id: ent, command: "app_segment_clean", params: [{ segments: seg.map(Number), repeat: np }] });
          } else {
            if (np > 1) this._msg = this._i("No pude leer los IDs de habitación; limpio 1 pasada.");
            await h.callService("vacuum", "clean_area", { entity_id: ent, cleaning_area_id: g.ids });
          }
          if (i < gs.length - 1) {
            const started = await this._wait((st) => st === "cleaning", 120000);
            if (!started) { this._msg = this._cancel ? this._i("Cancelado: no se lanzan las tandas siguientes.") : this._i("El robot no empezó a limpiar: paro las tandas siguientes."); break; }
            const done = await this._wait((st) => st === "docked", 4 * 3600 * 1000);
            if (!done) { this._msg = this._cancel ? this._i("Cancelado: no se lanzan las tandas siguientes.") : this._i("No pude confirmar que terminara: paro las tandas siguientes."); break; }
          }
        }
      }
    } catch (e) { this._msg = "Error: " + (e.message || e); }
    this._running = false; this._prog = ""; this._render();
  }
}
if (!customElements.get("roborock-vacuum-card")) customElements.define("roborock-vacuum-card", RoborockRoomCard);
// Backwards compatibility: up to v1.0.4 the card was "roborock-cleaning-card". Keep the old element name working
// (a subclass, because one constructor can only be registered under one name).
if (!customElements.get("roborock-cleaning-card")) {
  class RoborockCleaningCardCompat extends RoborockRoomCard {}
  customElements.define("roborock-cleaning-card", RoborockCleaningCardCompat);
}
window.customCards = window.customCards || [];
window.customCards.push({ type: "roborock-vacuum-card", name: "Roborock Vacuum Card", description: "Clean Roborock rooms from HA Areas, with per-room settings, confirmation and bilingual UI (EN/ES)" });

console.info("%c ROBOROCK-VACUUM-CARD %c v1.1.1 ", "color:#fff;background:#03a9f4;font-weight:700", "color:#03a9f4;background:#fff");
