const lista = document.getElementById("lista");
const novoLink = document.getElementById("novoLink");
const addBtn = document.getElementById("addBtn");
const openAllBtn = document.getElementById("openAllBtn");
const status = document.getElementById("status");

const settingsBtn = document.getElementById("settingsBtn");
const settings = document.getElementById("settings");
const language = document.getElementById("language");
const accentColor = document.getElementById("accentColor");
const animationsToggle = document.getElementById("animationsToggle");
const backgroundUrl = document.getElementById("backgroundUrl");

const title = document.getElementById("title");
const subtitle = document.getElementById("subtitle");

const themeButtons = document.querySelectorAll("[data-theme]");
const backgroundButtons = document.querySelectorAll("[data-background]");


/* =========================================================
   IDIOMAS
   ========================================================= */

const translations = {
    "pt-BR": {
        title: "ROTAS",
        subtitle: "seus acessos rápidos",
        appearance: "APARÊNCIA",
        theme: "Tema",
        background: "Background",
        accent: "Cor de destaque",
        animations: "Animações",
        none: "Nenhum",
        gradient: "Gradiente",
        animated: "Animado",
        aurora: "Aurora",
        grid: "Grid",
        image: "Imagem",
        dark: "Escuro",
        black: "Preto",
        light: "Claro",
        imagePlaceholder: "URL da imagem...",
        linkPlaceholder: "dominio.com",
        execute: "Executar rotas",
        empty: "Nenhuma rota salva",
        added: "Rota adicionada",
        removed: "Rota removida",
        opened: "Rotas abertas"
    },

    "en-US": {
        title: "ROUTES",
        subtitle: "your quick access",
        appearance: "APPEARANCE",
        theme: "Theme",
        background: "Background",
        accent: "Accent color",
        animations: "Animations",
        none: "None",
        gradient: "Gradient",
        animated: "Animated",
        aurora: "Aurora",
        grid: "Grid",
        image: "Image",
        dark: "Dark",
        black: "Black",
        light: "Light",
        imagePlaceholder: "Image URL...",
        linkPlaceholder: "domain.com",
        execute: "Run routes",
        empty: "No saved routes",
        added: "Route added",
        removed: "Route removed",
        opened: "Routes opened"
    },

    "es-ES": {
        title: "RUTAS",
        subtitle: "tus accesos rápidos",
        appearance: "APARIENCIA",
        theme: "Tema",
        background: "Fondo",
        accent: "Color de acento",
        animations: "Animaciones",
        none: "Ninguno",
        gradient: "Degradado",
        animated: "Animado",
        aurora: "Aurora",
        grid: "Cuadrícula",
        image: "Imagen",
        dark: "Oscuro",
        black: "Negro",
        light: "Claro",
        imagePlaceholder: "URL de imagen...",
        linkPlaceholder: "dominio.com",
        execute: "Ejecutar rutas",
        empty: "No hay rutas guardadas",
        added: "Ruta agregada",
        removed: "Ruta eliminada",
        opened: "Rutas abiertas"
    }
};

let currentLanguage = "pt-BR";
let routes = [];


/* =========================================================
   STATUS
   ========================================================= */

let statusTimeout;

function showStatus(message) {
    clearTimeout(statusTimeout);

    status.textContent = message;
    status.classList.add("show");

    statusTimeout = setTimeout(() => {
        status.classList.remove("show");
    }, 2000);
}


/* =========================================================
   URL
   ========================================================= */

function normalizeUrl(value) {
    let url = value.trim();

    if (!url) return null;

    if (!/^https?:\/\//i.test(url)) {
        url = `https://${url}`;
    }

    try {
        const parsed = new URL(url);

        if (!parsed.hostname.includes(".")) {
            return null;
        }

        return parsed.href;
    } catch {
        return null;
    }
}

function getDomain(url) {
    try {
        return new URL(url).hostname.replace(/^www\./, "");
    } catch {
        return url;
    }
}


