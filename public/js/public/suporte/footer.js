document.getElementById('feedbackForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        const email = document.getElementById('feedbackEmail').value.trim();
        const mensagem = document.getElementById('feedbackMessage').value.trim();
        const statusDiv = document.getElementById('feedbackStatus');

        if (!email || !mensagem) {
            statusDiv.innerHTML = '<span class="text-danger">Preencha email e mensagem.</span>';
            return;
        }

        try {
            const response = await fetch('/api/public/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, mensagem })
            });
            const data = await response.json();
            if (response.ok && data.success) {
                statusDiv.innerHTML = '<span class="text-success">✓ Feedback enviado. Obrigado!</span>';
                document.getElementById('feedbackForm').reset();
                setTimeout(() => statusDiv.innerHTML = '', 5000);
            } else {
                statusDiv.innerHTML = '<span class="text-danger">Erro: ' + (data.message || 'Tente novamente') + '</span>';
            }
        } catch (err) {
            statusDiv.innerHTML = '<span class="text-danger">Erro de conexão.</span>';
        }
    });