/* ==========================================================================
   FastEnter Prism — Official Download Verifier + 60fps Fluid Motion Engine
   ========================================================================== */

const UPDATE_BUCKET = "https://ljssdcvjpseqntdvmwdg.supabase.co/storage/v1/object/public/fastenter-updates";
const UPDATE_PUBLIC_KEY = "MCowBQYDK2VwAyEAx1UFiw9tOPHvZSjsePUmhvI6PwqqZCHZJUU3MDqDHdY=";
const MAX_CHUNK_SIZE = 40 * 1024 * 1024;
const MAX_PACKAGE_SIZE = 512 * 1024 * 1024;

const encoder = new TextEncoder();
const button = document.querySelector("#download-button");
const versionLabel = document.querySelector("#version-label");
const statusLabel = document.querySelector("#download-status");
const notesList = document.querySelector("#release-notes");
const progressBar = document.querySelector("#download-progress");
let currentManifest;

/* --------------------------------------------------------------------------
   1. Interactive Product Showcase Data & Widgets
   -------------------------------------------------------------------------- */
const TRIGGERS_DEMO = [
  {
    code: "/pix",
    meta: "Financeiro · Chave Pix e vencimento",
    text: "Olá! A chave Pix para pagamento da sua fatura Mais Internet já está disponível. Assim que concluir, a baixa ocorre automaticamente em poucos minutos."
  },
  {
    code: "/oi",
    meta: "Atendimento · Saudação inicial",
    text: "Olá! Tudo bem? Sou da equipe de atendimento da Mais Internet. Como posso ajudar você hoje?"
  },
  {
    code: "/ass",
    meta: "Institucional · Assinatura de contato",
    text: "Atenciosamente, Equipe de Relacionamento · Mais Internet — Central 0800 e canais digitais oficiais."
  },
  {
    code: "/los",
    meta: "Suporte Fibra · Orientação óptica",
    text: "Identificamos perda de sinal óptico (luz LOS acesa). Já preparamos o encaminhamento para 038 - TÉCNICO DE CAMPO / 1.01 - Visita Técnica."
  }
];

const VOALLE_FLOWS = [
  {
    group: "SUPORTE FIBRA",
    status: "✓ Andamento selecionado automaticamente",
    dest: "→ 038 - TÉCNICO DE CAMPO / 1.01 - Visita Técnica",
    note: "Ao avançar para Dados Finais, o FastEnter preenche Demanda do Cliente e Relato de Atendimento de forma idêntica e encaminha sem cliques extras."
  },
  {
    group: "SUPORTE FIBRA",
    status: "✓ Andamento selecionado automaticamente",
    dest: "→ 038 - TÉCNICO DE CAMPO / 1.01 - Visita Técnica",
    note: "Encaminhamento pós-agendamento em Ajuste de Sinal sem precisar selecionar a fila manualmente no Voalle."
  },
  {
    group: "SEM COBRANÇA",
    status: "✓ Andamento selecionado automaticamente",
    dest: "→ 038 - TÉCNICO DE CAMPO / 1.01 - Visita Técnica",
    note: "Padronização completa para Troca de Roteador (Sem Cobrança) e Mudança Interna."
  },
  {
    group: "FINANCEIRO",
    status: "✓ Fluxo assistido dedicado",
    dest: "→ FINANCEIRO · Desconto na Fatura",
    note: "Categorias organizadas por grupos operacionais com preenchimento consistente da fila local ao Voalle."
  }
];

function initInteractiveBento() {
  // 0ms Instant Trigger Switcher
  const trigBtns = [...document.querySelectorAll("[data-trig]")];
  const trigCode = document.querySelector("#trig-code");
  const trigMeta = document.querySelector("#trig-meta");
  const trigExpanded = document.querySelector("#trig-expanded");

  trigBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = TRIGGERS_DEMO[Number(btn.dataset.trig)];
      if (!item) return;
      trigBtns.forEach((b) => { b.dataset.on = String(b === btn); });
      if (trigCode) trigCode.textContent = item.code;
      if (trigMeta) trigMeta.textContent = item.meta;
      if (trigExpanded) trigExpanded.textContent = item.text;
    });
  });

  // Voalle Auto-Router Simulator (blur(2px) seam mask)
  const flowBtns = [...document.querySelectorAll("[data-flow]")];
  const routeBox = document.querySelector("#route-box");
  const fGroup = document.querySelector("#flow-group");
  const fStatus = document.querySelector("#flow-status");
  const fDest = document.querySelector("#flow-dest");
  const fNote = document.querySelector("#flow-note");

  flowBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const fl = VOALLE_FLOWS[Number(btn.dataset.flow)];
      if (!fl) return;
      flowBtns.forEach((b) => { b.dataset.on = String(b === btn); });
      routeBox?.classList.add("is-switching");
      setTimeout(() => {
        if (fGroup) fGroup.textContent = fl.group;
        if (fStatus) fStatus.textContent = fl.status;
        if (fDest) fDest.textContent = fl.dest;
        if (fNote) fNote.textContent = fl.note;
        routeBox?.classList.remove("is-switching");
      }, 120);
    });
  });

  // /agen Shift Selector
  const agenBtns = [...document.querySelectorAll("[data-agen]")];
  const agenOut = document.querySelector("#agen-output");
  agenBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      agenBtns.forEach((b) => { b.dataset.on = String(b === btn); });
      if (agenOut) agenOut.textContent = `⌁ Texto inserido: Visita agendada para ${btn.dataset.agen}.`;
    });
  });
}

