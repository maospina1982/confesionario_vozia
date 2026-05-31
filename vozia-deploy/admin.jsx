/* VOZIA — panel de administración (prototipo)
   Sin backend: simula la capa de datos (tablas frases / cargas_frases / registros)
   con localStorage, sembrado desde el banco real de 56 frases. El flujo CSV
   (descargar, subir, validar, reemplazar, registrar carga) y el mapa emocional
   funcionan de extremo a extremo. NO usa la paleta de marca de la landing.
   Lo que el admin NO hace (por diseño): audios, transcripciones, edición fila a
   fila, IPs, correos. */

const { useState, useEffect, useMemo, useRef } = React;

const ESTADOS = ["agotamiento", "soledad", "culpa", "miedo", "rabia", "vacio", "duelo"];
const LABEL = { agotamiento: "Agotamiento", soledad: "Soledad", culpa: "Culpa", miedo: "Miedo", rabia: "Rabia", vacio: "Vacío", duelo: "Duelo" };
const MIN_FRASES = 8, MAX_CHARS = 280;

// ---------- credenciales (prototipo: localStorage; en producción, backend) ----------
const CRED_DEFAULT = { email: "maospina1982@gmail.com", pass: "1234567890" };
function loadCred() {
  try { const raw = JSON.parse(localStorage.getItem("vozia_admin_cred") || "null"); if (raw && raw.email) return raw; } catch (e) {}
  try { localStorage.setItem("vozia_admin_cred", JSON.stringify(CRED_DEFAULT)); } catch (e) {}
  return { ...CRED_DEFAULT };
}
function saveCred(c) { try { localStorage.setItem("vozia_admin_cred", JSON.stringify(c)); } catch (e) {} }

// ---------- almacenamiento simulado ----------
function seedBank() {
  const bank = {};
  ESTADOS.forEach((e) => { bank[e] = (window.VOZIA_PHRASES[e] || []).slice(); });
  return bank;
}
function loadBank() {
  try { const raw = JSON.parse(localStorage.getItem("vozia_admin_bank") || "null"); if (raw) return raw; } catch (e) {}
  const b = seedBank(); saveBank(b); return b;
}
function saveBank(b) { try { localStorage.setItem("vozia_admin_bank", JSON.stringify(b)); } catch (e) {} }

function loadMeta() {
  try { const raw = JSON.parse(localStorage.getItem("vozia_admin_meta") || "null"); if (raw) return raw; } catch (e) {}
  const m = {}; ESTADOS.forEach((e) => { m[e] = { lastLoad: null, archivo: "seed inicial" }; });
  try { localStorage.setItem("vozia_admin_meta", JSON.stringify(m)); } catch (e) {}
  return m;
}
function saveMeta(m) { try { localStorage.setItem("vozia_admin_meta", JSON.stringify(m)); } catch (e) {} }

function loadCargas() { try { return JSON.parse(localStorage.getItem("vozia_admin_cargas") || "[]"); } catch (e) { return []; } }
function saveCargas(c) { try { localStorage.setItem("vozia_admin_cargas", JSON.stringify(c)); } catch (e) {} }

// ---------- mapa emocional simulado (estable) ----------
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function buildRegistros() {
  const rng = mulberry32(20260531);
  const weight = { agotamiento: 1.0, soledad: 0.86, miedo: 0.78, culpa: 0.7, vacio: 0.62, rabia: 0.55, duelo: 0.48 };
  const days = [];
  for (let d = 0; d < 90; d++) {
    const day = {};
    ESTADOS.forEach((e) => {
      const base = weight[e] * 6;
      day[e] = Math.max(0, Math.round(base * (0.5 + rng()) ));
    });
    days.push(day);
  }
  return days; // days[0] = hoy, days[89] = hace 90 días
}

