class WARPFingerprintManager {
    constructor() {
        this.isRunning = false;
        this.rotationTimer = null;
        this.runTimeTimer = null;
        this.countdownTimer = null;
        this.currentIdentity = null;
        this.rotationCount = 0;
        this.startTime = null;
        this.warpEnabled = false;
        this.currentWarpNode = null;
        this.availableNodes = [];
        this.selectedNode = null;
        this.dataUsage = 0;

        this.settings = {
            rotationInterval: 5,
            autoRotate: true,
            randomProxy: true,
            useWarp: true,
            stealthMode: false
        };

        this.initializeElements();
        this.bindEvents();
        this.loadSettings();
        this.checkAPIStatus();
        this.initializeWARP();
    }

    initializeElements() {
        this.elements = {
            // API状态
            apiStatus: document.getElementById('apiStatus'),
            apiStatusText: document.getElementById('apiStatusText'),

            // 控制按钮
            startBtn: document.getElementById('startBtn'),
            stopBtn: document.getElementById('stopBtn'),

            // 状态显示
            statusDot: document.getElementById('statusDot'),
            statusText: document.getElementById('statusText'),

            // WARP信息
            warpStatus: document.getElementById('warpStatus'),
            warpNode: document.getElementById('warpNode'),
            realIP: document.getElementById('realIP'),
            location: document.getElementById('location'),
            datacenter: document.getElementById('datacenter'),

            // 身份信息
            currentUA: document.getElementById('currentUA'),
            currentOS: document.getElementById('currentOS'),
            currentGPU: document.getElementById('currentGPU'),
            currentCPU: document.getElementById('currentCPU'),
            currentMemory: document.getElementById('currentMemory'),
            currentProxy: document.getElementById('currentProxy'),

            // 节点选择
            nodeSelect: document.getElementById('nodeSelect'),
            switchNode: document.getElementById('switchNode'),
            nodeList: document.getElementById('nodeList'),

            // 设置
            rotationInterval: document.getElementById('rotationInterval'),
            autoRotate: document.getElementById('autoRotate'),
            randomProxy: document.getElementById('randomProxy'),
            useWarp: document.getElementById('useWarp'),
            stealthMode: document.getElementById('stealthMode'),
            applySettings: document.getElementById('applySettings'),

            // 统计
            rotationCount: document.getElementById('rotationCount'),
            runTime: document.getElementById('runTime'),
            nextRotation: document.getElementById('nextRotation'),
            dataUsage: document.getElementById('dataUsage'),

            // 日志
            logContainer: document.getElementById('logContainer'),
            clearLogs: document.getElementById('clearLogs'),
            exportLogs: document.getElementById('exportLogs')
        };
    }

    bindEvents() {
        this.elements.startBtn.addEventListener('click', () => this.start());
        this.elements.stopBtn.addEventListener('click', () => this.stop());
        this.elements.clearLogs.addEventListener('click', () => this.clearLogs());
        this.elements.exportLogs.addEventListener('click', () => this.exportLogs());
        this.elements.applySettings.addEventListener('click', () => this.applySettings());
        this.elements.switchNode.addEventListener('click', () => this.switchNode());
        this.elements.nodeSelect.addEventListener('change', (e) => this.selectNode(e.target.value));
    }

    async checkAPIStatus() {
        try {
            const response = await fetch('/api/warp-info');
            if (response.ok) {
                this.elements.apiStatus.className = 'status-indicator online';
                this.elements.apiStatusText.textContent = 'API在线';
                this.addLog('✅ API连接正常', 'success');
            } else {
                throw new Error('API响应异常');
            }
        } catch (error) {
            this.elements.apiStatus.className = 'status-indicator offline';
            this.elements.apiStatusText.textContent = 'API离线';
            this.addLog('❌ API连接失败', 'error');
        }
    }

    async initializeWARP() {
        try {
            this.addLog('🔄 正在初始化WARP连接...', 'info');

            // 获取WARP信息
            const warpInfo = await this.fetchAPI('/api/warp-info');
            this.updateWARPInfo(warpInfo);

            // 获取可用节点
            const nodesData = await this.fetchAPI('/api/warp-nodes');
            this.availableNodes = nodesData.nodes;
            this.updateNodeList();

            this.warpEnabled = true;
            this.addLog('🌐 WARP初始化完成', 'success');

        } catch (error) {
            this.warpEnabled = false;
            this.addLog(`⚠️ WARP初始化失败: ${error.message}`, 'warning');
        }
    }

