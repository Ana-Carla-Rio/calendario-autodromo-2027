
const state = {
  eventos: [],
  categoria: "Todas",
  mes: "todos",
  busca: "",
  visualizacao: "todos"
};

const ANO_CALENDARIO = 2027;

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

// ==========================================
// UTILITÁRIOS
// ==========================================

function dataUTC(iso) {
  const [ano, mes, dia] = iso.split("-").map(Number);
  return new Date(Date.UTC(ano, mes - 1, dia));
}

function formatarDataBR(iso) {
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

function calcularDias(inicio, fim) {
  const dt1 = dataUTC(inicio);
  const dt2 = dataUTC(fim);

  const diff = Math.round(
    (dt2 - dt1) / 86400000
  ) + 1;

  return diff === 1 ? "1 dia" : `${diff} dias`;
}

function chipClass(categoria) {
  const classes = {
    "Automobilismo": "chip-auto",
    "Festival / Show": "chip-festival",
    "Festival": "chip-moto",
    "Track Day / Evento": "chip-track",
    "Locação / Pista": "chip-locacao",
    "Feriado": "chip-feriado"
  };

  return classes[categoria] || "chip-outro";
}

// ==========================================
// VERIFICAÇÃO DE PERÍODO
// ==========================================

function eventoAtravessaMes(ev, ano, mes) {
  const inicioMes = `${ano}-${mes}-01`;

  const ultimoDia = new Date(
    Date.UTC(ano, Number(mes), 0)
  ).getUTCDate();

  const fimMes =
    `${ano}-${mes}-${String(ultimoDia).padStart(2, "0")}`;

  return ev.inicio <= fimMes && ev.fim >= inicioMes;
}

// Retorna todos os meses de 2027 atingidos pelo evento.
function mesesDoEvento(ev) {
  const meses = [];

  for (let numero = 1; numero <= 12; numero++) {
    const mes = String(numero).padStart(2, "0");

    if (eventoAtravessaMes(ev, ANO_CALENDARIO, mes)) {
      meses.push(mes);
    }
  }

  return meses;
}

// ==========================================
// ORDENAÇÃO
// ==========================================

function ordenarEventos(eventos) {
  return [...eventos].sort((a, b) => {
    const comparacaoData = a.inicio.localeCompare(b.inicio);

    if (comparacaoData !== 0) {
      return comparacaoData;
    }

    return a.titulo.localeCompare(b.titulo, "pt-BR");
  });
}

// ==========================================
// FILTROS
// ==========================================

function filtrarEventos() {
  const termo = state.busca.trim().toLowerCase();

  const filtrados = state.eventos.filter((ev) => {

    const matchCategoria =
      state.categoria === "Todas" ||
      ev.categoria === state.categoria;

    const matchMes =
      state.mes === "todos" ||
      eventoAtravessaMes(
        ev,
        ANO_CALENDARIO,
        state.mes
      );

    const matchBusca =
      !termo ||
      ev.titulo.toLowerCase().includes(termo) ||
      ev.categoria.toLowerCase().includes(termo);

    return matchCategoria && matchMes && matchBusca;
  });

  return ordenarEventos(filtrados);
}

// ==========================================
// CRIAÇÃO DOS CARTÕES
// ==========================================

function criarCard(ev) {
  const card = document.createElement("article");
  card.className = "card";

  const header = document.createElement("div");
  header.className = "card-header";

  const chip = document.createElement("span");
  chip.className = `chip ${chipClass(ev.categoria)}`;
  chip.textContent = ev.categoria;

  const duracao = document.createElement("span");
  duracao.className = "card-duration";
  duracao.textContent = calcularDias(ev.inicio, ev.fim);

  header.append(chip, duracao);

  const titulo = document.createElement("h2");
  titulo.className = "card-title";
  titulo.textContent = ev.titulo;

  const periodo = document.createElement("p");
  periodo.className = "card-date";

  periodo.textContent =
    ev.inicio === ev.fim
      ? formatarDataBR(ev.inicio)
      : `${formatarDataBR(ev.inicio)} a ${formatarDataBR(ev.fim)}`;

  card.append(header, titulo, periodo);

  return card;
}

// ==========================================
// ESTADO VAZIO
// ==========================================

function mostrarVazio(container) {
  const vazio = document.createElement("div");

  vazio.className = "empty-state";
  vazio.textContent =
    "Nenhum evento encontrado para os filtros selecionados.";

  container.appendChild(vazio);
}

// ==========================================
// VISUALIZAÇÃO POR MÊS
// ==========================================

function renderizarPorMes(container, eventos) {

  for (let numero = 1; numero <= 12; numero++) {

    const mes = String(numero).padStart(2, "0");

    // Aplica o filtro mensal, quando selecionado.
    if (state.mes !== "todos" && state.mes !== mes) {
      continue;
    }

    const eventosDoMes = eventos.filter((ev) =>
      eventoAtravessaMes(ev, ANO_CALENDARIO, mes)
    );

    if (!eventosDoMes.length) {
      continue;
    }

    const heading = document.createElement("h3");
    heading.className = "month-heading";
    heading.textContent = NOMES_MESES[mes];

    container.appendChild(heading);

    eventosDoMes.forEach((ev) => {
      container.appendChild(criarCard(ev));
    });
  }
}

// ==========================================
// RENDERIZAÇÃO PRINCIPAL
// ==========================================

function render() {
  const container = document.getElementById("eventsContainer");
  const statusText = document.getElementById("statusText");

  if (!container || !statusText) return;

  const filtrados = filtrarEventos();

  container.innerHTML = "";

  statusText.textContent =
    `${filtrados.length} evento(s) encontrado(s)`;

  if (!filtrados.length) {
    mostrarVazio(container);
    return;
  }

  if (state.visualizacao === "mes") {
    renderizarPorMes(container, filtrados);
  } else {
    filtrados.forEach((ev) => {
      container.appendChild(criarCard(ev));
    });
  }
}

// ==========================================
// ATUALIZAÇÃO DOS CONTADORES
// ==========================================

function atualizarContador() {
  const countEl = document.getElementById("count-todos");

  if (countEl) {
    countEl.textContent = state.eventos.length;
  }
}

// ==========================================
// EVENT LISTENERS
// ==========================================

function setupListeners() {

  const toggleBtn = document.getElementById("toggleSidebar");
  const sidebar = document.getElementById("sidebar");
  const searchInput = document.getElementById("searchInput");
  const monthSelect = document.getElementById("monthSelect");
  const pageTitle = document.getElementById("pageTitle");

  // Menu lateral
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener("click", () => {
      sidebar.classList.toggle("collapsed");
    });
  }

  // Pesquisa
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      state.busca = e.target.value;
      render();
    });
  }

  // Filtro por mês
  if (monthSelect) {
    monthSelect.addEventListener("change", (e) => {
      state.mes = e.target.value;
      render();
    });
  }

  // Filtro por categoria
  document.querySelectorAll(".cat-filter").forEach((btn) => {

    btn.addEventListener("click", () => {

      document.querySelectorAll(".cat-filter").forEach((b) => {
        b.classList.remove("active");
      });

      btn.classList.add("active");

      state.categoria = btn.dataset.cat;

      render();
    });

  });

  // Visualização
  document.querySelectorAll("[data-view]").forEach((btn) => {

    btn.addEventListener("click", () => {

      document.querySelectorAll("[data-view]").forEach((b) => {
        b.classList.remove("active");
      });

      btn.classList.add("active");

      state.visualizacao = btn.dataset.view;

      if (pageTitle) {
        pageTitle.textContent =
          state.visualizacao === "mes"
            ? "Calendário 2027 por mês"
            : "Todos os eventos de 2027";
      }

      render();
    });

  });

}