// ---------- CSV ----------
function csvEscape(v) { return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
function bankToCSV(frases) {
  const rows = [["texto", "activa"]];
  frases.forEach((t) => rows.push([t.replace(/\n/g, "\\n"), "true"]));
  return rows.map((r) => r.map(csvEscape).join(",")).join("\r\n");
}
function parseCSV(text) {
  const rows = []; let row = [], field = "", i = 0, inQ = false;
  while (i < text.length) {
    const c = text[i];
    if (inQ) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i += 2; continue; } inQ = false; i++; continue; }
      field += c; i++; continue;
    }
    if (c === '"') { inQ = true; i++; continue; }
    if (c === ",") { row.push(field); field = ""; i++; continue; }
    if (c === "\r") { i++; continue; }
    if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; i++; continue; }
    field += c; i++;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows;
}
function validarCSV(text) {
  const rows = parseCSV(text).filter((r) => r.length && r.some((c) => c.trim() !== ""));
  if (rows.length && rows[0][0] && rows[0][0].trim().toLowerCase() === "texto") rows.shift();
  const frases = [], errores = [];
  rows.forEach((r, idx) => {
    const texto = (r[0] || "").replace(/\\n/g, "\n").trim();
    const activa = (r[1] || "true").trim().toLowerCase() !== "false";
    if (!texto) { errores.push(`Fila ${idx + 1}: texto vacío.`); return; }
    if (texto.length > MAX_CHARS) { errores.push(`Fila ${idx + 1}: ${texto.length} caracteres (máximo ${MAX_CHARS}).`); }
    frases.push({ texto, activa, chars: texto.length });
  });
  if (frases.length < MIN_FRASES) errores.push(`Se requieren mínimo ${MIN_FRASES} frases. El archivo tiene ${frases.length}.`);
  return { frases, errores };
}
function descargar(nombre, contenido) {
  const blob = new Blob(["\ufeff" + contenido], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = nombre; document.body.appendChild(a); a.click();
  document.body.removeChild(a); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function fmtFecha(iso) {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", year: "numeric" }).format(d);
  } catch (e) { return iso; }
}

// ================= Login =================
function Login({ onOk }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    const cred = loadCred();
    if (email.trim().toLowerCase() === cred.email.toLowerCase() && pass === cred.pass) {
      sessionStorage.setItem("vozia_admin_auth", "1"); onOk();
    } else setErr(true);
  };
  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <div className="mark">vozia</div>
        <div className="sub">Panel de administración</div>
        <label className="field-label" htmlFor="email">Correo</label>
        <input id="email" className="text-input" type="email" value={email} autoFocus autoComplete="username"
          onChange={(e) => { setEmail(e.target.value); setErr(false); }} placeholder="tu@correo.com" style={{ marginBottom: 14 }} />
        <label className="field-label" htmlFor="pass">Contraseña</label>
        <input id="pass" className="text-input" type="password" value={pass} autoComplete="current-password"
          onChange={(e) => { setPass(e.target.value); setErr(false); }} placeholder="••••••••" />
        {err && <div className="login-err">Correo o contraseña incorrectos.</div>}
        <button className="primary-btn" type="submit">Entrar</button>
      </form>
    </div>
  );
}

