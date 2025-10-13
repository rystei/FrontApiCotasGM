const buscarBtn = document.getElementById("buscarBtn");
const cdUsuarioInput = document.getElementById("cdUsuario");
const resultado = document.getElementById("resultado");
const tabelaView = document.getElementById("tabelaView");
const listaView = document.getElementById("listaView");

const cardsResumo = document.getElementById("cardsResumo");
const totalCotas = document.getElementById("totalCotas");
const totalPreAnalise = document.getElementById("totalPreAnalise");
const totalAnaliseAprovada = document.getElementById("totalAnaliseAprovada");
const totalAutorizado = document.getElementById("totalAutorizado");

let modoTabela = true;

tabelaView.addEventListener("click", () => {
  modoTabela = true;
  tabelaView.classList.add("active");
  listaView.classList.remove("active");
  buscarCotas();
});

listaView.addEventListener("click", () => {
  modoTabela = false;
  listaView.classList.add("active");
  tabelaView.classList.remove("active");
  buscarCotas();
});

buscarBtn.addEventListener("click", buscarCotas);

async function buscarCotas() {
  const cdUsuario = cdUsuarioInput.value.trim();
  if (!cdUsuario) {
    alert("Digite o código do usuário!");
    return;
  }

  try {
    const response = await fetch(`http://localhost:8080/cotas/${cdUsuario}`);
    if (!response.ok) throw new Error("Erro ao buscar dados");
    const data = await response.json();

    renderizar(data);
    atualizarCards(data);
  } catch (error) {
    resultado.innerHTML = `<p class="text-danger">Erro ao carregar cotas.</p>`;
    console.error("Erro ao buscar cotas:", error);
  }
}

function renderizar(cotas) {
  if (cotas.length === 0) {
    resultado.innerHTML = `<p>Nenhuma cota encontrada.</p>`;
    cardsResumo.classList.add("d-none");
    return;
  }

  cardsResumo.classList.remove("d-none");

  if (modoTabela) {
    resultado.innerHTML = `
    <table class="table table-striped table-hover align-middle bg-white rounded shadow-sm">
      <thead class="table-primary" style="background-color: var(--azul-1) !important; color: white;">
        <tr>
          <th>Grupo</th>
          <th>Cota</th>
          <th class="text-center">Pré-análise</th>
          <th class="text-center">Análise Aprovada</th>
          <th class="text-center">Autorizado</th>
          <th class="text-center">Progresso</th>
        </tr>
      </thead>
      <tbody>
        ${cotas.map(c => {
          const progresso = calcularProgresso(c.fase);
          return `
            <tr>
              <td>${c.cd_grupo}</td>
              <td>${c.cd_cota}</td>
              <td class="text-center">${renderFase(c.fase.pre_analise)}</td>
              <td class="text-center">${renderFase(c.fase.analise_aprovada)}</td>
              <td class="text-center">${renderFase(c.fase.autorizado)}</td>
              <td>
                <div class="progress">
                  <div class="progress-bar" role="progressbar" style="width: ${progresso}%" aria-valuenow="${progresso}" aria-valuemin="0" aria-valuemax="100">
                    ${progresso}%
                  </div>
                </div>
              </td>
            </tr>`;
        }).join("")}
      </tbody>
    </table>`;
  } else {
    resultado.innerHTML = cotas.map(c => {
      const progresso = calcularProgresso(c.fase);
      return `
      <div class="card mb-2 shadow-sm">
        <div class="card-body">
          <h5 class="card-title">Grupo ${c.cd_grupo} - Cota ${c.cd_cota}</h5>
          <div class="d-flex gap-2 mt-2 mb-2">
            <span class="badge bg-${faseBadge(c.fase.pre_analise)}">Pré-análise</span>
            <span class="badge bg-${faseBadge(c.fase.analise_aprovada)}">Aprovada</span>
            <span class="badge bg-${faseBadge(c.fase.autorizado)}">Autorizado</span>
          </div>
          <div class="progress">
            <div class="progress-bar" style="width: ${progresso}%;">${progresso}%</div>
          </div>
        </div>
      </div>`;
    }).join("");
  }
}

function renderFase(flag) {
  return flag ? "✅" : "❌";
}

function faseBadge(flag) {
  return flag ? "success" : "secondary";
}

function calcularProgresso(fase) {
  let progresso = 0;
  if (fase.pre_analise) progresso += 33;
  if (fase.analise_aprovada) progresso += 33;
  if (fase.autorizado) progresso += 34;
  return progresso;
}

function atualizarCards(cotas) {
  totalCotas.textContent = cotas.length;
  totalPreAnalise.textContent = cotas.filter(c => c.fase.pre_analise).length;
  totalAnaliseAprovada.textContent = cotas.filter(c => c.fase.analise_aprovada).length;
  totalAutorizado.textContent = cotas.filter(c => c.fase.autorizado).length;
}
