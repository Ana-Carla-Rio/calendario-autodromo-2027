const state = {
  eventos: [],
  categoria: "Todas",
  mes: "todos",
  busca: "",
  visualizacao: "todos"
};

const NOMES_MESES = {
  "01": "Janeiro",
  "02": "Fevereiro",
  "03": "Março",
  "04": "Abril",
  "05": "Maio",
  "06": "Junho",
  "07": "Julho",
  "08": "Agosto",
  "09": "Setembro",
  "10": "Outubro",
  "11": "Novembro",
  "12": "Dezembro"
};

function chipClass(categoria) {
  if (categoria === "Automobilismo") return "chip-auto";
  if (categoria === "Festival / Show") return "chip-festival";
  if (categoria === "Festival") return "chip-moto";
  if (categoria === "Track Day / Evento") return "chip-track";
  if (categoria === "Locação / Pista") return "chip-locacao";
  if (categoria === "Feriado") return "chip-feriado";
  return "chip-outro";
}

function formatarDataBR(iso) {
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`; }  function calcularDias(inicio, fim) { const dt1 = new Date(`${inicio}T00:00:00`);
  const dt2 = new Date(`${fim}T00:00:00`); const diff = Math.round((dt2 - dt1) / (1000 * 60 * 60 * 24)) + 1; return diff === 1 ? "1 dia" : `${diff} dias`;
}

function filtrarEventos() {
  return state.eventos.filter((ev) => {
    const matchCat = state.categoria === "Todas" || ev.categoria === state.categoria;
    const matchMes =
      state.mes === "todos" ||
      ev.inicio.slice(5, 7) === state.mes ||
      ev.fim.slice(5, 7) === state.mes;
    const termo = state.busca.trim().toLowerCase();
    const matchBusca =
      !termo ||
      ev.titulo.toLowerCase().includes(termo) ||
      ev.categoria.toLowerCase().includes(termo);

    return matchCat && matchMes && matchBusca;
  });
}

function criarCard(ev) {
  const card = document.createElement("article");
  card.className = "card";

  const periodo =
    ev.inicio === ev.fim
      ? formatarDataBR(ev.inicio)
      : `${formatarDataBR(ev.inicio)} a${formatarDataBR(ev.fim)}`;

  card.innerHTML = `
    <div class="card-header">
      <span class="chip ${chipClass(ev.categoria)}">${ev.categoria}</span>
      <span class="card-duration">${calcularDias(ev.inicio, ev.fim)}</span>
    </div>
    <h2 class="card-title">${ev.titulo}</h2>
    <p class="card-date">${periodo}</p>
  `;

  return card;
}

function render() {
  const container = document.getElementById("eventsContainer");
  const statusText = document.getElementById("statusText");
  const filtrados = filtrarEventos();

  container.innerHTML = "";
  statusText.textContent = `${filtrados.length} evento(s) encontrado(s)`;

  if (!filtrados.length) {
    container.innerHTML = `<div class="empty-state">Nenhum evento encontrado para os filtros selecionados.</div>`;
    return;
  }

  if (state.visualizacao === "mes") {
    const porMes = {};
    filtrados.forEach((ev) => {
      const mes = ev.inicio.slice(5, 7);
      if (!porMes[mes]) porMes[mes] = [];
      porMes[mes].push(ev);
    });

    Object.keys(porMes)
      .sort()
      .forEach((mes) => {
        const heading = document.createElement("h3");
        heading.className = "month-heading";
        heading.textContent = NOMES_MESES[mes] || mes;
        container.appendChild(heading);

        porMes[mes].forEach((ev) => container.appendChild(criarCard(ev)));
      });
  } else {
    filtrados.forEach((ev) => container.appendChild(criarCard(ev)));
  }
}

function setupListeners() {
  document.getElementById("toggleSidebar").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("collapsed");
  });

  document.getElementById("searchInput").addEventListener("input", (e) => {
    state.busca = e.target.value;
    render();
  });

  document.getElementById("monthSelect").addEventListener("change", (e) => {
    state.mes = e.target.value;
    render();
  });

  document.querySelectorAll(".cat-filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".cat-filter").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.categoria = btn.dataset.cat;
      render();
    });
  });

  document.querySelectorAll("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-view]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.visualizacao = btn.dataset.view;
      document.getElementById("pageTitle").textContent =
        state.visualizacao === "mes"
          ? "Calendário 2027 por mês"
          : "Todos os eventos de 2027";
      render();
    });
  });
}

async function init() {
  setupListeners();

  try {
    const resp = await fetch("data/eventos-2027.json");
    if (!resp.ok) throw new Error("Falha ao carregar JSON");
    const dados = await resp.json();
    state.eventos = dados.eventos || [];
    document.getElementById("count-todos").textContent = state.eventos.length;
    render();
  } catch (err) {
    document.getElementById("statusText").textContent =
      "Erro ao carregar data/eventos-2027.json. Abra via servidor local ou GitHub Pages.";
    console.error(err);
  }
}

init();
