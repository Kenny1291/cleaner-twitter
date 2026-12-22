/* global toggleModal */

import { createCSSRulesArrayOfObjectsWithRuleNames, getCSSRulesFromStorage, setDefaultRules, chromeStorageSyncSet, divideRulesArrayInSeparateObjects } from "../utils/utils.js"
import { fromCSSStringToArrayOfFormattedRules, fromArrayOfFormattedRulesToCSSFileString } from "../utils/CSSRulesParser.js"

const CSSRules = await getCSSRulesFromStorage()

const formattedCSS = fromArrayOfFormattedRulesToCSSFileString(CSSRules)
const textarea = document.getElementById('editor')
textarea.value = formattedCSS

//Save button -->
document.getElementById('saveButton').addEventListener('click', async () => {
    const css = textarea.value
    const CSSRulesArray = fromCSSStringToArrayOfFormattedRules(css)
    const CSSRulesArrayOfObjectsWithNames = await createCSSRulesArrayOfObjectsWithRuleNames(CSSRulesArray, true)
    const UUIDsRulesToRemove = getRulesToRemove(CSSRules, CSSRulesArrayOfObjectsWithNames)
    const rulesObject = divideRulesArrayInSeparateObjects(CSSRulesArrayOfObjectsWithNames)
    chrome.storage.sync.remove(UUIDsRulesToRemove)
    chromeStorageSyncSet(rulesObject).then(() => window.close())
})
//Save button <--

//Reset button -->
document.getElementById('resetButton').addEventListener('click', () => toggleModal(event))
const closeModalAnchors = document.getElementsByClassName('closeModalAnchor')
for (const closeModelAnchor of closeModalAnchors) closeModelAnchor.addEventListener('click', () => toggleModal(event))
document.getElementById('confirmResetButton').addEventListener('click', () => setDefaultRules().then(() => window.close()))
//Reset button <--

/**
 * @param {CSSRuleObject[]} oldRules
 * @param {CSSRuleObject[]} newRules
 * @returns {string[]}
 */
function getRulesToRemove(oldRules, newRules) {
    const UUIDsRulesToRemove = []
    outer:
    for (const oldRule of oldRules) {
        for (const newRule of newRules) {
            if (oldRule.UUID === newRule.UUID) {
                continue outer
            }
        }
        UUIDsRulesToRemove.push(oldRule.UUID)
    }
    return UUIDsRulesToRemove
}