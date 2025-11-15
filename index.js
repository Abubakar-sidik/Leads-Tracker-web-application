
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
        listItems += `
        <li data-index="${i}"> 
            <a target='_blank' href='${leads[i]}'>
                ${leads[i]}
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
    if (confirm("Are you sure you want to delete all leads?")) {
        myleads = [];
        localStorage.setItem("myleads", JSON.stringify(myleads));
        render(myleads);
    }
});

inputButton.addEventListener("click", function () {
    myleads.push(intputEl.value);
    intputEl.value = ""; // Clear the input field after saving 
    localStorage.setItem("myleads", JSON.stringify(myleads)); // Save to local storage 
    render(myleads);
})

inputButton.addEventListener("click", function () {
    myleads.push(intputLabbleEl.value);
    intputLabbleEl.value = ""; // Clear the input field after saving 
    localStorage.setItem("myleads", JSON.stringify(myleads)); // Save to local storage 
    render(myleads);
})

//saving the input for labble
intputLabbleEl.addEventListener("change", function () {
    const labble = intputLabbleEl.value;
    localStorage.setItem("inputLabble", labble);
});

// Load the saved labble on page load
const savedLabble = localStorage.getItem("inputLabble");
if (savedLabble) {
    intputLabbleEl.value = savedLabble;
}

// make labble appear near the link and can be deleted with only one right click




