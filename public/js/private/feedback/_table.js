  // ---------- Globais ----------
  let allFeedbacksData = [];
  let currentPage = 1;
  let rowsPerPage = 10;
  let allRows = [];
  let filteredRows = [];

  // ---------- Toast (depende do container no layout) ----------
  function showToast(msg, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast-notify ${type}`;
    toast.innerHTML = `<div style="display: flex; align-items: center; gap: 0.5rem;"><i class="fas fa-${type === 'success' ? 'check-circle' : (type === 'error' ? 'exclamation-triangle' : 'info-circle')}"></i><span>${msg}</span></div>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]));
  }

  // ---------- Actualizar badge de não lidos (sidebar) ----------
  function updateUnreadBadge() {
    const badge = document.querySelector('.sidebar .nav-link[href="/admin/feedback"] .badge');
    if (badge) {
      const unread = allFeedbacksData.filter(fb => !fb.lido).length;
      if (unread > 0) {
        badge.textContent = unread;
        badge.style.display = 'inline-block';
      } else {
        badge.style.display = 'none';
      }
    }
  }

  // ---------- Renderizar tabela a partir de allFeedbacksData ----------
  function renderTable() {
    const tbody = document.getElementById('feedbackTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    if (allFeedbacksData.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty">Nenhum feedback encontrado<\/td><\/tr>';
      allRows = [];
      filteredRows = [];
      updatePaginationDisplay();
      document.getElementById('totalCount').innerText = 0;
      return;
    }
    const fragment = document.createDocumentFragment();
    allFeedbacksData.forEach(fb => {
      const row = document.createElement('tr');
      row.setAttribute('data-id', fb.id);
      row.setAttribute('data-search', (fb.email + ' ' + fb.mensagem).toLowerCase());
      row.innerHTML = `
        <td class="id-cell">#${fb.id}<\/td>
        <td>${escapeHtml(fb.email)}<\/td>
        <td>${escapeHtml(fb.mensagem.substring(0,80))}${fb.mensagem.length > 80 ? '…' : ''}<\/td>
        <td><span class="badge ${fb.lido ? 'status-on' : 'status-off'}">${fb.lido ? 'Sim' : 'Não'}<\/span><\/td>
        <td><span class="badge ${fb.respondido ? 'status-on' : 'status-off'}">${fb.respondido ? 'Sim' : 'Não'}<\/span><\/td>
        <td>${new Date(fb.criado_em).toLocaleString()}<\/td>
      `;
      fragment.appendChild(row);
    });
    tbody.appendChild(fragment);
    allRows = Array.from(tbody.querySelectorAll('tr'));
    applySearch();
  }

  // ---------- Pesquisa em tempo real ----------
  function applySearch() {
    const term = document.getElementById('searchInput')?.value.toLowerCase().trim() || '';
    filteredRows = term === '' ? [...allRows] : allRows.filter(r => r.getAttribute('data-search').includes(term));
    currentPage = 1;
    updatePaginationDisplay();
    document.getElementById('totalCount').innerText = filteredRows.length;
  }

  // ---------- Paginação ----------
  function updatePaginationDisplay() {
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

  function nextPage() {
    const totalPages = Math.ceil(filteredRows.length / rowsPerPage);
    if (currentPage < totalPages) {
      currentPage++;
      updatePaginationDisplay();
    }
  }
  function prevPage() {
    if (currentPage > 1) {
      currentPage--;
      updatePaginationDisplay();
    }
  }

  // ---------- Refresh (carrega dados e renderiza) ----------
  window.refreshFeedbackTable = async function() {
    try {
      const res = await fetch('/api/private/feedback');
      const data = await res.json();
      if (data.success) {
        allFeedbacksData = data.data;
        renderTable();
        updateUnreadBadge();
      } else {
        showToast('Erro ao carregar feedback', 'error');
      }
    } catch (e) {
      showToast('Erro de conexão', 'error');
    }
  };

  // ---------- Inicialização e event listeners ----------
  document.addEventListener('DOMContentLoaded', () => {
    refreshFeedbackTable();

    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.addEventListener('input', applySearch);

    const rowsPerPageSelect = document.getElementById('rowsPerPageSelect');
    if (rowsPerPageSelect) {
      rowsPerPageSelect.addEventListener('change', (e) => {
        rowsPerPage = parseInt(e.target.value);
        currentPage = 1;
        updatePaginationDisplay();
      });
    }

    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    if (prevBtn) prevBtn.addEventListener('click', prevPage);
    if (nextBtn) nextBtn.addEventListener('click', nextPage);
  });

  // Ouvinte de clique nas linhas: chama função global selectFeedback (definida no index.ejs)
  document.getElementById('feedbackTableBody').addEventListener('click', (e) => {
    const row = e.target.closest('tr');
    if (row && row.getAttribute('data-id') && typeof window.selectFeedback === 'function') {
      window.selectFeedback(parseInt(row.getAttribute('data-id')));
    }
  });