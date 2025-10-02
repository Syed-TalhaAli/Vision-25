const BASE_API_URL = "http://127.0.0.1:8000/api";
const signUp = document.querySelector(".signup_Form");
const submitBtn = document.getElementById("submit");
const nameErrorEl = document.getElementById("nameError");
const emailErrorEl = document.getElementById("emailError");
const passwordErrorEl = document.getElementById("passwordError");
const confirmPasswordErrorEl = document.getElementById("confirmPasswordError");
const alertContainer = document.getElementById("alertContainer");


signUp.addEventListener("submit", (e) => {
    e.preventDefault();

    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const confirmPasswordInput = document.getElementById("password_confirmation");

    clearErrors();

    const nameError = validateName(nameInput.value);
    const emailError = validateEmail(emailInput.value);
    const passwordError = validatePassword(passwordInput.value);
    const confirmPasswordError = validatePasswordConfirmation(passwordInput.value, confirmPasswordInput.value);

    if (nameError) nameErrorEl.textContent = nameError;
    if (emailError) emailErrorEl.textContent = emailError;
    if (passwordError) passwordErrorEl.textContent = passwordError;
    if (confirmPasswordError) confirmPasswordErrorEl.textContent = confirmPasswordError;

    if (!nameError && !emailError && !passwordError && !confirmPasswordError) {
        createUser({
            name: nameInput.value,
            email: emailInput.value,
            password: passwordInput.value,
            password_confirmation: confirmPasswordInput.value
        });
    }
});

function validateName(name) {
    if (!name || name.trim() === "") return "Name is required.";
    if (name.length > 255) return "Name must be less than 255 characters.";
    return null;
}

function validateEmail(email) {
    if (!email || email.trim() === "") return "Email is required.";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return "Enter a valid email address.";
    if (!email.endsWith(".com")) return "Email must end with .com";
    return null;
}

function validatePassword(password) {
    if (!password || password.trim() === "") return "Password is required.";
    if (password.length < 8) return "Password must be at least 8 characters.";
    return null;
}

function validatePasswordConfirmation(password, confirmPassword) {
    if (!confirmPassword || confirmPassword.trim() === "") return "Password confirmation is required.";
    if (confirmPassword !== password) return "Passwords do not match.";
    return null;
}

function clearErrors() {
    nameErrorEl.textContent = "";
    emailErrorEl.textContent = "";
    passwordErrorEl.textContent = "";
    confirmPasswordErrorEl.textContent = "";
}