// ==========================================
// INICIALIZAÇÃO
// ==========================================

async function init() {

  setupListeners();

  const statusText = document.getElementById("statusText");

  try {

    if (statusText) {
      statusText.textContent = "Carregando calendário...";
    }

    const resp = await fetch("data/eventos-2027.json");

    if (!resp.ok) {
      throw new Error("Falha ao carregar JSON");
    }

    const dados = await resp.json();

    if (!Array.isArray(dados.eventos)) {
      throw new Error("Formato inválido do arquivo JSON");
    }

    // Validação e organização dos eventos.
    state.eventos = dados.eventos.filter((ev) => {

      return (
        ev.titulo &&
        ev.categoria &&
        /^\d{4}-\d{2}-\d{2}$/.test(ev.inicio) &&
        /^\d{4}-\d{2}-\d{2}$/.test(ev.fim) &&
        !Number.isNaN(dataUTC(ev.inicio).getTime()) &&
        !Number.isNaN(dataUTC(ev.fim).getTime()) &&
        ev.inicio <= ev.fim
      );

    });

    state.eventos = ordenarEventos(state.eventos);

    atualizarContador();

    render();

  } catch (err) {

    console.error("Erro ao carregar calendário:", err);

    if (statusText) {
      statusText.textContent =
        "Erro ao carregar o calendário. Verifique o arquivo data/eventos-2027.json.";
    }

  }

}

init();
