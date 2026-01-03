// options/options.js
document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const tabs = document.querySelectorAll('.nav-btn');
    const contents = document.querySelectorAll('.tab-content');

    // General Settings
    const masterToggle = document.getElementById('masterToggle');
    const badgeToggle = document.getElementById('badgeToggle');

    // Whitelist
    const whitelistInput = document.getElementById('whitelistInput');
    const addWhitelistBtn = document.getElementById('addWhitelist');
    const whitelistList = document.getElementById('whitelistList');
    const whitelistEmpty = document.getElementById('whitelistEmpty');

    // Blacklist
    const blacklistInput = document.getElementById('blacklistInput');
    const addBlacklistBtn = document.getElementById('addBlacklist');
    const blacklistList = document.getElementById('blacklistList');
    const blacklistEmpty = document.getElementById('blacklistEmpty');

    // Logs
    const logTableBody = document.getElementById('logTableBody');
    const logsEmpty = document.getElementById('logsEmpty');
    const clearLogsBtn = document.getElementById('clearLogs');

    // Reset
    const resetAllBtn = document.getElementById('resetAll');

    // --- Navigation ---
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));

            tab.classList.add('active');
            document.getElementById(tab.dataset.tab).classList.add('active');
        });
    });

    // --- Initialization ---
    loadSettings();

    function loadSettings() {
        chrome.storage.local.get(['is_shield_enabled', 'show_badge', 'whitelist', 'blacklist', 'activity_log'], (data) => {
            masterToggle.checked = data.is_shield_enabled !== false;
            badgeToggle.checked = data.show_badge !== false;

            renderList(data.whitelist || [], whitelistList, whitelistEmpty, 'whitelist');
            renderList(data.blacklist || [], blacklistList, blacklistEmpty, 'blacklist');
            renderLogs(data.activity_log || []);
        });
    }

    // --- General Settings ---
    masterToggle.addEventListener('change', (e) => {
        chrome.runtime.sendMessage({ action: "toggle_shield", isEnabled: e.target.checked });
    });

    badgeToggle.addEventListener('change', (e) => {
        chrome.storage.local.set({ show_badge: e.target.checked });
        if (!e.target.checked) {
            chrome.action.setBadgeText({ text: "" });
        }
    });

    // --- List Management ---
    addWhitelistBtn.addEventListener('click', () => checkPasswordAndExecute(() => addItem('whitelist', whitelistInput)));
    addBlacklistBtn.addEventListener('click', () => checkPasswordAndExecute(() => addItem('blacklist', blacklistInput)));

    // Password Setup
    const setupPasswordBtn = document.getElementById('setupPasswordBtn');
    setupPasswordBtn.addEventListener('click', setupPassword);

    chrome.storage.local.get(['settings_password'], (data) => {
        if (data.settings_password) {
            setupPasswordBtn.textContent = 'Change/Remove Lock';
        }
    });

    async function hashPassword(password, salt) {
        const encoder = new TextEncoder();
        const data = encoder.encode(password + salt);
        const hash = await crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
    }

    function generateSalt() {
        return Array.from(crypto.getRandomValues(new Uint8Array(16)))
            .map(b => b.toString(16).padStart(2, '0')).join('');
    }

    function setupPassword() {
        chrome.storage.local.get(['settings_password', 'password_salt'], async (data) => {
            if (data.settings_password) {
                const remove = confirm('Remove password protection?');
                if (remove) {
                    chrome.storage.local.remove(['settings_password', 'password_salt'], () => {
                        setupPasswordBtn.textContent = 'Setup Lock';
                        alert('Password protection removed');
                    });
                }
            } else {
                const password = prompt('Enter a password to lock settings:');
                if (password && password.length >= 4) {
                    const salt = generateSalt();
                    const hashed = await hashPassword(password, salt);
                    chrome.storage.local.set({
                        settings_password: hashed,
                        password_salt: salt
                    }, () => {
                        setupPasswordBtn.textContent = 'Change/Remove Lock';
                        alert('Password protection enabled');
                    });
                } else if (password) {
                    alert('Password must be at least 4 characters');
                }
            }
        });
    }

    async function checkPasswordAndExecute(callback) {
        chrome.storage.local.get(['settings_password', 'password_salt'], async (data) => {
            if (data.settings_password) {
                const password = prompt('Enter password to modify settings:');
                if (password) {
                    const hashed = await hashPassword(password, data.password_salt);
                    if (hashed === data.settings_password) {
                        callback();
                    } else {
                        alert('Incorrect password!');
                    }
                }
            } else {
                callback();
            }
        });
    }

    function addItem(type, inputEl) {
        const domain = inputEl.value.trim().toLowerCase();
        if (!domain) return;

        const action = type === 'whitelist' ? 'add_whitelist' : 'add_blacklist';

        chrome.runtime.sendMessage({ action: action, domain: domain }, (response) => {
            if (response && response.success) {
                loadSettings(); // Reload lists
                inputEl.value = '';
            }
        });
    }

    function renderList(items, listEl, emptyEl, type) {
        listEl.innerHTML = '';
        if (!items || items.length === 0) {
            emptyEl.style.display = 'block';
            return;
        }

        emptyEl.style.display = 'none';
        items.forEach(domain => {
            const li = document.createElement('li');
            li.className = 'list-item';
            li.innerHTML = `
                <span>${domain}</span>
                <button class="delete-btn" data-domain="${domain}" data-type="${type}">×</button>
            `;
            listEl.appendChild(li);
        });

        // Add delete listeners
        listEl.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const domain = e.target.dataset.domain;
                const type = e.target.dataset.type;
                const action = type === 'whitelist' ? 'remove_whitelist' : 'remove_blacklist';

                checkPasswordAndExecute(() => {
                    chrome.runtime.sendMessage({ action: action, domain: domain }, (response) => {
                        if (response && response.success) {
                            loadSettings();
                        }
                    });
                });
            });
        });
    }

    // --- Logs Management ---
    function renderLogs(logs) {
        logTableBody.innerHTML = '';
        if (!logs || logs.length === 0) {
            logsEmpty.style.display = 'block';
            return;
        }

        logsEmpty.style.display = 'none';
        logs.forEach(log => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${log.timestamp}</td>
                <td><span class="badge badge-danger">${log.type}</span></td>
                <td>${log.url}</td>
            `;
            logTableBody.appendChild(row);
        });
    }

    clearLogsBtn.addEventListener('click', () => {
        if (confirm('Clear activity log?')) {
            chrome.storage.local.set({ activity_log: [] }, () => {
                loadSettings();
            });
        }
    });

    // --- Reset ---
    resetAllBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to reset all settings and lists?')) {
            chrome.storage.local.clear(() => {
                chrome.runtime.reload(); // Reload extension to reset everything
            });
        }
    });
});