async function createUser(userData) {
    const originalText = submitBtn.textContent;

    try {
        submitBtn.disabled = true;
        submitBtn.textContent = "Creating...";

        const response = await fetch(`${BASE_API_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(userData),
        });

        const data = await response.json();

        if (response.ok && data.success) {
            signUp.reset();
            speakMessage("Your Account has beeb created successfully");
            showAlert("User registered successfully!", "success");
        } else {
            if (data.errors) {

                if (data.errors.name) {
                    nameErrorEl.textContent = data.errors.name[0];
                }
                if (data.errors.email) {
                    emailErrorEl.textContent = data.errors.email[0];
                }
                if (data.errors.password) {
                    passwordErrorEl.textContent = data.errors.password[0];
                }
            } else {
                showAlert(data.message || "Registration failed", "error");
                speakMessage(data.message || "Registration failed");
            }
        }

    } catch (error) {
        console.error("Registration error:", error);
        showAlert("Network error. Please try again.", "error");
        speakMessage("Network error. Please try again.");
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
}

function showAlert(message, type) {

    if (type === "success") {
        alertContainer.classList.add("show", "success");
    } else {
        document.querySelector(".alertContent").textContent = message;
        alertContainer.classList.add("show", "error");
        alertContainer.classList.add("error", "error");
    }

    setTimeout(() => {
        alertContainer.classList.remove("show");
        alertContainer.remove();
    }, 3000);

}

function speakMessage(message) {

    if ('speechSynthesis' in window) {

        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(message);

        utterance.rate = 1;
        utterance.pitch = 1;
        utterance.volume = 5;

        window.speechSynthesis.speak(utterance);
    } else {
        console.log("Speech synthesis not supported in this browser");
    }
}

function checkUserIsLogin() {

    const authToken = localStorage.getItem("authToken");

    if (!authToken) {
        return false;
    }

    return true;
}

// login Code

const loginForm = document.querySelector(".login_Form");
const loginSubmitBtn = document.getElementById("loginSubmit");
const emailErrorLog = document.getElementById("emailErrorLog");
const passwordErrorLog = document.getElementById("passwordErrorLog");

loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = loginForm.querySelector("input[type='email']").value;
    const password = loginForm.querySelector("input[type='password']").value;

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);

    clearErrors();

    if (emailError || passwordError) {
        emailErrorLog.textContent = emailError;
        passwordErrorLog.textContent = passwordError;
        return;
    }

    loginUser({ email, password });
});

async function loginUser({ email, password }) {
    const originalText = loginSubmitBtn.textContent;

    if (checkUserIsLogin()) {
        showAlert("You already Login");
        speakMessage("You already Login... please logout and again login");
        return;
    }

    try {
        loginSubmitBtn.disabled = true;
        loginSubmitBtn.textContent = "Logging...";

        const response = await fetch(`${BASE_API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
            loginForm.reset();
            speakMessage("Login successful!");
            showAlert("User logged in successfully!", "success");

            saveTokenToLocalStorage(data.token);
            saveUserDetails(data.user);

            await testTokenAfterLogin();

            setTimeout(() => {
                window.location.href = "index.html"; 
            }, 1000);

        } else {
            if (data.error) {
                if (data.error === "Invalid email") {
                    emailErrorLog.textContent = data.error;
                    loginSubmitBtn.textContent = originalText;
                    loginSubmitBtn.disabled = false;
                }
                if (data.error === "Invalid password") {
                    passwordErrorLog.textContent = data.error;
                    loginSubmitBtn.textContent = originalText;
                    loginSubmitBtn.disabled = false;
                }
            } else {
                showAlert(data.message || "Login failed", "error");
                speakMessage(data.message || "Login failed");
            }
        }

    } catch (error) {
        console.error("Login error:", error);
        showAlert("Network error. Please try again.", "error");
        speakMessage("Network error. Please try again.");
    } finally {
        loginSubmitBtn.disabled = false;
        loginSubmitBtn.textContent = originalText;
    }
}

async function testTokenAfterLogin() {
    try {
        console.log("Testing token after login...");
        
        const token = localStorage.getItem("authToken");
        const user = localStorage.getItem("userDetails");
        
        console.log("Saved token:", token ? token.substring(0, 20) + "..." : "No token");
        console.log("Saved user:", user ? JSON.parse(user) : "No user");
        console.log("Token parts:", token ? token.split('.').length : "No token");

        const dashboardResponse = await fetch(`${BASE_API_URL}/dashboard`, {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer ' + token,
                'Accept': 'application/json'
            }
        });

        console.log("Dashboard API status:", dashboardResponse.status);
        
        if (dashboardResponse.ok) {
            const dashboardData = await dashboardResponse.json();
            console.log("Dashboard API response:", dashboardData);
            console.log("✅ Token is working properly!");
        } else {
            console.error("❌ Token authentication failed");
            const errorData = await dashboardResponse.json();
            console.error("Dashboard error:", errorData);
        }

    } catch (error) {
        console.error("Token test failed:", error);
    }
}

function saveTokenToLocalStorage(token) {
    localStorage.setItem("authToken", token);
    console.log("Token saved to localStorage");
}

function saveUserDetails(user = null) {
    if(user == null || !user) throw new Error("missing user!");

    localStorage.setItem("userDetails", JSON.stringify(user));
    console.log("User details saved to localStorage");
}

function testCurrentToken() {
    testTokenAfterLogin();
}