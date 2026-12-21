import { getRuleUniqueName } from "../../utils/utils.js"

chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "sync") return
    const toggledRules = []

    for (const [key, { oldValue, newValue }] of Object.entries(changes)) {
        if (key === 'autoUpdate') continue
        if (key === 'version') continue

        const ruleRemovedOrAdded = newValue === undefined || oldValue === undefined
        if (ruleRemovedOrAdded || oldValue.rule !== newValue.rule) {
            sendMessageToTwitterTabs([{ name: 'rulesChanged', active: true }])
            return
        } else {
            toggledRules.push({ 
                name: getRuleUniqueName(newValue, key), 
                active: newValue.active 
            })
        }
    }

    if (toggledRules.length > 0) {
        sendMessageToTwitterTabs(toggledRules);
    }
})

/**
 * @param {message[]} messageArr - The message to send.
 */
async function sendMessageToTwitterTabs(messageArr) {
    const tabs = await chrome.tabs.query({ url: ['https://*.twitter.com/*', 'https://*.x.com/*'] })
    tabs.forEach(async tab => {
        await chrome.tabs.sendMessage(tab.id, messageArr)
    })
}