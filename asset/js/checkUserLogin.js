const BASE_API_URL_LOGIN = "http://127.0.0.1:8000/api";

function checkUserIsLogin() {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
        redirectToLogin();
        return false;
    }
    return true;
}

function redirectToLogin() {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userDetails");
    window.location.href = "login.html";
}

const authWrapper = document.getElementById("auth-wrapper");

function displayUsername() {
    if (!checkUserIsLogin()) {
        authWrapper.innerHTML = `
            <button><a href="login.html"><span class="login">Login</span> | <span class="Signup">Sign Up</span></a></button>
        `;
        return;
    }

    const userDetails = localStorage.getItem("userDetails");
    if (!userDetails) {
        console.error("User details not found in localStorage");
        redirectToLogin();
        return;
    }

    let user;
    try {
        user = JSON.parse(userDetails);
    } catch (error) {
        console.error("Error parsing user details:", error);
        redirectToLogin();
        return;
    }

    if (!user || !user.name) {
        console.error("Invalid user data");
        redirectToLogin();
        return;
    }

    authWrapper.innerHTML = `
        <div class="user-menu" onclick="toggleDropdown()">
            <span class="user-name">
                <i class="fa-solid fa-user"></i> ${user.name}
                <i class="fa-solid fa-caret-down"></i>
            </span>
            <div class="dropdown" id="userDropdown">
                <a href="#">
                    <i class="fa-solid fa-user-circle"></i> My Profile
                </a>
                <a href="#" onclick="logoutUser(); return false;">
                    <i class="fa-solid fa-right-from-bracket"></i> Logout
                </a>
            </div>
        </div>
    `;
}

function init() {
    displayUsername();
}

function toggleDropdown() {
    const dropdown = document.getElementById("userDropdown");
    if (dropdown) {
        dropdown.classList.toggle("show");
    }
}

async function logoutUser() {
    if (!checkUserIsLogin()) {
        console.log("User is not logged in");
        return;
    }

    try {
        const token = localStorage.getItem("authToken");

        if (!token) {
            console.error("No auth token found");
            removeUserDetailsFormBrowser();
            redirectToLogin();
            return;
        }

        const response = await fetch(`${BASE_API_URL_LOGIN}/logout`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json",
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {
            let errorMessage = "Can't Logout";
            try {
                const errorData = await response.json();
                errorMessage = errorData.error || errorMessage;
            } catch (parseError) {
                console.error("Error parsing error response:", parseError);
            }
            throw new Error(errorMessage);
        }

        const data = await response.json();
        console.log("Logout response:", data);

        if (data.success || data.message) {
            removeUserDetailsFormBrowser();
            console.log("User logged out successfully");
            window.location.href = "login.html";
        }

    } catch (error) {
        console.error(`Logout error: ${error.message}`);

        removeUserDetailsFormBrowser();
        alert("Logout failed");
        window.location.href = "login.html";
    }
}

function removeUserDetailsFormBrowser() {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userDetails");
    localStorage.removeItem("userData");
}

window.addEventListener('click', function (event) {
    const dropdown = document.getElementById("userDropdown");
    if (dropdown && !event.target.closest('.user-menu')) {
        dropdown.classList.remove("show");
    }
});

document.addEventListener('DOMContentLoaded', init);

displayUsername();