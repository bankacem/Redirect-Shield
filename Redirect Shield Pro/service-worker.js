// service-worker.js

const RULE_SET_ID = "anti_redirect_rules";
const STORAGE_KEY = "is_shield_enabled";
const WHITELIST_KEY = "whitelist";
const BLACKLIST_KEY = "blacklist";

// Helper: Validate domain format
function isValidDomain(domain) {
    // Basic domain validation
    const domainRegex = /^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/i;
    return domainRegex.test(domain) && domain.includes('.') && !domain.includes(' ');
}

// 1. On Install
chrome.runtime.onInstalled.addListener(async () => {
    try {
        await chrome.storage.local.set({
            [STORAGE_KEY]: true,
            [WHITELIST_KEY]: [],
            [BLACKLIST_KEY]: [],
            strict_mode_enabled: false
        });
        await chrome.declarativeNetRequest.updateEnabledRulesets({
            enableRulesetIds: [RULE_SET_ID]
        });

        // Create Context Menu
        chrome.contextMenus.create({
            id: "whitelist_domain",
            title: chrome.i18n.getMessage("contextMenuTitle"),
            contexts: ["page", "frame"]
        });

        console.log("Redirect Shield: Installed successfully.");
    } catch (error) {
        console.error("Error during installation:", error);
    }
});

// Restore Strict Mode on startup
chrome.runtime.onStartup.addListener(async () => {
    try {
        const data = await chrome.storage.local.get(['strict_mode_domain', 'strict_mode_enabled']);
        if (data.strict_mode_enabled && data.strict_mode_domain) {
            await toggleStrictMode(data.strict_mode_domain, true);
            console.log('Strict Mode restored for:', data.strict_mode_domain);
        }
    } catch (error) {
        console.error('Error restoring Strict Mode:', error);
    }
});

// --- Web Navigation Listener for Logging Blocked Redirects ---
chrome.webNavigation.onBeforeNavigate.addListener((details) => {
    const url = new URL(details.url);
    if (url.pathname.endsWith('/html/blocked.html')) {
        const originalUrl = url.searchParams.get('url');
        if (originalUrl) {
            logBlockedRequest(decodeURIComponent(originalUrl), "Redirect Blocked", "webNavigation");
        }
    }
});

// Handle Context Menu Clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "whitelist_domain") {
        try {
            const url = new URL(tab.url);
            const domain = url.hostname.replace(/^www\./, '');

            if (!isValidDomain(domain)) {
                console.error('Invalid domain format:', domain);
                return;
            }

            chrome.storage.local.get([WHITELIST_KEY, BLACKLIST_KEY], (data) => {
                const list = data[WHITELIST_KEY] || [];
                const blacklist = data[BLACKLIST_KEY] || [];
                if (!list.includes(domain)) {
                    list.push(domain);
                    updateAllDynamicRules(list, blacklist).then(() => {
                        chrome.storage.local.set({ [WHITELIST_KEY]: list }, () => {
                            console.log(`Domain ${domain} added to whitelist.`);
                        });
                    }).catch(error => {
                        console.error('Error updating dynamic rules:', error);
                    });
                }
            });
        } catch (e) {
            console.error("Error handling context menu click:", e);
        }
    }
});