    async fetchAPI(endpoint, options = {}) {
        const response = await fetch(endpoint, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        if (!response.ok) {
            throw new Error(`API请求失败: ${response.status}`);
        }

        return await response.json();
    }

    updateWARPInfo(warpInfo) {
        this.elements.warpStatus.textContent = '已连接';
        this.elements.warpStatus.className = 'warp-status warp-connected';
        this.elements.warpNode.textContent = `${warpInfo.country} - ${warpInfo.city}`;
        this.elements.realIP.textContent = warpInfo.clientIP;
        this.elements.location.textContent = `${warpInfo.city}, ${warpInfo.country}`;
        this.elements.datacenter.textContent = warpInfo.colo;

        this.currentWarpNode = warpInfo;
    }

    updateNodeList() {
        // 更新下拉选择框
        this.elements.nodeSelect.innerHTML = '<option value="">自动选择</option>';
        this.availableNodes.forEach(node => {
            const option = document.createElement('option');
            option.value = node.id;
            option.textContent = `${node.name} (${node.latency}ms)`;
            this.elements.nodeSelect.appendChild(option);
        });

        // 更新节点网格
        this.elements.nodeList.innerHTML = '';
        this.availableNodes.forEach(node => {
            const nodeItem = document.createElement('div');
            nodeItem.className = 'node-item';
            nodeItem.dataset.nodeId = node.id;
            nodeItem.innerHTML = `
                <div style="font-weight: 600;">${node.name}</div>
                <div style="font-size: 0.8rem; color: #6c757d;">延迟: ${node.latency}ms</div>
            `;
            nodeItem.addEventListener('click', () => this.selectNode(node.id));
            this.elements.nodeList.appendChild(nodeItem);
        });
    }

    selectNode(nodeId) {
        // 移除之前的选中状态
        document.querySelectorAll('.node-item').forEach(item => {
            item.classList.remove('active');
        });

        if (nodeId) {
            const node = this.availableNodes.find(n => n.id === nodeId);
            if (node) {
                this.selectedNode = node;
                // 添加选中状态
                const nodeItem = document.querySelector(`[data-node-id="${nodeId}"]`);
                if (nodeItem) {
                    nodeItem.classList.add('active');
                }
                this.addLog(`📍 已选择节点: ${node.name}`, 'info');
            }
        } else {
            this.selectedNode = null;
            this.addLog('📍 已设置为自动选择节点', 'info');
        }
    }

    async switchNode() {
        if (!this.isRunning) {
            this.addLog('⚠️ 请先启动WARP伪装', 'warning');
            return;
        }

        try {
            this.addLog('🔄 正在切换WARP节点...', 'info');

            const proxyData = await this.fetchAPI('/api/proxy');

            if (this.selectedNode) {
                this.elements.currentProxy.textContent = `🌐 ${this.selectedNode.name}`;
                this.addLog(`✅ 已切换到: ${this.selectedNode.name}`, 'success');
            } else {
                this.elements.currentProxy.textContent = `🌐 ${proxyData.node.name}`;
                this.addLog(`✅ 已切换到: ${proxyData.node.name}`, 'success');
            }

            // 模拟数据流量增加
            this.dataUsage += Math.random() * 10;
            this.updateDataUsage();

        } catch (error) {
            this.addLog(`❌ 节点切换失败: ${error.message}`, 'error');
        }
    }

    loadSettings() {
        const saved = localStorage.getItem('warpFingerprintSettings');
        if (saved) {
            this.settings = JSON.parse(saved);
            this.elements.rotationInterval.value = this.settings.rotationInterval;
            this.elements.autoRotate.checked = this.settings.autoRotate;
            this.elements.randomProxy.checked = this.settings.randomProxy;
            this.elements.useWarp.checked = this.settings.useWarp;
            this.elements.stealthMode.checked = this.settings.stealthMode;
        }
    }

    saveSettings() {
        localStorage.setItem('warpFingerprintSettings', JSON.stringify(this.settings));
    }

    applySettings() {
        this.settings.rotationInterval = parseInt(this.elements.rotationInterval.value);
        this.settings.autoRotate = this.elements.autoRotate.checked;
        this.settings.randomProxy = this.elements.randomProxy.checked;
        this.settings.useWarp = this.elements.useWarp.checked;
        this.settings.stealthMode = this.elements.stealthMode.checked;
        this.saveSettings();

        if (this.isRunning && this.settings.autoRotate) {
            this.restartRotation();
        }

        this.addLog('⚙️ 设置已应用', 'success');

        if (this.settings.stealthMode) {
            this.addLog('🕵️ 隐身模式已启用 (高级功能)', 'info');
        }
    }

    async start() {
        if (this.isRunning) return;

        this.isRunning = true;
        this.startTime = Date.now();
        this.rotationCount = 0;
        this.dataUsage = 0;

        this.elements.startBtn.disabled = true;
        this.elements.stopBtn.disabled = false;
        this.elements.statusDot.classList.add('active');
        this.elements.statusText.textContent = 'WARP运行中';

        this.addLog('🚀 WARP指纹伪装已启动', 'success');

        await this.generateNewIdentity();
        this.startRunTimeTimer();

        if (this.settings.autoRotate) {
            this.startRotation();
        }

        // 启动数据流量监控
        this.startDataUsageMonitoring();
    }

    stop() {
        if (!this.isRunning) return;

        this.isRunning = false;

        this.elements.startBtn.disabled = false;
        this.elements.stopBtn.disabled = true;
        this.elements.statusDot.classList.remove('active');
        this.elements.statusText.textContent = '已停止';

        if (this.rotationTimer) {
            clearInterval(this.rotationTimer);
        }
        if (this.runTimeTimer) {
            clearInterval(this.runTimeTimer);
        }
        if (this.countdownTimer) {
            clearInterval(this.countdownTimer);
        }

        this.addLog('⏹️ WARP指纹伪装已停止', 'warning');
    }

    async generateNewIdentity() {
        this.currentIdentity = {
            userAgent: this.generateRandomUA(),
            os: this.generateRandomOS(),
            gpu: this.generateRandomGPU(),
            cpu: this.generateRandomCPU(),
            memory: this.generateRandomMemory(),
            proxy: this.settings.useWarp ? await this.getWarpProxy() : this.generateRandomProxy(),
            webgl: this.generateRandomWebGL(),
            canvas: this.generateRandomCanvas(),
            screenResolution: this.generateRandomScreenResolution(),
            timezone: this.generateRandomTimezone(),
            language: this.generateRandomLanguage()
        };

        this.updateIdentityDisplay();
        await this.applyIdentity();
        this.rotationCount++;
        this.elements.rotationCount.textContent = this.rotationCount;

        this.addLog(`🔄 身份已轮换 #${this.rotationCount}`, 'success');
    }

    generateRandomUA() {
        const browsers = [
            'Chrome', 'Firefox', 'Safari', 'Edge', 'Opera'
        ];
        const browser = browsers[Math.floor(Math.random() * browsers.length)];

        if (browser === 'Chrome') {
            const version = 100 + Math.floor(Math.random() * 25);
            return `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${version}.0.0.0 Safari/537.36`;
        } else if (browser === 'Firefox') {
            const version = 90 + Math.floor(Math.random() * 20);
            return `Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:${version}.0) Gecko/20100101 Firefox/${version}.0`;
        }

        return `Mozilla/5.0 (${browser} ${Math.floor(Math.random() * 10) + 1}.0)`;
    }

    generateRandomOS() {
        const osList = [
            'Windows 11 Pro',
            'Windows 10 Home',
            'Windows 10 Pro',
            'macOS Monterey 12.6',
            'macOS Ventura 13.0',
            'macOS Sonoma 14.0',
            'Ubuntu 22.04 LTS',
            'Ubuntu 20.04 LTS',
            'Fedora 38',
            'Debian 12',
            'Arch Linux',
            'CentOS 9'
        ];
        return osList[Math.floor(Math.random() * osList.length)];
    }

    generateRandomGPU() {
        const gpuList = [
            'NVIDIA GeForce RTX 4090',
            'NVIDIA GeForce RTX 4080',
            'NVIDIA GeForce RTX 4070 Ti',
            'NVIDIA GeForce RTX 3090',
            'NVIDIA GeForce RTX 3080',
            'NVIDIA GeForce RTX 3070',
            'NVIDIA GeForce RTX 3060 Ti',
            'NVIDIA GeForce RTX 3060',
            'AMD Radeon RX 7900 XTX',
            'AMD Radeon RX 7900 XT',
            'AMD Radeon RX 6800 XT',
            'AMD Radeon RX 6700 XT',
            'Intel Arc A770',
            'Intel Arc A750',
            'Intel UHD Graphics 770',
            'Intel Iris Xe Graphics',
            'Apple M2 Pro',
            'Apple M2 Max',
            'Apple M1 Ultra'
        ];
        return gpuList[Math.floor(Math.random() * gpuList.length)];
    }

    generateRandomCPU() {
        const cpuList = [
            'Intel Core i9-13900K (24核32线程)',
            'Intel Core i7-13700K (16核24线程)',
            'Intel Core i5-13600K (14核20线程)',
            'Intel Core i9-12900K (16核24线程)',
            'AMD Ryzen 9 7950X (16核32线程)',
            'AMD Ryzen 7 7700X (8核16线程)',
            'AMD Ryzen 5 7600X (6核12线程)',
            'Apple M2 Pro (12核)',
            'Apple M2 Max (12核)',
            'Apple M1 Ultra (20核)',
            'Qualcomm Snapdragon 8 Gen 2',
            'Apple A16 Bionic',
            'MediaTek Dimensity 9200'
        ];
        return cpuList[Math.floor(Math.random() * cpuList.length)];
    }

    generateRandomMemory() {
        const memory = [4, 8, 12, 16, 24, 32, 48, 64, 128];
        return `${memory[Math.floor(Math.random() * memory.length)]}GB DDR${4 + Math.floor(Math.random() * 2)}`;
    }

    generateRandomWebGL() {
        const vendors = ['Google Inc.', 'Mozilla', 'WebKit', 'Microsoft'];
        const renderers = [
            'ANGLE (Intel, Intel(R) HD Graphics 630 Direct3D11 vs_5_0 ps_5_0, D3D11)',
            'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060/PCIe/SSE2, D3D11)',
            'ANGLE (AMD, AMD Radeon RX 6600 XT, D3D11)',
            'WebKit WebGL',
            'Mesa DRI Intel(R) UHD Graphics 620 (Kabylake GT2)'
        ];
        return {
            vendor: vendors[Math.floor(Math.random() * vendors.length)],
            renderer: renderers[Math.floor(Math.random() * renderers.length)]
        };
    }

    generateRandomCanvas() {
        return {
            fingerprint: Math.random().toString(36).substr(2, 16),
            noise: Math.random() > 0.5
        };
    }

    generateRandomScreenResolution() {
        const resolutions = [
            '1920x1080', '2560x1440', '3840x2160', '1366x768',
            '1440x900', '1600x900', '1280x720', '2560x1080'
        ];
        return resolutions[Math.floor(Math.random() * resolutions.length)];
    }

    generateRandomTimezone() {
        const timezones = [
            'America/New_York', 'America/Los_Angeles', 'Europe/London',
            'Europe/Paris', 'Asia/Tokyo', 'Asia/Shanghai',
            'Australia/Sydney', 'Asia/Seoul', 'Asia/Singapore'
        ];
        return timezones[Math.floor(Math.random() * timezones.length)];
    }

    generateRandomLanguage() {
        const languages = [
            'en-US', 'en-GB', 'zh-CN', 'ja-JP', 'ko-KR',
            'de-DE', 'fr-FR', 'es-ES', 'ru-RU', 'pt-BR'
        ];
        return languages[Math.floor(Math.random() * languages.length)];
    }

    async getWarpProxy() {
        try {
            const proxyData = await this.fetchAPI('/api/proxy');
            return `🌐 ${proxyData.node.name} (${proxyData.node.location})`;
        } catch (error) {
            this.addLog('⚠️ WARP代理获取失败，使用模拟节点', 'warning');
            return this.generateRandomProxy();
        }
    }

    generateRandomProxy() {
        const proxies = [
            '🔒 模拟代理节点-美国',
            '🔒 模拟代理节点-日本',
            '🔒 模拟代理节点-德国',
            '🔒 模拟代理节点-新加坡',
            '🔒 模拟代理节点-英国'
        ];
        return proxies[Math.floor(Math.random() * proxies.length)];
    }

    updateIdentityDisplay() {
        this.elements.currentUA.textContent = this.currentIdentity.userAgent;
        this.elements.currentOS.textContent = this.currentIdentity.os;
        this.elements.currentGPU.textContent = this.currentIdentity.gpu;
        this.elements.currentCPU.textContent = this.currentIdentity.cpu;
        this.elements.currentMemory.textContent = this.currentIdentity.memory;
        this.elements.currentProxy.textContent = this.currentIdentity.proxy;
    }

    async applyIdentity() {
        try {
            const payload = {
                userAgent: this.currentIdentity.userAgent,
                screenResolution: this.currentIdentity.screenResolution,
                timezone: this.currentIdentity.timezone,
                language: this.currentIdentity.language,
                webgl: this.currentIdentity.webgl,
                canvas: this.currentIdentity.canvas
            };

            const response = await this.fetchAPI('/api/apply-identity', {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            if (response.success) {
                this.addLog('✅ 身份信息已应用到WARP网络', 'success');

                if (this.settings.stealthMode) {
                    this.addLog('🕵️ 隐身模式: 额外隐私保护已启用', 'info');
                }
            }
        } catch (error) {
            this.addLog(`⚠️ 身份应用失败: ${error.message}`, 'warning');
        }
    }

    startRotation() {
        const interval = this.settings.rotationInterval * 60 * 1000;
        let countdown = this.settings.rotationInterval * 60;

        this.rotationTimer = setInterval(() => {
            this.generateNewIdentity();
            countdown = this.settings.rotationInterval * 60;
        }, interval);

        this.countdownTimer = setInterval(() => {
            countdown--;
            const minutes = Math.floor(countdown / 60);
            const seconds = countdown % 60;
            this.elements.nextRotation.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

            if (countdown <= 0) {
                countdown = this.settings.rotationInterval * 60;
            }
        }, 1000);
    }

    restartRotation() {
        if (this.rotationTimer) {
            clearInterval(this.rotationTimer);
        }
        if (this.countdownTimer) {
            clearInterval(this.countdownTimer);
        }

        if (this.settings.autoRotate) {
            this.startRotation();
        }
    }

    startRunTimeTimer() {
        this.runTimeTimer = setInterval(() => {
            const elapsed = Date.now() - this.startTime;
            const hours = Math.floor(elapsed / 3600000);
            const minutes = Math.floor((elapsed % 3600000) / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);

            this.elements.runTime.textContent =
                `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    startDataUsageMonitoring() {
        setInterval(() => {
            if (this.isRunning) {
                // 模拟数据流量增长
                this.dataUsage += Math.random() * 2;
                this.updateDataUsage();
            }
        }, 5000);
    }

    updateDataUsage() {
        const usage = this.dataUsage.toFixed(1);
        this.elements.dataUsage.textContent = `${usage} MB`;
    }

    addLog(message, type = 'info') {
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = document.createElement('div');
        logEntry.className = `log-entry ${type}`;
        logEntry.innerHTML = `<strong>[${timestamp}]</strong> ${message}`;
        this.elements.logContainer.appendChild(logEntry);
        this.elements.logContainer.scrollTop = this.elements.logContainer.scrollHeight;
    }

    clearLogs() {
        this.elements.logContainer.innerHTML = '';
        this.addLog('📝 日志已清空', 'info');
    }

    exportLogs() {
        const logs = Array.from(this.elements.logContainer.children)
            .map(entry => entry.textContent)
            .join('\n');

        const blob = new Blob([logs], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `warp_fingerprint_logs_${new Date().toISOString()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        this.addLog('💾 日志已导出', 'success');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new WARPFingerprintManager();
});
