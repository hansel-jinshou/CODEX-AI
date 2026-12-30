const composer = document.querySelector(".composer");
const messageTextarea = document.getElementById("messageInput");
const maxTextareaHeight = 180;

// Android virtual keyboard support where the browser supports it.
if ("virtualKeyboard" in navigator) {
  const keyboard = navigator.virtualKeyboard;
  keyboard.overlaysContent = true;
  keyboard.addEventListener("geometrychange", () => {
    const keyboardHeight = keyboard.boundingRect.height;
    composer.style.marginBottom = keyboardHeight > 0 ? "0px" : "";
    composer.closest(".composer-wrap").style.paddingBottom =
      keyboardHeight > 0 ? "10px" : "max(10px, env(safe-area-inset-bottom))";
  });
}

function resizeTextarea() {
  messageTextarea.style.height = "auto";
  const newHeight = Math.min(messageTextarea.scrollHeight, maxTextareaHeight);
  messageTextarea.style.height = newHeight + "px";
  messageTextarea.style.overflowY =
    messageTextarea.scrollHeight > maxTextareaHeight ? "auto" : "hidden";
}
messageTextarea.addEventListener("input", resizeTextarea);
window.addEventListener("resize", resizeTextarea);