// 2. Message Handling
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    // --- Logging Event ---
    if (request.action === "log_blocked_request") {
        const { url, type, sourceFrame } = request;
        logBlockedRequest(url, type || "Content Blocked", sourceFrame);
        sendResponse({ success: true });
        return true;
    }

    // --- Toggle Shield ---
    if (request.action === "toggle_shield") {
        const isEnabled = request.isEnabled;
        chrome.declarativeNetRequest.updateEnabledRulesets({
            enableRulesetIds: isEnabled ? [RULE_SET_ID] : [],
            disableRulesetIds: isEnabled ? [] : [RULE_SET_ID]
        }, () => {
            chrome.storage.local.set({ [STORAGE_KEY]: isEnabled }, () => {
                sendResponse({ success: true, isEnabled: isEnabled });
            });
        });
        return true;
    }

    // --- Add to Whitelist ---
    if (request.action === "add_whitelist") {
        const domain = request.domain;
        if (!isValidDomain(domain)) {
            sendResponse({ success: false, error: 'Invalid domain format' });
            return true;
        }
        handleListUpdate(WHITELIST_KEY, domain, true, sendResponse);
        return true;
    }

    // --- Remove from Whitelist ---
    if (request.action === "remove_whitelist") {
        const domain = request.domain;
        handleListUpdate(WHITELIST_KEY, domain, false, sendResponse);
        return true;
    }

    // --- Add to Blacklist ---
    if (request.action === "add_blacklist") {
        const domain = request.domain;
        if (!isValidDomain(domain)) {
            sendResponse({ success: false, error: 'Invalid domain format' });
            return true;
        }
        handleListUpdate(BLACKLIST_KEY, domain, true, sendResponse);
        return true;
    }

    // --- Remove from Blacklist ---
    if (request.action === "remove_blacklist") {
        const domain = request.domain;
        handleListUpdate(BLACKLIST_KEY, domain, false, sendResponse);
        return true;
    }

    // --- Toggle Strict Mode ---
    if (request.action === "toggle_strict_mode") {
        const isEnabled = request.isEnabled;
        chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
            try {
                if (tabs[0]) {
                    const url = new URL(tabs[0].url);
                    const domain = url.hostname;

                    // Get current strict mode domains
                    const data = await chrome.storage.local.get(['strict_mode_domains']);
                    let domains = data.strict_mode_domains || [];

                    if (isEnabled) {
                        if (!domains.includes(domain)) domains.push(domain);
                    } else {
                        domains = domains.filter(d => d !== domain);
                    }

                    await updateStrictModeRules(domains);
                    await chrome.storage.local.set({
                        strict_mode_domains: domains,
                        strict_mode_enabled: domains.length > 0 // Overall state
                    });

                    sendResponse({ success: true, domains: domains });
                } else {
                    sendResponse({ success: false, error: 'No active tab found' });
                }
            } catch (error) {
                console.error('Error toggling strict mode:', error);
                sendResponse({ success: false, error: error.message });
            }
        });
        return true;
    }

    if (request.action === "export_settings") {
        chrome.storage.local.get(null, (data) => {
            const exportData = {
                version: "2.2.0",
                timestamp: new Date().toISOString(),
                settings: {
                    is_shield_enabled: data.is_shield_enabled,
                    strict_mode_enabled: data.strict_mode_enabled,
                    strict_mode_domains: data.strict_mode_domains || []
                },
                whitelist: data.whitelist || [],
                blacklist: data.blacklist || [],
                stats: {
                    blocked_count: data.blocked_count || 0
                }
            };
            sendResponse({ success: true, data: exportData });
        });
        return true;
    }

    if (request.action === "import_settings") {
        try {
            const importData = request.data;

            // Validate import data
            if (!importData || !importData.version) {
                sendResponse({ success: false, error: 'Invalid import data' });
                return true;
            }

            // Import settings
            chrome.storage.local.set({
                is_shield_enabled: importData.settings?.is_shield_enabled !== false,
                whitelist: importData.whitelist || [],
                blacklist: importData.blacklist || [],
                strict_mode_enabled: importData.settings?.strict_mode_enabled || false,
                strict_mode_domains: importData.settings?.strict_mode_domains || []
            }, async () => {
                // Update dynamic rules
                await updateAllDynamicRules(
                    importData.whitelist || [],
                    importData.blacklist || []
                );

                sendResponse({ success: true });
            });
        } catch (error) {
            console.error('Import error:', error);
            sendResponse({ success: false, error: error.message });
        }
        return true;
    }
});

