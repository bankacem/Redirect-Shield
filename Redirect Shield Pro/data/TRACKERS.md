# 🛡️ Redirect Shield - Tracker Database

## Overview

This document provides detailed information about all trackers blocked by Redirect Shield v2.2.1.

---

## 📊 Statistics

- **Total Trackers**: 43
- **Categories**: 6
- **Blocking Rules**: 43

### By Category
| Category | Count | Description |
|----------|-------|-------------|
| 📊 Analytics | 12 | Web analytics and user behavior tracking |
| 📢 Advertising | 10 | Ad networks and retargeting platforms |
| 👥 Social Media | 7 | Social media tracking pixels |
| 🔍 Fingerprinting | 3 | Browser and device fingerprinting |
| 📱 Mobile SDK | 2 | Mobile app attribution |
| ⚙️ Other | 6 | Miscellaneous tracking services |

### By Severity
| Severity | Count | Description |
|----------|-------|-------------|
| 🔴 Critical | 3 | Invasive fingerprinting techniques |
| 🟠 High | 11 | Major tracking networks |
| 🟡 Medium | 21 | Standard analytics/advertising |
| 🟢 Low | 8 | Performance monitoring, A/B testing |

---

## 📋 Detailed Tracker List

### 📊 Analytics (12 trackers)

#### High Severity
1. **Google Analytics** (`google-analytics.com`, `googletagmanager.com`)
   - Google's comprehensive web analytics service
   - Tracks user behavior, demographics, and conversions

2. **Yandex Metrica** (`mc.yandex.ru`)
   - Russian analytics service
   - Similar to Google Analytics

#### Medium Severity
3. **Mixpanel** (`mixpanel.com`)
   - Product analytics platform
   - Event-based tracking

4. **Segment** (`segment.com`)
   - Customer data platform
   - Aggregates data from multiple sources

5. **Amplitude** (`amplitude.com`)
   - Product intelligence platform
   - User behavior analytics

6. **Heap Analytics** (`heapanalytics.com`)
   - Automatic event tracking
   - Retroactive analytics

7. **Hotjar** (`hotjar.com`)
   - Heatmaps and session recordings
   - User feedback tools

8. **FullStory** (`fullstory.com`)
   - Session replay and analytics
   - Privacy-invasive recordings

9. **Kissmetrics** (`kissmetrics.com`)
   - Customer engagement analytics
   - Funnel analysis

#### Low Severity
10. **Crazy Egg** (`crazyegg.com`)
    - Heatmap and A/B testing
    - Click tracking

11. **Mouseflow** (`mouseflow.com`)
    - Session replay and heatmaps
    - Form analytics

12. **Chartbeat** (`chartbeat.com`)
    - Real-time analytics
    - Content optimization

---

### 📢 Advertising (10 trackers)

#### High Severity
1. **DoubleClick** (`doubleclick.net`)
   - Google's ad serving platform
   - Extensive user profiling

2. **Google Ads** (`googleadservices.com`)
   - Google advertising network
   - Conversion tracking

3. **Criteo** (`criteo.com`)
   - Retargeting platform
   - Cross-site tracking

4. **AdRoll** (`adroll.com`)
   - Retargeting and prospecting
   - Multi-channel advertising

5. **The Trade Desk** (`adsrvr.org`)
   - Programmatic advertising
   - Data marketplace

6. **Amazon Advertising** (`amazon-adsystem.com`)
   - Amazon's ad network
   - Shopping behavior tracking

#### Medium Severity
7. **Outbrain** (`outbrain.com`)
   - Content recommendation
   - Native advertising

8. **Taboola** (`taboola.com`)
   - Content discovery platform
   - Sponsored content

9. **RevContent** (`revcontent.com`)
   - Native advertising
   - Content widgets

10. **MGID** (`mgid.com`)
    - Native advertising network
    - Content recommendations

---

### 👥 Social Media (7 trackers)

#### High Severity
1. **Facebook Pixel** (`facebook.com/tr`, `connect.facebook.net`)
   - Facebook conversion tracking
   - Cross-site user profiling

