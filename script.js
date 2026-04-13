const API_URL = 'http://localhost:3000';

document.addEventListener('DOMContentLoaded', () => {
  carregarPagina();
});

function carregarPagina() {
  if (document.getElementById('listaEquipamentos')) {
    carregarEquipamentos();
  }

  if (document.getElementById('listaChamados')) {
    carregarChamados();
    carregarEquipamentosSelectChamado();
  }
}

function logout() {
  localStorage.removeItem('usuarioLogado');
  window.location.href = 'login.html';
}

/* =========================
   EQUIPAMENTOS
========================= */

async function carregarEquipamentos() {
  const tbody = document.getElementById('listaEquipamentos');
  if (!tbody) return;

  tbody.innerHTML = `
    <tr>
      <td colspan="6" style="text-align:center; padding:24px;">
        Carregando equipamentos...
      </td>
    </tr>
  `;

  try {
    const response = await fetch(`${API_URL}/equipamentos`);
    const equipamentos = await response.json();

    if (!response.ok) {
      throw new Error(equipamentos.erro || 'Erro ao buscar equipamentos.');
    }

    tbody.innerHTML = '';

    if (!equipamentos.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="empty-row">Nenhum equipamento cadastrado.</td>
        </tr>
      `;
    } else {
      equipamentos.forEach((equipamento) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${equipamento.id}</td>
          <td>${equipamento.nome}</td>
          <td>${equipamento.tipo}</td>
          <td>${equipamento.patrimonio}</td>
          <td>${equipamento.localizacao}</td>
          <td>${equipamento.status}</td>
        `;
        tbody.appendChild(tr);
      });
    }

    atualizarCardsEquipamentos(equipamentos);
  } catch (error) {
    console.error(error);
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-row">Erro ao carregar equipamentos.</td>
      </tr>
    `;
  }
}

async function salvarEquipamento() {
  const nome = document.getElementById('nome')?.value.trim();
  const tipo = document.getElementById('tipo')?.value.trim();
  const patrimonio = document.getElementById('patrimonio')?.value.trim();
  const localizacao = document.getElementById('localizacao')?.value.trim();
  const status = document.getElementById('status')?.value;

  if (!nome || !tipo || !patrimonio || !localizacao || !status) {
    alert('Preencha todos os campos do equipamento.');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/equipamentos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome,
        tipo,
        patrimonio,
        localizacao,
        status
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.erro || 'Erro ao salvar equipamento.');
    }

    document.getElementById('nome').value = '';
    document.getElementById('tipo').value = '';
    document.getElementById('patrimonio').value = '';
    document.getElementById('localizacao').value = '';
    document.getElementById('status').value = 'Ativo';

    carregarEquipamentos();
  } catch (error) {
    console.error(error);
    alert('Erro ao salvar equipamento.');
  }
}

function atualizarCardsEquipamentos(equipamentos) {
  const totalEquipamentos = document.getElementById('totalEquipamentos');
  const totalAtivos = document.getElementById('totalAtivos');
  const totalManutencao = document.getElementById('totalManutencao');
  const totalInativos = document.getElementById('totalInativos');

  if (totalEquipamentos) totalEquipamentos.textContent = equipamentos.length;
  if (totalAtivos) totalAtivos.textContent = equipamentos.filter(e => e.status === 'Ativo').length;
  if (totalManutencao) totalManutencao.textContent = equipamentos.filter(e => e.status === 'Em manutenção').length;
  if (totalInativos) totalInativos.textContent = equipamentos.filter(e => e.status === 'Inativo').length;
}

/* =========================
   CHAMADOS
========================= */

function toggleFormularioChamado() {
  const card = document.getElementById('formChamadoCard');
  if (!card) return;

  if (card.style.display === 'none' || card.style.display === '') {
    card.style.display = 'block';
  } else {
    card.style.display = 'none';
  }
}

async function carregarEquipamentosSelectChamado() {
  const select = document.getElementById('equipamentoChamado');
  if (!select) return;

  try {
    const response = await fetch(`${API_URL}/equipamentos`);
    const equipamentos = await response.json();

    if (!response.ok) {
      throw new Error(equipamentos.erro || 'Erro ao carregar equipamentos.');
    }

    select.innerHTML = '<option value="">Selecione um equipamento</option>';

    equipamentos.forEach((equipamento) => {
      const option = document.createElement('option');
      option.value = equipamento.id;
      option.textContent = `${equipamento.nome} - ${equipamento.patrimonio}`;
      select.appendChild(option);
    });
  } catch (error) {
    console.error(error);
    select.innerHTML = '<option value="">Erro ao carregar equipamentos</option>';
  }
}

async function carregarChamados() {
  const tbody = document.getElementById('listaChamados');
  if (!tbody) return;

  tbody.innerHTML = `
    <tr>
      <td colspan="8" class="empty-row">Carregando chamados...</td>
    </tr>
  `;

  try {
    const response = await fetch(`${API_URL}/chamados`);
    const chamados = await response.json();

    if (!response.ok) {
      throw new Error(chamados.erro || 'Erro ao buscar chamados.');
    }

    tbody.innerHTML = '';

    if (!chamados.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="empty-row">Nenhum chamado cadastrado.</td>
        </tr>
      `;
    } else {
      chamados.forEach((chamado) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${chamado.id}</td>
          <td>${chamado.equipamento}</td>
          <td>${chamado.titulo}</td>
          <td>${chamado.descricao}</td>
          <td>${chamado.prioridade}</td>
          <td>${chamado.status}</td>
          <td>${chamado.responsavel}</td>
          <td>${formatarData(chamado.data_abertura)}</td>
        `;
        tbody.appendChild(tr);
      });
    }

    atualizarCardsChamados(chamados);
  } catch (error) {
    console.error(error);
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="empty-row">Erro ao carregar chamados.</td>
      </tr>
    `;
  }
}

