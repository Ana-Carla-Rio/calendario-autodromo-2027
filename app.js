const ANO = 2027;

const MESES_FULL = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

const MESES_CURTOS = [
  "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
  "Jul", "Ago", "Set", "Out", "Nov", "Dez"
];

const state = {
  eventos: [],
  mesIndex: 0, // 0 = Janeiro ... 11 = Dezembro
  categoria: "Todas",
  busca: ""
};

function dataUTC(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function toISO(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(date, days) {
  const copy = new Date(date.getTime());
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}

function formatarDataBR(iso) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function calcularDias(inicio, fim) {
  const diff = Math.round((dataUTC(fim) - dataUTC(inicio)) / 86400000) + 1;
  return diff === 1 ? "1 dia" : `${diff} dias`;
}

function bandClass(categoria) {
  const mapa = {
    "Automobilismo": "band-auto",
    "Festival / Show": "band-festival",
    "Festival": "band-moto",
    "Track Day / Evento": "band-track",
    "Locação / Pista": "band-locacao",
    "Feriado": "band-feriado"
  };
  return mapa[categoria] || "band-outro";
}

function ordenarEventos(lista) {
  return [...lista].sort((a, b) => {
    const cmpInicio = a.inicio.localeCompare(b.inicio);
    if (cmpInicio !== 0) return cmpInicio;
    return b.fim.localeCompare(a.fim);
  });
}

function filtrarEventos() {
  const termo = state.busca.trim().toLowerCase();
  return ordenarEventos(
    state.eventos.filter((ev) => {
      const matchCat = state.categoria === "Todas" || ev.categoria === state.categoria;
      const matchBusca =
        !termo ||
        ev.titulo.toLowerCase().includes(termo) ||
        ev.categoria.toLowerCase().includes(termo);
      return matchCat && matchBusca;
    })
  );
}

// Gera as semanas (Segunda a Domingo) que cobrem o mês selecionado
function gerarSemanasDoMes(ano, mesIndex) {
  const primeiroDia = new Date(Date.UTC(ano, mesIndex, 1));
  const ultimoDia = new Date(Date.UTC(ano, mesIndex + 1, 0));

  // Converte domingo (0) para 6, segunda (1) para 0 ...
  const offsetInicio = (primeiroDia.getUTCDay() + 6) % 7;
  const cursorInicial = addDays(primeiroDia, -offsetInicio);

  const offsetFim = 6 - ((ultimoDia.getUTCDay() + 6) % 7);
  const limiteFinal = addDays(ultimoDia, offsetFim);

  const semanas = [];
  let cursor = cursorInicial;

  while (cursor <= limiteFinal) {
    const dias = [];
    for (let i = 0; i < 7; i++) {
      dias.push(addDays(cursor, i));
    }
    semanas.push(dias);
    cursor = addDays(cursor, 7);
  }

  return semanas;
}

// Posiciona faixas em raias (linhas) sem sobreposição dentro da mesma semana
function alocarRaias(eventosSemana) {
  const raias = []; // cada raia guarda a maior coluna ocupada
  const posicionados = [];

  for (const item of eventosSemana) {
    let raiaIdx = raias.findIndex((fimCol) => item.colInicio > fimCol);
    if (raiaIdx === -1) {
      raiaIdx = raias.length;
      raias.push(item.colFim);
    } else {
      raias[raiaIdx] = item.colFim;
    }
    posicionados.push({ ...item, raia: raiaIdx });
  }

  return { posicionados, totalRaias: raias.length };
}

function abrirModal(ev) {
  const modal = document.getElementById("eventModal");
  const chip = document.getElementById("modalChip");
  const title = document.getElementById("modalTitle");
  const dates = document.getElementById("modalDates");
  const duration = document.getElementById("modalDuration");

  if (!modal) return;

  chip.className = `chip ${bandClass(ev.categoria)}`;
  chip.textContent = ev.categoria;
  title.textContent = ev.titulo;
  dates.textContent =
    ev.inicio === ev.fim
      ? `Data: ${formatarDataBR(ev.inicio)}`
      : `Período: ${formatarDataBR(ev.inicio)} a ${formatarDataBR(ev.fim)}`;
  duration.textContent = `Duração: ${calcularDias(ev.inicio, ev.fim)}`;

  modal.classList.remove("hidden");
}

function fecharModal() {
  const modal = document.getElementById("eventModal");
  if (modal) modal.classList.add("hidden");
}

function renderMonthList() {
  const monthList = document.getElementById("monthList");
  if (!monthList) return;

  monthList.innerHTML = "";
  MESES_CURTOS.forEach((nome, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `month-btn${idx === state.mesIndex ? " active" : ""}`;
    btn.textContent = nome;
    btn.addEventListener("click", () => {
      state.mesIndex = idx;
      render();
    });
    monthList.appendChild(btn);
  });
}

function render() {
  const grid = document.getElementById("calendarGrid");
  const label = document.getElementById("currentMonthLabel");
  const statusText = document.getElementById("statusText");

  if (!grid || !label || !statusText) return;

  label.textContent = `${MESES_FULL[state.mesIndex]} ${ANO}`;
  renderMonthList();

  const eventosFiltrados = filtrarEventos();
  const semanas = gerarSemanasDoMes(ANO, state.mesIndex);

  const inicioMesISO = toISO(new Date(Date.UTC(ANO, state.mesIndex, 1)));
  const fimMesISO = toISO(new Date(Date.UTC(ANO, state.mesIndex + 1, 0)));
  const countMes = eventosFiltrados.filter(
    (ev) => ev.inicio <= fimMesISO && ev.fim >= inicioMesISO
  ).length;

  statusText.textContent = `${countMes} evento(s) em ${MESES_FULL[state.mesIndex]} de ${ANO}`;

  grid.innerHTML = "";

  for (const dias of semanas) {
    const weekRow = document.createElement("div");
    weekRow.className = "week-row";

    dias.forEach((d, idx) => {
      const cell = document.createElement("div");
      const inMonth = d.getUTCMonth() === state.mesIndex;
      cell.className = `day-cell${inMonth ? "" : " out-month"}${idx >= 5 ? " weekend" : ""}`;

      const num = document.createElement("div");
      num.className = "day-num";
      num.textContent = d.getUTCDate();

      cell.appendChild(num);
      weekRow.appendChild(cell);
    });

    const weekStartISO = toISO(dias[0]);
    const weekEndISO = toISO(dias[6]);

    const eventosSemana = eventosFiltrados
      .filter((ev) => ev.inicio <= weekEndISO && ev.fim >= weekStartISO)
      .map((ev) => {
        const effStart = ev.inicio > weekStartISO ? ev.inicio : weekStartISO;
        const effEnd = ev.fim < weekEndISO ? ev.fim : weekEndISO;
        const colInicio = Math.round((dataUTC(effStart) - dias[0]) / 86400000) + 1;
        const colFim = Math.round((dataUTC(effEnd) - dias[0]) / 86400000) + 1;
        return { ev, colInicio, colFim };
      });

    const { posicionados, totalRaias } = alocarRaias(eventosSemana);

    if (totalRaias > 0) {
      const minHeight = Math.max(112, 38 + totalRaias * 26);
      weekRow.style.minHeight = `${minHeight}px`;

      const layer = document.createElement("div");
      layer.className = "week-events";

      posicionados.forEach(({ ev, colInicio, colFim, raia }) => {
        const band = document.createElement("button");
        band.type = "button";
        band.className = `event-band ${bandClass(ev.categoria)}`;
        band.style.gridColumn = `${colInicio} / ${colFim + 1}`;
        band.style.gridRow = String(raia + 1);
        band.textContent = ev.titulo;
        band.title = `${ev.titulo} (${formatarDataBR(ev.inicio)} a ${formatarDataBR(ev.fim)})`;
        band.addEventListener("click", () => abrirModal(ev));
        layer.appendChild(band);
      });

      weekRow.appendChild(layer);
    }

    grid.appendChild(weekRow);
  }
}

function setupListeners() {
  document.getElementById("toggleSidebar")?.addEventListener("click", () => {
    document.getElementById("sidebar")?.classList.toggle("collapsed");
  });

  document.getElementById("prevMonth")?.addEventListener("click", () => {
    state.mesIndex = (state.mesIndex + 11) % 12;
    render();
  });

  document.getElementById("nextMonth")?.addEventListener("click", () => {
    state.mesIndex = (state.mesIndex + 1) % 12;
    render();
  });

  document.getElementById("searchInput")?.addEventListener("input", (e) => {
    state.busca = e.target.value;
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
      (ev) =>
        ev.titulo &&
        ev.categoria &&
        /^\d{4}-\d{2}-\d{2}$/.test(ev.inicio) &&
        /^\d{4}-\d{2}-\d{2}$/.test(ev.fim) &&
        ev.inicio <= ev.fim
    );

    render();
  } catch (err) {
    console.error("Erro ao carregar calendário:", err);
    const statusText = document.getElementById("statusText");
    if (statusText) {
      statusText.textContent = "Erro ao carregar data/eventos-2027.json.";
    }
  }
}

init();
