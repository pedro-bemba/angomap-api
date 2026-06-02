// middlewares/error.js

/**
 * Normaliza o erro recebido, garantindo que seja uma instância de Error
 */
function normalizeError(err) {
    if (err instanceof Error) return err;
    const newErr = new Error(err?.message || 'Erro desconhecido');
    newErr.status = err?.status || 500;
    return newErr;
}

/**
 * Retorna título amigável para o código HTTP
 */
function getTitleForStatus(status) {
    const titles = {
        400: 'Requisição inválida',
        401: 'Não autenticado',
        403: 'Acesso negado',
        404: 'Página não encontrada',
        408: 'Tempo limite da requisição',
        429: 'Muitas requisições',
        500: 'Erro interno do servidor',
        502: 'Serviço indisponível',
        503: 'Serviço em manutenção'
    };
    return titles[status] || 'Erro do servidor';
}

/**
 * Middleware global de tratamento de erros
 */
function errorHandler(err, req, res, next) {
    // Normaliza o erro
    const normalizedErr = normalizeError(err);
    const status = normalizedErr.status || 500;
    const message = normalizedErr.message || 'Erro interno do servidor';

    // Log do erro (apenas no backend, não exposto ao cliente)
    console.error(`[ERROR] ${status} - ${message}`);
    if (process.env.NODE_ENV === 'development') {
        console.error(normalizedErr.stack);
    }

    // Se a resposta já foi enviada, delega para o próximo (não deve ocorrer)
    if (res.headersSent) {
        return next(err);
    }

    // Resposta para requisições AJAX/API → JSON
    if (req.xhr || req.headers.accept?.includes('application/json')) {
        return res.status(status).json({
            success: false,
            message,
            ...(process.env.NODE_ENV === 'development' && { stack: normalizedErr.stack })
        });
    }

    // Para requisições normais (navegador) → página HTML de erro
    // Desativa qualquer layout definido anteriormente (evita herança de layouts do admin/auth)
    res.locals.noLayout = true;

    const viewData = {
        title: getTitleForStatus(status),
        errorCode: status,
        message: message,
        details: process.env.NODE_ENV === 'development' ? normalizedErr.stack : null
    };

    // Tenta renderizar a view específica (error/404.ejs, error/500.ejs, ...)
    res.status(status);
    res.render(`error/${status}`, viewData, (renderErr, html) => {
        if (renderErr) {
            // Fallback inline (se a view não existir ou houver erro na renderização)
            const inlineHtml = `
                <!DOCTYPE html>
                <html lang="pt">
                <head>
                <link rel="icon" type="image/png" sizes="16x16" href="/images/favicon_io/favicon-16x16.png">

<link rel="apple-touch-icon" href="/images/favicon_io/apple-touch-icon.png">

<link rel="manifest" href="/images/favicon_io/site.webmanifest">
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>${status} - ${getTitleForStatus(status)}</title>
                    <style>
                        body {
                            font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                            background: #0a0e27;
                            color: #f3f4f6;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            min-height: 100vh;
                            margin: 0;
                            padding: 20px;
                            text-align: center;
                        }
                        .error-box {
                            max-width: 500px;
                        }
                        .error-code {
                            font-size: 6rem;
                            font-weight: 800;
                            color: #00ff9d;
                            margin-bottom: 0.5rem;
                        }
                        .error-title {
                            font-size: 1.5rem;
                            margin-bottom: 1rem;
                        }
                        .error-message {
                            color: #9ca3af;
                            margin-bottom: 2rem;
                        }
                        .btn-home {
                            background: #00ff9d;
                            color: #0a0e27;
                            text-decoration: none;
                            padding: 10px 24px;
                            border-radius: 40px;
                            font-weight: 600;
                            transition: 0.2s;
                            display: inline-block;
                        }
                        .btn-home:hover {
                            background: #00cc7d;
                            transform: translateY(-2px);
                        }
                        details {
                            margin-top: 2rem;
                            text-align: left;
                            font-size: 0.7rem;
                            background: rgba(0,0,0,0.3);
                            border-radius: 8px;
                            padding: 0.5rem;
                        }
                        pre {
                            white-space: pre-wrap;
                            word-break: break-word;
                        }
                    </style>
                </head>
                <body>
                    <div class="error-box">
                        <div class="error-code">${status}</div>
                        <h1 class="error-title">${getTitleForStatus(status)}</h1>
                        <p class="error-message">${message}</p>
                        <a href="/" class="btn-home">Voltar ao início</a>
                    </div>
                </body>
                </html>
            `;
            return res.send(inlineHtml);
        }
        res.send(html);
    });
}

/**
 * Middleware para capturar rotas não encontradas (404)
 */
function notFoundHandler(req, res) {
    const err = new Error('Rota não encontrada');
    err.status = 404;
    errorHandler(err, req, res, () => {});
}

module.exports = { errorHandler, notFoundHandler };