async function salvarChamado() {
  const equipamento_id = document.getElementById('equipamentoChamado')?.value;
  const titulo = document.getElementById('tituloChamado')?.value.trim();
  const descricao = document.getElementById('descricaoChamado')?.value.trim();
  const prioridade = document.getElementById('prioridadeChamado')?.value;
  const status = document.getElementById('statusChamado')?.value;
  const responsavel = document.getElementById('responsavelChamado')?.value.trim();
  const data_abertura = document.getElementById('dataChamado')?.value;

  if (!equipamento_id || !titulo || !descricao || !prioridade || !status || !responsavel || !data_abertura) {
    alert('Preencha todos os campos do chamado.');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/chamados`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        equipamento_id,
        titulo,
        descricao,
        prioridade,
        status,
        responsavel,
        data_abertura
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.erro || 'Erro ao salvar chamado.');
    }

    document.getElementById('equipamentoChamado').value = '';
    document.getElementById('tituloChamado').value = '';
    document.getElementById('descricaoChamado').value = '';
    document.getElementById('prioridadeChamado').value = 'Média';
    document.getElementById('statusChamado').value = 'Pendente';
    document.getElementById('responsavelChamado').value = '';
    document.getElementById('dataChamado').value = '';

    carregarChamados();
    toggleFormularioChamado();
  } catch (error) {
    console.error(error);
    alert('Erro ao salvar chamado.');
  }
}

function atualizarCardsChamados(chamados) {
  const totalChamados = document.getElementById('totalChamados');
  const totalPendentes = document.getElementById('totalPendentes');
  const totalFinalizados = document.getElementById('totalFinalizados');

  if (totalChamados) totalChamados.textContent = chamados.length;
  if (totalPendentes) totalPendentes.textContent = chamados.filter(c => c.status === 'Pendente').length;
  if (totalFinalizados) totalFinalizados.textContent = chamados.filter(c => c.status === 'Finalizado').length;
}

function formatarData(data) {
  if (!data) return '';

  const dt = new Date(data);
  if (isNaN(dt.getTime())) return data;

  const dia = String(dt.getDate() + 1).padStart(2, '0');
  const mes = String(dt.getMonth() + 1).padStart(2, '0');
  const ano = dt.getFullYear();

  return `${dia}/${mes}/${ano}`;
}