# Leads Tracker Extension — Detailed Function Documentation

This document explains every function and the reasons behind their implementation. The goal is to help a beginner developer understand what each function does, why it's there, and how it interacts with the UI and storage.

Each section shows the function code (or the event handler) followed by a clear explanation and the reason it was implemented.

---

## Table of contents

- Project initialization & variables
- `render(leads)`
- `saveInput()`
- `showError(msg)`
- `tabButton` click handler (saving current tab)
- `deleteButton` click handler (delete all)
- right-click (`contextmenu`) handler for single deletion
- localStorage usage and data format
- HTML elements referenced by the script

---

## Project initialization & variables

File: `index.js` (top of file)

Code:

```js
let myleads = [];
const intputEl = document.getElementById("input-el");
const intputLabbleEl = document.getElementById("input-labble-el");
const inputButton = document.getElementById("save-button");
const ulEl = document.getElementById("ul-el");
const deleteButton = document.getElementById("delete-button");
const tabButton = document.getElementById("tab-button");
```

Explanation:

- `myleads`: in-memory array holding saved leads. Each entry is either a plain string (legacy) or an object `{ label, link }`.
- `intputEl`: the text input for the link/URL.
- `intputLabbleEl`: the text input for the label.
- `inputButton`, `ulEl`, `deleteButton`, `tabButton`: references to UI elements used by event handlers.

Reason:

- Centralize DOM references for performance and readability, and maintain a single source of truth (`myleads`) for the current list.

---

## render(leads)

File: `index.js`

Code:

```js
function render(leads) {
  let listItems = "";
  for (let i = 0; i < leads.length; i++) {
    const item = leads[i];
    const displayText =
      typeof item === "string" ? item : `${item.label}: ${item.link}`;
    const href = typeof item === "string" ? item : item.link;

    listItems += `
        <li data-index="${i}"> 
            <a target='_blank' href='${href}'>
                ${displayText}
            </a>
        </li>
        `;
  }
  ulEl.innerHTML = listItems;

  // Add right-click event listeners to each li for deleting single link
  const liElements = ulEl.querySelectorAll("li");
  liElements.forEach((li) => {
    li.addEventListener("contextmenu", function (e) {
      e.preventDefault();
      const idx = parseInt(li.getAttribute("data-index"));
      if (confirm("Delete this link?")) {
        myleads.splice(idx, 1);
        localStorage.setItem("myleads", JSON.stringify(myleads));
        render(myleads);
      }
    });
  });
}
```

Functionality:

- Responsible for converting the `leads` array into HTML and inserting it inside the `<ul>` list (`ulEl`).
- For each lead it creates a `<li>` with a `data-index` attribute which is used when deleting a single item.
- Supports two formats: legacy string-only leads and the newer `{ label, link }` object format. If the lead is an object it will render as `label: link` and use the `link` as the anchor `href`.
- After building the list, it attaches a `contextmenu` (right-click) event listener to each `<li>` to permit deleting an individual item.

Reason / design notes:

- Rendering is centralized in one function so the UI updates consistently after any change (add/remove).
- Using `data-index` ties each rendered element to its position in `myleads`. This is simple but has a caveat: if you later change to using unique IDs (recommended for production), you'll avoid problems when reordering elements.
- Adding event listeners inside `render` ensures that newly created elements respond to user actions immediately.

Edge cases handled:

- If the list is empty `leads.length === 0`, the function will set `ulEl.innerHTML` to an empty string and no listeners are attached.

---

## saveInput()

File: `index.js`

Code (the function and its call sites):

```js
inputButton.addEventListener("click", function () {
  saveInput();
});

function saveInput() {
  const label = intputLabbleEl.value.trim();
  const link = intputEl.value.trim();
  if (!label || !link) {
    showError("fields are empty");
    return;
  }
  myleads.push({ label, link });
  intputEl.value = "";
  intputLabbleEl.value = "";
  localStorage.setItem("myleads", JSON.stringify(myleads));
  render(myleads);
}
```

Functionality:

- Gathers the values from the label and link inputs. Trims whitespace and validates both fields are non-empty.
- If validation fails, calls `showError` with a friendly message and stops.
- If validation passes, pushes an object `{ label, link }` into `myleads`, clears the inputs, persists the updated array to `localStorage`, and calls `render` to update the UI.

Reason / design notes:

