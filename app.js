const ANO = 2027;

const MESES_NOMES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

const MESES_CURTOS = [
  "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
  "Jul", "Ago", "Set", "Out", "Nov", "Dez"
];

const state = {
  eventos: [],
  mes: "todos", // "todos" ou "01".."12"
  categoria: "Todas",
  busca: ""
};

function dataUTC(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function diasNoPeriodo(inicio, fim) {
  return Math.round((dataUTC(fim) - dataUTC(inicio)) / 86400000) + 1;
}

function textoDuracao(inicio, fim) {
  const dias = diasNoPeriodo(inicio, fim);
  if (dias >= 20) return "Evento de longa duração";
  return dias === 1 ? "1 dia de evento" : `${dias} dias de evento`;
}

function formatarDataExtenso(inicio, fim) {
  const [y1, m1, d1] = inicio.split("-").map(Number);
  const [y2, m2, d2] = fim.split("-").map(Number);
  const nomeM1 = MESES_NOMES[m1 - 1].toLowerCase();
  const nomeM2 = MESES_NOMES[m2 - 1].toLowerCase();

  if (inicio === fim) return `${d1} de ${nomeM1}`;
  if (y1 === y2 && m1 === m2) {
    if (d2 - d1 === 1) return `${d1} e ${d2} de ${nomeM1}`;
    return `${d1} a ${d2} de ${nomeM1}`;
  }
  return `${d1} de ${nomeM1} a ${d2} de ${nomeM2}`;
}

function themeClass(categoria) {
  const mapa = {
    "Automobilismo": "theme-auto",
    "Festival / Show": "theme-festival",
    "Locação / Pista": "theme-locacao",
    "Track Day / Evento": "theme-track",
    "Festival": "theme-tematico",
    "Feriado": "theme-feriado"
  };
  return mapa[categoria] || "theme-auto";
}

function eventoNoMes(ev, mesStr) {
  if (mesStr === "todos") return true;
  const inicioMes = `${ANO}-${mesStr}-01`;
  const ultimoDia = new Date(Date.UTC(ANO, Number(mesStr), 0)).getUTCDate();
  const fimMes = `${ANO}-${mesStr}-${String(ultimoDia).padStart(2, "0")}`;
  return ev.inicio <= fimMes && ev.fim >= inicioMes;
}

function filtrarEventos() {
  const termo = state.busca.trim().toLowerCase();
  return state.eventos
    .filter((ev) => {
      const okCat = state.categoria === "Todas" || ev.categoria === state.categoria;
      const okMes = eventoNoMes(ev, state.mes);
      const okBusca =
        !termo ||
        ev.titulo.toLowerCase().includes(termo) ||
        ev.categoria.toLowerCase().includes(termo);
      return okCat && okMes && okBusca;
    })
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
}

function abrirModal(ev) {
  const modal = document.getElementById("eventModal");
  const card = document.getElementById("modalCard");
  const chip = document.getElementById("modalChip");
  const title = document.getElementById("modalTitle");
  const dates = document.getElementById("modalDates");
  const duration = document.getElementById("modalDuration");

  card.className = `modal-card ${themeClass(ev.categoria)}`;
  chip.textContent = ev.categoria;
  title.textContent = ev.titulo;
  dates.textContent = `Período: ${formatarDataExtenso(ev.inicio, ev.fim)}`;
  duration.textContent = `Duração: ${diasNoPeriodo(ev.inicio, ev.fim)} dia(s)`;

  modal.classList.remove("hidden");
}

function fecharModal() {
  document.getElementById("eventModal")?.classList.add("hidden");
}

function renderMonthButtons() {
  const list = document.getElementById("monthList");
  if (!list) return;
  list.innerHTML = "";

  const btnTodos = document.createElement("button");
  btnTodos.type = "button";
  btnTodos.className = `month-btn wide${state.mes === "todos" ? " active" : ""}`;
  btnTodos.textContent = "Todos os meses";
  btnTodos.addEventListener("click", () => {
    state.mes = "todos";
    render();
  });
  list.appendChild(btnTodos);

  MESES_CURTOS.forEach((nome, idx) => {
    const mesStr = String(idx + 1).padStart(2, "0");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `month-btn${state.mes === mesStr ? " active" : ""}`;
    btn.textContent = nome;
    btn.addEventListener("click", () => {
      state.mes = mesStr;
      render();
    });
    list.appendChild(btn);
  });
}

function render() {
  renderMonthButtons();

  const grid = document.getElementById("cardsGrid");
  const pageTitle = document.getElementById("pageTitle");
  const monthPill = document.getElementById("currentMonthPill");
  const statusText = document.getElementById("statusText");

  const lista = filtrarEventos();

  if (state.mes === "todos") {
    pageTitle.textContent = "Todos os eventos de 2027";
    monthPill.textContent = "Ano todo";
  } else {
    const nomeMes = MESES_NOMES[Number(state.mes) - 1];
    pageTitle.textContent = `${nomeMes} de ${ANO}`;
    monthPill.textContent = `${nomeMes}`;
  }

  statusText.textContent = `${lista.length} evento(s) encontrado(s)`;
  grid.innerHTML = "";

  if (!lista.length) {
    const vazio = document.createElement("div");
    vazio.className = "empty-state";
    vazio.textContent = "Nenhum evento encontrado para os filtros selecionados.";
    grid.appendChild(vazio);
    return;
  }

  lista.forEach((ev) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `flashcard ${themeClass(ev.categoria)}`;

    const chip = document.createElement("span");
    chip.className = "flash-chip";
    chip.textContent = ev.categoria;

    const title = document.createElement("h2");
    title.className = "flash-title";
    title.textContent = ev.titulo;

    const date = document.createElement("p");
    date.className = "flash-date";
    date.textContent = formatarDataExtenso(ev.inicio, ev.fim);

    const dur = document.createElement("p");
    dur.className = "flash-duration";
    dur.textContent = textoDuracao(ev.inicio, ev.fim);

    card.append(chip, title, date, dur);
    card.addEventListener("click", () => abrirModal(ev));
    grid.appendChild(card);
  });
}

