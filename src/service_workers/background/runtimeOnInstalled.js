import { updateDefaultCSSRules } from "../../utils/defaultRulesUpdate.js"
import { setDefaultRules, chromeStorageSyncGet, chromeStorageSyncClear } from "../../utils/utils.js"

chrome.runtime.onInstalled.addListener(async details => {
    const openTwitterTabs = await chrome.tabs.query({ url: ['https://*.twitter.com/*', 'https://*.x.com/*'] })

    const versionInStorage = await chromeStorageSyncGet('version')
    const foundVersionInStorage = Object.keys(versionInStorage).length === 1
    if (!foundVersionInStorage) {
        await chromeStorageSyncClear()
        await setDefaultRules()

        injectContentScriptInOpenTwitterTabs(openTwitterTabs)

        return
    }

    const allStorage = await chromeStorageSyncGet(null)
    const foundStoredRules = Object.keys(allStorage).length > 2 //Any key other than 'version' and 'autoUpdate'
    if (!foundStoredRules) setDefaultRules()

    //Temporary check to update client storage that does not have UUIDs. (from version v.0.4.4-alpha; 29.10.2024) -->
    // if (details.reason === chrome.runtime.OnInstalledReason.UPDATE) {
    //     await updateDefaultCSSRules(true)
    // }
    // <--
    injectContentScriptInOpenTwitterTabs(openTwitterTabs)
})

/**
 * @param {chrome.tabs.Tab[]} tabs
 */
function injectContentScriptInOpenTwitterTabs(tabs) {
    for (const tab of tabs) {
        chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['content_scripts/content.js']
        })
    }
}