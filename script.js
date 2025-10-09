document.getElementById('buscar').addEventListener('click', () => {
  const cd_usuario = document.getElementById('usuario').value.trim();

  if (!cd_usuario) {
    alert('Digite o código do usuário!');
    return;
  }

  buscarCotas(cd_usuario);
});

function buscarCotas(cd_usuario) {
  fetch(`http://localhost:8080/cotas/${cd_usuario}`)
    .then(response => {
      if (!response.ok) throw new Error(`Erro HTTP ${response.status}`);
      return response.json();
    })
    .then(data => render(data))
    .catch(err => {
      console.error('Erro ao buscar cotas:', err);
      document.getElementById('cotas-list').innerHTML = '<li>Erro ao carregar cotas.</li>';
    });
}

function render(data) {
  const list = document.getElementById('cotas-list');
  list.innerHTML = '';

  if (!data || data.length === 0) {
    list.innerHTML = '<li>Nenhuma cota encontrada para este usuário.</li>';
    return;
  }

  data.forEach(item => {
    const li = document.createElement('li');

    const info = document.createElement('div');
    info.className = 'cota-info';
    info.textContent = `Cota: ${item.cd_cota} | Grupo: ${item.cd_grupo}`;
    li.appendChild(info);

    const fasesDiv = document.createElement('div');
    fasesDiv.className = 'fases';

    for (const [fase, valor] of Object.entries(item.fase)) {
      const btn = document.createElement('button');
      btn.className = 'fase-btn';
      btn.textContent = fase.replace('_', ' ');
      if (valor) btn.classList.add('ativa');
      fasesDiv.appendChild(btn);
    }

    li.appendChild(fasesDiv);
    list.appendChild(li);
  });
}