2. **TikTok Pixel** (`analytics.tiktok.com`)
   - TikTok advertising pixel
   - User behavior tracking

#### Medium Severity
3. **Reddit Pixel** (`pixel.reddit.com`)
   - Reddit conversion tracking
   - Ad performance measurement

4. **Pinterest Tag** (`ct.pinterest.com`)
   - Pinterest conversion tracking
   - Shopping behavior

5. **Snapchat Pixel** (`sc-static.net`)
   - Snapchat advertising pixel
   - Mobile app events

6. **LinkedIn Insight Tag** (`linkedin.com/px`)
   - LinkedIn conversion tracking
   - B2B marketing analytics

7. **Twitter Pixel** (`twitter.com/i/adsct`)
   - Twitter conversion tracking
   - Ad campaign measurement

---

### 🔍 Fingerprinting (3 trackers)

#### Critical Severity
1. **Canvas Fingerprinting**
   - Uses HTML5 Canvas to create unique device signatures
   - Extremely difficult to block without breaking websites
   - **Blocked patterns**: `fingerprint`, `canvas`

2. **WebGL Fingerprinting**
   - Uses WebGL rendering to identify devices
   - GPU-based fingerprinting
   - **Blocked patterns**: `webgl`

3. **Audio Fingerprinting**
   - Uses Audio Context API for device identification
   - Highly invasive technique
   - **Blocked patterns**: `audio-context`

---

### 📱 Mobile SDK (2 trackers)

#### Medium Severity
1. **AppsFlyer** (`appsflyer.com`)
   - Mobile attribution platform
   - App install tracking

2. **Branch** (`branch.io`)
   - Deep linking and attribution
   - Cross-platform tracking

---

### ⚙️ Other (6 trackers)

#### Medium Severity
1. **ScoreCard Research** (`scorecardresearch.com`)
   - Market research
   - Audience measurement

2. **Quantcast** (`quantserve.com`)
   - Audience measurement
   - Real-time advertising

#### Low Severity
3. **New Relic** (`newrelic.com`)
   - Application performance monitoring
   - Generally benign

4. **Optimizely** (`optimizely.com`)
   - A/B testing platform
   - Experimentation tools

5. **VWO** (`vwo.com`)
   - A/B testing and optimization
   - Conversion rate optimization

6. **Intercom** (`intercom.io`)
   - Customer messaging platform
   - Live chat and support

---

## 🔒 Tracking Parameters Removed

The following URL parameters are automatically stripped from all URLs:

- `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content` (Google Analytics)
- `fbclid` (Facebook)
- `gclid` (Google Ads)
- `ttclid` (TikTok)
- `twclid` (Twitter)
- `yclid` (Yandex)
- `msclkid` (Microsoft/Bing)
- `mc_cid`, `mc_eid` (Mailchimp)
- `_ga`, `_gl` (Google Analytics)

---

## 🎯 Priority Levels

### How Priorities Work
- **Priority 100**: Critical redirects and popups
- **Priority 95**: Fingerprinting scripts
- **Priority 90**: Major analytics (Google, etc.)
- **Priority 85**: Social media pixels
- **Priority 80**: Standard analytics
- **Priority 75**: Content recommendation
- **Priority 1**: URL parameter cleaning

Higher priority rules are evaluated first.

---

## 📈 Impact on Privacy

### What Gets Blocked
✅ Cross-site tracking
✅ User profiling
✅ Behavioral targeting
✅ Device fingerprinting
✅ Conversion tracking
✅ Retargeting campaigns

### What Still Works
✅ Website functionality
✅ First-party analytics (if not blocked)
✅ Essential cookies
✅ Payment processors
✅ CDN resources

---

## 🔄 Updates

This tracker database is maintained and updated regularly. Last update: **2025-12-21**

To suggest new trackers to block, please open an issue on GitHub.

---

> **Note**: Some websites may not function correctly with all trackers blocked. Use the Whitelist feature to allow specific sites.