/* --------------------------------------------------------------------------
   2. 60fps Fluid Motion (Scroll Choreography, Spring Tilt, Spotlight, Magnetic)
   -------------------------------------------------------------------------- */
function initFluidMotion() {
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;

  // Scroll Choreography (fires once)
  const reveals = [...document.querySelectorAll("[data-reveal]")];
  if (reduced || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.setAttribute("data-visible", "true"));
  } else {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.setAttribute("data-visible", "true");
          io.unobserve(entry.target);
        }
      }
    }, { rootMargin: "0px 0px -50px 0px", threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  }

  if (reduced || !finePointer) return;

  // Spring 3D Tilt
  document.querySelectorAll("[data-spring-tilt]").forEach((el) => {
    const maxDeg = parseFloat(el.dataset.springTilt) || 5;
    let tx = 0, ty = 0, cx = 0, cy = 0, vx = 0, vy = 0, running = false;

    function step() {
      vx = (vx + (tx - cx) * 0.085) * 0.76;
      vy = (vy + (ty - cy) * 0.085) * 0.76;
      cx += vx;
      cy += vy;
      el.style.transform = `perspective(1100px) rotateX(${cx.toFixed(3)}deg) rotateY(${cy.toFixed(3)}deg)`;
      if (Math.abs(tx - cx) > 0.01 || Math.abs(ty - cy) > 0.01 || Math.abs(vx) > 0.01) {
        requestAnimationFrame(step);
      } else {
        running = false;
        if (tx === 0 && ty === 0) el.style.transform = "";
      }
    }

    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      ty = (((e.clientX - r.left) / r.width) * 2 - 1) * maxDeg;
      tx = -(((e.clientY - r.top) / r.height) * 2 - 1) * maxDeg;
      if (!running) { running = true; requestAnimationFrame(step); }
    });
    el.addEventListener("pointerleave", () => {
      tx = 0; ty = 0;
      if (!running) { running = true; requestAnimationFrame(step); }
    });
  });

  // Magnetic Buttons
  document.querySelectorAll("[data-magnetic]").forEach((btn) => {
    const strength = parseFloat(btn.dataset.magnetic) || 0.2;
    let tx = 0, ty = 0, cx = 0, cy = 0, vx = 0, vy = 0, running = false;

    function step() {
      vx = (vx + (tx - cx) * 0.14) * 0.72;
      vy = (vy + (ty - cy) * 0.14) * 0.72;
      cx += vx;
      cy += vy;
      btn.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05 || Math.abs(vx) > 0.05) {
        requestAnimationFrame(step);
      } else {
        running = false;
        if (tx === 0 && ty === 0) btn.style.transform = "";
      }
    }

    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      tx = (e.clientX - (r.left + r.width / 2)) * strength;
      ty = (e.clientY - (r.top + r.height / 2)) * strength;
      if (!running) { running = true; requestAnimationFrame(step); }
    });
    btn.addEventListener("pointerleave", () => {
      tx = 0; ty = 0;
      if (!running) { running = true; requestAnimationFrame(step); }
    });
  });

  // Specular Cursor Spotlight on Card Grids
  document.querySelectorAll("[data-spotlight-group]").forEach((grid) => {
    const cards = [...grid.querySelectorAll("[data-spotlight]")];
    let rafId = 0;
    let lastEvt = null;

    grid.addEventListener("pointermove", (e) => {
      lastEvt = e;
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        if (!lastEvt) return;
        for (const card of cards) {
          const r = card.getBoundingClientRect();
          const glow = card.querySelector(".spot-layer");
          if (glow) {
            glow.style.transform = `translate3d(${Math.round(lastEvt.clientX - r.left - 160)}px, ${Math.round(lastEvt.clientY - r.top - 160)}px, 0)`;
            glow.style.opacity = "1";
          }
        }
      });
    });

    grid.addEventListener("pointerleave", () => {
      for (const card of cards) {
        const glow = card.querySelector(".spot-layer");
        if (glow) glow.style.opacity = "0";
      }
    });
  });
}