- Using a single `saveInput` function simplifies re-use (it's called both from the Save button and when pressing Enter in the link input).
- The function enforces both fields are required for a labeled save; saving an unlabeled link was previously allowed but the current implementation requires both to avoid confusing empty labels.

Possible improvements:

- Allow saving unlabeled links by falling back to the link as label if required.
- Normalize/validate the URL (add http/https) before saving.

---

## showError(msg)

File: `index.js`

Code:

```js
const errorMessage = document.getElementById("error-message");

function showError(msg) {
  errorMessage.textContent = msg;
  errorMessage.style.display = "block";
  setTimeout(() => {
    errorMessage.style.display = "none";
  }, 2000);
}
```

Functionality:

- Displays a short message to the user in the `#error-message` element for 2 seconds.

Reason / design notes:

- Simple feedback mechanism to avoid modal dialogs for minor validation errors.
- The timeout automatically hides the message, keeping the UI clean.

Possible improvements:

- Use CSS transitions for fade-in/fade-out.
- Allow different message types (error/warning/success) using additional classes.

---

## `tabButton` click handler (saving current tab)

File: `index.js`

Code:

```js
tabButton.addEventListener("click", function () {
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    const activeTab = tabs[0];
    if (activeTab) {
      myleads.push(activeTab.url);
      localStorage.setItem("myleads", JSON.stringify(myleads));
      render(myleads);
    }
  });
});
```

Functionality:

- Uses the Chrome extension API `chrome.tabs.query` to get the current active tab and saves its `url` into `myleads` as a string (legacy format).

Reason / design notes:

- Quick-save for the currently open tab. It uses the URL-only format, which remains compatible with the `render` function.

Important note:

- `chrome.tabs.query` is only available in extension contexts where the appropriate permissions are declared in `manifest.json`. When testing the popup outside of the extension context this call will fail.

---

## `deleteButton` click handler (delete all)

File: `index.js`

Code:

```js
deleteButton.addEventListener("click", function () {
  if (myleads.length === 0) {
    showError("no saved leads");
    return;
  }
  if (confirm("Are you sure you want to delete all leads?")) {
    myleads = [];
    localStorage.setItem("myleads", JSON.stringify(myleads));
    render(myleads);
  }
});
```

Functionality:

- When clicked, checks if the list is empty and shows an error if so.
- Otherwise shows a confirmation dialog; if the user confirms the list is cleared, persisted, and the UI re-rendered.

Reason / design notes:

- Prevents accidental mass deletion by asking for confirmation.
- Provides a helpful message when there is nothing to delete.

---

## Right-click (`contextmenu`) handler for single deletion

This handler is attached inside `render` (see above), but here is its behavior in isolation:

Code:

```js
li.addEventListener("contextmenu", function (e) {
  e.preventDefault();
  const idx = parseInt(li.getAttribute("data-index"));
  if (confirm("Delete this link?")) {
    myleads.splice(idx, 1);
    localStorage.setItem("myleads", JSON.stringify(myleads));
    render(myleads);
  }
});
```

Functionality:

- Intercepts the right-click and prevents the native context menu.
- Uses `data-index` from the `<li>` to identify which lead to remove.
- Updates in-memory data, persists to `localStorage`, and re-renders.

Reason / design notes:

- Keeps the UI simple by using the standard right-click interaction to indicate deletion. The confirmation avoids accidental deletions.

---

## localStorage usage and data format

Code examples:

```js
localStorage.setItem("myleads", JSON.stringify(myleads));
const leadsFromLocalStorage = JSON.parse(localStorage.getItem("myleads"));
```

Explanation:

- `localStorage` stores data under a string key; we use JSON to serialize and deserialize the `myleads` array.
- The array may contain simple strings (legacy entries created by the "SAVE TAB" action) or objects `{ label, link }` created via the labeled inputs.

Reason:

- `localStorage` is a quick, dependency-free way to persist user data locally in the browser for this lightweight extension.

---

## HTML elements referenced by the script

File: `popup.html` (relevant snippets)

```html
<input type="text" id="input-labble-el" placeholder="Label your link" />
<input type="text" id="input-el" placeholder="Enter a link or text here..." />
<div id="error-message" class="error-message"></div>
<button id="save-button">SAVE INPUT</button>
<button id="tab-button">SAVE TAB</button>
<button id="delete-button">DELETE ALL</button>
<ul id="ul-el"></ul>
```

Explanation:

- The JS references these IDs directly — changing an element's ID in the HTML requires updating the JS.

---

## Final notes & suggestions for improvement

- Consider migrating leads to objects with unique IDs instead of relying on array indexes in `data-index` (prevents issues when items are re-ordered).
- Add URL validation and normalization to avoid saving invalid links.
- Add persistent configuration (e.g., auto-open saved links) or export/import of the leads list.
- Use event delegation for list events (attach listener to `ulEl`) instead of adding listeners on each `li` inside `render`. This reduces the number of handlers and simplifies code.

---

If you'd like, I can also generate an annotated copy of `index.js` with inline comments explaining each line. Tell me if you prefer a line-numbered, annotated source file or a separate developer guide.

\*\*\* End Patch
