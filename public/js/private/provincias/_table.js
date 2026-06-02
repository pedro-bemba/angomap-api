  // ==================== VARIÁVEIS ====================
  let currentPage = 1;
  let rowsPerPage = 7;
  let allRows = [];
  let filteredRows = [];

  // ==================== TOAST (MESMO FUNCIONAL) ====================
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast-custom ${type}`;
    let icon = '';
    if (type === 'success') icon = '<i class="fas fa-check-circle" style="color: #00ff9d;"></i>';
    else if (type === 'error') icon = '<i class="fas fa-exclamation-triangle" style="color: #ef4444;"></i>';
    else icon = '<i class="fas fa-info-circle" style="color: #3b82f6;"></i>';
    toast.innerHTML = `${icon}<span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  // ==================== PAGINAÇÃO ====================
  function updateTableDisplay() {
    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    const rowsToShow = filteredRows.slice(start, end);
    allRows.forEach(row => row.style.display = 'none');
    rowsToShow.forEach(row => row.style.display = '');
    const totalPages = Math.ceil(filteredRows.length / rowsPerPage) || 1;
    document.getElementById('pageInfo').innerText = `Página ${currentPage} de ${totalPages}`;
    document.getElementById('prevPageBtn').disabled = (currentPage === 1);
    document.getElementById('nextPageBtn').disabled = (currentPage === totalPages);
  }

  function applySearch() {
    const term = document.getElementById('searchInput').value.toLowerCase().trim();
    filteredRows = term === '' ? [...allRows] : allRows.filter(row => (row.getAttribute('data-nome') || '').includes(term));
    currentPage = 1;
    updateTableDisplay();
    document.getElementById('totalCount').innerText = filteredRows.length;
  }

  // ==================== REFRESH VIA AJAX ====================
  window.refreshTable = async function() {
    try {
      const res = await fetch('/api/private/provincias');
      if (!res.ok) throw new Error('Erro ao carregar dados');
      const response = await res.json();
      const provincias = response.data || [];

      const tbody = document.getElementById('provinciasTableBody');
      if (!tbody) return;
      tbody.innerHTML = '';

      if (!provincias.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty">Nenhuma província encontrada</td></tr>';
        allRows = [];
        filteredRows = [];
        updateTableDisplay();
        document.getElementById('totalCount').innerText = 0;
        return;
      }

      provincias.forEach(prov => {
        const row = document.createElement('tr');
        row.setAttribute('data-id', prov.id);
        row.setAttribute('data-nome', prov.nome.toLowerCase());
        row.innerHTML = `
          <td class="id-cell" data-label="ID">#${prov.id}</td>
          <td class="nome-cell" data-label="Nome">${escapeHtml(prov.nome)}</td>
          <td class="capital-cell" data-label="Capital">${escapeHtml(prov.capital || '—')}</td>
          <td class="municipios-cell" data-label="Municípios"><span class="badge">${prov.total_municipios || 0}</span></td>
          <td class="estado-cell" data-label="Estado"><span class="badge ${prov.estado == 1 ? 'status-on' : 'status-off'}">${prov.estado == 1 ? 'Activo' : 'Inactivo'}</span></td>
          <td class="data-cell" data-label="Data">${prov.criado_em ? new Date(prov.criado_em).toLocaleDateString() : '—'}</td>
          <td class="acoes-cell">
            <div class="actions">
              <button class="btn-action btn-edit" onclick="editProvincia(${prov.id})">Editar</button>
              <button class="btn-action btn-delete" onclick="deleteProvincia(${prov.id})">Apagar</button>
            </div>
          </td>
        `;
        tbody.appendChild(row);
      });

      allRows = Array.from(tbody.querySelectorAll('tr'));
      applySearch();
    } catch (err) {
      console.error(err);
      showToast('Erro ao actualizar tabela. A página será recarregada.', 'error');
      setTimeout(() => window.location.reload(), 1500);
    }
  };

  // ==================== APAGAR PROVÍNCIA ====================
  window.deleteProvincia = async (id) => {
    let nomeProvincia = '';
    try {
      const res = await fetch(`/api/private/provincias/${id}`);
      if (res.ok) {
        const data = await res.json();
        nomeProvincia = data.data?.nome || '';
      }
    } catch (e) {}
    const confirmMsg = nomeProvincia 
      ? `Tem certeza que pretende eliminar a província "${nomeProvincia}"? Esta acção não pode ser desfeita.`
      : `Tem certeza que pretende eliminar esta província? Esta acção é irreversível.`;
    if (!confirm(confirmMsg)) return;

    try {
      const res = await fetch(`/api/private/provincias/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erro ao eliminar');
      showToast(`Província "${nomeProvincia || id}" desactivada com sucesso.`, 'success');
      await refreshTable();
      if (typeof currentId !== 'undefined' && currentId == id) {
        document.getElementById('resetFormBtn')?.click();
      }
    } catch (err) {
      showToast(`Erro: ${err.message}`, 'error');
    }
  };

  // ==================== INICIALIZAÇÃO ====================
  function initPagination() {
    const tbody = document.getElementById('provinciasTableBody');
    if (!tbody) return;
    allRows = Array.from(tbody.querySelectorAll('tr'));
    if (allRows.length === 1 && allRows[0].querySelector('.empty')) allRows = [];
    applySearch();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPagination();
    document.getElementById('searchInput').addEventListener('input', applySearch);
    document.getElementById('prevPageBtn').addEventListener('click', () => { if (currentPage > 1) { currentPage--; updateTableDisplay(); } });
    document.getElementById('nextPageBtn').addEventListener('click', () => {
      const totalPages = Math.ceil(filteredRows.length / rowsPerPage);
      if (currentPage < totalPages) { currentPage++; updateTableDisplay(); }
    });
  });

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]));
  }