// analytics/analytics.js
document.addEventListener('DOMContentLoaded', () => {
    // Load data from storage
    chrome.storage.local.get(['blocked_count', 'activity_log', 'stats_breakdown'], (data) => {
        const blockedCount = data.blocked_count || 0;
        const activityLog = data.activity_log || [];
        const statsBreakdown = data.stats_breakdown || { redirects: 0, trackers: 0, ads: 0, scripts: 0 };

        // Update statistics
        updateStats(blockedCount, activityLog);

        // Render charts
        renderTrendChart(activityLog);

        // Render top domains
        renderTopDomains(activityLog);

        // Render activity log
        renderActivityLog(activityLog);
    });

    // Back button
    document.getElementById('backBtn').addEventListener('click', () => {
        window.close();
    });

    // Search functionality
    document.getElementById('searchInput').addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        chrome.storage.local.get(['activity_log'], (data) => {
            const filtered = (data.activity_log || []).filter(item =>
                item.url.toLowerCase().includes(searchTerm)
            );
            renderActivityLog(filtered);
        });
    });

    // Clear logs
    document.getElementById('clearLogsBtn').addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all activity logs?')) {
            chrome.storage.local.set({ activity_log: [] }, () => {
                location.reload();
            });
        }
    });
});

function updateStats(totalBlocked, activityLog) {
    // Total blocked
    document.getElementById('totalBlocked').textContent = totalBlocked.toLocaleString();

    // Blocked today
    const today = new Date().toDateString();
    const todayBlocked = activityLog.filter(item => {
        const itemDate = new Date(item.timestamp).toDateString();
        return itemDate === today;
    }).length;
    animateValue('todayBlocked', 0, todayBlocked, 1000);

    // Average per day
    if (activityLog.length > 0) {
        const oldestEntry = new Date(activityLog[activityLog.length - 1].timestamp);
        const daysDiff = Math.max(1, Math.ceil((Date.now() - oldestEntry) / (1000 * 60 * 60 * 24)));
        const avgPerDay = Math.round(activityLog.length / daysDiff);
        document.getElementById('avgPerDay').textContent = avgPerDay;
    } else {
        document.getElementById('avgPerDay').textContent = 0;
    }

    // Time saved (assuming 3 seconds per redirect/tracker)
    const timeSaved = totalBlocked * 3;
    document.getElementById('timeSaved').textContent = timeSaved.toLocaleString();
}

function animateValue(id, start, end, duration) {
    const obj = document.getElementById(id);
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

function renderTrendChart(activityLog) {
    const canvas = document.getElementById('trendChart');
    const ctx = canvas.getContext('2d');

    // Set canvas dimensions based on container
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * devicePixelRatio;
    canvas.height = 300 * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);

    // Get last 7 days data
    const last7Days = [];
    const counts = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        last7Days.push(dateStr);

        const count = activityLog.filter(item => {
            const itemDate = new Date(item.timestamp).toDateString();
            return itemDate === date.toDateString();
        }).length;
        counts.push(count);
    }

    const maxCount = Math.max(...counts, 1);
    const padding = 40;
    const chartWidth = canvas.width / devicePixelRatio - padding * 2;
    const chartHeight = 300 - padding * 2;
    const stepX = chartWidth / (counts.length - 1);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Grids
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
        const y = padding + (chartHeight / 4) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(padding + chartWidth, y);
        ctx.stroke();
    }

    // Draw Line
    ctx.beginPath();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ff4757';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const points = counts.map((count, i) => ({
        x: padding + i * stepX,
        y: padding + chartHeight - (count / maxCount) * chartHeight
    }));

    points.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else {
            const cp1 = { x: points[i - 1].x + stepX / 2, y: points[i - 1].y };
            const cp2 = { x: p.x - stepX / 2, y: p.y };
            ctx.bezierCurveTo(cp1.x, cp1.y, cp2.x, cp2.y, p.x, p.y);
        }
    });
    ctx.stroke();

    // Draw Gradient Area
    const grad = ctx.createLinearGradient(0, padding, 0, padding + chartHeight);
    grad.addColorStop(0, 'rgba(255, 71, 87, 0.2)');
    grad.addColorStop(1, 'rgba(255, 71, 87, 0)');
    ctx.lineTo(points[points.length - 1].x, padding + chartHeight);
    ctx.lineTo(points[0].x, padding + chartHeight);
    ctx.fillStyle = grad;
    ctx.fill();

    // Draw Labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px Inter, sans-serif';
    ctx.textAlign = 'center';
    last7Days.forEach((label, i) => {
        ctx.fillText(label, padding + i * stepX, padding + chartHeight + 25);
    });

    // Draw Points
    points.forEach((p, i) => {
        if (counts[i] > 0) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
            ctx.fillStyle = '#ff4757';
            ctx.fill();
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Value text
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 12px Inter, sans-serif';
            ctx.fillText(counts[i], p.x, p.y - 12);
        }
    });
}

function renderTopDomains(activityLog) {
    const domainCounts = {};

    activityLog.forEach(item => {
        try {
            const url = new URL(item.url);
            const domain = url.hostname;
            domainCounts[domain] = (domainCounts[domain] || 0) + 1;
        } catch (e) {
            // Skip invalid URLs
        }
    });

    const sortedDomains = Object.entries(domainCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8);

    const container = document.getElementById('topDomains');

    if (sortedDomains.length === 0) {
        container.innerHTML = '<p class="empty-message">No domains blocked yet</p>';
        return;
    }

    container.innerHTML = sortedDomains.map(([domain, count]) => `
        <div class="domain-item">
            <span class="domain-name" title="${domain}">${domain.length > 25 ? domain.substring(0, 22) + '...' : domain}</span>
            <span class="domain-count">${count}</span>
        </div>
    `).join('');
}

function renderActivityLog(activityLog) {
    const container = document.getElementById('activityLog');

    if (activityLog.length === 0) {
        container.innerHTML = '<p class="empty-message">No activity logged yet</p>';
        return;
    }

    container.innerHTML = activityLog.map(item => {
        const typeClass = item.type.toLowerCase().includes('redirect') ? 'type-redirect' : 'type-block';
        return `
            <div class="activity-item">
                <div class="activity-info">
                    <div class="activity-url">${item.url}</div>
                    <div class="activity-time">${item.timestamp} • Source: ${item.source || 'Shield Core'}</div>
                </div>
                <span class="activity-type ${typeClass}">${item.type}</span>
            </div>
        `;
    }).join('');
}