// ================= Cambiar contraseña =================
function PasswordModal({ onClose }) {
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirma, setConfirma] = useState("");
  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);

  const guardar = (e) => {
    e.preventDefault();
    const cred = loadCred();
    if (actual !== cred.pass) { setError("La contraseña actual no es correcta."); return; }
    if (nueva.length < 8) { setError("La nueva contraseña debe tener al menos 8 caracteres."); return; }
    if (nueva !== confirma) { setError("La confirmación no coincide."); return; }
    if (nueva === actual) { setError("La nueva contraseña debe ser distinta de la actual."); return; }
    saveCred({ ...cred, pass: nueva });
    setError(""); setOk(true);
  };

  return (
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" style={{ maxWidth: 420 }}>
        <div className="modal-head">
          <h3>Cambiar contraseña</h3>
          <button className="x-btn" onClick={onClose} aria-label="Cerrar">×</button>
        </div>
        <form onSubmit={guardar}>
          <div className="modal-body">
            {ok ? (
              <div className="alert ok"><strong>Contraseña actualizada.</strong> Úsala la próxima vez que entres.</div>
            ) : (
              <React.Fragment>
                <label className="field-label" htmlFor="p-actual">Contraseña actual</label>
                <input id="p-actual" className="text-input" type="password" value={actual} autoFocus
                  onChange={(e) => { setActual(e.target.value); setError(""); }} style={{ marginBottom: 14 }} />
                <label className="field-label" htmlFor="p-nueva">Nueva contraseña</label>
                <input id="p-nueva" className="text-input" type="password" value={nueva}
                  onChange={(e) => { setNueva(e.target.value); setError(""); }} placeholder="mínimo 8 caracteres" style={{ marginBottom: 14 }} />
                <label className="field-label" htmlFor="p-conf">Confirmar nueva contraseña</label>
                <input id="p-conf" className="text-input" type="password" value={confirma}
                  onChange={(e) => { setConfirma(e.target.value); setError(""); }} />
                {error && <div className="login-err">{error}</div>}
              </React.Fragment>
            )}
          </div>
          <div className="modal-foot">
            {ok ? (
              <button type="button" className="mini-btn primary" onClick={onClose}>Listo</button>
            ) : (
              <React.Fragment>
                <button type="button" className="ghost-btn" onClick={onClose}>Cancelar</button>
                <button type="submit" className="mini-btn primary">Guardar</button>
              </React.Fragment>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

// ================= Modal de carga CSV =================
function UploadModal({ estado, onClose, onReplace }) {
  const [result, setResult] = useState(null); // {frases, errores, archivo}
  const [confirming, setConfirming] = useState(false);
  const inputRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { const { frases, errores } = validarCSV(String(reader.result)); setResult({ frases, errores, archivo: file.name }); };
    reader.readAsText(file);
  };
  const valido = result && result.errores.length === 0 && result.frases.length >= MIN_FRASES;

  return (
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <div className="modal-head">
          <h3>Subir CSV — {LABEL[estado]}</h3>
          <button className="x-btn" onClick={onClose} aria-label="Cerrar">×</button>
        </div>
        <div className="modal-body">
          {!result && (
            <div className="dropzone">
              <p>Sube un archivo <strong>.csv</strong> con columnas <strong>texto, activa</strong>.</p>
              <p className="muted" style={{ marginTop: 6, fontSize: 12 }}>Mínimo {MIN_FRASES} frases · máximo {MAX_CHARS} caracteres por frase · saltos de línea como <code>\n</code>.</p>
              <div className="file-label">
                <button className="mini-btn primary" onClick={() => inputRef.current && inputRef.current.click()}>Elegir archivo</button>
                <input ref={inputRef} type="file" accept=".csv,text/csv" style={{ display: "none" }}
                  onChange={(e) => handleFile(e.target.files[0])} />
              </div>
            </div>
          )}

          {result && (
            <React.Fragment>
              <p className="muted" style={{ marginBottom: 12, fontSize: 13 }}>
                Archivo: <strong style={{ color: "var(--ink)" }}>{result.archivo}</strong> · {result.frases.length} frases
              </p>
              {result.errores.length > 0 ? (
                <div className="alert err">
                  <strong>La carga no es válida. No se reemplazó nada.</strong>
                  <ul>{result.errores.map((er, i) => <li key={i}>{er}</li>)}</ul>
                </div>
              ) : (
                <div className="alert ok"><strong>Archivo válido.</strong> Listo para reemplazar el banco de {LABEL[estado]}.</div>
              )}
              <div className="preview-list">
                {result.frases.map((f, i) => (
                  <div className={"preview-item" + (f.chars > MAX_CHARS ? " bad" : "")} key={i}>
                    <span className="n">{i + 1}</span>
                    <span>{f.texto}</span>
                    <span className={"chars" + (f.chars > MAX_CHARS ? " over" : "")}>{f.chars}/{MAX_CHARS}</span>
                  </div>
                ))}
              </div>
            </React.Fragment>
          )}
        </div>
        <div className="modal-foot">
          {result && <button className="mini-btn" onClick={() => { setResult(null); setConfirming(false); }}>Elegir otro</button>}
          {!confirming && <button className="ghost-btn" onClick={onClose}>Cancelar</button>}
          {valido && !confirming && <button className="mini-btn primary" onClick={() => setConfirming(true)}>Reemplazar banco</button>}
          {valido && confirming && (
            <React.Fragment>
              <span style={{ alignSelf: "center", color: "var(--ink-2)", fontSize: 13 }}>¿Reemplazar las frases actuales?</span>
              <button className="mini-btn primary" onClick={() => onReplace(estado, result.frases.map((f) => f.texto), result.archivo)}>Sí, reemplazar</button>
            </React.Fragment>
          )}
        </div>
      </div>
    </div>
  );
}

// ================= Vista Frases =================
function FrasesView() {
  const [bank, setBank] = useState(loadBank);
  const [meta, setMeta] = useState(loadMeta);
  const [cargas, setCargas] = useState(loadCargas);
  const [upEstado, setUpEstado] = useState(null);

  const replace = (estado, frases, archivo) => {
    const nb = { ...bank, [estado]: frases };
    const nm = { ...meta, [estado]: { lastLoad: new Date().toISOString(), archivo } };
    const nc = [{ estado, cantidad: frases.length, archivo, fecha: new Date().toISOString() }, ...cargas].slice(0, 50);
    setBank(nb); saveBank(nb);
    setMeta(nm); saveMeta(nm);
    setCargas(nc); saveCargas(nc);
    setUpEstado(null);
  };

  return (
    <div className="wrap">
      <div className="page-head">
        <h2>Frases</h2>
        <p>Mantén vivo el banco. La carga es por estado y siempre vía CSV — nunca fila por fila.</p>
      </div>

      <div className="note-card">
        Prototipo: los datos viven en este navegador (localStorage), sembrados desde el banco real de 56 frases. En producción esto va contra la tabla <code>frases</code> y registra cada carga en <code>cargas_frases</code>.
      </div>

      <div className="card">
        <div className="card-head"><h3>Bancos por estado</h3><span className="hint">7 estados · 8 frases mínimo</span></div>
        <table>
          <thead><tr><th>Estado</th><th>Frases activas</th><th>Última carga</th><th style={{ textAlign: "right" }}>Acciones</th></tr></thead>
          <tbody>
            {ESTADOS.map((e) => {
              const n = (bank[e] || []).length;
              return (
                <tr key={e}>
                  <td className="estado">{LABEL[e]}</td>
                  <td><span className={"count-pill" + (n < MIN_FRASES ? " low" : "")}>{n}{n < MIN_FRASES ? " · bajo" : ""}</span></td>
                  <td className="muted">{fmtFecha(meta[e] && meta[e].lastLoad)}{meta[e] && !meta[e].lastLoad ? "  (seed inicial)" : ""}</td>
                  <td>
                    <div className="row-actions">
                      <button className="mini-btn" onClick={() => descargar(`vozia_frases_${e}.csv`, bankToCSV(bank[e] || []))}>Descargar CSV</button>
                      <button className="mini-btn primary" onClick={() => setUpEstado(e)}>Subir CSV nuevo</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="card">
        <div className="card-head"><h3>Historial de cargas</h3><span className="hint">últimas 10</span></div>
        {cargas.length === 0 ? (
          <div style={{ padding: "20px", color: "var(--ink-3)" }}>Aún no hay cargas registradas. El banco está en su seed inicial.</div>
        ) : (
          <table>
            <thead><tr><th>Fecha</th><th>Estado</th><th>Frases</th><th>Archivo</th></tr></thead>
            <tbody>
              {cargas.slice(0, 10).map((c, i) => (
                <tr key={i}>
                  <td className="muted">{fmtFecha(c.fecha)}</td>
                  <td className="estado">{LABEL[c.estado]}</td>
                  <td><span className="count-pill">{c.cantidad}</span></td>
                  <td className="muted">{c.archivo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {upEstado && <UploadModal estado={upEstado} onClose={() => setUpEstado(null)} onReplace={replace} />}
    </div>
  );
}

// ================= Vista Mapa =================
function MapaView() {
  const registros = useMemo(buildRegistros, []);
  const [rango, setRango] = useState(30);

  const totales = useMemo(() => {
    const t = {}; ESTADOS.forEach((e) => (t[e] = 0));
    for (let d = 0; d < rango; d++) ESTADOS.forEach((e) => (t[e] += registros[d][e]));
    return ESTADOS.map((e) => ({ estado: e, n: t[e] })).sort((a, b) => b.n - a.n);
  }, [rango, registros]);

  const max = Math.max(1, ...totales.map((t) => t.n));
  const total = totales.reduce((s, t) => s + t.n, 0);

  return (
    <div className="wrap">
      <div className="page-head">
        <h2>Mapa de estados</h2>
        <p>Estados emocionales agregados de las sesiones. Sin contenido de lo dicho, sin datos identificables — solo el pulso para alimentar contenido.</p>
      </div>

      <div className="card">
        <div className="card-head">
          <h3>Releases por estado</h3>
          <div className="range">
            {[7, 30, 90].map((r) => (
              <button key={r} className={rango === r ? "active" : ""} onClick={() => setRango(r)}>{r} días</button>
            ))}
          </div>
        </div>
        <div className="bars">
          {totales.map(({ estado, n }) => (
            <div className="bar-row" key={estado}>
              <span className="lbl">{LABEL[estado]}</span>
              <div className="bar-track"><div className="bar-fill" style={{ width: (n / max * 100) + "%" }}></div></div>
              <span className="val">{n.toLocaleString("es-CO")}</span>
            </div>
          ))}
        </div>
        <div className="total-note">{total.toLocaleString("es-CO")} sesiones en los últimos {rango} días · datos simulados para el prototipo.</div>
      </div>
    </div>
  );
}

// ================= App =================
function App() {
  const [auth, setAuth] = useState(() => sessionStorage.getItem("vozia_admin_auth") === "1");
  const [tab, setTab] = useState("frases");
  const [showPass, setShowPass] = useState(false);

  if (!auth) return <Login onOk={() => setAuth(true)} />;

  return (
    <React.Fragment>
      <div className="topbar">
        <div className="brand"><span className="mark">vozia</span><span className="sub">administración</span></div>
        <div className="tabs">
          <button className={"tab" + (tab === "frases" ? " active" : "")} onClick={() => setTab("frases")}>Frases</button>
          <button className={"tab" + (tab === "mapa" ? " active" : "")} onClick={() => setTab("mapa")}>Mapa de estados</button>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="ghost-btn" onClick={() => setShowPass(true)}>Cambiar contraseña</button>
          <button className="ghost-btn" onClick={() => { sessionStorage.removeItem("vozia_admin_auth"); setAuth(false); }}>Salir</button>
        </div>
      </div>
      {tab === "frases" ? <FrasesView /> : <MapaView />}
      {showPass && <PasswordModal onClose={() => setShowPass(false)} />}
    </React.Fragment>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
