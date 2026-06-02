  // ==================== VARIÁVEIS DE PAGINAÇÃO ====================
  let currentPage = 1;
  let rowsPerPage = 10;        // valor padrão
  let allRows = [];            // todas as linhas (elementos TR)
  let filteredRows = [];       // linhas após pesquisa

  // ==================== SISTEMA DE TOAST ====================
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) {
      console.warn('toastContainer não encontrado');
      return;
    }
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
        const searchData = row.getAttribute('data-search') || '';
        return searchData.includes(term);
      });
    }
    currentPage = 1;
    updateTableDisplay();
    document.getElementById('totalCount').innerText = filteredRows.length;
  }

  // ==================== INICIALIZAÇÃO ====================
  function initPagination() {
    const tbody = document.getElementById('logsTableBody');
    if (!tbody) return;
    allRows = Array.from(tbody.querySelectorAll('tr'));
    // Remove a linha "vazia" se existir (td colspan)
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