
const API_URL = "http://127.0.0.1:8000/api";

// Check API
async function checkAPI() {
    const status = document.getElementById("api-status");
    const botStatus = document.getElementById("bot-status");

    try {
        const response = await fetch(`${API_URL}/health`);

        if (!response.ok) throw new Error("API Error");

        status.textContent = "متصل";
        status.style.color = "green";

        botStatus.textContent = "در حال اجرا";
        botStatus.style.color = "green";

    } catch (error) {
        status.textContent = "قطع";
        status.style.color = "red";

        botStatus.textContent = "وضعیت نامشخص";
        console.error(error);
    }
}

// User statistics
async function loadUserStats() {
    try {
        const response = await fetch(`${API_URL}/users/stats`);

        if (!response.ok) throw new Error("User stats error");

        const stats = await response.json();

        document.getElementById("total-users").textContent =
            stats.total_users;

        document.getElementById("active-users").textContent =
            stats.active_users;

    } catch (error) {
        console.error(error);
    }
}

// Cafe statistics
async function loadCafeStats() {
    try {
        const response = await fetch(`${API_URL}/cafes/stats`);

        if (!response.ok) throw new Error("Cafe stats error");

        const stats = await response.json();

        document.getElementById("total-cafes").textContent =
            stats.total_cafes;

        document.getElementById("active-cafes").textContent =
            stats.active_cafes;

    } catch (error) {
        console.error(error);
    }
}

// Register new cafe
async function createCafe(event) {
    event.preventDefault();

    const name = document.getElementById("cafe-name").value.trim();
    const address = document.getElementById("cafe-address").value.trim();
    const phone = document.getElementById("cafe-phone").value.trim();

    const message = document.getElementById("form-message");
    const submitButton = event.target.querySelector("button[type='submit']");

    if (name.length < 2) {
        message.textContent = "نام کافه باید حداقل ۲ حرف باشد.";
        message.style.color = "red";
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "در حال ثبت...";

    try {
        const response = await fetch(`${API_URL}/cafes/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                address: address || null,
                phone: phone || null
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.detail || "ثبت کافه ناموفق بود");
        }

        message.textContent = "کافه با موفقیت ثبت شد! ☕";
        message.style.color = "green";

        document.getElementById("cafe-form").reset();

        await loadCafes();
        await loadCafeStats();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
        console.error(error);

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "ثبت کافه";
    }
}

// Change cafe status
async function toggleCafeStatus(cafeId, currentStatus) {
    try {
        const response = await fetch(
            `${API_URL}/cafes/${cafeId}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    is_active: !currentStatus
                })
            }
        );

        if (!response.ok) {
            throw new Error("Status update failed");
        }

        await loadCafes();
        await loadCafeStats();

    } catch (error) {
        alert("تغییر وضعیت کافه انجام نشد");
        console.error(error);
    }
}

// Edit cafe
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
        const response = await fetch(
            `${API_URL}/cafes/${cafe.id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name.trim(),
                    address: address.trim() || null,
                    phone: phone.trim() || null
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.detail || "ویرایش ناموفق بود");
        }

        alert("اطلاعات کافه با موفقیت ویرایش شد! ☕");

        await loadCafes();
        await loadCafeStats();

    } catch (error) {
        alert(error.message);
        console.error(error);
    }
}

// Load cafes
async function loadCafes() {
    const tableBody = document.getElementById("cafes-list");

    try {
        const response = await fetch(`${API_URL}/cafes/`);

        if (!response.ok) {
            throw new Error("Cafe list error");
        }

        const cafes = await response.json();

        tableBody.replaceChildren();

        if (cafes.length === 0) {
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

            // Edit button
            const editButton = document.createElement("button");

            editButton.textContent = "ویرایش";
            editButton.style.padding = "8px 12px";
            editButton.style.margin = "4px";
            editButton.style.cursor = "pointer";

            editButton.addEventListener("click", () => {
                editCafe(cafe);
            });

            // Status button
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

        console.error(error);
    }
}

// Start dashboard
document.addEventListener("DOMContentLoaded", () => {
    checkAPI();
    loadUserStats();
    loadCafeStats();
    loadCafes();

    document.getElementById("cafe-form").addEventListener(
        "submit",
        createCafe
    );
});