function setupListeners() {
  document.getElementById("toggleSidebar")?.addEventListener("click", () => {
    document.getElementById("sidebar")?.classList.toggle("collapsed");
  });

  document.getElementById("searchInput")?.addEventListener("input", (e) => {
    state.busca = e.target.value;
    render();
  });

  document.getElementById("prevMonth")?.addEventListener("click", () => {
    if (state.mes === "todos") state.mes = "12";
    else {
      const n = Number(state.mes) - 1;
      state.mes = n < 1 ? "todos" : String(n).padStart(2, "0");
    }
    render();
  });

  document.getElementById("nextMonth")?.addEventListener("click", () => {
    if (state.mes === "todos") state.mes = "01";
    else {
      const n = Number(state.mes) + 1;
      state.mes = n > 12 ? "todos" : String(n).padStart(2, "0");
    }
    render();
  });

  document.querySelectorAll(".cat-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.categoria = btn.dataset.cat;
      render();
    });
  });

  document.getElementById("closeModal")?.addEventListener("click", fecharModal);
  document.getElementById("modalBackdrop")?.addEventListener("click", fecharModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fecharModal();
  });
}

async function init() {
  setupListeners();
  try {
    const resp = await fetch("data/eventos-2027.json");
    if (!resp.ok) throw new Error("Falha ao carregar JSON");
    const dados = await resp.json();
    state.eventos = (dados.eventos || []).filter(
      (ev) => ev.titulo && ev.categoria && ev.inicio && ev.fim
    );
    render();
  } catch (err) {
    console.error(err);
    document.getElementById("statusText").textContent =
      "Erro ao carregar data/eventos-2027.json.";
  }
}

init();