/* =========================================================
   ROTAS / STORAGE
   ========================================================= */

async function loadRoutes() {
    const data = await chrome.storage.local.get({
        routes: []
    });

    routes = Array.isArray(data.routes)
        ? data.routes
        : [];

    renderRoutes();
}

async function saveRoutes() {
    await chrome.storage.local.set({
        routes
    });
}


/* =========================================================
   RENDER
   ========================================================= */

function renderRoutes() {
    lista.innerHTML = "";

    if (!routes.length) {
        const empty = document.createElement("div");
        empty.className = "empty";
        empty.textContent = translations[currentLanguage].empty;

        lista.appendChild(empty);
        return;
    }

    routes.forEach((route, index) => {
        const item = document.createElement("div");
        item.className = "item";
        item.style.animationDelay = `${Math.min(index * 0.04, 0.3)}s`;

        const text = document.createElement("div");
        text.className = "texto";

        const favicon = document.createElement("img");
        favicon.className = "favicon";

        try {
            const domain = new URL(route).hostname;

            favicon.src =
                `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`;
        } catch {
            favicon.style.display = "none";
        }

        favicon.onerror = () => {
            favicon.style.display = "none";
        };

        const info = document.createElement("div");
        info.className = "item-info";

        const name = document.createElement("div");
        name.className = "item-nome";
        name.textContent = getDomain(route);

        const domain = document.createElement("div");
        domain.className = "item-dominio";
        domain.textContent = route;

        info.append(name, domain);
        text.append(favicon, info);

        const removeBtn = document.createElement("button");
        removeBtn.className = "remove-btn";
        removeBtn.textContent = "×";
        removeBtn.title = "Remover";

        removeBtn.addEventListener("click", async (event) => {
            event.stopPropagation();

            item.classList.add("removing");

            setTimeout(async () => {
                routes.splice(index, 1);

                await saveRoutes();
                renderRoutes();

                showStatus(
                    translations[currentLanguage].removed
                );
            }, 150);
        });

        item.addEventListener("click", () => {
            chrome.tabs.create({
                url: route
            });
        });

        item.append(text, removeBtn);
        lista.appendChild(item);
    });
}


/* =========================================================
   ADICIONAR ROTA
   ========================================================= */

async function addRoute() {
    const url = normalizeUrl(novoLink.value);

    if (!url) {
        novoLink.focus();
        novoLink.animate(
            [
                { transform: "translateX(0)" },
                { transform: "translateX(-5px)" },
                { transform: "translateX(5px)" },
                { transform: "translateX(0)" }
            ],
            {
                duration: 180
            }
        );

        return;
    }

    const alreadyExists = routes.some(
        route => route.toLowerCase() === url.toLowerCase()
    );

    if (alreadyExists) {
        novoLink.select();
        return;
    }

    routes.push(url);

    await saveRoutes();

    novoLink.value = "";

    renderRoutes();

    showStatus(
        translations[currentLanguage].added
    );
}

addBtn.addEventListener("click", addRoute);

novoLink.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        addRoute();
    }
});


/* =========================================================
   ABRIR TODAS
   Evita abrir páginas cujo domínio base já está aberto
   ========================================================= */

function urlsAreEquivalent(url1, url2) {
    try {
        const a = new URL(url1);
        const b = new URL(url2);

        // Pega o hostname limpo de ambas (ex: chatgpt.com, removendo www)
        const hostA = a.hostname.replace(/^www\./, "").toLowerCase();
        const hostB = b.hostname.replace(/^www\./, "").toLowerCase();

        // Detecta pelo domínio base (independente de mudar o chat, subpáginas ou rotas internas)
        return hostA === hostB || hostA.endsWith("." + hostB) || hostB.endsWith("." + hostA);
    } catch {
        return url1 === url2;
    }
}

