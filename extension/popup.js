// Mock chrome API for local testing outside of extension environment
if (typeof chrome === "undefined" || !chrome.tabs) {
    window.chrome = {
        tabs: {
            query: function (opts, cb) {
                cb([{ id: 1 }]);
            },
            sendMessage: function (tabId, message, cb) {
                console.log("Mock SendMessage:", message.action);
                let status = "stopped";
                if (message.action === "getStatus") {
                    status = window.mockStatus || "stopped";
                } else if (message.action === "read" || message.action === "resume" || message.action === "restart") {
                    window.mockStatus = "playing";
                    status = "playing";
                } else if (message.action === "pause") {
                    window.mockStatus = "paused";
                    status = "paused";
                } else if (message.action === "stop") {
                    window.mockStatus = "stopped";
                    status = "stopped";
                }
                if (cb) cb({ status: status });
            }
        },
        runtime: {
            lastError: null
        },
        storage: {
            sync: {
                get: function (keys, cb) {
                    const saved = localStorage.getItem("accessible-reader-settings");
                    const data = saved ? JSON.parse(saved) : {};
                    if (typeof keys === "string") {
                        cb({ [keys]: data[keys] });
                    } else if (Array.isArray(keys)) {
                        const res = {};
                        keys.forEach(k => res[k] = data[k]);
                        cb(res);
                    } else {
                        cb(data);
                    }
                },
                set: function (items, cb) {
                    const saved = localStorage.getItem("accessible-reader-settings");
                    const data = saved ? JSON.parse(saved) : {};
                    const newData = { ...data, ...items };
                    localStorage.setItem("accessible-reader-settings", JSON.stringify(newData));
                    if (cb) cb();
                },
                clear: function (cb) {
                    localStorage.removeItem("accessible-reader-settings");
                    if (cb) cb();
                }
            }
        }
    };
}

function sendMessage(action, callback) {
    chrome.tabs.query(
        { active: true, currentWindow: true },
        function (tabs) {

            if (!tabs || tabs.length === 0) {
                console.log("No active tab found");
                return;
            }

            chrome.tabs.sendMessage(
                tabs[0].id,
                { action: action },
                function (response) {

                    if (chrome.runtime.lastError) {
                        console.log(
                            "Message error:",
                            chrome.runtime.lastError.message
                        );
                        return;
                    }

                    if (callback) {
                        callback(response);
                    }

                }
            );
        }
    );
}

function updateUI(status) {
    const readBtn = document.getElementById("read");
    const readIcon = document.getElementById("read-icon");
    const readText = document.getElementById("read-text");
    const pauseResumeBtn = document.getElementById("btn-pause-resume");
    const pauseResumeIcon = document.getElementById("pause-resume-icon");
    const pauseResumeText = document.getElementById("pause-resume-text");
    const stopBtn = document.getElementById("btn-stop");
    const restartBtn = document.getElementById("btn-restart");

    if (!readBtn || !pauseResumeBtn || !stopBtn || !restartBtn) return;

    if (status === "playing") {
        readBtn.disabled = true;
        if (readText) readText.textContent = "Reading...";

        pauseResumeBtn.disabled = false;
        if (pauseResumeIcon) pauseResumeIcon.textContent = "⏸️";
        if (pauseResumeText) pauseResumeText.textContent = "Pause";

        stopBtn.disabled = false;
        restartBtn.disabled = false;
    } else if (status === "paused") {
        readBtn.disabled = true;
        if (readText) readText.textContent = "Reading...";

        pauseResumeBtn.disabled = false;
        if (pauseResumeIcon) pauseResumeIcon.textContent = "▶️";
        if (pauseResumeText) pauseResumeText.textContent = "Resume";

        stopBtn.disabled = false;
        restartBtn.disabled = false;
    } else { // stopped
        readBtn.disabled = false;
        if (readIcon) readIcon.textContent = "🔊";
        if (readText) readText.textContent = "Read Page";

        pauseResumeBtn.disabled = true;
        if (pauseResumeIcon) pauseResumeIcon.textContent = "⏸️";
        if (pauseResumeText) pauseResumeText.textContent = "Pause";

        stopBtn.disabled = true;
        restartBtn.disabled = true;
    }
}

// Helper to update the slider UI
function updateSliderUI(size) {
    const levels = ["20%", "40%", "60%", "80%", "100%", "120%", "140%", "160%", "180%", "200%"];
    let idx = levels.indexOf(size);
    if (idx === -1) idx = 4; // default to 100%
    
    const slider = document.getElementById("fontSizeSlider");
    const badge = document.getElementById("fontSizeVal");
    if (slider) slider.value = idx;
    if (badge) badge.textContent = levels[idx];
}

// Check reading status on popup open
document.addEventListener("DOMContentLoaded", function () {
    sendMessage("getStatus", function (response) {
        updateUI(response?.status || "stopped");
    });

    // Load selected font
    if (chrome.storage && chrome.storage.sync) {
        chrome.storage.sync.get(["selectedFont", "fontSize", "largeFont"], function (items) {
            if (items && items.selectedFont) {
                const fontSelect = document.getElementById("fontSelect");
                if (fontSelect) fontSelect.value = items.selectedFont;
            }
            
            let size = items ? items.fontSize : null;
            if (!size && items) {
                size = items.largeFont ? "120%" : "100%";
            }
            updateSliderUI(size || "100%");
        });
    }
});

