/* VOZIA — confesionario digital (prototipo del frontend)
   Implementa la capa visible del brief definitivo: estados 1, 1-bis, 2, 3, 4 + crisis + fallback.
   Backend simulado (Whisper/Claude son backend real): tras soltar se elige un estado al azar
   entre los siete. El audio NUNCA se conserva — el analizador solo detecta voz para las reglas
   de grabación y mueve nada a disco. Reglas de grabación, rate-limit y contador implementados
   en cliente con la misma lógica del brief.
   Vista previa sin controles visibles: #crisis, #fallback, #muro en la URL. */

const { useState, useEffect, useRef, useCallback } = React;

// ---------- fecha / hora (es-CO) ----------
function fechaLarga(d, capitalizar) {
  let s = new Intl.DateTimeFormat("es-CO", { weekday: "long", day: "numeric", month: "long" }).format(d);
  s = s.replace(/\s+/g, " ").trim();
  if (capitalizar) s = s.charAt(0).toUpperCase() + s.slice(1);else
  s = s.charAt(0).toLowerCase() + s.slice(1);
  return s;
}
function horaCorta(d) {
  let h = d.getHours();
  const m = d.getMinutes();
  const ampm = h >= 12 ? "pm" : "am";
  h = h % 12;if (h === 0) h = 12;
  return `${h}:${m < 10 ? "0" + m : m} ${ampm}`;
}

// ---------- rate-limit (3 sesiones / 24h, ventana móvil) ----------
const RL_KEY = "vozia_sessions";
function sesiones24h() {
  try {
    const arr = JSON.parse(localStorage.getItem(RL_KEY) || "[]");
    const limite = Date.now() - 24 * 60 * 60 * 1000;
    return arr.filter((t) => t > limite);
  } catch (e) {return [];}
}
function registrarSesion() {
  const arr = sesiones24h();
  arr.push(Date.now());
  try {localStorage.setItem(RL_KEY, JSON.stringify(arr));} catch (e) {}
}
function alLimite() {return sesiones24h().length >= 3;}

// ---------- contador del día ----------
function cargarContador() {
  try {
    const raw = JSON.parse(localStorage.getItem("vozia_today") || "null");
    if (raw && raw.key === new Date().toDateString()) return raw.count;
  } catch (e) {}
  const seed = 3 + Math.floor(Math.random() * 7);
  guardarContador(seed);
  return seed;
}
function guardarContador(n) {
  try {localStorage.setItem("vozia_today", JSON.stringify({ key: new Date().toDateString(), count: n }));} catch (e) {}
}

function soporteGrabacion() {
  return typeof window !== "undefined" &&
  !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) &&
  typeof window.MediaRecorder !== "undefined";
}

// ---------- logo ----------
function LogoVozia() {
  return (
    <svg className="logo-vozia" viewBox="0 0 100 35" role="img" aria-label="vozia" xmlns="http://www.w3.org/2000/svg">
      <path d="M26.35,11.03l-9.51,22.69h-7.28L0,11.03h7.78l2.69,6.84,2.78,8.22,2.78-8.22,2.73-6.84h7.6Z"></path>
      <path d="M67.3,27.42v6.29h-20.12v-2.39l9.65-14.19h-8.78v-6.11h18.93v2.3l-9.6,14.1h9.92Z"></path>
      <rect x="69.26" y="11.03" width="7.15" height="22.69"></rect>
      <path d="M35.97,10.52c-6.56,0-11.88,5.32-11.88,11.88s5.32,11.88,11.88,11.88,11.88-5.32,11.88-11.88-5.32-11.88-11.88-11.88ZM35.97,27.89c-3.03,0-5.49-2.46-5.49-5.49s2.46-5.49,5.49-5.49,5.49,2.46,5.49,5.49-2.46,5.49-5.49,5.49Z"></path>
      <circle cx="72.83" cy="4.98" r="4.27"></circle>
      <path d="M100,19.53v14.33h-6.55c0-1.11.05-2.31.23-4.16h-.14c-1.19,2.73-4.12,4.58-7.7,4.58-4.54,0-8.06-2.77-8.06-7.4,0-4.85,3.94-7.54,9.12-7.54,2.15,0,4.35.42,5.91,1.2v-.46c0-2.96-1.92-4.07-5.22-4.07-2.2,0-4.58.51-6.87,1.29l-1.33-5.04c3.12-1.25,5.82-1.76,9.12-1.76,7.33,0,11.5,2.54,11.5,9.01ZM92.94,24.84c-1.24-.65-3.12-1.11-4.54-1.11-2.11,0-3.48.88-3.48,2.54s1.47,2.4,3.21,2.4c2.47,0,4.44-1.39,4.81-3.84Z"></path>
    </svg>);

}

