import { setDefaultRules, chromeStorageSyncGet, chromeStorageSyncClear, divideRulesArrayInSeparateObjects, chromeStorageSyncSet } from "../../utils/utils.js"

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

    //Update storage to new structure. (from v.1.0.0; TODO: put release date) -->
    if (details.reason === chrome.runtime.OnInstalledReason.UPDATE) {
        const oldStorageStructure = await chromeStorageSyncGet('CSSRulesArrayOfObjectsWithNames')
        if (Object.keys(oldStorageStructure).length > 0) {
            const newStorageStructure = divideRulesArrayInSeparateObjects(oldStorageStructure.CSSRulesArrayOfObjectsWithNames)
            await chrome.storage.sync.remove('CSSRulesArrayOfObjectsWithNames')
            await chromeStorageSyncSet(newStorageStructure)
        }
    }
    // <--

    const allStorage = await chromeStorageSyncGet(null)
    const foundStoredRules = Object.keys(allStorage).length > 2 //Any key other than 'version' and 'autoUpdate'
    if (!foundStoredRules) setDefaultRules()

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