import { getToggleName, toggleStorageKey } from "../../utils/utils.js"
import CSSRules from "../popup.js"

let cardElement

for (const [UUID, ruleObj] of Object.entries(CSSRules)) {
    const userSectionId = "userCustomRules"
    if (ruleObj.group === "" && !document.getElementById(userSectionId)) {
        const otherArticle = document.getElementById("otherCard")
        otherArticle.insertAdjacentHTML('afterend', `<article id="${userSectionId}">My Rules</article>`)
    }

    cardElement = document.getElementById(ruleObj.group)
    if (!cardElement) cardElement = document.getElementById(userSectionId)

    const toggleName = getToggleName(ruleObj.name)

    cardElement.insertAdjacentHTML(
        'beforeend',
        `
            <div class="switch-container">
            <label for=${UUID}>${toggleName}</label>
            <input id=${UUID} type="checkbox" role="switch" />
            </div>
        `
    )

    /**@type {HTMLInputElement} */
    //@ts-ignore
    const ruleToggle = document.getElementById(UUID)

    ruleToggle.checked = ruleObj.active

    ruleToggle.addEventListener('click', function() {
        toggleStorageKey(UUID)
    })
}

export {}