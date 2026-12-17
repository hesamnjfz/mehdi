
// ==========================================
// CafeConnect V2 - Dashboard JavaScript
// ==========================================

// API Configuration
const API_URL = (
    window.CAFECONNECT_API_URL ||
    (window.location.hostname.endsWith(".vercel.app") ? "" : "http://127.0.0.1:8000/api")
).replace(/\/+$/, "");


// ==========================================
// Helper Functions
// ==========================================

async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    let result = {};

    try {
        result = await response.json();
    } catch {
        result = {};
    }

    if (!response.ok) {
        throw new Error(
            result.detail || result.message || "خطا در ارتباط با سرور"
        );
    }

    return result;
}


// ==========================================
// Check API Status
// ==========================================

async function checkAPI() {
    const status = document.getElementById("api-status");
    const botStatus = document.getElementById("bot-status");

    try {
        await apiRequest("/health");

        if (status) {
            status.textContent = "متصل";
            status.style.color = "green";
        }

        // سلامت API به معنی روشن بودن ربات نیست.
        if (botStatus) {
            botStatus.textContent = "وضعیت نامشخص";
            botStatus.style.color = "orange";
        }

    } catch (error) {
        if (status) {
            status.textContent = "قطع";
            status.style.color = "red";
        }

        if (botStatus) {
            botStatus.textContent = "وضعیت نامشخص";
            botStatus.style.color = "orange";
        }

        console.error("API connection error:", error);
    }
}


// ==========================================
// User Statistics
// ==========================================

async function loadUserStats() {
    try {
        const stats = await apiRequest("/users/stats");

        document.getElementById("total-users").textContent =
            stats.total_users ?? 0;

        document.getElementById("active-users").textContent =
            stats.active_users ?? 0;

    } catch (error) {
        console.error("User stats error:", error);
    }
}


// ==========================================
// Cafe Statistics
// ==========================================

async function loadCafeStats() {
    try {
        const stats = await apiRequest("/cafes/stats");

        document.getElementById("total-cafes").textContent =
            stats.total_cafes ?? 0;

        document.getElementById("active-cafes").textContent =
            stats.active_cafes ?? 0;

    } catch (error) {
        console.error("Cafe stats error:", error);
    }
}


// ==========================================
// Create New Cafe
// ==========================================

