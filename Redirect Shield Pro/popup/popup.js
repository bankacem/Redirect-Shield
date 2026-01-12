// popup/popup.js
document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const toggle = document.getElementById('shieldToggle');
    const statusMessage = document.getElementById('statusMessage');
    const statusIndicator = document.getElementById('statusIndicator');
    const blockedCountEl = document.getElementById('blockedCount');
    const resetStatsBtn = document.getElementById('resetStats');
    const whitelistInput = document.getElementById('whitelistInput');
    const addWhitelistBtn = document.getElementById('addWhitelist');
    const whitelistList = document.getElementById('whitelistList');
    const emptyState = document.getElementById('emptyState');
    const openOptionsBtn = document.getElementById('openOptions');
    const strictModeToggle = document.getElementById('strictModeToggle');
    const tabs = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    // --- Tabs Logic ---
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(tab.dataset.tab).classList.add('active');
        });
    });

    // --- Initialization ---
    chrome.storage.local.get(['is_shield_enabled', 'blocked_count', 'whitelist', 'strict_mode_domains'], (data) => {
        // Shield Status
        const isEnabled = data.is_shield_enabled !== false;
        toggle.checked = isEnabled;
        updateStatusUI(isEnabled);

        // Blocked Count with count animation
        animateValue('blockedCount', 0, data.blocked_count || 0, 800);

        // Whitelist
        renderWhitelist(data.whitelist || []);

        // Strict Mode Check for current domain
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                const url = new URL(tabs[0].url);
                const domain = url.hostname;
                const strictDomains = data.strict_mode_domains || [];
                strictModeToggle.checked = strictDomains.includes(domain);
            }
        });
    });

    // --- Toggle Shield ---
    toggle.addEventListener('change', (event) => {
        const isEnabled = event.target.checked;
        chrome.runtime.sendMessage({ action: "toggle_shield", isEnabled: isEnabled }, (response) => {
            if (response && response.success) {
                updateStatusUI(response.isEnabled);
            } else {
                toggle.checked = !isEnabled;
                statusMessage.textContent = chrome.i18n.getMessage("updateError");
            }
        });
    });

    function updateStatusUI(isEnabled) {
        if (isEnabled) {
            statusMessage.textContent = chrome.i18n.getMessage("protectionActive");
            statusMessage.style.color = "var(--success)";
            statusIndicator.classList.add('active');
        } else {
            statusMessage.textContent = chrome.i18n.getMessage("protectionDisabledJs");
            statusMessage.style.color = "var(--text-dim)";
            statusIndicator.classList.remove('active');
        }
    }

    // --- Stats Logic ---
    resetStatsBtn.addEventListener('click', () => {
        if (confirm(chrome.i18n.getMessage("resetConfirmation"))) {
            chrome.storage.local.set({ blocked_count: 0, activity_log: [], stats_breakdown: { redirects: 0, trackers: 0, ads: 0, scripts: 0 } }, () => {
                blockedCountEl.textContent = '0';
                chrome.action.setBadgeText({ text: "" });
            });
        }
    });

    function animateValue(id, start, end, duration) {
        const obj = document.getElementById(id);
        if (!obj) return;
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start).toLocaleString();
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    // --- Open Options ---
    openOptionsBtn.addEventListener('click', () => {
        chrome.runtime.openOptionsPage();
    });

    // --- Whitelist Logic ---
    addWhitelistBtn.addEventListener('click', addWhitelistHandler);
    whitelistInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addWhitelistHandler();
    });

    function addWhitelistHandler() {
        const domain = whitelistInput.value.trim().toLowerCase();
        if (domain) {
            if (!domain.includes('.') || domain.includes(' ')) {
                showToast(chrome.i18n.getMessage("invalidDomain"));
                return;
            }

            chrome.runtime.sendMessage({ action: "add_whitelist", domain: domain }, (response) => {
                if (response && response.success) {
                    renderWhitelist(response.whitelist);
                    whitelistInput.value = '';
                }
            });
        }
    }

    function renderWhitelist(list) {
        whitelistList.innerHTML = '';

        if (!list || list.length === 0) {
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';

        list.forEach(domain => {
            const li = document.createElement('li');
            li.className = 'whitelist-item';
            li.innerHTML = `
                <span>${domain}</span>
                <span class="delete-btn" data-domain="${domain}" title="${chrome.i18n.getMessage("removeButtonTitle")}">✕</span>
            `;
            whitelistList.appendChild(li);
        });

        // Add delete listeners
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const domain = e.target.dataset.domain;
                chrome.runtime.sendMessage({ action: "remove_whitelist", domain: domain }, (response) => {
                    if (response && response.success) {
                        renderWhitelist(response.whitelist);
                    }
                });
            });
        });
    }

    // --- Strict Mode Logic ---
    strictModeToggle.addEventListener('change', (event) => {
        const isEnabled = event.target.checked;
        chrome.runtime.sendMessage({ action: "toggle_strict_mode", isEnabled: isEnabled }, (response) => {
            if (!response || !response.success) {
                strictModeToggle.checked = !isEnabled;
                showToast(chrome.i18n.getMessage("toggleStrictModeError"));
            }
        });
    });

    // --- Import/Export Logic ---
    const exportBtn = document.getElementById('exportSettings');
    const importBtn = document.getElementById('importSettings');
    const importFileInput = document.getElementById('importFileInput');
    const analyticsBtn = document.getElementById('openAnalytics');

    exportBtn.addEventListener('click', () => {
        chrome.runtime.sendMessage({ action: "export_settings" }, (response) => {
            if (response && response.success) {
                const dataStr = JSON.stringify(response.data, null, 2);
                const dataBlob = new Blob([dataStr], { type: 'application/json' });
                const url = URL.createObjectURL(dataBlob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `shield-pro-config-${new Date().toISOString().split('T')[0]}.json`;
                link.click();
                URL.revokeObjectURL(url);
            }
        });
    });

    importBtn.addEventListener('click', () => importFileInput.click());

    importFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const importData = JSON.parse(event.target.result);
                    chrome.runtime.sendMessage({ action: "import_settings", data: importData }, (response) => {
                        if (response && response.success) {
                            showToast(chrome.i18n.getMessage("settingsRestored"));
                            setTimeout(() => location.reload(), 1000);
                        } else {
                            showToast(chrome.i18n.getMessage("importError"));
                        }
                    });
                } catch (error) {
                    showToast(chrome.i18n.getMessage("invalidFileFormat"));
                }
            };
            reader.readAsText(file);
        }
    });

    analyticsBtn.addEventListener('click', () => {
        chrome.tabs.create({ url: 'analytics/analytics.html' });
    });

    function showToast(message) {
        // Simple fallback alert for now, could be upgraded to a real toast
        alert(message);
    }
});
