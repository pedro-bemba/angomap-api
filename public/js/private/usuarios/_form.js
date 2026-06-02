  let currentId = null;
  const form = document.getElementById('usuarioForm');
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
    document.getElementById('role').value = 'user';
    document.getElementById('formTitle').innerText = 'Novo Utilizador';
  }

  const resetBtn = document.getElementById('resetFormBtn');
  if (resetBtn && !resetBtn.disabled) {
    resetBtn.onclick = reset;
  }

  if (form && !btn.disabled) {
    form.onsubmit = async (e) => {
      e.preventDefault();
      const nome = form.nome.value.trim();
      const email = form.email.value.trim();
      const role = form.role.value;
      const senha = form.senha.value;
      const estado = form.estado.checked ? 1 : 0;

      if (!nome) return show('Nome obrigatório');
      if (!email) return show('Email obrigatório');
      if (!role) return show('Selecione o nível de acesso');

      // Se for criação, senha é obrigatória
      if (!currentId && !senha) return show('Senha é obrigatória na criação');

      loading(true);
      try {
        const url = currentId ? `/api/private/usuarios/${currentId}` : '/api/private/usuarios';
        const method = currentId ? 'PUT' : 'POST';
        const payload = { nome, email, role, estado };
        if (senha) payload.senha = senha;

        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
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
  }

  window.editUsuario = async (id) => {
    // Verifica se o formulário está habilitado (apenas super admin chama esta função)
    if (btn.disabled) return;
    currentId = id;
    try {
      const res = await fetch(`/api/private/usuarios/${id}`);
      if (!res.ok) throw new Error('Erro ao carregar dados');
      const data = await res.json();
      form.nome.value = data.nome;
      form.email.value = data.email;
      form.role.value = data.role;
      form.estado.checked = data.estado == 1;
      document.getElementById('formTitle').innerText = 'Editar Utilizador';
      document.querySelector('.form-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      show('Não foi possível carregar os dados.');
    }
  };