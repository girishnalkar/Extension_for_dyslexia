console.log("Accessible Reader content script loaded");

// ============================================================
// STORAGE
// ============================================================

const hasStorage =
    typeof chrome !== "undefined" &&
    chrome.storage &&
    chrome.storage.sync;


// ============================================================
// FONT SIZE CONFIGURATION
// ============================================================

const FONT_SIZE_LEVELS = ["20%", "40%", "60%", "80%", "100%", "120%", "140%", "160%", "180%", "200%"];

function getActiveFontSize() {
    const classes = Array.from(document.body.classList);
    const sizeClass = classes.find(c => c.startsWith("accessible-font-size-"));
    if (sizeClass) {
        return sizeClass.replace("accessible-font-size-", "") + "%";
    }
    if (document.body.classList.contains("accessible-large-font")) {
        return "120%";
    }
    return "100%";
}

function applyFontSize(fontSize) {
    document.body.classList.remove(
        "accessible-large-font",
        "accessible-font-size-20",
        "accessible-font-size-40",
        "accessible-font-size-60",
        "accessible-font-size-80",
        "accessible-font-size-120",
        "accessible-font-size-140",
        "accessible-font-size-160",
        "accessible-font-size-180",
        "accessible-font-size-200"
    );

    if (fontSize && fontSize !== "100%") {
        const sizeNum = fontSize.replace("%", "");
        document.body.classList.add("accessible-font-size-" + sizeNum);
        if (fontSize === "120%") {
            document.body.classList.add("accessible-large-font");
        }
    }
}


// ============================================================
// LOAD ACCESSIBILITY FONTS
// ============================================================

async function loadAccessibilityFonts() {
    try {
        const fonts = [
            {
                family: "Lexend",
                url: chrome.runtime.getURL("fonts/lexend-regular.ttf"),
                weight: "400",
                style: "normal"
            },
            {
                family: "Lexend",
                url: chrome.runtime.getURL("fonts/lexend-bold.ttf"),
                weight: "700",
                style: "normal"
            },
            {
                family: "Atkinson Hyperlegible",
                url: chrome.runtime.getURL("fonts/atkinson-regular.ttf"),
                weight: "400",
                style: "normal"
            },
            {
                family: "Atkinson Hyperlegible",
                url: chrome.runtime.getURL("fonts/atkinson-bold.ttf"),
                weight: "700",
                style: "normal"
            },
            {
                family: "OpenDyslexic",
                url: chrome.runtime.getURL("fonts/OpenDyslexic-Regular.otf"),
                weight: "400",
                style: "normal"
            },
            {
                family: "OpenDyslexic",
                url: chrome.runtime.getURL("fonts/OpenDyslexic-Bold.otf"),
                weight: "700",
                style: "normal"
            },
            {
                family: "OpenDyslexic",
                url: chrome.runtime.getURL("fonts/OpenDyslexic-Italic.otf"),
                weight: "400",
                style: "italic"
            },
            {
                family: "OpenDyslexic",
                url: chrome.runtime.getURL("fonts/OpenDyslexic-BoldItalic.otf"),
                weight: "700",
                style: "italic"
            }
        ];

        for (const f of fonts) {
            const font = new FontFace(
                f.family,
                `url(${f.url})`,
                {
                    weight: f.weight,
                    style: f.style
                }
            );

            await font.load();
            document.fonts.add(font);
        }

        console.log("All accessibility fonts loaded");
    }
    catch (err) {
        console.error("Font loading failed:", err);
    }
}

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


    const currentSize = getActiveFontSize();
    const state = {

        selectedFont: font,

        fontSize: currentSize,

        largeFont: currentSize !== "100%" && currentSize !== "80%" && currentSize !== "60%" && currentSize !== "40%" && currentSize !== "20%",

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
                "fontSize",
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
    // FONT SIZE
    // --------------------------------------------------------

    let fontSize = items.fontSize;
    if (!fontSize) {
        fontSize = items.largeFont ? "120%" : "100%";
    }
    applyFontSize(fontSize);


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

            const currentSize = getActiveFontSize();
            let currentIndex = FONT_SIZE_LEVELS.indexOf(currentSize);
            if (currentIndex === -1) currentIndex = 4; // default to 100%
            
            if (currentIndex < FONT_SIZE_LEVELS.length - 1) {
                const newSize = FONT_SIZE_LEVELS[currentIndex + 1];
                applyFontSize(newSize);
                saveState();
            }

            sendResponse({
                status: "success",
                fontSize: getActiveFontSize()
            });

        }


        // ====================================================
        // DECREASE FONT
        // ====================================================

        else if (
            request.action === "decreaseFont"
        ) {

            const currentSize = getActiveFontSize();
            let currentIndex = FONT_SIZE_LEVELS.indexOf(currentSize);
            if (currentIndex === -1) currentIndex = 4; // default to 100%
            
            if (currentIndex > 0) {
                const newSize = FONT_SIZE_LEVELS[currentIndex - 1];
                applyFontSize(newSize);
                saveState();
            }

            sendResponse({
                status: "success",
                fontSize: getActiveFontSize()
            });

        }


        // ====================================================
        // SET FONT SIZE
        // ====================================================

        else if (
            request.action === "setFontSize"
        ) {

            if (request.fontSize) {
                applyFontSize(request.fontSize);
                saveState();
            }

            sendResponse({
                status: "success",
                fontSize: getActiveFontSize()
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

                "accessible-font-size-20",

                "accessible-font-size-40",

                "accessible-font-size-60",

                "accessible-font-size-80",

                "accessible-font-size-120",

                "accessible-font-size-140",

                "accessible-font-size-160",

                "accessible-font-size-180",

                "accessible-font-size-200",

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