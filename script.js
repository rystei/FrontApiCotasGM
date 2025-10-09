const buscarBtn = document.getElementById("buscarBtn");
const cdUsuarioInput = document.getElementById("cdUsuario");
const resultado = document.getElementById("resultado");
const tabelaView = document.getElementById("tabelaView");
const listaView = document.getElementById("listaView");

let modoTabela = true; // alternar entre tabela e lista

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
  } catch (error) {
    resultado.innerHTML = `<p style="color: red;">Erro ao carregar cotas.</p>`;
    console.error("Erro ao buscar cotas:", error);
  }
}

function renderizar(cotas) {
  if (cotas.length === 0) {
    resultado.innerHTML = `<p>Nenhuma cota encontrada.</p>`;
    return;
  }

  if (modoTabela) {
    resultado.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Grupo</th>
          <th>Cota</th>
          <th>Pré-análise</th>
          <th>Análise Aprovada</th>
          <th>Autorizado</th>
        </tr>
      </thead>
      <tbody>
        ${cotas.map(c => `
          <tr>
            <td>${c.cd_grupo}</td>
            <td>${c.cd_cota}</td>
            <td>${renderFase(c.fase.pre_analise)}</td>
            <td>${renderFase(c.fase.analise_aprovada)}</td>
            <td>${renderFase(c.fase.autorizado)}</td>
          </tr>`).join("")}
      </tbody>
    </table>
    `;
  } else {
    resultado.innerHTML = cotas.map(c => `
      <div class="lista-item">
        <h3>Grupo ${c.cd_grupo} - Cota ${c.cd_cota}</h3>
        <div class="fase-btns">
          <button style="background:${faseCor(c.fase.pre_analise)}">Pré-análise</button>
          <button style="background:${faseCor(c.fase.analise_aprovada)}">Aprovada</button>
          <button style="background:${faseCor(c.fase.autorizado)}">Autorizado</button>
        </div>
      </div>
    `).join("");
  }
}

function renderFase(flag) {
  return flag ? "✅" : "❌";
}

function faseCor(flag) {
  return flag ? "green" : "gray";
}
