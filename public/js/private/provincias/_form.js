  let currentId = null;
  const form = document.getElementById('provinciaForm');
  const alertBox = document.getElementById('formAlert');
  const submitBtn = document.getElementById('submitBtn');

  function showAlert(message, type = 'error') {
    alertBox.className = `alert ${type}`;
    alertBox.innerHTML = message;
    alertBox.style.display = 'block';
    setTimeout(() => alertBox.style.display = 'none', 4000);
  }

  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.textContent = isLoading ? 'Salvando...' : 'Salvar';
  }

  function resetForm() {
    currentId = null;
    form.reset();
    document.getElementById('estado').checked = true;
    document.getElementById('formTitle').innerText = 'Nova Província';
    showAlert('Formulário limpo para novo registo', 'success');
  }

  document.getElementById('resetFormBtn').onclick = resetForm;

  // Submissão do formulário
  form.onsubmit = async (e) => {
    e.preventDefault();
    const nome = form.nome.value.trim();
    if (!nome) return showAlert('O nome da província é obrigatório.', 'error');

    setLoading(true);
    try {
      const url = currentId ? `/api/private/provincias/${currentId}` : '/api/private/provincias';
      const method = currentId ? 'PUT' : 'POST';
      const payload = {
        nome: nome,
        capital: form.capital.value.trim(),
        estado: document.getElementById('estado').checked ? 1 : 0
      };

      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erro na operação');

      showAlert('Operação realizada com sucesso.', 'success');
      resetForm();
      if (typeof refreshTable === 'function') await refreshTable();
    } catch (err) {
      showAlert(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Editar província (chamado pela tabela)
  window.editProvincia = async (id) => {
    currentId = id;
    try {
      const res = await fetch(`/api/private/provincias/${id}`);
      if (!res.ok) throw new Error('Falha ao carregar dados');
      const response = await res.json();
      const provincia = response.data;   // estrutura real: { success, data }

      form.nome.value = provincia.nome;
      form.capital.value = provincia.capital || '';
      document.getElementById('estado').checked = provincia.estado == 1;
      document.getElementById('formTitle').innerText = 'Editar Província';
      showAlert(`Editando: ${provincia.nome}`, 'info');
      document.querySelector('.form-panel').scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      showAlert('Não foi possível carregar os dados da província.', 'error');
    }
  };