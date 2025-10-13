const buscarBtn = document.getElementById("buscarBtn");
const cdUsuarioInput = document.getElementById("cdUsuario");
const resultado = document.getElementById("resultado");
const tabelaView = document.getElementById("tabelaView");
const listaView = document.getElementById("listaView");

const cardsResumo = document.getElementById("cardsResumo");

const totalCotas = document.getElementById("totalCotas");
const totalEntregaDoc = document.getElementById("totalEntregaDoc");
const totalExigencias = document.getElementById("totalExigencias");
const totalCadastroAprovado = document.getElementById("totalCadastroAprovado");
const totalEmissaoFaturamento = document.getElementById("totalEmissaoFaturamento");
const totalPagamentoCredito = document.getElementById("totalPagamentoCredito");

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
        <thead style="background-color: var(--azul-1); color: white;">
          <tr>
            <th>Grupo</th>
            <th>Cota</th>
            <th class="text-center">Entrega Doc Cadastro</th>
            <th class="text-center">Exigências</th>
            <th class="text-center">Cadastro Aprovado</th>
            <th class="text-center">Emissão Faturamento</th>
            <th class="text-center">Pagamento Crédito</th>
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
                <td class="text-center">${renderFase(c.fase.entrega_doc_cadastro)}</td>
                <td class="text-center">${renderFase(c.fase.exigencias_pendencia)}</td>
                <td class="text-center">${renderFase(c.fase.cadastro_aprovado)}</td>
                <td class="text-center">${renderFase(c.fase.emissao_faturamento)}</td>
                <td class="text-center">${renderFase(c.fase.pagamento_credito)}</td>
                <td>
                  <div class="progress">
                    <div class="progress-bar" style="width: ${progresso}%;">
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
            <div class="d-flex flex-wrap gap-2 mb-2">
              <span class="badge bg-${faseBadge(c.fase.entrega_doc_cadastro)}">Entrega Doc</span>
              <span class="badge bg-${faseBadge(c.fase.exigencias_pendencia)}">Exigências</span>
              <span class="badge bg-${faseBadge(c.fase.cadastro_aprovado)}">Cadastro Aprovado</span>
              <span class="badge bg-${faseBadge(c.fase.emissao_faturamento)}">Emissão Fat.</span>
              <span class="badge bg-${faseBadge(c.fase.pagamento_credito)}">Pag. Crédito</span>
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
  return flag ? "✅" : "🔵";
}

function faseBadge(flag) {
  return flag ? "success" : "secondary";
}

function calcularProgresso(fase) {
  const fases = [
    fase.entrega_doc_cadastro,
    fase.exigencias_pendencia,
    fase.cadastro_aprovado,
    fase.emissao_faturamento,
    fase.pagamento_credito
  ];
  const totalFases = fases.length;
  const concluidas = fases.filter(f => f).length;
  return Math.round((concluidas / totalFases) * 100);
}

function atualizarCards(cotas) {
  totalCotas.textContent = cotas.length;
  totalEntregaDoc.textContent = cotas.filter(c => c.fase.entrega_doc_cadastro).length;
  totalExigencias.textContent = cotas.filter(c => c.fase.exigencias_pendencia).length;
  totalCadastroAprovado.textContent = cotas.filter(c => c.fase.cadastro_aprovado).length;
  totalEmissaoFaturamento.textContent = cotas.filter(c => c.fase.emissao_faturamento).length;
  totalPagamentoCredito.textContent = cotas.filter(c => c.fase.pagamento_credito).length;
}
