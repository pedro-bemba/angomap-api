  let currentFeedbackId = null;
  let feedbacksData = [];

  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast-notify ${type}`;
    toast.innerHTML = `<div style="display: flex; align-items: center; gap: 0.5rem;"><i class="fas fa-${type === 'success' ? 'check-circle' : (type === 'error' ? 'exclamation-triangle' : 'info-circle')}"></i><span>${message}</span></div>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  // Função global para seleccionar um feedback (chamada pela tabela)
  window.selectFeedback = async (id) => {
    currentFeedbackId = id;
    try {
      const res = await fetch(`/api/private/feedback/${id}`);
      const data = await res.json();
      if (data.success) {
        const fb = data.data;
        document.getElementById('detailEmail').innerText = fb.email;
        document.getElementById('detailMensagem').innerText = fb.mensagem;
        document.getElementById('detailData').innerText = new Date(fb.criado_em).toLocaleString();
        const respostaHtml = fb.resposta ? fb.resposta : '<em>Nenhuma resposta ainda</em>';
        document.getElementById('detailResposta').innerHTML = respostaHtml;
        document.getElementById('respostaTexto').value = '';
        document.getElementById('feedbackDetails').style.display = 'block';
        document.getElementById('noSelection').style.display = 'none';
      } else {
        showToast('Erro ao carregar detalhes', 'error');
      }
    } catch (err) {
      showToast('Erro de conexão', 'error');
    }
  };

  function clearSelection() {
    currentFeedbackId = null;
    document.getElementById('feedbackDetails').style.display = 'none';
    document.getElementById('noSelection').style.display = 'block';
  }

  document.getElementById('resetFormBtn').addEventListener('click', clearSelection);

  document.getElementById('btnMarcarLido').addEventListener('click', async () => {
    if (!currentFeedbackId) return;
    try {
      const res = await fetch(`/api/private/feedback/${currentFeedbackId}/lido`, { method: 'PATCH' });
      const data = await res.json();
      if (data.success) {
        showToast('Feedback marcado como lido', 'success');
        if (typeof refreshTable === 'function') await refreshTable();
        clearSelection();
      } else {
        showToast(data.message || 'Erro', 'error');
      }
    } catch (err) {
      showToast('Erro de conexão', 'error');
    }
  });

  document.getElementById('btnEnviarResposta').addEventListener('click', async () => {
    if (!currentFeedbackId) return;
    const resposta = document.getElementById('respostaTexto').value.trim();
    if (!resposta) {
      showToast('Escreva uma resposta antes de enviar', 'error');
      return;
    }
    try {
      const res = await fetch(`/api/private/feedback/${currentFeedbackId}/responder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resposta })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Resposta enviada com sucesso', 'success');
        if (typeof refreshTable === 'function') await refreshTable();
        clearSelection();
      } else {
        showToast(data.message || 'Erro', 'error');
      }
    } catch (err) {
      showToast('Erro de conexão', 'error');
    }
  });

  // Adicionar evento de clique nas linhas da tabela (via delegação)
  document.addEventListener('click', (e) => {
    const row = e.target.closest('#feedbackTableBody tr');
    if (row && row.getAttribute('data-id')) {
      const id = parseInt(row.getAttribute('data-id'));
      selectFeedback(id);
    }
  });