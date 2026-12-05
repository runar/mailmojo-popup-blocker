// ==UserScript==
// @name         Mailmojo Popup Blocker
// @namespace    https://github.com/runar
// @version      1.0.0
// @description  Hides the Mailmojo newsletter popup and its shade, removes the scroll lock, and closes it so it stays away for 30 days.
// @author       runar
// @license      MIT
// @homepageURL  https://github.com/runar/mailmojo-popup-blocker
// @supportURL   https://github.com/runar/mailmojo-popup-blocker/issues
// @downloadURL  https://raw.githubusercontent.com/runar/mailmojo-popup-blocker/main/mailmojo-popup-blocker.user.js
// @updateURL    https://raw.githubusercontent.com/runar/mailmojo-popup-blocker/main/mailmojo-popup-blocker.user.js
// @match        *://*/*
// @run-at       document-start
// @noframes
// @grant        none
// ==/UserScript==

(function () {
    "use strict";

    const WRAPPER = "mm-popup-wrapper";
    const SHOWN = "mm-popup-animate";
    const CLOSE = ".mm-popup-close, [data-close]";

    // Hide the popup using custom styles.
    function addStyle() {
        const style = document.createElement("style");
        style.textContent = `
            .${WRAPPER} { display: none !important; }
            html.mm-popup-disable-scroll { overflow: auto !important; }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    // Close the popup so it stays hidden for 30 days.
    function closeWhenReady(wrapper) {
        const tryClose = () => {
            if (!wrapper.classList.contains(SHOWN)) {
                return false;
            }
            const button = wrapper.querySelector(CLOSE);
            if (button) {
                button.click();
            }
            return true;
        };
        if (tryClose()) {
            return;
        }
        const observer = new MutationObserver(() => {
            if (tryClose() || !wrapper.isConnected) {
                observer.disconnect();
            }
        });
        observer.observe(wrapper, { attributes: true, attributeFilter: ["class"] });
    }

    // Check nodes for the popup wrapper element, then close the popup.
    function checkNodes(nodes) {
        for (const node of nodes) {
            if (node.nodeType === Node.ELEMENT_NODE && node.classList.contains(WRAPPER)) {
                closeWhenReady(node);
            }
        }
    }

    // Watch the children of <body> for relevant wrapper nodes.
    function watchBody(body) {
        checkNodes([...body.children]);
        new MutationObserver(mutations => {
            for (const m of mutations) {
                checkNodes(m.addedNodes);
            }
        }).observe(body, { childList: true });
    }

    // Hide and close popups!
    function start() {
        addStyle();
        if (document.body) {
            watchBody(document.body);
        } else {
            const observer = new MutationObserver(() => {
                if (document.body) {
                    observer.disconnect();
                    watchBody(document.body);
                }
            });
            observer.observe(document.documentElement, { childList: true });
        }
    }

    // Detection 1: Check for cookies left by an earlier visit.
    function hasMailmojoCookie() {
        return /(?:^|;\s*)mm_v_(?:id|activity)=/.test(document.cookie);
    }

    // Detection 2: Check for request to Mailmojo.
    function isMailmojo(entry) {
        try {
            const host = new URL(entry.name).hostname;
            return host === "mailmojo.no" || host.endsWith(".mailmojo.no");
        } catch {
            return false;
        }
    }

    if (hasMailmojoCookie()) {
        start();
    } else {
        const observer = new PerformanceObserver(list => {
            if (list.getEntries().some(isMailmojo)) {
                observer.disconnect();
                start();
            }
        });
        observer.observe({ type: "resource", buffered: true });
    }
})();