const CREENCIA = "Esto no es terapia, no es coaching, no es consejo. Es solo un lugar para soltar lo que no has dicho. Porque a veces lo que pesa se va al nombrarlo.";
const MIN_MS = 5000,INICIAL_SILENCIO_MS = 15000,POST_SILENCIO_MS = 15000,MAX_MS = 120000;
const VOICE_THRESH = 0.015;

function App() {
  const inicial = (() => {
    const h = (location.hash || "").toLowerCase();
    if (h === "#crisis") return "crisis";
    if (h === "#fallback") return "fallback";
    if (h === "#muro") return "muro";
    return alLimite() ? "muro" : "arrival";
  })();

  const [screen, setScreen] = useState(inicial);
  const [micError, setMicError] = useState(null); // null | 'denied' | 'unsupported'
  const [aviso, setAviso] = useState(null); // null | 'tomate' | 'noprisa'
  const [phrase, setPhrase] = useState(screen === "fallback" ? window.VOZIA_FALLBACK : "");
  const [todayCount, setTodayCount] = useState(cargarContador);
  const [enteredAt, setEnteredAt] = useState(() => new Date());
  const [now, setNow] = useState(() => new Date());

  const streamRef = useRef(null),recRef = useRef(null),ctxRef = useRef(null),rafRef = useRef(null);
  const recStartRef = useRef(0),hasVoiceRef = useRef(false),lastVoiceRef = useRef(0);
  const timersRef = useRef([]);
  const after = (ms, fn) => {const id = setTimeout(fn, ms);timersRef.current.push(id);return id;};
  const clearTimers = () => {timersRef.current.forEach(clearTimeout);timersRef.current = [];};

  // reloj en vivo para el header
  useEffect(() => {const id = setInterval(() => setNow(new Date()), 15000);return () => clearInterval(id);}, []);

  // red de seguridad del ritual: si la animación de enfoque queda congelada
  // (pestaña en segundo plano), forzamos el texto visible antes de avanzar.
  useEffect(() => {
    if (screen !== "ritual") return;
    const id = setTimeout(() => {
      document.querySelectorAll(".ritual-linea").forEach((el) => {
        if (parseFloat(getComputedStyle(el).opacity) < 0.9) {
          el.style.animation = "none"; el.style.opacity = "1"; el.style.filter = "none"; el.style.transform = "none";
        }
      });
    }, 2600);
    return () => clearTimeout(id);
  }, [screen]);

  // red de seguridad de la frase de recepción (mismo motivo: el enfoque no debe
  // dejar la frase invisible si la pestaña está en segundo plano).
  useEffect(() => {
    if (screen !== "reception" && screen !== "fallback") return;
    const id = setTimeout(() => {
      document.querySelectorAll(".frase-enfoque").forEach((el) => {
        if (parseFloat(getComputedStyle(el).opacity) < 0.9) {
          el.style.animation = "none"; el.style.opacity = "1"; el.style.filter = "none"; el.style.transform = "none";
        }
      });
    }, 1700);
    return () => clearTimeout(id);
  }, [screen]);

  const stopAudio = useCallback(() => {
    if (rafRef.current) {cancelAnimationFrame(rafRef.current);rafRef.current = null;}
    if (ctxRef.current) {try {ctxRef.current.close();} catch (e) {}ctxRef.current = null;}
    try {recRef.current && recRef.current.state !== "inactive" && recRef.current.stop();} catch (e) {}
    if (streamRef.current) {streamRef.current.getTracks().forEach((t) => t.stop());streamRef.current = null;}
    recRef.current = null;
  }, []);

  // ---------- procesar (simula backend) ----------
  const procesar = useCallback(() => {
    stopAudio();clearTimers();setAviso(null);
    setScreen("ritual");
    const estado = window.VOZIA.estadoAleatorio(); // backend real: clasifica con Claude
    const frase = window.VOZIA.elegirFrase(estado);
    const procesamiento = 1200 + Math.random() * 1300;
    const espera = Math.max(3600, procesamiento); // ritual = max(3.6s, procesamiento) — deja respirar la frase enfocada
    after(espera, () => {
      registrarSesion(); // la sesión ocurrió → cuenta en rate-limit
      setTodayCount((n) => {const v = n + 1;guardarContador(v);return v;});
      setPhrase(frase);
      setScreen("reception");
    });
  }, [stopAudio]);

  // ---------- bucle de detección de voz ----------
  const loop = useCallback((an, data) => {
    an.getByteTimeDomainData(data);
    let sum = 0;
    for (let i = 0; i < data.length; i++) {const v = (data[i] - 128) / 128;sum += v * v;}
    const rms = Math.sqrt(sum / data.length);
    const t = Date.now();
    if (rms > VOICE_THRESH) {
      hasVoiceRef.current = true;
      lastVoiceRef.current = t;
      setAviso((a) => a === "noprisa" ? null : a); // la voz disuelve "No hay prisa"
    }
    // silencio post-habla: 15s sin voz tras haber hablado → cierre automático
    if (hasVoiceRef.current && t - lastVoiceRef.current > POST_SILENCIO_MS) {procesar();return;}
    rafRef.current = requestAnimationFrame(() => loop(an, data));
  }, [procesar]);

  const empezar = useCallback(async () => {
    setMicError(null);
    if (!soporteGrabacion()) {setMicError("unsupported");return;}
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      try {
        const rec = new MediaRecorder(stream);
        rec.ondataavailable = () => {}; // descartado — nada se guarda
        rec.start();
        recRef.current = rec;
      } catch (e) {}
      // analizador (solo nivel; no graba)
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        const ctx = new Ctx();ctxRef.current = ctx;
        if (ctx.state === "suspended") ctx.resume();
        const an = ctx.createAnalyser();an.fftSize = 512;an.smoothingTimeConstant = 0.8;
        ctx.createMediaStreamSource(stream).connect(an);
        const data = new Uint8Array(an.fftSize);
        rafRef.current = requestAnimationFrame(() => loop(an, data));
      } catch (e) {}

      recStartRef.current = Date.now();
      hasVoiceRef.current = false;
      lastVoiceRef.current = Date.now();
      setAviso(null);
      setScreen("listening");

      // silencio inicial: 15s sin voz → "No hay prisa…"
      after(INICIAL_SILENCIO_MS, () => {if (!hasVoiceRef.current) setAviso("noprisa");});
      // corte máximo silencioso a 2:00
      after(MAX_MS, () => procesar());
    } catch (e) {
      setMicError("denied");
    }
  }, [loop, procesar]);

  const soltar = useCallback(() => {
    const elapsed = Date.now() - recStartRef.current;
    if (elapsed < MIN_MS) {// mínimo 5s → invita, no procesa
      setAviso("tomate");
      after(3000, () => setAviso((a) => a === "tomate" ? null : a));
      return;
    }
    procesar();
  }, [procesar]);

  const reiniciar = useCallback(() => {
    clearTimers();stopAudio();setMicError(null);setAviso(null);setPhrase("");
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    setEnteredAt(new Date());
    setScreen(alLimite() ? "muro" : "arrival");
  }, [stopAudio]);

  useEffect(() => () => {clearTimers();stopAudio();}, [stopAudio]);

  // color de la barra del navegador por estado
  useEffect(() => {
    const meta = document.getElementById("theme-color-meta");
    if (!meta) return;
    const claro = ["arrival", "muro"].includes(screen);
    meta.setAttribute("content", claro ? "#f3f3f1" : "#203e3c");
  }, [screen]);

  const headerStr = `¿Qué carga traes? · ${fechaLarga(now, false)} · ${horaCorta(now)}`;
  const recvDate = `${fechaLarga(enteredAt, true)} · ${horaCorta(enteredAt)}`;

  function datoComunidad() {
    const l2 = "Cuando vuelva a pesar, vuelve. Aquí siempre va a haber lugar.";
    let l1;
    if (todayCount === 0) l1 = "Eres la primera persona que suelta algo aquí hoy.";else
    if (todayCount <= 9) l1 = `Hoy, otras ${todayCount} personas soltaron algo aquí. No estás solo.`;else
    l1 = `Hoy, ${todayCount} personas soltaron algo aquí. No estás solo.`;
    return l1 + "\n" + l2;
  }

  // ================= render =================
  const stageClass = "stage s-" + screen;

  return (
    <div className={stageClass}>
      <div className={"vozia-container fade" + (screen === "reception" || screen === "fallback" ? " recv-wide" : "")} key={screen}>

        {/* ---------- Estado 1 — Llegada ---------- */}
        {screen === "arrival" &&
        <React.Fragment>
            <header style={{ paddingTop: "var(--s-7)" }}>
              <p className="t-caption" style={{ color: "var(--c-petroleo)" }}>{headerStr}</p>
            </header>

            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "var(--s-7) 0" }}>
              <h1 className="t-hero una-linea" style={{ color: "var(--c-petroleo)", textAlign: "center" }}>Suelta lo que pesa hoy</h1>
              <p className="t-subtitulo una-linea" style={{ color: "var(--c-petroleo)", textAlign: "center", marginTop: "var(--s-5)", opacity: 0.85 }}>
                Aquí nadie te juzga. Nada se guarda.
              </p>
              {micError &&
            <p className="t-body aviso" style={{ color: "var(--c-petroleo)", textAlign: "center", marginTop: "var(--s-6)", maxWidth: "28ch" }}>
                  {micError === "denied" ?
              "Necesitamos tu voz para que puedas soltar. Nada se guarda." :
              "Tu navegador no permite grabar voz. Prueba con Chrome o Safari actualizado."}
                </p>
            }
              <div style={{ marginTop: "var(--s-9)", color: "var(--c-petroleo)" }}>
                <button className="circulo circulo-respira" onClick={empezar} aria-label="Hablar">
                  <span className="t-accion">Hablar</span>
                </button>
              </div>
            </div>

            <footer style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingBottom: "var(--s-6)" }}>
              <p className="t-micro creencia" style={{ color: "var(--c-gris-tibio-claro)", textAlign: "center" }}>{CREENCIA}</p>
              <div style={{ marginTop: "var(--s-6)", color: "var(--c-gris-tibio-claro)" }}><LogoVozia /></div>
            </footer>
          </React.Fragment>
        }

        {/* ---------- Estado 1-bis — Muro ---------- */}
        {screen === "muro" &&
        <React.Fragment>
            <header style={{ paddingTop: "var(--s-7)" }}>
              <p className="t-caption" style={{ color: "var(--c-petroleo)" }}>{headerStr}</p>
            </header>
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "var(--s-7) 0" }}>
              <p className="t-frase muro-frase" style={{ color: "var(--c-petroleo)", textAlign: "center" }}>
                {"Aquí ya se recibió mucho peso por hoy.\nMañana estaremos de nuevo."}
              </p>
            </div>
            <footer style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingBottom: "var(--s-6)" }}>
              <p className="t-micro creencia" style={{ color: "var(--c-gris-tibio-claro)", textAlign: "center" }}>{CREENCIA}</p>
              <div style={{ marginTop: "var(--s-6)", color: "var(--c-gris-tibio-claro)" }}><LogoVozia /></div>
            </footer>
          </React.Fragment>
        }

        {/* ---------- Estado 2 — Escucha ---------- */}
        {screen === "listening" &&
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div className="escucha-orb">
              <span className="onda"></span>
              <span className="onda onda-2"></span>
              <span className="onda onda-3"></span>
              <div className="orbita"><span className="punto"></span></div>
              <button className="circulo circulo-late" onClick={soltar} aria-label="Soltar" style={{ color: "var(--c-crema-claro)" }}>
                <span className="t-accion">Soltar</span>
              </button>
            </div>
            <div style={{ height: "var(--s-6)" }}></div>
            {aviso &&
          <p className="t-caption aviso" style={{ textAlign: "center" }}>
                {aviso === "tomate" ? "Tómate un segundo más." : "No hay prisa. Una sola palabra basta para empezar."}
              </p>
          }
          </div>
        }

        {/* ---------- Estado 3 — Ritual intermedio ---------- */}
        {screen === "ritual" &&
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div className="ritual-text">
              <span className="ritual-linea l1">Respira.</span>
              <span className="ritual-linea l2">Aquí se queda.</span>
            </div>
          </div>
        }

        {/* ---------- Estado 4 — Recepción ---------- */}
        {screen === "reception" &&
        <React.Fragment>
            <div style={{ paddingTop: "var(--s-8)" }}>
              <p className="t-caption" style={{ color: "var(--c-crema-claro)", textAlign: "center" }}>{recvDate}</p>
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "var(--s-9)", padding: "var(--s-7) 0" }}>
              <p className="t-frase frase-recv frase-enfoque" style={{ color: "var(--c-crema-claro)", textAlign: "center" }}>{phrase}</p>
              <button className="btn-secundario" onClick={reiniciar} aria-label="Hablar otra vez">Hablar otra vez</button>
            </div>
            <footer style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingBottom: "var(--s-7)" }}>
              <p className="t-caption" style={{ color: "var(--c-gris-tibio)", textAlign: "center", whiteSpace: "pre-line" }}>{datoComunidad()}</p>
              <div style={{ marginTop: "var(--s-6)", color: "var(--c-gris-tibio)" }}><LogoVozia /></div>
            </footer>
          </React.Fragment>
        }

        {/* ---------- Fallback ---------- */}
        {screen === "fallback" &&
        <React.Fragment>
            <div style={{ paddingTop: "var(--s-8)" }}>
              <p className="t-caption" style={{ color: "var(--c-crema-claro)", textAlign: "center" }}>{recvDate}</p>
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "var(--s-9)", padding: "var(--s-7) 0" }}>
              <p className="t-frase frase-recv frase-enfoque" style={{ color: "var(--c-crema-claro)", textAlign: "center" }}>{window.VOZIA_FALLBACK}</p>
              <button className="btn-secundario" onClick={reiniciar} aria-label="Hablar otra vez">Hablar otra vez</button>
            </div>
            <footer style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingBottom: "var(--s-7)" }}>
              <p className="t-caption" style={{ color: "var(--c-gris-tibio)", textAlign: "center", whiteSpace: "pre-line" }}>{datoComunidad()}</p>
              <div style={{ marginTop: "var(--s-6)", color: "var(--c-gris-tibio)" }}><LogoVozia /></div>
            </footer>
          </React.Fragment>
        }

        {/* ---------- Crisis ---------- */}
        {screen === "crisis" &&
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: "var(--s-8)", paddingBottom: "var(--s-8)", gap: "var(--s-8)" }}>
            <p className="t-frase" style={{ color: "var(--c-crema-claro)", textAlign: "center", maxWidth: "34ch", margin: "0 auto" }}>
              {"Lo que acabas de decir va más allá de lo que este lugar puede sostener.\nHay personas formadas para acompañarte. Ahora, en este momento."}
            </p>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--s-2)" }}>
              <p className="t-body" style={{ color: "var(--c-crema-claro)", textAlign: "center" }}>Línea Nacional de Salud Mental</p>
              <a className="crisis-num" href="tel:106">106</a>
              <p className="t-caption" style={{ color: "var(--c-gris-tibio)", textAlign: "center" }}>Gratis. 24 horas. Todos los días.</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--s-2)" }}>
              <p className="t-body" style={{ color: "var(--c-crema-claro)", textAlign: "center", maxWidth: "30ch" }}>Si tu vida o la de alguien más está en peligro inmediato</p>
              <a className="crisis-num" href="tel:123">123</a>
              <p className="t-caption" style={{ color: "var(--c-gris-tibio)", textAlign: "center" }}>Línea nacional de emergencias.</p>
            </div>
            <p className="t-frase" style={{ color: "var(--c-crema-claro)", textAlign: "center", maxWidth: "26ch", margin: "0 auto" }}>
              {"No tienes que cargar esto solo.\nLlamar también es soltar."}
            </p>
          </div>
        }

      </div>
    </div>);

}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);