openAllBtn.addEventListener("click", async () => {
    if (!routes.length) return;

    openAllBtn.classList.add("running");
    openAllBtn.disabled = true;

    try {
        // Pega todas as abas abertas em todas as janelas
        const tabs = await chrome.tabs.query({});

        let opened = 0;
        let existing = 0;

        for (const route of routes) {
            // Verifica se o domínio dessa rota já está aberto em alguma aba
            const existingTab = tabs.find(tab =>
                tab.url && urlsAreEquivalent(tab.url, route)
            );

            if (existingTab) {
                existing++;
                continue;
            }

            // Só abre se não existir nenhuma aba com o mesmo domínio base
            await chrome.tabs.create({
                url: route,
                active: false
            });

            opened++;
        }

        const t = translations[currentLanguage];

        if (opened === 0 && existing > 0) {
            showStatus(
                currentLanguage === "pt-BR"
                    ? "Todas as rotas já estão abertas"
                    : currentLanguage === "es-ES"
                        ? "Todas las rutas ya están abiertas"
                        : "All routes are already open"
            );
        } else if (existing > 0) {
            showStatus(
                currentLanguage === "pt-BR"
                    ? `${opened} rota(s) aberta(s), ${existing} já estava(m) aberta(s)`
                    : `${opened} opened, ${existing} already open`
            );
        } else {
            showStatus(t.opened);
        }

    } catch (error) {
        console.error("Erro ao verificar abas:", error);

        showStatus(
            currentLanguage === "pt-BR"
                ? "Erro ao verificar as abas abertas"
                : "Error checking open tabs"
        );
    } finally {
        openAllBtn.classList.remove("running");
        openAllBtn.disabled = false;
    }
});


/* =========================================================
   CONFIGURAÇÕES
   ========================================================= */

settingsBtn.addEventListener("click", () => {
    settings.classList.toggle("show");
});


/* =========================================================
   TEMA
   ========================================================= */

function applyTheme(theme) {
    const themes = [
        "theme-dark",
        "theme-black",
        "theme-light"
    ];

    document.body.classList.remove(...themes);
    document.body.classList.add(`theme-${theme}`);

    themeButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.theme === theme
        );
    });
}

themeButtons.forEach(button => {
    button.addEventListener("click", async () => {
        const theme = button.dataset.theme;

        applyTheme(theme);

        await chrome.storage.local.set({
            theme
        });
    });
});


/* =========================================================
   BACKGROUND
   ========================================================= */

function applyBackground(type, url = "") {
    const backgrounds = [
        "background-none",
        "background-gradient",
        "background-animated-gradient",
        "background-aurora",
        "background-grid",
        "background-custom"
    ];

    document.body.classList.remove(...backgrounds);

    const backgroundClasses = {
        none: "background-none",
        gradient: "background-gradient",
        "animated-gradient": "background-animated-gradient",
        aurora: "background-aurora",
        grid: "background-grid",
        custom: "background-custom"
    };

    document.body.classList.add(
        backgroundClasses[type] || "background-none"
    );

    backgroundButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.background === type
        );
    });

    if (type === "custom" && url) {
        document.body.style.setProperty(
            "--custom-background",
            `url("${url.replace(/"/g, '\\"')}")`
        );
    } else {
        document.body.style.removeProperty(
            "--custom-background"
        );
    }
}

backgroundButtons.forEach(button => {
    button.addEventListener("click", async () => {
        const background = button.dataset.background;

        let customUrl = backgroundUrl.value.trim();

        if (
            background === "custom" &&
            !customUrl
        ) {
            backgroundUrl.focus();
            return;
        }

        applyBackground(
            background,
            customUrl
        );

        await chrome.storage.local.set({
            background,
            backgroundUrl: customUrl
        });
    });
});

backgroundUrl.addEventListener("change", async () => {
    const url = backgroundUrl.value.trim();

    if (!url) return;

    applyBackground("custom", url);

    await chrome.storage.local.set({
        background: "custom",
        backgroundUrl: url
    });
});

