    (function() {
        // Partículas flutuantes
        const particlesContainer = document.querySelector('.code-particles');
        if (particlesContainer) {
            const codeSnippets = ['{ }', '()', '=>', 'const', 'let', 'async', 'await', 'fetch', 'JSON', 'API', 'GET', 'POST', 'axios', 'data', 'map', 'filter'];
            for(let i = 0; i < 12; i++) {
                const particle = document.createElement('div');
                particle.className = 'particle';
                particle.textContent = codeSnippets[Math.floor(Math.random() * codeSnippets.length)];
                particle.style.left = Math.random() * 100 + '%';
                particle.style.top = Math.random() * 100 + '%';
                particle.style.fontSize = (Math.random() * 10 + 8) + 'px';
                particle.style.animation = `float ${Math.random() * 15 + 10}s linear infinite`;
                particlesContainer.appendChild(particle);
            }
        }

        // ========== TODOS OS ENDPOINTS PÚBLICOS ==========
        const endpoints = [
            // Províncias
            { path: "/api/public/provincias", method: "GET", description: "Lista todas as províncias ativas" },
            { path: "/api/public/provincias/paginate?page=1&limit=10", method: "GET", description: "Lista províncias com paginação (parâmetros: page, limit)" },
            { path: "/api/public/provincias/{id}", method: "GET", description: "Obtém uma província específica (substitua {id} por um número)" },
            { path: "/api/public/provincias/nome/{nome}", method: "GET", description: "Obtém uma província pelo nome (substitua {nome} ex: Luanda)" },
            { path: "/api/public/provincias/search/{termo}", method: "GET", description: "Pesquisa províncias por termo (substitua {termo})" },
            { path: "/api/public/provincias/{id}/municipios", method: "GET", description: "Lista todos os municípios de uma província" },
            // Municípios
            { path: "/api/public/municipios", method: "GET", description: "Lista todos os municípios ativos" },
            { path: "/api/public/municipios/paginate?page=1&limit=10", method: "GET", description: "Lista municípios com paginação" },
            { path: "/api/public/municipios/{id}", method: "GET", description: "Obtém um município específico" },
            { path: "/api/public/municipios/nome/{nome}", method: "GET", description: "Obtém um município pelo nome" },
            { path: "/api/public/municipios/search/{termo}", method: "GET", description: "Pesquisa municípios por termo" },
            { path: "/api/public/municipios/provincia/{provinciaId}", method: "GET", description: "Lista municípios de uma província (ID da província)" },
            { path: "/api/public/municipios/{id}/comunas", method: "GET", description: "Lista todas as comunas de um município" },
            // Comunas
            { path: "/api/public/comunas", method: "GET", description: "Lista todas as comunas ativas" },
            { path: "/api/public/comunas/paginate?page=1&limit=10", method: "GET", description: "Lista comunas com paginação" },
            { path: "/api/public/comunas/{id}", method: "GET", description: "Obtém uma comuna específica" },
            { path: "/api/public/comunas/nome/{nome}", method: "GET", description: "Obtém uma comuna pelo nome" },
            { path: "/api/public/comunas/search/{termo}", method: "GET", description: "Pesquisa comunas por termo" },
            { path: "/api/public/comunas/municipio/{municipioId}", method: "GET", description: "Lista comunas de um município" }
        ];

        const input = document.getElementById('apiCommandInput');
        const suggestionsDiv = document.getElementById('autocompleteSuggestions');
        let selectedIndex = -1;
        let currentEndpoint = null;

        // Função para substituir placeholders por valores de exemplo
        function buildTestableUrl(path) {
            let url = path;
            // Substituir placeholders por valores de exemplo
            url = url.replace(/\{id\}/g, '1');
            url = url.replace(/\{nome\}/g, 'Luanda');
            url = url.replace(/\{termo\}/g, 'Luanda');
            url = url.replace(/\{provinciaId\}/g, '1');
            url = url.replace(/\{municipioId\}/g, '1');
            return url;
        }

        function updateSuggestions(value) {
            if (!value.trim()) {
                suggestionsDiv.style.display = 'none';
                return;
            }
            const filtered = endpoints.filter(ep => ep.path.toLowerCase().includes(value.toLowerCase()));
            if (filtered.length === 0) {
                suggestionsDiv.style.display = 'none';
                return;
            }
            suggestionsDiv.innerHTML = filtered.map((ep, idx) => 
                `<div class="suggestion" data-index="${idx}" data-path="${ep.path}" data-method="${ep.method}" data-desc="${ep.description}">
                    <span style="color:#00ff9d">${ep.method}</span> ${ep.path}
                 </div>`
            ).join('');
            suggestionsDiv.style.display = 'block';
            selectedIndex = -1;
            document.querySelectorAll('.suggestion').forEach(el => {
                el.addEventListener('click', () => {
                    const path = el.getAttribute('data-path');
                    const method = el.getAttribute('data-method');
                    const desc = el.getAttribute('data-desc');
                    input.value = path;
                    suggestionsDiv.style.display = 'none';
                    currentEndpoint = { path, method, description: desc };
                    updateExamples(path, method);
                });
            });
        }

        function updateExamples(path, method) {
            const baseUrl = window.location.origin;
            const fullUrl = baseUrl + path;
            // curl
            document.querySelector('#code-curl pre code').innerHTML = `curl ${fullUrl}`;
            // JavaScript fetch
            let fetchExample = `fetch('${fullUrl}')\n  .then(response => response.json())\n  .then(data => console.log(data))\n  .catch(error => console.error('Erro:', error));`;
            document.querySelector('#code-js pre code').innerHTML = fetchExample;
            // Python
            let pythonExample = `import requests\nresponse = requests.get('${fullUrl}')\ndata = response.json()\nprint(data)`;
            document.querySelector('#code-python pre code').innerHTML = pythonExample;
            // PHP
            let phpExample = `<?php\n$ch = curl_init();\ncurl_setopt($ch, CURLOPT_URL, '${fullUrl}');\ncurl_setopt($ch, CURLOPT_RETURNTRANSFER, true);\n$response = curl_exec($ch);\ncurl_close($ch);\necho $response;\n?>`;
            document.querySelector('#code-php pre code').innerHTML = phpExample;
        }

        function handleKeyDown(e) {
            const suggestions = document.querySelectorAll('.suggestion');
            if (!suggestions.length) return;
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                selectedIndex = (selectedIndex + 1) % suggestions.length;
                updateSelected(suggestions);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                selectedIndex = (selectedIndex - 1 + suggestions.length) % suggestions.length;
                updateSelected(suggestions);
            } else if (e.key === 'Enter') {
                if (selectedIndex >= 0 && suggestions[selectedIndex]) {
                    suggestions[selectedIndex].click();
                }
            }
        }

        function updateSelected(suggestions) {
            suggestions.forEach((s, idx) => {
                if (idx === selectedIndex) {
                    s.classList.add('selected');
                    s.scrollIntoView({ block: 'nearest' });
                } else {
                    s.classList.remove('selected');
                }
            });
        }

        input.addEventListener('input', (e) => updateSuggestions(e.target.value));
        input.addEventListener('keydown', handleKeyDown);
        document.addEventListener('click', (e) => {
            if (!input.contains(e.target) && !suggestionsDiv.contains(e.target)) {
                suggestionsDiv.style.display = 'none';
            }
        });

        // Testar API (substitui placeholders)
        const testBtn = document.getElementById('testApiBtn');
        const responsePanel = document.getElementById('apiResponsePanel');
        const responseContent = document.getElementById('responseContent');
        const responseStatus = document.getElementById('responseStatus');

        testBtn.addEventListener('click', async () => {
            let rawPath = input.value.trim();
            if (!rawPath) {
                alert("Digite ou selecione um endpoint primeiro.");
                return;
            }
            // Construir URL testável (substitui placeholders)
            let requestPath = buildTestableUrl(rawPath);
            const url = window.location.origin + requestPath;
            responsePanel.style.display = 'block';
            responseContent.textContent = "A carregar...";
            responseStatus.textContent = "";

            try {
                const res = await fetch(url);
                const statusCode = res.status;
                let data;
                try {
                    data = await res.json();
                } catch(e) {
                    data = { error: "Resposta não é JSON" };
                }
                responseStatus.textContent = `Status: ${statusCode} ${res.statusText}`;
                responseContent.textContent = JSON.stringify(data, null, 2);
            } catch (error) {
                responseStatus.textContent = "Erro na requisição";
                responseContent.textContent = error.message;
            }
        });

        // Abas de exemplos
        const tabs = document.querySelectorAll('.code-tab');
        const panes = document.querySelectorAll('.code-pane');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const lang = tab.getAttribute('data-lang');
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                panes.forEach(p => p.classList.remove('active'));
                document.getElementById(`code-${lang}`).classList.add('active');
            });
        });
    })();