/* ==========================================================================
   FastEnter Prism — Official Download Verifier + 60fps Fluid Motion Engine
   ========================================================================== */

const RELEASES_REPO = "lucasqueirozmaisinternet-boop/FastEnter-Releases";
const LATEST_RELEASE_API = `https://api.github.com/repos/${RELEASES_REPO}/releases/latest`;
const ALLOWED_DOWNLOAD_PREFIX = `https://github.com/${RELEASES_REPO}/releases/download/`;
const MAX_PACKAGE_SIZE = 512 * 1024 * 1024;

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
   3. Official GitHub Releases Download Engine (FastEnter-Releases)
   -------------------------------------------------------------------------- */
function validateRelease(release) {
  if (!release || typeof release !== "object" || Array.isArray(release)) throw new Error("A publicação oficial é inválida.");
  const tag = typeof release.tag_name === "string" ? release.tag_name.trim() : "";
  const match = tag.match(/^v(\d+\.\d+\.\d+)$/);
  if (!match) throw new Error("A versão publicada é inválida.");
  const version = match[1];
  const expectedInstaller = `FastEnter-Setup-v${version}.exe`;
  const assets = Array.isArray(release.assets) ? release.assets : [];
  const installerAsset = assets.find((asset) => asset?.name === expectedInstaller);
  if (!installerAsset) throw new Error("O instalador para Windows x64 ainda não foi anexado a esta versão.");
  if (!Number.isSafeInteger(installerAsset.size) || installerAsset.size < 1 || installerAsset.size > MAX_PACKAGE_SIZE) {
    throw new Error("O tamanho do instalador publicado é inválido.");
  }
  const downloadUrl = typeof installerAsset.browser_download_url === "string" ? installerAsset.browser_download_url : "";
  if (!downloadUrl.startsWith(ALLOWED_DOWNLOAD_PREFIX)) throw new Error("A origem do instalador não é permitida.");
  const digestRaw = typeof installerAsset.digest === "string" ? installerAsset.digest : "";
  const sha256 = digestRaw.startsWith("sha256:") ? digestRaw.slice(7).toLowerCase() : "";
  return {
    version,
    installer: expectedInstaller,
    size: installerAsset.size,
    downloadUrl,
    sha256: /^[a-f0-9]{64}$/.test(sha256) ? sha256 : "",
    releaseNotes: typeof release.body === "string" ? release.body : "",
  };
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
    .map((line) => line.trim().replace(/^#{1,6}\s*/, "").replace(/^[-*]\s*/, "").replace(/\*\*/g, ""))
    .filter((line) => line && !/^novidades da vers[aã]o\b/i.test(line));
  if (!lines.length) return;
  notesList.innerHTML = "";
  for (const line of lines.slice(0, 8)) {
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
    fallback.href = `https://github.com/${RELEASES_REPO}/releases/latest`;
    fallback.target = "_blank";
    fallback.rel = "noopener noreferrer";
    fallback.className = "download-fallback";
    fallback.textContent = "Baixar diretamente pelo GitHub Releases ↗";
    statusLabel.after(fallback);
  }
}

async function checkLatest() {
  try {
    const response = await fetch(LATEST_RELEASE_API, {
      cache: "no-store",
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error(response.status === 404 ? "Uma nova versão ainda não foi publicada." : `A publicação respondeu com o erro ${response.status}.`);
    const manifest = validateRelease(await response.json());
    currentManifest = manifest;
    const mb = (manifest.size / 1024 / 1024).toFixed(0);
    versionLabel.textContent = `Versão ${manifest.version} · Windows x64 · ${mb} MB`;
    renderReleaseNotes(manifest.releaseNotes);
    statusLabel.dataset.error = "false";
    statusLabel.textContent = manifest.sha256
      ? `Publicação oficial verificada (SHA-256 ${manifest.sha256.slice(0, 12)}…) e pronta para download.`
      : "Publicação oficial verificada e pronta para download.";
    button.innerHTML = `Baixar instalador v${manifest.version} (${mb} MB) <span aria-hidden="true">↓</span>`;
    button.disabled = false;
  } catch (error) {
    setFailure(error?.message || "Não foi possível conferir a versão mais recente.");
  }
}

function downloadLatest() {
  if (!currentManifest || button.disabled) return;
  const manifest = currentManifest;
  button.disabled = true;
  statusLabel.dataset.error = "false";
  statusLabel.textContent = `Iniciando download de ${manifest.installer}…`;
  setProgress(1);
  const link = document.createElement("a");
  link.href = manifest.downloadUrl;
  link.download = manifest.installer;
  link.rel = "noopener noreferrer";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => {
    statusLabel.textContent = "Download iniciado pelo navegador. Execute o instalador assim que concluir.";
    button.innerHTML = `Baixar novamente v${manifest.version} <span aria-hidden="true">↓</span>`;
    button.disabled = false;
  }, 800);
}

initInteractiveBento();
initFluidMotion();
button.addEventListener("click", downloadLatest);
void checkLatest();