backgroundUrl.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        backgroundUrl.blur();
    }
});


/* =========================================================
   COR DE DESTAQUE
   ========================================================= */

function applyAccent(color) {
    document.documentElement.style.setProperty(
        "--accent",
        color
    );

    document.documentElement.style.setProperty(
        "--accent-text",
        getContrastColor(color)
    );

    accentColor.value = color;
}

function getContrastColor(hex) {
    const clean = hex.replace("#", "");

    const r = parseInt(clean.substring(0, 2), 16);
    const g = parseInt(clean.substring(2, 4), 16);
    const b = parseInt(clean.substring(4, 6), 16);

    const brightness =
        (r * 299 + g * 587 + b * 114) / 1000;

    return brightness > 155
        ? "#000000"
        : "#ffffff";
}

accentColor.addEventListener("input", async () => {
    const color = accentColor.value;

    applyAccent(color);

    await chrome.storage.local.set({
        accentColor: color
    });
});


/* =========================================================
   ANIMAÇÕES
   ========================================================= */

function applyAnimations(enabled) {
    document.body.classList.toggle(
        "no-animations",
        !enabled
    );

    animationsToggle.checked = enabled;
}

animationsToggle.addEventListener("change", async () => {
    const enabled = animationsToggle.checked;

    applyAnimations(enabled);

    await chrome.storage.local.set({
        animations: enabled
    });
});


/* =========================================================
   TRADUÇÃO
   ========================================================= */

function applyLanguage(lang) {
    currentLanguage = translations[lang]
        ? lang
        : "pt-BR";

    const t = translations[currentLanguage];

    language.value = currentLanguage;

    title.textContent = t.title;
    subtitle.textContent = t.subtitle;

    const settingsTitle =
        document.querySelector(".settings-title");

    if (settingsTitle) {
        settingsTitle.textContent = t.appearance;
    }

    const labels =
        document.querySelectorAll(".setting-label");

    if (labels[0]) labels[0].textContent = t.theme;
    if (labels[1]) labels[1].textContent = t.background;
    if (labels[2]) labels[2].textContent = t.accent;
    if (labels[3]) labels[3].textContent = t.animations;

    const themeTexts = {
        dark: t.dark,
        black: t.black,
        light: t.light
    };

    themeButtons.forEach(button => {
        button.textContent =
            themeTexts[button.dataset.theme] ||
            button.textContent;
    });

    const backgroundTexts = {
        none: t.none,
        gradient: t.gradient,
        "animated-gradient": t.animated,
        aurora: t.aurora,
        grid: t.grid,
        custom: t.image
    };

    backgroundButtons.forEach(button => {
        button.textContent =
            backgroundTexts[button.dataset.background] ||
            button.textContent;
    });

    backgroundUrl.placeholder =
        t.imagePlaceholder;

    novoLink.placeholder =
        t.linkPlaceholder;

    openAllBtn.textContent =
        t.execute;

    renderRoutes();
}

language.addEventListener("change", async () => {
    const lang = language.value;

    applyLanguage(lang);

    await chrome.storage.local.set({
        language: lang
    });
});


/* =========================================================
   INICIALIZAÇÃO
   ========================================================= */

async function init() {
    const data = await chrome.storage.local.get({
        routes: [],
        theme: "black",
        background: "none",
        backgroundUrl: "",
        accentColor: "#ffffff",
        animations: true,
        language: "pt-BR"
    });

    routes = Array.isArray(data.routes)
        ? data.routes
        : [];

    backgroundUrl.value =
        data.backgroundUrl || "";

    applyTheme(data.theme);
    applyAccent(data.accentColor);
    applyAnimations(data.animations);

    applyBackground(
        data.background,
        data.backgroundUrl
    );

    applyLanguage(data.language);

    renderRoutes();
}

init();