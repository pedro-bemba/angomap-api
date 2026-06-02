// Alternar entre formulários
        function switchTab(form) {
            const loginForm = document.getElementById('login-form');
            const signupForm = document.getElementById('signup-form');
            const tabs = document.querySelectorAll('.auth-tab');
            
            if (form === 'login') {
                loginForm.classList.add('active');
                signupForm.classList.remove('active');
                tabs[0].classList.add('active');
                tabs[1].classList.remove('active');
            } else {
                loginForm.classList.remove('active');
                signupForm.classList.add('active');
                tabs[0].classList.remove('active');
                tabs[1].classList.add('active');
            }
        }
        
        // Event listeners das tabs
        document.querySelectorAll('.auth-tab').forEach((tab, index) => {
            tab.addEventListener('click', () => {
                switchTab(index === 0 ? 'login' : 'signup');
            });
        });
        
        // Mostrar alertas
        function showAlert(message, type) {
            const container = document.getElementById('alerts-container');
            const alertDiv = document.createElement('div');
            alertDiv.className = `alert-message alert-${type}`;
            alertDiv.innerHTML = `<i class="fas fa-${type === 'error' ? 'exclamation-triangle' : 'check-circle'} me-1"></i> ${message}`;
            container.innerHTML = '';
            container.appendChild(alertDiv);
            
            // Scroll suave para o alerta
            alertDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            
            setTimeout(() => {
                alertDiv.style.opacity = '0';
                alertDiv.style.transition = 'opacity 0.3s';
                setTimeout(() => alertDiv.remove(), 300);
            }, 5000);
        }
        
        // Verificar mensagens da URL
        document.addEventListener('DOMContentLoaded', function() {
            const urlParams = new URLSearchParams(window.location.search);
            if (urlParams.get('error')) {
                showAlert(decodeURIComponent(urlParams.get('error')), 'error');
            }
            if (urlParams.get('success')) {
                showAlert(decodeURIComponent(urlParams.get('success')), 'success');
            }
        });