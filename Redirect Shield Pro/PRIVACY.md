# Privacy Policy for Redirect Shield

**Last Updated**: December 21, 2025
**Version**: 2.2.1

## Overview

Redirect Shield is committed to protecting your privacy. This privacy policy explains how our Chrome extension handles your data.

---

## Data Collection

### What We DO NOT Collect

**Redirect Shield does NOT collect, store, transmit, or share any of the following:**

- ❌ Personal information (name, email, address, etc.)
- ❌ Browsing history
- ❌ Search queries
- ❌ Passwords or credentials
- ❌ Financial information
- ❌ Location data
- ❌ Device identifiers
- ❌ IP addresses
- ❌ Analytics or usage statistics
- ❌ Any data to external servers

### What We Store Locally

**All data is stored locally on your device using Chrome's storage API:**

✅ **Extension Settings**:
- Shield enabled/disabled state
- Strict Mode preferences
- Notification preferences

✅ **User-Defined Lists**:
- Whitelist (domains you trust)
- Blacklist (domains you want to block)

✅ **Activity Log** (stored locally only):
- Blocked redirect URLs
- Timestamps of blocked attempts
- Limited to last 100 entries

✅ **Statistics**:
- Total count of blocked redirects
- Local analytics for dashboard display

**Important**: All this data remains on your device and is never transmitted anywhere.

---

## Permissions Explained

### Required Permissions

Our extension requests the following permissions:

#### 1. `declarativeNetRequest`
- **Purpose**: Block tracking scripts and redirects
- **Usage**: Applies blocking rules to web requests
- **Data Access**: None - only blocks/allows requests based on rules

#### 2. `storage`
- **Purpose**: Save your preferences and settings
- **Usage**: Store whitelist, blacklist, and preferences locally
- **Data Access**: Only data you explicitly configure

#### 3. `contextMenus`
- **Purpose**: Add "Whitelist this site" option to right-click menu
- **Usage**: Quick access to whitelist current website
- **Data Access**: Current page URL only when you use the menu

#### 4. `notifications`
- **Purpose**: Show alerts when redirects are blocked
- **Usage**: Display local browser notifications
- **Data Access**: None - only displays information

#### 5. `host_permissions: <all_urls>`
- **Purpose**: Apply blocking rules to all websites
- **Usage**: Protect you on any website you visit
- **Data Access**: URL matching only - no data collection

---

## How Your Data is Used

### Local Processing Only

All data processing happens **locally on your device**:

1. **Blocking Rules**: Applied in real-time by Chrome's engine
2. **Activity Logging**: Stored in Chrome's local storage
3. **Statistics**: Calculated locally for dashboard display
4. **Settings**: Saved locally, never synced to cloud

### Import/Export Feature

- **Export**: Creates a JSON file on your device with your settings
- **Import**: Reads a JSON file from your device to restore settings
- **Privacy**: Files stay on your device - you control sharing

---

## Third-Party Services

**Redirect Shield does NOT use any third-party services:**

- ❌ No analytics services (Google Analytics, etc.)
- ❌ No crash reporting
- ❌ No advertising networks
- ❌ No external APIs
- ❌ No cloud storage
- ❌ No user tracking

---

## Data Retention

### Local Storage

- **Settings**: Retained until you uninstall the extension or clear them
- **Activity Log**: Limited to last 100 entries (older entries automatically deleted)
- **Statistics**: Retained until you reset them manually

### Uninstallation

When you uninstall Redirect Shield Pro:
- All local data is automatically deleted by Chrome
- No data remains on your device
- No data exists on any external servers

---

## Data Security

### Protection Measures

1. **Local-Only Storage**: All data stays on your device
2. **No Transmission**: Zero network requests to external servers
3. **Chrome Security**: Protected by Chrome's security model
4. **No Encryption Needed**: Since data never leaves your device
5. **Input Validation**: All user inputs are validated to prevent injection

### Optional Password Protection

- You can optionally set a password to protect your settings
- Password is hashed and stored locally
- Used only for local access control

---

## Your Rights

### You Have Full Control

✅ **Access**: View all your data in the extension's options page
✅ **Export**: Download all your settings as JSON
✅ **Delete**: Clear activity log, reset statistics, or uninstall
✅ **Modify**: Change whitelist, blacklist, and preferences anytime
✅ **Portability**: Export and import settings between devices

---

## Children's Privacy

Redirect Shield Pro does not collect any data from anyone, including children under 13. The extension is safe for all ages.

---

## Changes to This Policy

We may update this privacy policy to reflect changes in the extension. Updates will be noted by:
- Updating the "Last Updated" date
- Incrementing the version number
- Notifying users through extension updates

---

## Compliance

### Chrome Web Store Policies

This extension complies with:
- Chrome Web Store Developer Program Policies
- Limited Use disclosure requirements
- User Data Privacy requirements

### GDPR Compliance

Since we don't collect any personal data:
- No data processing agreements needed
- No data protection officer required
- No data breach notifications necessary
- Users have full control over local data

---

## Open Source

Redirect Shield's code can be reviewed to verify these privacy claims.
 The extension contains:
- No tracking code
- No analytics libraries
- No external API calls
- No data transmission code

---

## Contact Information

If you have questions about this privacy policy or data handling:

- **GitHub Issues**: [Report concerns or ask questions]
- **Email**: [Your support email]
- **Extension Page**: Chrome Web Store listing

---

## Transparency

### What Happens When You Use Redirect Shield:

1. **You visit a website**
   - Extension checks URL against blocking rules
   - Matching requests are blocked locally
   - No data is sent anywhere

2. **A redirect is blocked**
   - URL is logged locally (last 100 entries)
   - Counter is incremented locally
   - Optional notification shown locally
   - No external reporting

3. **You use the dashboard**
   - Data is read from local storage
   - Charts are generated locally
   - No analytics sent anywhere

4. **You export settings**
   - JSON file created on your device
   - No upload to any server
   - You control the file

---

## Summary

**In Simple Terms:**

✅ We don't collect your data
✅ We don't track you
✅ We don't sell anything
✅ Everything stays on your device
✅ You have full control
✅ No ads, no analytics, no tracking

**Redirect Shield is a privacy-focused extension that protects you without compromising your privacy.**

---

## Legal

This privacy policy is effective as of the date listed above. By using Redirect Shield, you agree to this privacy policy.

---

**Version History:**
- v2.2.1 (2025-12-21): Updated name to Redirect Shield and optimized SEO.
- v2.0.0 (Previous): Initial privacy policy

---

*This privacy policy is written in clear, understandable language to ensure transparency about how Redirect Shield Pro handles (or rather, doesn't handle) your data.*
