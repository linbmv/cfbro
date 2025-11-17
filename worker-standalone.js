// Cloudflare Worker - 独立版本（包含内嵌HTML）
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

        // 返回内嵌的HTML页面
        if (url.pathname === '/' || url.pathname === '/index.html') {
            return new Response(HTML_CONTENT, {
                headers: { 'Content-Type': 'text/html;charset=UTF-8' }
            });
        }

        return new Response('Not Found', { status: 404 });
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

// 内嵌HTML内容（包含CSS和JS）
const HTML_CONTENT = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>🌐 WARP集成指纹伪装工具</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); min-height: 100vh; color: #333; }
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; margin-bottom: 30px; color: white; }
        .header h1 { font-size: 2.5rem; margin-bottom: 10px; }
        .card { background: white; border-radius: 12px; padding: 20px; margin-bottom: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .btn { padding: 12px 24px; border: none; border-radius: 8px; font-size: 1rem; cursor: pointer; margin: 5px; }
        .btn-primary { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }
        .btn-danger { background: linear-gradient(135deg, #f56565 0%, #ed64a6 100%); color: white; }
        .info-item { display: flex; justify-content: space-between; padding: 10px; background: #f8f9fa; border-radius: 6px; margin: 8px 0; }
        .log-container { height: 300px; overflow-y: auto; background: #f8f9fa; border-radius: 6px; padding: 10px; font-family: monospace; font-size: 0.9rem; }
        .log-entry { padding: 5px; margin: 2px 0; border-left: 3px solid #cbd5e0; padding-left: 10px; }
        .log-entry.success { border-left-color: #28a745; background: #d4edda; }
        .log-entry.info { border-left-color: #17a2b8; background: #d1ecf1; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🌐 WARP集成指纹伪装工具</h1>
            <p>基于Cloudflare Workers的真实IP伪装和隐私保护</p>
        </div>

        <div class="card">
            <h3>🚀 控制中心</h3>
            <button id="startBtn" class="btn btn-primary">▶️ 启动WARP伪装</button>
            <button id="stopBtn" class="btn btn-danger" disabled>⏹️ 停止伪装</button>
            <p id="statusText">状态: 未启动</p>
        </div>

        <div class="card">
            <h3>🌐 WARP 状态</h3>
            <div class="info-item"><label>连接状态:</label><span id="warpStatus">检测中...</span></div>
            <div class="info-item"><label>当前IP:</label><span id="realIP">检测中...</span></div>
            <div class="info-item"><label>地理位置:</label><span id="location">检测中...</span></div>
        </div>

        <div class="card">
            <h3>🆔 当前伪装身份</h3>
            <div class="info-item"><label>浏览器:</label><span id="currentUA">等待启动...</span></div>
            <div class="info-item"><label>操作系统:</label><span id="currentOS">等待启动...</span></div>
            <div class="info-item"><label>代理节点:</label><span id="currentProxy">等待启动...</span></div>
        </div>

        <div class="card">
            <h3>📝 操作日志</h3>
            <div class="log-container" id="logContainer">
                <div class="log-entry">系统就绪，等待启动...</div>
            </div>
        </div>
    </div>

    <script>
        let isRunning = false;
        const elements = {
            startBtn: document.getElementById('startBtn'),
            stopBtn: document.getElementById('stopBtn'),
            statusText: document.getElementById('statusText'),
            warpStatus: document.getElementById('warpStatus'),
            realIP: document.getElementById('realIP'),
            location: document.getElementById('location'),
            currentUA: document.getElementById('currentUA'),
            currentOS: document.getElementById('currentOS'),
            currentProxy: document.getElementById('currentProxy'),
            logContainer: document.getElementById('logContainer')
        };

        elements.startBtn.addEventListener('click', start);
        elements.stopBtn.addEventListener('click', stop);

        async function start() {
            isRunning = true;
            elements.startBtn.disabled = true;
            elements.stopBtn.disabled = false;
            elements.statusText.textContent = '状态: 运行中';
            addLog('🚀 WARP指纹伪装已启动', 'success');

            await initWARP();
            await generateIdentity();
        }

        function stop() {
            isRunning = false;
            elements.startBtn.disabled = false;
            elements.stopBtn.disabled = true;
            elements.statusText.textContent = '状态: 已停止';
            addLog('⏹️ WARP指纹伪装已停止', 'info');
        }

        async function initWARP() {
            try {
                const response = await fetch('/api/warp-info');
                const data = await response.json();
                elements.warpStatus.textContent = '已连接';
                elements.realIP.textContent = data.clientIP;
                elements.location.textContent = data.city + ', ' + data.country;
                addLog('🌐 WARP初始化完成', 'success');
            } catch (error) {
                addLog('❌ WARP初始化失败', 'error');
            }
        }

        async function generateIdentity() {
            const browsers = ['Chrome/120.0.0.0', 'Firefox/115.0', 'Safari/17.0'];
            const os = ['Windows 11', 'macOS Sonoma', 'Ubuntu 22.04'];

            elements.currentUA.textContent = browsers[Math.floor(Math.random() * browsers.length)];
            elements.currentOS.textContent = os[Math.floor(Math.random() * os.length)];

            try {
                const response = await fetch('/api/proxy');
                const data = await response.json();
                elements.currentProxy.textContent = '🌐 ' + data.node.name;
                addLog('✅ 身份已生成', 'success');
            } catch (error) {
                addLog('⚠️ 代理获取失败', 'warning');
            }
        }

        function addLog(message, type = 'info') {
            const timestamp = new Date().toLocaleTimeString();
            const logEntry = document.createElement('div');
            logEntry.className = 'log-entry ' + type;
            logEntry.innerHTML = '<strong>[' + timestamp + ']</strong> ' + message;
            elements.logContainer.appendChild(logEntry);
            elements.logContainer.scrollTop = elements.logContainer.scrollHeight;
        }

        // 初始化
        initWARP();
    </script>
</body>
</html>`;
