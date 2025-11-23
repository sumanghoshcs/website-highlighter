// popup.js
document.addEventListener("DOMContentLoaded", () => {
  const listEl = document.getElementById("list");
  const loading = document.getElementById("loading");
  const clearAllBtn = document.getElementById("clearAll");

  function renderList(items) {
    listEl.innerHTML = "";
    if (!items || items.length === 0) {
      listEl.innerHTML = '<div class="empty">No highlights saved yet.</div>';
      return;
    }

    items.forEach((h) => {
      const item = document.createElement("div");
      item.className = "item";

      const text = document.createElement("div");
      text.className = "text";
      text.textContent = h.text;

      const meta = document.createElement("div");
      meta.className = "meta";
      const titleEl = document.createElement("div");
      titleEl.textContent =
        (h.title || "") + " • " + new Date(h.createdAt).toLocaleString();
      titleEl.style.flex = "1";
      titleEl.style.fontSize = "12px";
      titleEl.style.color = "#444";

      const controls = document.createElement("div");
      controls.className = "controls";

      const openBtn = document.createElement("button");
      openBtn.className = "open";
      openBtn.textContent = "Open";
      openBtn.onclick = () => {
        // Open the saved page in a new tab and maybe scroll to text (scroll to text is complex; we open URL)
        chrome.tabs.create({ url: h.url });
      };

      const deleteBtn = document.createElement("button");
      deleteBtn.className = "delete";
      deleteBtn.textContent = "Delete";
      deleteBtn.onclick = () => {
        chrome.storage.local.get({ highlights: [] }, (res) => {
          const arr = res.highlights || [];
          const filtered = arr.filter((i) => i.id !== h.id);
          chrome.storage.local.set({ highlights: filtered }, () => {
            renderList(filtered);
          });
        });
      };

      controls.appendChild(openBtn);
      controls.appendChild(deleteBtn);

      item.appendChild(text);
      item.appendChild(meta);
      meta.appendChild(titleEl);
      meta.appendChild(controls);

      listEl.appendChild(item);
    });
  }

  function loadHighlights() {
    chrome.storage.local.get({ highlights: [] }, (res) => {
      const arr = res.highlights || [];
      renderList(arr);
    });
  }

  clearAllBtn.addEventListener("click", () => {
    if (!confirm("Clear all saved highlights?")) return;
    chrome.storage.local.set({ highlights: [] }, () => {
      renderList([]);
    });
  });

  loadHighlights();
});
