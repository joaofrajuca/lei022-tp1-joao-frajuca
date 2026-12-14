
const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            status: 401,
            title: 'Não autenticado',
            detail: 'É necessário iniciar sessão'
        });
    }

    const token = authHeader.substring(7);

    try {
        const payload = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256']
            }
        );

        if (
            !payload.sub ||
            !Number.isInteger(Number(payload.sub)) ||
            !['USER', 'ADMIN'].includes(payload.role)
        ) {
            return res.status(401).json({
                status: 401,
                title: 'Não autenticado',
                detail: 'Credencial inválida'
            });
        }

        req.user = {
            id: Number(payload.sub),
            role: payload.role
        };

        next();
    } catch (error) {
        return res.status(401).json({
            status: 401,
            title: 'Não autenticado',
            detail: 'Credencial inválida ou expirada'
        });
    }
}

function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                status: 403,
                title: 'Acesso recusado',
                detail: 'Não tem permissões para executar esta operação'
            });
        }

        next();
    };
}

module.exports = {
    authenticateToken,
    requireRole
};