// Font Switcher Selection Change
const fontSelect = document.getElementById("fontSelect");
if (fontSelect) {
    fontSelect.onchange = function () {
        const font = fontSelect.value;
        console.log("Font changed to:", font);

        // Send message to the content script
        chrome.tabs.query(
            { active: true, currentWindow: true },
            function (tabs) {
                if (!tabs || tabs.length === 0) return;
                chrome.tabs.sendMessage(
                    tabs[0].id,
                    { action: "setFont", font: font },
                    function (response) {
                        if (chrome.runtime.lastError) {
                            console.log("setFont message target unavailable:", chrome.runtime.lastError.message);
                        }
                    }
                );
            }
        );

        // Save setting
        if (chrome.storage && chrome.storage.sync) {
            chrome.storage.sync.set({ selectedFont: font });
        }
    };
}

// Font Size Slider Input
const fontSizeSlider = document.getElementById("fontSizeSlider");
if (fontSizeSlider) {
    fontSizeSlider.oninput = function () {
        const levels = ["20%", "40%", "60%", "80%", "100%", "120%", "140%", "160%", "180%", "200%"];
        const size = levels[this.value];
        const badge = document.getElementById("fontSizeVal");
        if (badge) badge.textContent = size;

        chrome.tabs.query(
            { active: true, currentWindow: true },
            function (tabs) {
                if (!tabs || tabs.length === 0) return;
                chrome.tabs.sendMessage(
                    tabs[0].id,
                    { action: "setFontSize", fontSize: size },
                    function (response) {
                        if (chrome.runtime.lastError) {
                            console.log("setFontSize target unavailable:", chrome.runtime.lastError.message);
                        }
                    }
                );
            }
        );

        if (chrome.storage && chrome.storage.sync) {
            chrome.storage.sync.set({ 
                fontSize: size,
                largeFont: size !== "100%" && size !== "80%" && size !== "60%" && size !== "40%" && size !== "20%"
            });
        }
    };
}

// Increase Font
document.getElementById("increaseFont").onclick = function () {
    console.log("Increase Font clicked");
    chrome.tabs.query(
        { active: true, currentWindow: true },
        function (tabs) {
            if (!tabs || tabs.length === 0) return;
            chrome.tabs.sendMessage(
                tabs[0].id,
                { action: "increaseFont" },
                function (response) {
                    if (response && response.fontSize) {
                        updateSliderUI(response.fontSize);
                        if (chrome.storage && chrome.storage.sync) {
                            chrome.storage.sync.set({ 
                                fontSize: response.fontSize,
                                largeFont: response.fontSize !== "100%" && response.fontSize !== "80%" && response.fontSize !== "60%" && response.fontSize !== "40%" && response.fontSize !== "20%"
                            });
                        }
                    }
                }
            );
        }
    );
};

// Decrease Font
document.getElementById("decreaseFont").onclick = function () {
    console.log("Decrease Font clicked");
    chrome.tabs.query(
        { active: true, currentWindow: true },
        function (tabs) {
            if (!tabs || tabs.length === 0) return;
            chrome.tabs.sendMessage(
                tabs[0].id,
                { action: "decreaseFont" },
                function (response) {
                    if (response && response.fontSize) {
                        updateSliderUI(response.fontSize);
                        if (chrome.storage && chrome.storage.sync) {
                            chrome.storage.sync.set({ 
                                fontSize: response.fontSize,
                                largeFont: response.fontSize !== "100%" && response.fontSize !== "80%" && response.fontSize !== "60%" && response.fontSize !== "40%" && response.fontSize !== "20%"
                            });
                        }
                    }
                }
            );
        }
    );
};

// High Contrast
document.getElementById("contrast").onclick = function () {
    console.log("Contrast clicked");
    sendMessage("contrast");
};

// Focus Mode
document.getElementById("focus").onclick = function () {
    console.log("Focus clicked");
    sendMessage("focus");
};

// Read Page
document.getElementById("read").onclick = function () {
    console.log("Read clicked");
    sendMessage("read", function (response) {
        updateUI(response?.status || "playing");
    });
};

// Pause / Resume
document.getElementById("btn-pause-resume").onclick = function () {
    const textEl = document.getElementById("pause-resume-text");
    if (!textEl) return;

    const currentAction = textEl.textContent === "Pause" ? "pause" : "resume";
    console.log(currentAction + " clicked");

    sendMessage(currentAction, function (response) {
        updateUI(response?.status || "stopped");
    });
};

// Stop
document.getElementById("btn-stop").onclick = function () {
    console.log("Stop clicked");
    sendMessage("stop", function (response) {
        updateUI(response?.status || "stopped");
    });
};

// Restart
document.getElementById("btn-restart").onclick = function () {
    console.log("Restart clicked");
    sendMessage("restart", function (response) {
        updateUI(response?.status || "playing");
    });
};

// Reset
document.getElementById("reset").onclick = function () {
    console.log("Reset clicked");
    const fontSelect = document.getElementById("fontSelect");
    if (fontSelect) fontSelect.value = "default";
    updateSliderUI("100%");
    sendMessage("reset");
};