// Implementation of Log Blocked Request
async function logBlockedRequest(url, type, source) {
    chrome.storage.local.get(['blocked_count', 'activity_log', 'stats_breakdown'], (result) => {
        const newCount = (result.blocked_count || 0) + 1;
        const log = result.activity_log || [];
        const stats = result.stats_breakdown || { redirects: 0, trackers: 0, ads: 0, scripts: 0 };

        // Categorize
        if (type.includes("Redirect")) stats.redirects++;
        else if (type.includes("Tracker")) stats.trackers++;
        else if (type.includes("Ad")) stats.ads++;
        else stats.scripts++;

        const newEntry = {
            id: Date.now(),
            timestamp: new Date().toLocaleString(),
            url: url,
            type: type,
            source: source || "background"
        };

        log.unshift(newEntry);
        if (log.length > 100) log.pop();

        chrome.storage.local.set({
            blocked_count: newCount,
            activity_log: log,
            stats_breakdown: stats
        });
    });
}

// Helper: Handle List Updates (Whitelist/Blacklist)
function handleListUpdate(key, domain, isAdd, sendResponse) {
    chrome.storage.local.get([key], (data) => {
        let list = data[key] || [];

        if (isAdd) {
            if (!list.includes(domain)) list.push(domain);
        } else {
            list = list.filter(d => d !== domain);
        }

        // We need to update rules based on BOTH lists to ensure IDs don't clash
        // But for simplicity in this architecture, we'll fetch both and rebuild dynamic rules
        chrome.storage.local.get([WHITELIST_KEY, BLACKLIST_KEY], (allData) => {
            // Update the specific list in memory first
            if (key === WHITELIST_KEY) allData[WHITELIST_KEY] = list;
            if (key === BLACKLIST_KEY) allData[BLACKLIST_KEY] = list;

            updateAllDynamicRules(allData[WHITELIST_KEY] || [], allData[BLACKLIST_KEY] || []).then(() => {
                chrome.storage.local.set({ [key]: list }, () => {
                    sendResponse({ success: true, [key]: list });
                });
            });
        });
    });
}

// 3. Listen for storage changes
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace !== 'local') return;

    // Update Badge
    if (changes.blocked_count) {
        const newCount = changes.blocked_count.newValue || 0;
        chrome.action.setBadgeText({ text: newCount.toString() });
        chrome.action.setBadgeBackgroundColor({ color: "#d32f2f" });
    }

    // Notification System for Blocked Redirects
    if (changes.activity_log) {
        const newLog = changes.activity_log.newValue;
        if (newLog && newLog.length > 0) {
            const latestEntry = newLog[0];
            const oldLog = changes.activity_log.oldValue || [];

            // Check if the latest entry is actually new
            if (oldLog.length === 0 || oldLog[0].id !== latestEntry.id) {
                if (latestEntry.type === "Redirect Blocked") {
                    try {
                        const url = new URL(latestEntry.url);
                        const domain = url.hostname;

                        chrome.notifications.create({
                            type: 'basic',
                            iconUrl: 'icons/icon48.png',
                            title: '🛡️ ' + chrome.i18n.getMessage("redirectBlocked"),
                            message: chrome.i18n.getMessage("blockedRedirectTo", [domain]),
                            priority: 2
                        });
                    } catch (e) {
                        chrome.notifications.create({
                            type: 'basic',
                            iconUrl: 'icons/icon48.png',
                            title: '🛡️ ' + chrome.i18n.getMessage("redirectBlocked"),
                            message: chrome.i18n.getMessage("blockedRedirectAttempt"),
                            priority: 2
                        });
                    }
                }
            }
        }
    }
});

