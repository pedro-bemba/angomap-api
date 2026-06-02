// Controle de etapas (apenas 2)
    let currentStep = 1;
    const totalSteps = 2;

    // Toggle password visibility
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('data-target');
            const input = document.getElementById(targetId);
            const icon = this.querySelector('i');
            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            } else {
                input.type = 'password';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            }
        });
    });

    function updateSteps() {
        for (let i = 1; i <= totalSteps; i++) {
            const step = document.querySelector(`.step[data-step="${i}"]`);
            const formStep = document.getElementById(`step-${i}`);
            if (i < currentStep) {
                step.classList.add('completed');
                step.classList.remove('active');
                if (formStep) formStep.classList.remove('active');
            } else if (i === currentStep) {
                step.classList.add('active');
                step.classList.remove('completed');
                if (formStep) formStep.classList.add('active');
            } else {
                step.classList.remove('active', 'completed');
                if (formStep) formStep.classList.remove('active');
            }
        }
    }

    function nextStep() {
        if (currentStep === 1) {
            const nome = document.getElementById('nome').value.trim();
            const email = document.getElementById('email').value.trim();
            let valid = true;
            if (!nome) {
                showFieldError('nome', true);
                valid = false;
            } else showFieldError('nome', false);
            if (!email || !email.includes('@')) {
                showFieldError('email', true);
                valid = false;
            } else showFieldError('email', false);
            if (!valid) return;
        }
        if (currentStep < totalSteps) {
            currentStep++;
            updateSteps();
        }
    }

    function prevStep() {
        if (currentStep > 1) {
            currentStep--;
            updateSteps();
        }
    }

    function showFieldError(fieldId, show, message = '') {
        const input = document.getElementById(fieldId);
        if (!input) return;
        if (show) {
            input.classList.add('is-invalid');
            if (message && input.nextElementSibling) input.nextElementSibling.innerText = message;
        } else {
            input.classList.remove('is-invalid');
        }
    }

    async function submitSignup() {
        const nome = document.getElementById('nome').value.trim();
        const email = document.getElementById('email').value.trim();
        const senha = document.getElementById('senha').value;
        const confirmar = document.getElementById('confirmar_senha').value;
        const terms = document.getElementById('terms').checked;

        // Validações finais
        if (!nome || !email) {
            showAlert('Preencha os dados pessoais primeiro!', 'error');
            currentStep = 1;
            updateSteps();
            return;
        }
        if (senha !== confirmar) {
            showAlert('As senhas não coincidem!', 'error');
            showFieldError('confirmar_senha', true, 'As senhas não coincidem');
            return;
        }
        if (senha.length < 6) {
            showAlert('A senha deve ter no mínimo 6 caracteres!', 'error');
            showFieldError('senha', true, 'Mínimo 6 caracteres');
            return;
        }
        if (!terms) {
            showAlert('Aceite os Termos de Serviço.', 'error');
            return;
        }

        // Enviar para o endpoint /auth/register (sem verificação)
        try {
            const response = await fetch('/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nome, email, senha })
            });
            const data = await response.json();

            if (response.ok && data.success) {
                showAlert(data.message || 'Conta criada com sucesso! Já pode fazer login.', 'success');
                // Limpar formulário e voltar para o início (opcional)
                document.getElementById('signupForm').reset();
                currentStep = 1;
                updateSteps();
                // Limpar mensagens de erro
                document.querySelectorAll('.form-control').forEach(field => field.classList.remove('is-invalid'));
                // Após 2 segundos, mudar para a aba de login (se existir a função switchTab)
                setTimeout(() => {
                    if (typeof switchTab === 'function') switchTab('login');
                }, 2000);
            } else {
                const errorMsg = data.message || 'Erro no cadastro. Tente novamente.';
                showAlert(errorMsg, 'error');
                if (errorMsg.includes('Email já registado')) {
                    showFieldError('email', true, 'Este e-mail já está em uso');
                }
            }
        } catch (error) {
            console.error(error);
            showAlert('Erro de conexão com o servidor.', 'error');
        }
    }

    function showAlert(message, type) {
        const container = document.getElementById('alerts-container');
        if (!container) return;
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert-message alert-${type}`;
        alertDiv.innerHTML = `<i class="fas fa-${type === 'error' ? 'exclamation-triangle' : 'check-circle'} me-2"></i> ${message}`;
        container.innerHTML = '';
        container.appendChild(alertDiv);
        setTimeout(() => alertDiv.remove(), 5000);
    }