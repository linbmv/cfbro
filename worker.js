// Cloudflare Worker - WARP集成代理服务器
export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);

        // 处理CORS
        if (request.method === 'OPTIONS') {
            return handleCORS();
        }

        // API路由处理
        if (url.pathname.startsWith('/api/')) {
            return handleAPIRequest(request, url, env);
        }

        // 返回静态文件
        return handleStaticRequest(request, env);
    }
};

// CORS处理
function handleCORS() {
    return new Response(null, {
        status: 200,
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        }
    });
}

// API请求处理
async function handleAPIRequest(request, url, env) {
    const path = url.pathname;

    try {
        switch (path) {
            case '/api/warp-info':
                return await handleWarpInfo(request);
            case '/api/proxy':
                return await handleProxyRequest(request);
            case '/api/apply-identity':
                return await handleApplyIdentity(request);
            case '/api/warp-nodes':
                return await handleWarpNodes(request);
            default:
                return new Response('API endpoint not found', { status: 404 });
        }
    } catch (error) {
        return new Response(JSON.stringify({
            error: error.message,
            timestamp: Date.now()
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

// 获取WARP信息
async function handleWarpInfo(request) {
    const clientIP = request.headers.get('CF-Connecting-IP') || 'Unknown';
    const country = request.cf?.country || 'Unknown';
    const city = request.cf?.city || 'Unknown';
    const timezone = request.cf?.timezone || 'Unknown';
    const asn = request.cf?.asn || 'Unknown';
    const colo = request.cf?.colo || 'Unknown';

    const warpInfo = {
        clientIP,
        country,
        city,
        timezone,
        asn,
        colo,
        warpEnabled: true,
        connectionType: request.cf?.httpProtocol || 'Unknown',
        tlsVersion: request.cf?.tlsVersion || 'Unknown',
        timestamp: Date.now()
    };

    return new Response(JSON.stringify(warpInfo), {
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
        }
    });
}

// 代理请求处理
async function handleProxyRequest(request) {
    const warpNodes = [
        { name: '美国-西海岸', ip: '104.21.49.234', location: 'US', city: 'San Francisco' },
        { name: '美国-东海岸', ip: '104.21.48.234', location: 'US', city: 'New York' },
        { name: '日本-东京', ip: '104.21.47.234', location: 'JP', city: 'Tokyo' },
        { name: '德国-法兰克福', ip: '104.21.46.234', location: 'DE', city: 'Frankfurt' },
        { name: '新加坡', ip: '104.21.45.234', location: 'SG', city: 'Singapore' },
        { name: '英国-伦敦', ip: '104.21.44.234', location: 'GB', city: 'London' },
        { name: '韩国-首尔', ip: '104.21.43.234', location: 'KR', city: 'Seoul' },
        { name: '澳大利亚-悉尼', ip: '104.21.42.234', location: 'AU', city: 'Sydney' }
    ];

    const randomNode = warpNodes[Math.floor(Math.random() * warpNodes.length)];

    const proxyResponse = {
        success: true,
        node: randomNode,
        proxyIP: randomNode.ip,
        timestamp: Date.now(),
        connectionId: Math.random().toString(36).substr(2, 9)
    };

    return new Response(JSON.stringify(proxyResponse), {
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
        }
    });
}

// 应用身份修改
async function handleApplyIdentity(request) {
    try {
        const identityData = await request.json();

        // 这里可以实现真实的身份修改逻辑
        // 例如修改User-Agent、屏幕分辨率等

        const applyResponse = {
            success: true,
            applied: {
                userAgent: identityData.userAgent,
                screenResolution: identityData.screenResolution,
                timezone: identityData.timezone,
                language: identityData.language,
                webgl: identityData.webgl,
                canvas: identityData.canvas
            },
            timestamp: Date.now()
        };

        return new Response(JSON.stringify(applyResponse), {
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            }
        });
    } catch (error) {
        return new Response(JSON.stringify({
            success: false,
            error: 'Invalid identity data',
            timestamp: Date.now()
        }), {
            status: 400,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            }
        });
    }
}

// 获取WARP节点列表
async function handleWarpNodes(request) {
    const nodes = [
        { id: 'us-west', name: '美国-西海岸', location: 'US', city: 'San Francisco', latency: 50 },
        { id: 'us-east', name: '美国-东海岸', location: 'US', city: 'New York', latency: 80 },
        { id: 'jp-tokyo', name: '日本-东京', location: 'JP', city: 'Tokyo', latency: 120 },
        { id: 'de-frankfurt', name: '德国-法兰克福', location: 'DE', city: 'Frankfurt', latency: 150 },
        { id: 'sg-singapore', name: '新加坡', location: 'SG', city: 'Singapore', latency: 100 },
        { id: 'gb-london', name: '英国-伦敦', location: 'GB', city: 'London', latency: 140 },
        { id: 'kr-seoul', name: '韩国-首尔', location: 'KR', city: 'Seoul', latency: 110 },
        { id: 'au-sydney', name: '澳大利亚-悉尼', location: 'AU', city: 'Sydney', latency: 180 }
    ];

    return new Response(JSON.stringify({
        success: true,
        nodes: nodes,
        total: nodes.length,
        timestamp: Date.now()
    }), {
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
        }
    });
}

// 静态文件处理
async function handleStaticRequest(request, env) {
    const url = new URL(request.url);
    let path = url.pathname;

    // 1. 如果是根路径，则映射到 /public/index.html
    if (path === '/') {
        path = '/public/index.html';
    }
    // 2. 如果请求的是根目录下的文件（如 script.js），也从 public 提供
    else if (!path.startsWith('/public/')) {
        const potentialAssetPath = '/public' + path;
        // 简单检查一下常见的前端资源
        if (potentialAssetPath.endsWith('.js') || potentialAssetPath.endsWith('.css') || potentialAssetPath.endsWith('.html')) {
            path = potentialAssetPath;
        }
    }

    try {
        // 从ASSETS绑定获取文件
        // 注意：一键部署时，env.ASSETS 会由Cloudflare自动提供
        const asset = await env.ASSETS.fetch(new URL(path, request.url));

        // 如果文件找不到，并且是HTML请求，则返回SPA入口
        if (asset.status === 404 && url.pathname.endsWith('/')) {
            const spaIndex = await env.ASSETS.fetch(new URL('/public/index.html', request.url));
            if (spaIndex.status === 200) {
                return spaIndex;
            }
        }

        return asset;
    } catch (e) {
        // 如果 env.ASSETS 不可用（例如在本地测试时没有配置）
        // 我们可以返回一个更友好的错误提示
        if (e.message.includes("ASSETS")) {
            return new Response(
                '静态资源服务 (ASSETS) 未配置。请确保您的 wrangler.toml 或 Cloudflare Pages 项目设置正确。',
                { status: 500 }
            );
        }
        return new Response('File not found', { status: 404 });
    }
}
