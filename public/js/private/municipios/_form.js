  let currentId = null;
  const form = document.getElementById('municipioForm');
  const alertBox = document.getElementById('formAlert');
  const btn = document.getElementById('submitBtn');

  function show(msg, type = 'error') {
    alertBox.className = `alert ${type}`;
    alertBox.textContent = msg;
    alertBox.style.display = 'block';
    setTimeout(() => alertBox.style.display = 'none', 5000);
  }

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

  function loading(state) {
    btn.disabled = state;
    btn.textContent = state ? 'Salvando...' : 'Salvar';
  }

  function reset() {
    currentId = null;
    form.reset();
    document.getElementById('estado').checked = true;
    document.getElementById('id_provincia').value = '';
    document.getElementById('formTitle').innerText = 'Novo Município';
  }

  document.getElementById('resetFormBtn').onclick = reset;

  form.onsubmit = async (e) => {
    e.preventDefault();
    const nome = form.nome.value.trim();
    const id_provincia = form.id_provincia.value;
    if (!nome) return show('Nome obrigatório');
    if (!id_provincia) return show('Selecione a província');

    loading(true);
    try {
      const url = currentId ? `/api/private/municipios/${currentId}` : '/api/private/municipios';
      const method = currentId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome,
          id_provincia: parseInt(id_provincia),
          estado: form.estado.checked ? 1 : 0
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erro na operação');
      show('Salvo com sucesso', 'success');
      reset();
      if (typeof refreshTable === 'function') await refreshTable();
    } catch (err) {
      show(err.message);
    } finally {
      loading(false);
    }
  };

  window.editMunicipio = async (id) => {
    currentId = id;
    try {
      const res = await fetch(`/api/private/municipios/${id}`);
      if (!res.ok) throw new Error('Erro ao carregar dados');
      const data = await res.json();
      form.nome.value = data.nome;
      form.id_provincia.value = data.id_provincia;
      form.estado.checked = data.estado == 1;
      document.getElementById('formTitle').innerText = 'Editar Município';
      document.querySelector('.form-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      show('Não foi possível carregar os dados.');
    }
  };