
let myleads = [];
const intputEl = document.getElementById("input-el");
const intputLabbleEl = document.getElementById("input-labble-el");
const inputButton = document.getElementById("save-button");
const ulEl = document.getElementById("ul-el");
const deleteButton = document.getElementById("delete-button");
const tabButton = document.getElementById("tab-button");


const leadsFromLocalStorage = JSON.parse(localStorage.getItem("myleads"));
if (leadsFromLocalStorage) {
    myleads = leadsFromLocalStorage; // Load leads from local storage if available
    render(myleads); // Render the leads on page load
}

const tabs = [];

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

function render(leads) {
    let listItems = "";
    for (let i = 0; i < leads.length; i++) {
        const item = leads[i];
        const displayText = typeof item === 'string' ? item : `${item.label}: ${item.link}`;
        const href = typeof item === 'string' ? item : item.link;
        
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
    const liElements = ulEl.querySelectorAll('li');
    liElements.forEach(li => {
        li.addEventListener('contextmenu', function (e) {
            e.preventDefault();
            const idx = parseInt(li.getAttribute('data-index'));
            if (confirm('Delete this link?')) {
                myleads.splice(idx, 1);
                localStorage.setItem("myleads", JSON.stringify(myleads));
                render(myleads);
            }
        });
    });
}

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


const errorMessage = document.getElementById("error-message");

function showError(msg) {
    errorMessage.textContent = msg;
    errorMessage.style.display = "block";
    setTimeout(() => {
        errorMessage.style.display = "none";
    }, 2000);
}

// Enter on label field moves to link field
intputLabbleEl.addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
        e.preventDefault();
        intputEl.focus();
    }
});

// Enter on link field saves if both fields are filled
intputEl.addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
        e.preventDefault();
        saveInput();
    }
});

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




