const baseUrl = window.location.origin; // automatically use whatever port the API is served on

function setMessage(elementId, message, isError = false) {
    const el = document.getElementById(elementId);
    el.innerHTML = `<div class="alert ${isError ? 'alert-danger' : 'alert-success'} alert-sm" role="alert">${message}</div>`;
}
async function postJson(url, body, token) {
    const res = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(body),
    });
    return res;
}

async async function login() {
    const email = document.getElementById("emailInput").value;
    const password = document.getElementById("passwordInput").value;
    const res = await postJson(`${baseUrl}/Auth/Login`, { email, password });
    if (res.ok) {
        const data = await res.json();
        localStorage.setItem("jwt", data.token);
        localStorage.setItem("userEmail", email);
        showKliyanSection();
        showUserInfo(email);
        setMessage("authMessage", "Logged in successfully");
        loadKliyans();
    } else {
        setMessage("authMessage", "Login failed", true);
    }
}

async function register() {
    const email = document.getElementById("emailInput").value;
    const password = document.getElementById("passwordInput").value;
    const res = await postJson(`${baseUrl}/Auth/Register`, { email, password });
    if (res.ok) {
        setMessage("authMessage", "Registration successful, you can now login");
    } else {
        setMessage("authMessage", "Registration failed", true);
    }
}

function showKliyanSection() {
    document.getElementById("auth-section").style.display = "none";
    document.getElementById("kliyan-section").style.display = "block";
}

function showUserInfo(email) {
    document.getElementById("userLabel").textContent = email;
    document.getElementById("logoutBtnNav").style.display = "inline-block";
}

function hideUserInfo() {
    document.getElementById("userLabel").textContent = "";
    document.getElementById("logoutBtnNav").style.display = "none";
}

function logout() {
    localStorage.removeItem("jwt");
    document.getElementById("kliyan-section").style.display = "none";
    document.getElementById("auth-section").style.display = "block";
    hideUserInfo();
}

async function loadKliyans() {
    const token = localStorage.getItem("jwt");
    const res = await fetch(`${baseUrl}/api/Kliyan`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
        const kliyans = await res.json();
        const tbody = document.querySelector("#kliyanTable tbody");
        tbody.innerHTML = "";
        kliyans.forEach((k) => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${k.id}</td>
                <td>${k.name}</td>
                <td>${k.email}</td>
                <td>${k.phone}</td>
                <td>
                    <button class="btn btn-sm btn-primary me-1" onclick="openKliyanModal(${k.id})">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteKliyan(${k.id})">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }
}

async function saveKliyan() {
    const id = document.getElementById("kliyanId").value;
    const name = document.getElementById("nameInput").value;
    const email = document.getElementById("kliyEmailInput").value;
    const phone = document.getElementById("phoneInput").value;
    const token = localStorage.getItem("jwt");
    let res;
    if (id) {
        res = await fetch(`${baseUrl}/api/Kliyan/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ name, email, phone }),
        });
    } else {
        res = await fetch(`${baseUrl}/api/Kliyan`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ name, email, phone }),
        });
    }
    if (res.ok) {
        setMessage("kliyanMessage", "Saved successfully");
        loadKliyans();
        clearForm();
        // hide modal
        const m = bootstrap.Modal.getInstance(document.getElementById('kliyanModal'));
        if (m) m.hide();
    } else {
        setMessage("kliyanMessage", "Error saving", true);
    }
}

function clearForm() {
    document.getElementById("kliyanId").value = "";
    document.getElementById("nameInput").value = "";
    document.getElementById("kliyEmailInput").value = "";
    document.getElementById("phoneInput").value = "";
}

// open modal and optionally load existing klient data
async function openKliyanModal(id) {
    clearForm();
    if (id) {
        const token = localStorage.getItem("jwt");
        const res = await fetch(`${baseUrl}/api/Kliyan/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
            const k = await res.json();
            document.getElementById("kliyanId").value = k.id;
            document.getElementById("nameInput").value = k.name;
            document.getElementById("kliyEmailInput").value = k.email;
            document.getElementById("phoneInput").value = k.phone;
        }
    }
    const modalEl = document.getElementById('kliyanModal');
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
}

async function deleteKliyan(id) {
    if (!confirm('Are you sure you want to delete this record?')) return;
    const token = localStorage.getItem("jwt");
    const res = await fetch(`${baseUrl}/api/Kliyan/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
        setMessage("kliyanMessage", "Deleted successfully");
        loadKliyans();
    } else {
        setMessage("kliyanMessage", "Error deleting", true);
    }
}

// wire events
window.addEventListener("DOMContentLoaded", () => {
    document.getElementById("loginBtn").addEventListener("click", login);
    document.getElementById("registerBtn").addEventListener("click", register);
    document.getElementById("logoutBtn").addEventListener("click", logout);
    document.getElementById("logoutBtnNav").addEventListener("click", logout);
    document.getElementById("saveKliyanBtn").addEventListener("click", saveKliyan);
    document.getElementById("refreshBtn").addEventListener("click", loadKliyans);
    document.getElementById("addKliyanBtn").addEventListener("click", () => openKliyanModal());

    if (localStorage.getItem("jwt")) {
        showKliyanSection();
        const email = localStorage.getItem("userEmail") || '';
        showUserInfo(email);
        loadKliyans();
    }
});