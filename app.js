
const API = "/api";

// Load all information from backend
async function loadData() {
    try {
        const response = await fetch(`${API}/data`);
        const data = await response.json();

        // Dashboard statistics
        document.getElementById("cropCount").textContent =
            data.crops.length;

        document.getElementById("marketCount").textContent =
            data.marketPrices.length;

        document.getElementById("schemeCount").textContent =
            data.schemes.length;

        // Display crop information
        displayCrops(data.crops);

        // Display market prices
        displayMarket(data.marketPrices);

        // Display government schemes
        displaySchemes(data.schemes);

        // Display weather
        document.getElementById("weatherInfo").innerHTML = `
            <h3>☀️ ${escapeHTML(data.weather.condition)}</h3>
            <h2>${escapeHTML(data.weather.temperature)}</h2>
            <p>Location: ${escapeHTML(data.weather.location)}</p>
            <p>Rain Chance: ${escapeHTML(data.weather.rainChance)}</p>
        `;

        loadFarmerCount();

    } catch (error) {
        console.error("Error loading data:", error);
        document.getElementById("cropList").textContent =
            "Unable to load data. Please start the server.";
    }
}

// Display crops
function displayCrops(crops) {
    const cropList = document.getElementById("cropList");

    if (crops.length === 0) {
        cropList.textContent = "No crops found.";
        return;
    }

    cropList.innerHTML = crops.map(crop => `
        <div class="card">
            <h3>🌱 ${escapeHTML(crop.name)}</h3>
            <p><b>Season:</b> ${escapeHTML(crop.season)}</p>
            <p><b>Soil:</b> ${escapeHTML(crop.soil)}</p>
            <p><b>Water:</b> ${escapeHTML(crop.water)}</p>
            <p><b>Duration:</b> ${escapeHTML(crop.duration)}</p>
            <p><b>Tip:</b> ${escapeHTML(crop.tip)}</p>
        </div>
    `).join("");
}

// Display market prices
function displayMarket(prices) {
    const marketList = document.getElementById("marketList");

    marketList.innerHTML = prices.map(item => `
        <tr>
            <td>${escapeHTML(item.crop)}</td>
            <td>${escapeHTML(item.market)}</td>
            <td>${escapeHTML(item.price)}</td>
            <td>${escapeHTML(item.unit)}</td>
        </tr>
    `).join("");
}

// Display government schemes
function displaySchemes(schemes) {
    const schemeList = document.getElementById("schemeList");

    schemeList.innerHTML = schemes.map(scheme => `
        <div class="card">
            <h3>🏛️ ${escapeHTML(scheme.name)}</h3>
            <p>${escapeHTML(scheme.description)}</p>
            <a href="${safeURL(scheme.url)}"
               target="_blank"
               rel="noopener noreferrer">Learn More →</a>
        </div>
    `).join("");
}

// Safe display of text received from the backend
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function safeURL(value) {
    try {
        const url = new URL(value);
        return url.protocol === "https:" ? url.href : "#";
    } catch {
        return "#";
    }
}

// Load registered farmer count
async function loadFarmerCount() {
    try {
        const response = await fetch(`${API}/admin`);
        const data = await response.json();

        document.getElementById("farmerCount").textContent =
            data.farmerCount;

    } catch (error) {
        console.error(error);
    }
}

// Crop search
document.getElementById("cropSearch")
.addEventListener("input", async function () {

    const searchValue = this.value.toLowerCase();

    const response = await fetch(`${API}/data`);
    const data = await response.json();

    const filteredCrops = data.crops.filter(crop =>
        crop.name.toLowerCase().includes(searchValue)
    );

    displayCrops(filteredCrops);
});

// Farmer registration
document.getElementById("farmerForm")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    const formData = new FormData(this);

    const farmer = Object.fromEntries(formData.entries());

    try {
        const response = await fetch(`${API}/farmers`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(farmer)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        document.getElementById("formMessage").textContent =
            result.message;

        this.reset();
        loadFarmerCount();

    } catch (error) {
        document.getElementById("formMessage").textContent =
            error.message;
    }
});

// Feedback submission
document.getElementById("feedbackForm")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    const formData = new FormData(this);
    const feedback = Object.fromEntries(formData.entries());

    try {
        const response = await fetch(`${API}/feedback`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(feedback)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        document.getElementById("feedbackMessage").textContent =
            result.message;

        this.reset();

    } catch (error) {
        document.getElementById("feedbackMessage").textContent =
            error.message;
    }
});

// Start website
loadData();