// Helper: Update All Dynamic Rules (Whitelist & Blacklist)
async function updateAllDynamicRules(whitelist, blacklist) {
    // 1. Get all existing dynamic rules
    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
    // Keep only non-whitelist/blacklist/strict rules if any
    const removeRuleIds = existingRules
        .filter(r => (r.id >= 1000 && r.id < 3000))
        .map(r => r.id);

    // 2. Create Whitelist Rules (Allow) - IDs 1000+
    const whitelistRules = whitelist.map((domain, index) => ({
        id: 1000 + index,
        priority: 1000,
        action: { type: "allow" },
        condition: {
            urlFilter: `||${domain}`,
            resourceTypes: ["main_frame", "sub_frame", "script", "xmlhttprequest"]
        }
    }));

    // 3. Create Blacklist Rules (Block) - IDs 2000+
    const blacklistRules = blacklist.map((domain, index) => ({
        id: 2000 + index,
        priority: 900,
        action: { type: "block" },
        condition: {
            urlFilter: `||${domain}`,
            resourceTypes: ["main_frame", "sub_frame", "script", "xmlhttprequest"]
        }
    }));

    // 4. Update rules
    await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: removeRuleIds,
        addRules: [...whitelistRules, ...blacklistRules]
    });
}

// Helper: Update Strict Mode Rules for multiple domains
async function updateStrictModeRules(domains) {
    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
    const strictRuleIds = existingRules.filter(r => r.id >= 3000 && r.id < 4000).map(r => r.id);

    const newStrictRules = domains.flatMap((domain, index) => [
        {
            id: 3000 + (index * 2), // Script/XHR blocking
            priority: 950,
            action: { type: "block" },
            condition: {
                urlFilter: `||${domain}/*`,
                resourceTypes: ["script", "xmlhttprequest"],
                domainType: "thirdParty"
            }
        },
        {
            id: 3001 + (index * 2), // Subframe blocking
            priority: 950,
            action: { type: "block" },
            condition: {
                urlFilter: `||${domain}/*`,
                resourceTypes: ["sub_frame"],
                domainType: "thirdParty"
            }
        }
    ]);

    await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: strictRuleIds,
        addRules: newStrictRules
    });
}

// --- Keyboard Commands ---
chrome.commands.onCommand.addListener(async (command) => {
    try {
        if (command === "toggle-shield") {
            const data = await chrome.storage.local.get([STORAGE_KEY]);
            const isEnabled = data[STORAGE_KEY] !== false;
            const newState = !isEnabled;

            await chrome.declarativeNetRequest.updateEnabledRulesets({
                enableRulesetIds: newState ? [RULE_SET_ID] : [],
                disableRulesetIds: newState ? [] : [RULE_SET_ID]
            });

            await chrome.storage.local.set({ [STORAGE_KEY]: newState });

            // Show notification
            chrome.notifications.create({
                type: 'basic',
                iconUrl: 'icons/icon48.png',
                title: chrome.i18n.getMessage("appTitle"),
                message: newState ? chrome.i18n.getMessage("protectionEnabled") : chrome.i18n.getMessage("protectionDisabled"),
                priority: 1
            });
        }

        if (command === "whitelist-current") {
            const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
            if (tabs[0]) {
                const url = new URL(tabs[0].url);
                const domain = url.hostname.replace(/^www\./, '');

                if (isValidDomain(domain)) {
                    const data = await chrome.storage.local.get([WHITELIST_KEY, BLACKLIST_KEY]);
                    const list = data[WHITELIST_KEY] || [];
                    const blacklist = data[BLACKLIST_KEY] || [];

                    if (!list.includes(domain)) {
                        list.push(domain);
                        await updateAllDynamicRules(list, blacklist);
                        await chrome.storage.local.set({ [WHITELIST_KEY]: list });

                        chrome.notifications.create({
                            type: 'basic',
                            iconUrl: 'icons/icon48.png',
                            title: chrome.i18n.getMessage("whitelistUpdated"),
                            message: chrome.i18n.getMessage("domainAddedToWhitelist", [domain]),
                            priority: 1
                        });
                    }
                }
            }
        }
    } catch (error) {
        console.error('Error handling command:', error);
    }
});
