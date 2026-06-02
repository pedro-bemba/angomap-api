(function() {
        // Paginação e pesquisa para a tabela de logs do dashboard
        const tbody = document.getElementById('dashboardLogsTableBody');
        if (!tbody) return;

        let allRows = Array.from(tbody.querySelectorAll('tr:not(.empty-row)'));
        let filteredRows = [...allRows];
        let currentPage = 1;
        let rowsPerPage = 5;

        const searchInput = document.getElementById('dashboardLogSearch');
        const rowsPerPageSelect = document.getElementById('dashboardRowsPerPage');
        const prevBtn = document.getElementById('dashboardPrevPage');
        const nextBtn = document.getElementById('dashboardNextPage');
        const pageInfoSpan = document.getElementById('dashboardPageInfo');

        function updateTable() {
            const start = (currentPage - 1) * rowsPerPage;
            const end = start + rowsPerPage;
            const rowsToShow = filteredRows.slice(start, end);

            // Esconde todas as linhas
            allRows.forEach(row => row.style.display = 'none');
            // Mostra apenas as da página actual
            rowsToShow.forEach(row => row.style.display = '');

            const totalPages = Math.ceil(filteredRows.length / rowsPerPage) || 1;
            pageInfoSpan.innerText = `Página ${currentPage} de ${totalPages}`;
            prevBtn.disabled = (currentPage === 1);
            nextBtn.disabled = (currentPage === totalPages);
        }

        function applySearch() {
            const term = searchInput.value.toLowerCase().trim();
            if (term === '') {
                filteredRows = [...allRows];
            } else {
                filteredRows = allRows.filter(row => {
                    const searchData = row.getAttribute('data-search') || '';
                    return searchData.includes(term);
                });
            }
            currentPage = 1;
            updateTable();
            // Atualizar contador
            const totalCountSpan = document.querySelector('.badge-log-count');
            if (totalCountSpan) totalCountSpan.innerText = filteredRows.length;
        }

        function changeRowsPerPage() {
            rowsPerPage = parseInt(rowsPerPageSelect.value);
            currentPage = 1;
            updateTable();
        }

        // Inicialização
        if (searchInput) searchInput.addEventListener('input', applySearch);
        if (rowsPerPageSelect) rowsPerPageSelect.addEventListener('change', changeRowsPerPage);
        if (prevBtn) prevBtn.addEventListener('click', () => { if (currentPage > 1) { currentPage--; updateTable(); } });
        if (nextBtn) nextBtn.addEventListener('click', () => {
            const totalPages = Math.ceil(filteredRows.length / rowsPerPage);
            if (currentPage < totalPages) { currentPage++; updateTable(); }
        });

        // Executa na primeira carga
        applySearch();
    })();