/* --------------------------------------------------------------------------
   3. Official Cryptographic Download Engine (Ed25519 + SHA-256)
   -------------------------------------------------------------------------- */
function canonicalJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(",")}}`;
}

function decodeBase64(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function loadPublicKey() {
  return crypto.subtle.importKey("spki", decodeBase64(UPDATE_PUBLIC_KEY), { name: "Ed25519" }, false, ["verify"]);
}

function validateManifest(manifest) {
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) throw new Error("O manifesto publicado é inválido.");
  if (typeof manifest.version !== "string" || !/^\d+\.\d+\.\d+$/.test(manifest.version)) throw new Error("A versão publicada é inválida.");
  if (manifest.platform !== "win32-x64" || manifest.installer !== `FastEnter-Setup-v${manifest.version}.exe`) throw new Error("O pacote publicado não corresponde ao FastEnter para Windows x64.");
  if (!Number.isSafeInteger(manifest.size) || manifest.size < 1 || manifest.size > MAX_PACKAGE_SIZE) throw new Error("O tamanho do instalador publicado é inválido.");
  if (typeof manifest.sha256 !== "string" || !/^[a-f0-9]{64}$/i.test(manifest.sha256)) throw new Error("O checksum publicado é inválido.");
  if (typeof manifest.signature !== "string" || !/^[A-Za-z0-9+/]{86}==$/.test(manifest.signature) || decodeBase64(manifest.signature).length !== 64) throw new Error("A assinatura do instalador é inválida.");
  if (!Array.isArray(manifest.chunks) || manifest.chunks.length < 1 || manifest.chunks.length > 16) throw new Error("A lista de partes do instalador é inválida.");
  let totalSize = 0;
  for (const [index, chunk] of manifest.chunks.entries()) {
    if (!chunk || typeof chunk.path !== "string" || !/^[A-Za-z0-9._/-]+$/.test(chunk.path) || chunk.path.startsWith("/") || chunk.path.includes("\\") || chunk.path.split("/").some((part) => !part || part === "." || part === "..")) throw new Error("Um caminho de download publicado é inválido.");
    if (!chunk.path.startsWith(`${manifest.version}/`) || !chunk.path.endsWith(`.part${String(index + 1).padStart(3, "0")}`)) throw new Error("A ordem das partes do instalador é inválida.");
    if (!Number.isSafeInteger(chunk.size) || chunk.size < 1 || chunk.size > MAX_CHUNK_SIZE) throw new Error("O tamanho de uma parte publicada é inválido.");
    totalSize += chunk.size;
  }
  if (totalSize !== manifest.size) throw new Error("As partes não correspondem ao tamanho informado para o instalador.");
  return manifest;
}

async function readBounded(response, limit, label, combine = true) {
  if (!response.body) throw new Error(`${label}: resposta sem conteúdo.`);
  const reader = response.body.getReader();
  const parts = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) throw new Error(`${label}: o conteúdo excede o tamanho permitido.`);
      parts.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return { parts, size, bytes: combine ? new Uint8Array(await new Blob(parts).arrayBuffer()) : undefined };
}

async function verifyManifestSignature(manifest) {
  const { signature, ...unsigned } = manifest;
  const key = await loadPublicKey();
  return crypto.subtle.verify({ name: "Ed25519" }, key, decodeBase64(signature), encoder.encode(canonicalJson(unsigned)));
}

function setProgress(fraction) {
  if (progressBar) {
    progressBar.style.transform = `scaleX(${Math.max(0, Math.min(1, fraction)).toFixed(4)})`;
  }
}

function renderReleaseNotes(notes) {
  if (!notesList || !notes) return;
  const lines = notes
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^-\s*/, ""))
    .filter(Boolean);
  if (!lines.length) return;
  notesList.innerHTML = "";
  for (const line of lines) {
    const li = document.createElement("li");
    li.textContent = line;
    notesList.append(li);
  }
  notesList.hidden = false;
}

function setFailure(message) {
  currentManifest = undefined;
  versionLabel.textContent = "Windows 10 e 11 · x64";
  statusLabel.textContent = message;
  statusLabel.dataset.error = "true";
  button.disabled = true;
  button.textContent = "Download indisponível";
  if (!document.querySelector(".download-fallback")) {
    const fallback = document.createElement("a");
    fallback.href = "https://github.com/lucasqueirozmaisinternet-boop/FastEnter/releases";
    fallback.target = "_blank";
    fallback.rel = "noopener noreferrer";
    fallback.className = "download-fallback";
    fallback.textContent = "Ver versões e novidades no GitHub ↗";
    statusLabel.after(fallback);
  }
}

async function checkLatest() {
  try {
    if (!crypto?.subtle || !globalThis.isSecureContext) throw new Error("Abra esta página em HTTPS para validar o instalador com segurança.");
    const manifestUrl = new URL(`${UPDATE_BUCKET}/latest.json`);
    manifestUrl.searchParams.set("site", String(Date.now()));
    const response = await fetch(manifestUrl, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(20_000) });
    if (!response.ok) throw new Error(response.status === 404 ? "Uma nova versão ainda não foi publicada." : `A publicação respondeu com o erro ${response.status}.`);
    const { bytes } = await readBounded(response, 64 * 1024, "Manifesto");
    const manifest = validateManifest(JSON.parse(new TextDecoder().decode(bytes)));
    if (!await verifyManifestSignature(manifest)) throw new Error("A assinatura oficial não confere. O download foi bloqueado.");
    currentManifest = manifest;
    const mb = (manifest.size / 1024 / 1024).toFixed(0);
    versionLabel.textContent = `Versão ${manifest.version} · Windows x64 · ${mb} MB`;
    renderReleaseNotes(manifest.releaseNotes);
    statusLabel.dataset.error = "false";
    statusLabel.textContent = "Publicação oficial verificada e pronta para download.";
    button.innerHTML = `Baixar instalador (${mb} MB) <span aria-hidden="true">↓</span>`;
    button.disabled = false;
  } catch (error) {
    const message = error instanceof TypeError && !globalThis.isSecureContext
      ? "Abra esta página em HTTPS para validar o instalador com segurança."
      : (error?.message || "Não foi possível conferir a versão mais recente.");
    setFailure(message);
  }
}

async function downloadLatest() {
  if (!currentManifest || button.disabled) return;
  const manifest = currentManifest;
  button.disabled = true;
  button.textContent = "Verificando download…";
  statusLabel.dataset.error = "false";
  statusLabel.textContent = "Baixando partes do instalador…";
  setProgress(0);
  const parts = [];
  let total = 0;
  try {
    for (const [index, chunk] of manifest.chunks.entries()) {
      statusLabel.textContent = `Baixando parte ${index + 1} de ${manifest.chunks.length}…`;
      const path = chunk.path.split("/").map(encodeURIComponent).join("/");
      const url = new URL(`${UPDATE_BUCKET}/${path}`);
      if (url.origin !== new URL(UPDATE_BUCKET).origin) throw new Error("A origem do instalador não é permitida.");
      const response = await fetch(url, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(180_000) });
      if (!response.ok) throw new Error(`Não foi possível baixar a parte ${index + 1}.`);
      const bytes = await readBounded(response, chunk.size, `Parte ${index + 1}`, false);
      if (bytes.size !== chunk.size) throw new Error(`A parte ${index + 1} tem um tamanho diferente do esperado.`);
      parts.push(...bytes.parts);
      total += bytes.size;
      setProgress((total / manifest.size) * 0.85);
    }
    if (total !== manifest.size) throw new Error("O tamanho total do instalador está incorreto.");
    statusLabel.textContent = "Conferindo SHA-256 do instalador…";
    const installer = new Blob(parts, { type: "application/vnd.microsoft.portable-executable" });
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", await installer.arrayBuffer()));
    const sha256 = [...digest].map((value) => value.toString(16).padStart(2, "0")).join("");
    if (sha256 !== manifest.sha256.toLowerCase()) throw new Error("O SHA-256 não confere. O download foi bloqueado.");
    const objectUrl = URL.createObjectURL(installer);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = manifest.installer;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    setProgress(1);
    statusLabel.textContent = "Download verificado. Confira o arquivo e siga as etapas do instalador.";
    button.innerHTML = 'Baixar novamente <span aria-hidden="true">↓</span>';
  } catch (error) {
    statusLabel.dataset.error = "true";
    statusLabel.textContent = error?.message || "O download falhou e não foi liberado.";
    button.innerHTML = 'Tentar novamente <span aria-hidden="true">↻</span>';
  } finally {
    button.disabled = false;
  }
}

initInteractiveBento();
initFluidMotion();
button.addEventListener("click", downloadLatest);
void checkLatest();
