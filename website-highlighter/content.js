(function () {
  // Avoid injecting multiple times
  if (window.__highlightSaverInjected) return;
  window.__highlightSaverInjected = true;

  // Create the floating bubble element
  const bubble = document.createElement("div");
  bubble.id = "hs-save-bubble";
  bubble.style.display = "none";
  bubble.innerHTML = `
    <div id="hs-bubble-inner">
      <button id="hs-save-btn">Save Highlight</button>
      <button id="hs-cancel-btn" title="Close">&times;</button>
    </div>`;
  document.body.appendChild(bubble);

  const saveBtn = () => document.getElementById("hs-save-btn");
  const cancelBtn = () => document.getElementById("hs-cancel-btn");

  // Helper: get trimmed selected text
  function getSelectedText() {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return "";
    const text = sel.toString();
    return text.trim();
  }

  // Position the bubble near selection
  function positionBubble() {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return hideBubble();
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) {
      // Maybe selection collapsed, hide.
      return hideBubble();
    }
    const bubbleEl = document.getElementById("hs-save-bubble");
    // Use scroll offsets to position correctly
    const top = rect.top + window.scrollY - 40;
    const left = rect.left + window.scrollX;
    bubbleEl.style.top = Math.max(8, top) + "px";
    bubbleEl.style.left = Math.max(8, left) + "px";
    bubbleEl.style.display = "block";
  }

  function hideBubble() {
    const bubbleEl = document.getElementById("hs-save-bubble");
    bubbleEl.style.display = "none";
  }

  // Robust Save to chrome.storage.local (extension); fallback to localStorage for dev/testing
  async function saveHighlight(text) {
    if (!text) return;
    const highlight = {
      id: "h_" + Date.now() + "_" + Math.floor(Math.random() * 10000),
      text: text,
      url: location.href,
      title: document.title,
      createdAt: new Date().toISOString(),
    };

    // Extension context: Use chrome.storage.local
    if (
      typeof chrome !== "undefined" &&
      chrome.storage &&
      chrome.storage.local
    ) {
      chrome.storage.local.get({ highlights: [] }, (res) => {
        const arr = res.highlights || [];
        arr.unshift(highlight);
        chrome.storage.local.set({ highlights: arr }, () => {
          const btn = document.getElementById("hs-save-btn");
          if (btn) {
            btn.textContent = "Saved ✓";
            setTimeout(() => {
              btn.textContent = "Save Highlight";
              hideBubble();
              window.getSelection().removeAllRanges();
            }, 900);
          }
        });
      });
    } else if (window.localStorage) {
      // Fallback: Use localStorage (not shared across tabs, but good for local dev)
      try {
        const arr = JSON.parse(localStorage.getItem("hs-highlights") || "[]");
        arr.unshift(highlight);
        localStorage.setItem("hs-highlights", JSON.stringify(arr));
        const btn = document.getElementById("hs-save-btn");
        if (btn) {
          btn.textContent = "Saved ✓";
          setTimeout(() => {
            btn.textContent = "Save Highlight";
            hideBubble();
            window.getSelection().removeAllRanges();
          }, 900);
        }
      } catch (e) {
        alert("Could not save highlight: " + (e && e.message));
      }
    } else {
      alert("Highlight save is not supported in this environment!");
    }
  }

  document.addEventListener("mouseup", () => {
    setTimeout(() => {
      const text = getSelectedText();
      if (text && text.length > 0) {
        positionBubble();
      } else {
        hideBubble();
      }
    }, 10);
  });

  document.addEventListener("scroll", hideBubble, true);
  document.addEventListener("mousedown", (e) => {
    if (!e.target.closest("#hs-save-bubble")) {
      setTimeout(() => {
        if (
          !window.getSelection() ||
          window.getSelection().toString().trim() === ""
        ) {
          hideBubble();
        }
      }, 10);
    }
  });

  // Button click handlers (delegation)
  bubble.addEventListener("click", (e) => {
    if (e.target.id === "hs-save-btn") {
      const text = getSelectedText();
      saveHighlight(text);
    } else if (e.target.id === "hs-cancel-btn") {
      hideBubble();
      window.getSelection().removeAllRanges();
    }
  });

  // Clean up if extension is reloaded
  window.addEventListener("beforeunload", () => {
    const b = document.getElementById("hs-save-bubble");
    if (b) b.remove();
  });
})();