async function createCafe(event) {
    event.preventDefault();

    const name = document.getElementById("cafe-name").value.trim();
    const address = document.getElementById("cafe-address").value.trim();
    const phone = document.getElementById("cafe-phone").value.trim();

    const message = document.getElementById("form-message");
    const submitButton = event.target.querySelector(
        "button[type='submit']"
    );

    if (name.length < 2) {
        message.textContent = "نام کافه باید حداقل ۲ حرف باشد.";
        message.style.color = "red";
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "در حال ثبت...";

    try {
        await apiRequest("/cafes/", {
            method: "POST",
            body: JSON.stringify({
                name,
                address: address || null,
                phone: phone || null
            })
        });

        message.textContent = "کافه با موفقیت ثبت شد! ☕";
        message.style.color = "green";

        document.getElementById("cafe-form").reset();

        await Promise.all([
            loadCafes(),
            loadCafeStats()
        ]);

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
        console.error(error);

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "ثبت کافه";
    }
}


// ==========================================
// Change Cafe Status
// ==========================================

async function toggleCafeStatus(cafeId, currentStatus) {
    try {
        await apiRequest(`/cafes/${cafeId}/status`, {
            method: "PATCH",
            body: JSON.stringify({
                is_active: !currentStatus
            })
        });

        await Promise.all([
            loadCafes(),
            loadCafeStats()
        ]);

    } catch (error) {
        alert(error.message || "تغییر وضعیت کافه انجام نشد");
        console.error(error);
    }
}


// ==========================================
// Edit Cafe
// ==========================================

async function editCafe(cafe) {
    const name = prompt("نام جدید کافه:", cafe.name);

    if (name === null) return;

    if (name.trim().length < 2) {
        alert("نام کافه باید حداقل ۲ حرف باشد.");
        return;
    }

    const address = prompt(
        "آدرس جدید کافه:",
        cafe.address || ""
    );

    if (address === null) return;

    const phone = prompt(
        "شماره تلفن جدید:",
        cafe.phone || ""
    );

    if (phone === null) return;

    try {
        await apiRequest(`/cafes/${cafe.id}`, {
            method: "PUT",
            body: JSON.stringify({
                name: name.trim(),
                address: address.trim() || null,
                phone: phone.trim() || null
            })
        });

        alert("اطلاعات کافه با موفقیت ویرایش شد! ☕");

        await Promise.all([
            loadCafes(),
            loadCafeStats()
        ]);

    } catch (error) {
        alert(error.message);
        console.error(error);
    }
}


// ==========================================
// Load Cafes
// ==========================================

async function loadCafes() {
    const tableBody = document.getElementById("cafes-list");

    if (!tableBody) return;

    try {
        const cafes = await apiRequest("/cafes/");

        tableBody.replaceChildren();

        if (!Array.isArray(cafes) || cafes.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 6;
            cell.textContent = "هنوز کافه‌ای ثبت نشده است";

            row.appendChild(cell);
            tableBody.appendChild(row);
            return;
        }

        cafes.forEach(cafe => {
            const row = document.createElement("tr");

            const values = [
                cafe.id,
                cafe.name,
                cafe.address || "-",
                cafe.phone || "-",
                cafe.is_active ? "فعال" : "غیرفعال"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");

                cell.textContent = value;
                cell.style.padding = "14px 8px";

                row.appendChild(cell);
            });

            const actionCell = document.createElement("td");

            // Edit Button
            const editButton = document.createElement("button");

            editButton.textContent = "ویرایش";
            editButton.style.padding = "8px 12px";
            editButton.style.margin = "4px";
            editButton.style.cursor = "pointer";

            editButton.addEventListener("click", () => {
                editCafe(cafe);
            });

            // Status Button
            const statusButton = document.createElement("button");

            statusButton.textContent = cafe.is_active
                ? "غیرفعال کردن"
                : "فعال کردن";

            statusButton.style.padding = "8px 12px";
            statusButton.style.margin = "4px";
            statusButton.style.cursor = "pointer";

            statusButton.addEventListener("click", () => {
                toggleCafeStatus(cafe.id, cafe.is_active);
            });

            actionCell.appendChild(editButton);
            actionCell.appendChild(statusButton);

            row.appendChild(actionCell);
            tableBody.appendChild(row);
        });

    } catch (error) {
        tableBody.replaceChildren();

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.textContent = "خطا در دریافت اطلاعات کافه‌ها";

        row.appendChild(cell);
        tableBody.appendChild(row);

        console.error("Cafe loading error:", error);
    }
}


// ==========================================
// Start Dashboard
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    if (!API_URL) {
        document.getElementById("api-status").textContent = "نسخهٔ نمایشی، بدون اتصال به سرور";
        document.getElementById("bot-status").textContent = "نامشخص";
        for (const id of ["total-users", "active-users", "total-cafes", "active-cafes"]) {
            document.getElementById(id).textContent = "—";
        }
        document.querySelector("#cafes-list td").textContent = "نمایش کافه‌ها به اتصال به سرور نیاز دارد.";
        document.getElementById("form-message").textContent = "ثبت کافه در نسخهٔ نمایشی غیرفعال است.";
        for (const control of document.getElementById("cafe-form").elements) {
            control.disabled = true;
        }
        return;
    }

    checkAPI();
    loadUserStats();
    loadCafeStats();
    loadCafes();

    const cafeForm = document.getElementById("cafe-form");

    if (cafeForm) {
        cafeForm.addEventListener("submit", createCafe);
    }

});
