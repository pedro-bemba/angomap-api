    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login_email').value.trim();
        const password = document.getElementById('login_password').value;
        if (!email || !password) {
            showLoginAlert('Preencha e-mail e senha', 'error');
            return;
        }
        try {
            const response = await fetch('/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, senha: password }) // campo "senha" conforme controller
            });
            const data = await response.json();
            if (response.ok && data.success) {
                showLoginAlert('Login efetuado com sucesso! Redirecionando...', 'success');
                setTimeout(() => {
                    window.location.href = '/admin/dashboard'; // ou página inicial
                }, 1500);
            } else {
                let msg = data.message || 'Falha no login. Verifique suas credenciais.';
                if (data.message && data.message.includes('verificada')) {
                    msg = 'Conta não verificada. Verifique o código enviado por e-mail.';
                }
                showLoginAlert(msg, 'error');
            }
        } catch (error) {
            console.error(error);
            showLoginAlert('Erro de conexão com o servidor.', 'error');
        }
    });

    function showLoginAlert(message, type) {
        const container = document.getElementById('loginAlertsContainer');
        if (!container) return;
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert-message alert-${type}`;
        alertDiv.innerHTML = `<i class="fas fa-${type === 'error' ? 'exclamation-triangle' : 'check-circle'} me-2"></i> ${message}`;
        container.innerHTML = '';
        container.appendChild(alertDiv);
        setTimeout(() => alertDiv.remove(), 5000);
    }