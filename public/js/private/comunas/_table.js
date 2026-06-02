  // ==================== VARIÁVEIS DE PAGINAÇÃO ====================
  let currentPage = 1;
  let rowsPerPage = 10;
  let allRows = [];
  let filteredRows = [];

  // ==================== SISTEMA DE TOAST ====================
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast-notify ${type}`;
    toast.innerHTML = `<div style="display: flex; align-items: center; gap: 0.5rem;">
      <i class="fas fa-${type === 'success' ? 'check-circle' : (type === 'error' ? 'exclamation-triangle' : 'info-circle')}"></i>
      <span>${message}</span>
    </div>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  // ==================== ATUALIZAR TABELA (paginação) ====================
  function updateTableDisplay() {
    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    const rowsToShow = filteredRows.slice(start, end);

    allRows.forEach(row => row.style.display = 'none');
    rowsToShow.forEach(row => row.style.display = '');

    const totalPages = Math.ceil(filteredRows.length / rowsPerPage) || 1;
    document.getElementById('pageInfo').innerText = `Página ${currentPage} de ${totalPages}`;
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    if (prevBtn) prevBtn.disabled = (currentPage === 1);
    if (nextBtn) nextBtn.disabled = (currentPage === totalPages);
  }

  // ==================== PESQUISA EM TEMPO REAL ====================
  function applySearch() {
    const term = document.getElementById('searchInput').value.toLowerCase().trim();
    if (term === '') {
      filteredRows = [...allRows];
    } else {
      filteredRows = allRows.filter(row => {
        const nome = row.getAttribute('data-nome') || '';
        return nome.includes(term);
      });
    }
    currentPage = 1;
    updateTableDisplay();
    document.getElementById('totalCount').innerText = filteredRows.length;
  }

  // ==================== REFRESH TABELA (AJAX) ====================
  window.refreshTable = async function() {
    try {
      const res = await fetch('/api/private/comunas');
      if (!res.ok) throw new Error('Erro ao carregar dados');
      const comunas = await res.json();
      const tbody = document.getElementById('comunasTableBody');
      if (!tbody) return;
      tbody.innerHTML = '';
      if (comunas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty">Nenhuma comuna encontrada<\/td><\/tr>';
        allRows = [];
        filteredRows = [];
        updateTableDisplay();
        document.getElementById('totalCount').innerText = 0;
        return;
      }
      comunas.forEach(com => {
        const row = document.createElement('tr');
        row.setAttribute('data-id', com.id);
        row.setAttribute('data-nome', com.nome.toLowerCase());
        row.innerHTML = `
          <td class="id-cell" data-label="ID">#${com.id}<\/td>
          <td class="nome-cell" data-label="Nome">${escapeHtml(com.nome)}<\/td>
          <td class="municipio-cell" data-label="Município">${escapeHtml(com.nome_municipio || '-')}<\/td>
          <td class="estado-cell" data-label="Estado"><span class="badge ${com.estado == 1 ? 'status-on' : 'status-off'}">${com.estado == 1 ? 'Activo' : 'Inactivo'}<\/span><\/td>
          <td class="data-cell" data-label="Data">${com.criado_em ? new Date(com.criado_em).toLocaleDateString() : '—'}<\/td>
          <td class="acoes-cell">
            <div class="actions">
              <button class="btn-action btn-edit" onclick="editComuna(${com.id})">Editar</button>
              <button class="btn-action btn-delete" onclick="deleteComuna(${com.id})">Apagar</button>
            </div>
          <\/td>
        `;
        tbody.appendChild(row);
      });
      allRows = Array.from(tbody.querySelectorAll('tr'));
      applySearch();
    } catch (err) {
      console.error(err);
      showToast('Erro ao actualizar tabela. Recarregando página...', 'error');
      setTimeout(() => window.location.reload(), 1500);
    }
  };

  // ==================== ELIMINAR COMUNA ====================
  window.deleteComuna = async (id) => {
    let nomeComuna = '';
    try {
      const res = await fetch(`/api/private/comunas/${id}`);
      if (res.ok) {
        const data = await res.json();
        nomeComuna = data.nome;
      }
    } catch (e) {}
    const confirmMsg = nomeComuna
      ? `⚠️ Tem certeza que deseja eliminar a comuna "${nomeComuna}"?\nEsta ação não pode ser desfeita.`
      : `⚠️ Tem certeza que deseja eliminar esta comuna?`;
    if (!confirm(confirmMsg)) return;
    try {
      const res = await fetch(`/api/private/comunas/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erro ao eliminar');
      showToast(`✅ Comuna "${nomeComuna || id}" desativada com sucesso`, 'success');
      await refreshTable();
      if (typeof currentId !== 'undefined' && currentId == id) {
        document.getElementById('resetFormBtn')?.click();
      }
    } catch (err) {
      showToast(`❌ Erro: ${err.message}`, 'error');
    }
  };

  // ==================== INICIALIZAR PAGINAÇÃO ====================
  function initPagination() {
    const tbody = document.getElementById('comunasTableBody');
    if (!tbody) return;
    allRows = Array.from(tbody.querySelectorAll('tr'));
    if (allRows.length === 1 && allRows[0].querySelector('.empty')) {
      allRows = [];
    }
    applySearch();
  }

  // ==================== EVENT LISTENERS ====================
  document.addEventListener('DOMContentLoaded', () => {
    initPagination();
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', applySearch);
    }
    const rowsPerPageSelect = document.getElementById('rowsPerPageSelect');
    if (rowsPerPageSelect) {
      rowsPerPageSelect.addEventListener('change', (e) => {
        rowsPerPage = parseInt(e.target.value);
        currentPage = 1;
        updateTableDisplay();
      });
    }
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (currentPage > 1) {
          currentPage--;
          updateTableDisplay();
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const totalPages = Math.ceil(filteredRows.length / rowsPerPage);
        if (currentPage < totalPages) {
          currentPage++;
          updateTableDisplay();
        }
      });
    }
  });

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => {
      if (m === '&') return '&amp;';
      if (m === '<') return '&lt;';
      if (m === '>') return '&gt;';
      return m;
    });
  }