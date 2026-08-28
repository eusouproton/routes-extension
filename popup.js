const lista = document.getElementById("lista");
const novoLinkInput = document.getElementById("novoLink");
const addBtn = document.getElementById("addBtn");
const openAllBtn = document.getElementById("openAllBtn");
const statusDiv = document.getElementById("status");
const languageSelect = document.getElementById("languageSelect");

const translations = {
  "pt-BR": { title: "ROTAS", subtitle: "seus acessos rápidos", placeholder: "dominio.com", open: "Abrir rotas", empty: "Nenhuma rota adicionada", added: "Rota adicionada", invalid: "Digite uma URL válida", duplicate: "Essa rota já existe", none: "Nenhuma rota cadastrada", active: "Tudo já está aberto", newRoutes: n => `${n} nova(s) rota(s) aberta(s)`, add: "Adicionar", language: "Idioma" },
  en: { title: "ROUTES", subtitle: "your quick access", placeholder: "domain.com", open: "Open routes", empty: "No routes added", added: "Route added", invalid: "Enter a valid URL", duplicate: "This route already exists", none: "No routes saved", active: "Everything is already open", newRoutes: n => `${n} new route(s) opened`, add: "Add", language: "Language" },
  es: { title: "RUTAS", subtitle: "tus accesos rápidos", placeholder: "dominio.com", open: "Abrir rutas", empty: "No hay rutas añadidas", added: "Ruta añadida", invalid: "Introduce una URL válida", duplicate: "Esta ruta ya existe", none: "No hay rutas guardadas", active: "Todo ya está abierto", newRoutes: n => `${n} nueva(s) ruta(s) abierta(s)`, add: "Añadir", language: "Idioma" }
};

let currentLanguage = "pt-BR";

function t(key, ...args) {
  const value = translations[currentLanguage][key] ?? translations["pt-BR"][key];
  return typeof value === "function" ? value(...args) : value;
}

function aplicarIdioma() {
  document.documentElement.lang = currentLanguage;
  document.getElementById("title").textContent = t("title");
  document.getElementById("subtitle").textContent = t("subtitle");
  novoLinkInput.placeholder = t("placeholder");
  openAllBtn.textContent = t("open");
  addBtn.setAttribute("aria-label", t("add"));
  languageSelect.setAttribute("aria-label", t("language"));
  carregarLinks();
}

function carregarIdioma() {
  chrome.storage.local.get({ language: "pt-BR" }, ({ language }) => {
    currentLanguage = translations[language] ? language : "pt-BR";
    languageSelect.value = currentLanguage;
    aplicarIdioma();
  });
}

function carregarLinks() {
  chrome.storage.local.get({ links: [] }, ({ links }) => renderizarLista(links));
}

function formatarNomeApp(url) {
  try {
    const dominio = new URL(url).hostname.replace("www.", "").toLowerCase();
    if (dominio.includes("grok")) return "Grok";
    if (dominio.includes("chatgpt") || dominio.includes("openai")) return "ChatGPT";
    if (dominio.includes("gemini") || dominio.includes("google")) return "Gemini";
    if (dominio.includes("roblox")) return "Roblox";
    if (dominio.includes("youtube")) return "YouTube";
    if (dominio.includes("github")) return "GitHub";
    if (dominio.includes("discord")) return "Discord";
    return dominio.split(".")[0].charAt(0).toUpperCase() + dominio.split(".")[0].slice(1);
  } catch {
    return url;
  }
}

function renderizarLista(links) {
  lista.innerHTML = "";
  if (!links?.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = t("empty");
    lista.appendChild(empty);
    return;
  }

  links.forEach((url, index) => {
    const div = document.createElement("div");
    div.className = "item";
    const texto = document.createElement("div");
    texto.className = "texto";
    const favicon = document.createElement("img");
    favicon.className = "favicon";
    favicon.alt = "";
    try { favicon.src = `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=32`; } catch { favicon.style.display = "none"; }
    const span = document.createElement("span");
    span.textContent = formatarNomeApp(url);
    texto.append(favicon, span);
    const btn = document.createElement("button");
    btn.textContent = "×";
    btn.setAttribute("aria-label", `Remover ${formatarNomeApp(url)}`);
    btn.onclick = () => removerLink(index);
    div.append(texto, btn);
    lista.appendChild(div);
  });
}

function removerLink(index) {
  chrome.storage.local.get({ links: [] }, ({ links }) => {
    links.splice(index, 1);
    chrome.storage.local.set({ links }, carregarLinks);
  });
}

function mostrarStatus(texto) {
  statusDiv.textContent = texto;
  statusDiv.classList.add("show");
  clearTimeout(mostrarStatus.timer);
  mostrarStatus.timer = setTimeout(() => statusDiv.classList.remove("show"), 2000);
}

function normalizarUrl(valor) {
  const raw = valor.trim();
  if (!raw) return null;
  const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes(".")) return null;
    parsed.hash = "";
    return parsed.href.replace(/\/$/, "");
  } catch {
    return null;
  }
}

function urlsEquivalentes(urlA, urlB) {
  const a = normalizarUrl(urlA);
  const b = normalizarUrl(urlB);
  if (!a || !b) return false;

  try {
    const parsedA = new URL(a);
    const parsedB = new URL(b);

    const hostA = parsedA.hostname.replace(/^www\./i, "").toLowerCase();
    const hostB = parsedB.hostname.replace(/^www\./i, "").toLowerCase();
    const pathA = parsedA.pathname.replace(/\/$/, "") || "/";
    const pathB = parsedB.pathname.replace(/\/$/, "") || "/";

    return hostA === hostB &&
      pathA === pathB &&
      parsedA.search === parsedB.search;
  } catch {
    return a === b;
  }
}

function adicionarLink() {
  const url = normalizarUrl(novoLinkInput.value);
  if (!url) return mostrarStatus(t("invalid"));
  chrome.storage.local.get({ links: [] }, ({ links }) => {
    const existe = links.some(link => normalizarUrl(link) === url);
    if (existe) return mostrarStatus(t("duplicate"));
    links.push(url);
    chrome.storage.local.set({ links }, () => {
      novoLinkInput.value = "";
      carregarLinks();
      mostrarStatus(t("added"));
    });
  });
}

addBtn.addEventListener("click", adicionarLink);
novoLinkInput.addEventListener("keydown", event => { if (event.key === "Enter") adicionarLink(); });
languageSelect.addEventListener("change", () => {
  currentLanguage = languageSelect.value;
  chrome.storage.local.set({ language: currentLanguage }, aplicarIdioma);
});

openAllBtn.addEventListener("click", () => {
  chrome.storage.local.get({ links: [] }, ({ links }) => {
    if (!links.length) return mostrarStatus(t("none"));

    openAllBtn.disabled = true;

    chrome.tabs.query({}, abas => {
      let abertos = 0;

      links.forEach(url => {
        const jaAberta = abas.some(aba => aba.url && urlsEquivalentes(aba.url, url));

        if (!jaAberta) {
          chrome.tabs.create({ url, active: false });
          abas.push({ url });
          abertos++;
        }
      });

      openAllBtn.disabled = false;
      mostrarStatus(abertos ? t("newRoutes", abertos) : t("active"));
    });
  });
});

carregarIdioma();
