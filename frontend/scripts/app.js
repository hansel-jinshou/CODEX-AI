
const composer = document.querySelector(".composer");
const composerWrap = document.querySelector(".composer-wrap");
const messageTextarea = document.getElementById("messageInput");

const maxTextareaHeight = 180;
const originalBottom = 30;

// =====================================
// ANDROID KEYBOARD HANDLING
// =====================================

function updateKeyboardPosition() {

    let keyboardHeight = 0;

    if ("virtualKeyboard" in navigator) {

        keyboardHeight =
            navigator.virtualKeyboard.boundingRect.height;

    } else if (window.visualViewport) {

        keyboardHeight = Math.max(
            0,
            window.innerHeight -
            window.visualViewport.height -
            window.visualViewport.offsetTop
        );

    }

    // Actually move the composer above the keyboard
    if (composer) {

        composer.style.bottom =
            keyboardHeight > 100
                ? (keyboardHeight + originalBottom) + "px"
                : originalBottom + "px";

    }

    if (composerWrap) {

        composerWrap.style.paddingBottom =
            keyboardHeight > 100
                ? "10px"
                : "max(10px, env(safe-area-inset-bottom))";

    }

}


// Virtual Keyboard API
if ("virtualKeyboard" in navigator) {

    navigator.virtualKeyboard.overlaysContent = true;

    navigator.virtualKeyboard.addEventListener(
        "geometrychange",
        updateKeyboardPosition
    );

}


// Visual Viewport fallback
if (window.visualViewport) {

    window.visualViewport.addEventListener(
        "resize",
        updateKeyboardPosition
    );

    window.visualViewport.addEventListener(
        "scroll",
        updateKeyboardPosition
    );

}


window.addEventListener(
    "resize",
    updateKeyboardPosition
);


// =====================================
// TEXTAREA AUTO RESIZE
// =====================================

function resizeTextarea() {

    messageTextarea.style.height = "auto";

    const newHeight = Math.min(
        messageTextarea.scrollHeight,
        maxTextareaHeight
    );

    messageTextarea.style.height = newHeight + "px";

    messageTextarea.style.overflowY =
        messageTextarea.scrollHeight > maxTextareaHeight
            ? "auto"
            : "hidden";

}


messageTextarea.addEventListener(
    "input",
    resizeTextarea
);

window.addEventListener(
    "resize",
    resizeTextarea
);


// =====================================
// INITIALIZE
// =====================================

updateKeyboardPosition();
resizeTextarea();
