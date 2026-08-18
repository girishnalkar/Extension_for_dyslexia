console.log("Accessible Reader content script loaded");

// ============================================================
// STORAGE
// ============================================================

const hasStorage =
    typeof chrome !== "undefined" &&
    chrome.storage &&
    chrome.storage.sync;


// ============================================================
// LOAD ACCESSIBILITY FONTS
// ============================================================

async function loadAccessibilityFonts() {

    try {

        // OpenDyslexic Regular
        const openDyslexicRegular = new FontFace(
            "OpenDyslexic",
            `url("${chrome.runtime.getURL(
                "fonts/OpenDyslexic-Regular.otf"
            )}")`,
            {
                weight: "400",
                style: "normal"
            }
        );


        // OpenDyslexic Bold
        const openDyslexicBold = new FontFace(
            "OpenDyslexic",
            `url("${chrome.runtime.getURL(
                "fonts/OpenDyslexic-Bold.otf"
            )}")`,
            {
                weight: "700",
                style: "normal"
            }
        );


        // OpenDyslexic Italic
        const openDyslexicItalic = new FontFace(
            "OpenDyslexic",
            `url("${chrome.runtime.getURL(
                "fonts/OpenDyslexic-Italic.otf"
            )}")`,
            {
                weight: "400",
                style: "italic"
            }
        );


        // OpenDyslexic Bold Italic
        const openDyslexicBoldItalic = new FontFace(
            "OpenDyslexic",
            `url("${chrome.runtime.getURL(
                "fonts/OpenDyslexic-BoldItalic.otf"
            )}")`,
            {
                weight: "700",
                style: "italic"
            }
        );


        // Load all fonts
        await openDyslexicRegular.load();
        await openDyslexicBold.load();
        await openDyslexicItalic.load();
        await openDyslexicBoldItalic.load();


        // Add fonts to document
        document.fonts.add(openDyslexicRegular);
        document.fonts.add(openDyslexicBold);
        document.fonts.add(openDyslexicItalic);
        document.fonts.add(openDyslexicBoldItalic);


        console.log("OpenDyslexic fonts loaded successfully");


    } catch (error) {

        console.error(
            "Failed to load OpenDyslexic fonts:",
            error
        );

    }
}


// Load fonts immediately
loadAccessibilityFonts();


// ============================================================
// SAVE STATE
// ============================================================

function saveState() {

    let font = "default";


    if (
        document.body.classList.contains(
            "accessible-font-lexend"
        )
    ) {

        font = "lexend";

    }

    else if (
        document.body.classList.contains(
            "accessible-font-opendyslexic"
        )
    ) {

        font = "opendyslexic";

    }

    else if (
        document.body.classList.contains(
            "accessible-font-atkinson"
        )
    ) {

        font = "atkinson";

    }

    else if (
        document.body.classList.contains(
            "accessible-font-verdana"
        )
    ) {

        font = "verdana";

    }


    const state = {

        selectedFont: font,

        largeFont:
            document.body.classList.contains(
                "accessible-large-font"
            ),

        highContrast:
            document.body.classList.contains(
                "accessible-high-contrast"
            ),

        focusMode:
            document.body.classList.contains(
                "accessible-focus"
            ),

        dyslexiaMode:
            document.body.classList.contains(
                "accessible-dyslexia"
            )

    };


    if (hasStorage) {

        chrome.storage.sync.set(state);

    }

    else {

        localStorage.setItem(
            "accessible-reader-settings",
            JSON.stringify(state)
        );

    }

}


// ============================================================
// LOAD SAVED STATE
// ============================================================

function loadState() {

    if (hasStorage) {

        chrome.storage.sync.get(
            [
                "selectedFont",
                "largeFont",
                "highContrast",
                "focusMode",
                "dyslexiaMode"
            ],

            function (items) {

                if (chrome.runtime.lastError) {

                    console.log(
                        "Error loading state:",
                        chrome.runtime.lastError.message
                    );

                    return;

                }

                applyLoadedState(items);

            }
        );

    }

    else {

        try {

            const saved =
                localStorage.getItem(
                    "accessible-reader-settings"
                );


            if (saved) {

                applyLoadedState(
                    JSON.parse(saved)
                );

            }

        }

        catch (error) {

            console.error(
                "Local storage error:",
                error
            );

        }

    }

}


// ============================================================
// APPLY SAVED STATE
// ============================================================

function applyLoadedState(items) {

    if (!items) {
        return;
    }


    // --------------------------------------------------------
    // FONT
    // --------------------------------------------------------

    document.body.classList.remove(

        "accessible-font-lexend",

        "accessible-font-opendyslexic",

        "accessible-font-atkinson",

        "accessible-font-verdana"

    );


    if (
        items.selectedFont &&
        items.selectedFont !== "default"
    ) {

        document.body.classList.add(
            "accessible-font-" +
            items.selectedFont
        );

    }


    // --------------------------------------------------------
    // LARGE FONT
    // --------------------------------------------------------

    if (items.largeFont) {

        document.body.classList.add(
            "accessible-large-font"
        );

    }

    else {

        document.body.classList.remove(
            "accessible-large-font"
        );

    }


    // --------------------------------------------------------
    // HIGH CONTRAST
    // --------------------------------------------------------

    if (items.highContrast) {

        document.body.classList.add(
            "accessible-high-contrast"
        );

    }

    else {

        document.body.classList.remove(
            "accessible-high-contrast"
        );

    }


    // --------------------------------------------------------
    // FOCUS MODE
    // --------------------------------------------------------

    if (items.focusMode) {

        document.body.classList.add(
            "accessible-focus"
        );

    }

    else {

        document.body.classList.remove(
            "accessible-focus"
        );

    }


    // --------------------------------------------------------
    // DYSLEXIA MODE
    // --------------------------------------------------------

    if (items.dyslexiaMode) {

        document.body.classList.add(
            "accessible-dyslexia"
        );

    }

    else {

        document.body.classList.remove(
            "accessible-dyslexia"
        );

    }

}


// ============================================================
// INITIALIZE
// ============================================================

loadState();


// ============================================================
// MESSAGE LISTENER
// ============================================================

chrome.runtime.onMessage.addListener(

    function (request, sender, sendResponse) {

        console.log(
            "Received:",
            request.action
        );


        // ====================================================
        // INCREASE FONT
        // ====================================================

        if (
            request.action === "increaseFont"
        ) {

            document.body.classList.add(
                "accessible-large-font"
            );

            saveState();

            sendResponse({
                status: "success"
            });

        }


        // ====================================================
        // DECREASE FONT
        // ====================================================

        else if (
            request.action === "decreaseFont"
        ) {

            document.body.classList.remove(
                "accessible-large-font"
            );

            saveState();

            sendResponse({
                status: "success"
            });

        }


        // ====================================================
        // HIGH CONTRAST
        // ====================================================

        else if (
            request.action === "contrast"
        ) {

            document.body.classList.toggle(
                "accessible-high-contrast"
            );

            saveState();

            sendResponse({
                status: "success"
            });

        }


        // ====================================================
        // FOCUS MODE
        // ====================================================

        else if (
            request.action === "focus"
        ) {

            document.body.classList.toggle(
                "accessible-focus"
            );

            saveState();

            sendResponse({
                status: "success"
            });

        }


        // ====================================================
        // SET FONT
        // ====================================================

        else if (
            request.action === "setFont"
        ) {

            // Remove previous font
            document.body.classList.remove(

                "accessible-font-lexend",

                "accessible-font-opendyslexic",

                "accessible-font-atkinson",

                "accessible-font-verdana"

            );


            // Add selected font
            if (
                request.font &&
                request.font !== "default"
            ) {

                document.body.classList.add(
                    "accessible-font-" +
                    request.font
                );

            }


            saveState();


            sendResponse({
                status: "success",
                font: request.font
            });

        }


        // ====================================================
        // DYSLEXIA MODE
        // ====================================================

        else if (
            request.action === "dyslexia"
        ) {

            document.body.classList.toggle(
                "accessible-dyslexia"
            );

            saveState();


            sendResponse({
                status: "success"
            });

        }


        // ====================================================
        // READ PAGE
        // ====================================================

        else if (
            request.action === "read"
        ) {

            const text =
                document.body.innerText;


            if (!text || text.trim() === "") {

                sendResponse({
                    status: "error",
                    message: "No text found"
                });

                return;

            }


            const speech =
                new SpeechSynthesisUtterance(
                    text
                );


            speech.rate = 0.9;

            speech.pitch = 1;

            speech.volume = 1;


            speechSynthesis.cancel();

            speechSynthesis.speak(
                speech
            );


            sendResponse({
                status: "playing"
            });

        }


        // ====================================================
        // PAUSE
        // ====================================================

        else if (
            request.action === "pause"
        ) {

            speechSynthesis.pause();


            sendResponse({
                status: "paused"
            });

        }


        // ====================================================
        // RESUME
        // ====================================================

        else if (
            request.action === "resume"
        ) {

            speechSynthesis.resume();


            sendResponse({
                status: "playing"
            });

        }


        // ====================================================
        // STOP
        // ====================================================

        else if (
            request.action === "stop"
        ) {

            speechSynthesis.cancel();


            sendResponse({
                status: "stopped"
            });

        }


        // ====================================================
        // RESTART
        // ====================================================

        else if (
            request.action === "restart"
        ) {

            const text =
                document.body.innerText;


            if (!text || text.trim() === "") {

                sendResponse({
                    status: "error",
                    message: "No text found"
                });

                return;

            }


            const speech =
                new SpeechSynthesisUtterance(
                    text
                );


            speech.rate = 0.9;

            speech.pitch = 1;

            speech.volume = 1;


            speechSynthesis.cancel();

            speechSynthesis.speak(
                speech
            );


            sendResponse({
                status: "playing"
            });

        }


        // ====================================================
        // GET SPEECH STATUS
        // ====================================================

        else if (
            request.action === "getStatus"
        ) {

            let status = "stopped";


            if (
                speechSynthesis.speaking
            ) {

                if (
                    speechSynthesis.paused
                ) {

                    status = "paused";

                }

                else {

                    status = "playing";

                }

            }


            sendResponse({
                status: status
            });

        }


        // ====================================================
        // RESET EVERYTHING
        // ====================================================

        else if (
            request.action === "reset"
        ) {

            document.body.classList.remove(

                "accessible-large-font",

                "accessible-high-contrast",

                "accessible-focus",

                "accessible-dyslexia",

                "accessible-font-lexend",

                "accessible-font-opendyslexic",

                "accessible-font-atkinson",

                "accessible-font-verdana"

            );


            // Stop speech
            speechSynthesis.cancel();


            // Clear saved settings
            if (hasStorage) {

                chrome.storage.sync.clear(

                    function () {

                        if (
                            chrome.runtime.lastError
                        ) {

                            console.log(
                                "Error clearing storage:",
                                chrome.runtime.lastError.message
                            );

                        }

                    }

                );

            }

            else {

                localStorage.removeItem(
                    "accessible-reader-settings"
                );

            }


            sendResponse({
                status: "reset"
            });

        }

    }

);