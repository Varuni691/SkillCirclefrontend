
// ===================================
// SKILLCIRCLE - AUTHENTICATION LOGIC
// ===================================

// Select HTML elements
const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");

const loginTab = document.getElementById("login-tab");
const signupTab = document.getElementById("signup-tab");

const formTitle = document.getElementById("form-title");
const formDescription = document.getElementById("form-description");

const loginMessage = document.getElementById("login-message");
const signupMessage = document.getElementById("signup-message");


// Get saved accounts from LocalStorage
function getUsers() {

    return JSON.parse(localStorage.getItem("skillCircleUsers")) || [];

}


// Display Login Form
function showLogin() {

    loginForm.classList.remove("hidden");
    signupForm.classList.add("hidden");

    loginTab.classList.add("active");
    signupTab.classList.remove("active");

    formTitle.textContent = "Welcome back!";
    formDescription.textContent =
        "Sign in to continue your learning journey.";

    loginMessage.textContent = "";
    signupMessage.textContent = "";

}


// Display Signup Form
function showSignup() {

    signupForm.classList.remove("hidden");
    loginForm.classList.add("hidden");

    signupTab.classList.add("active");
    loginTab.classList.remove("active");

    formTitle.textContent = "Create your account";
    formDescription.textContent =
        "Join SkillCircle and start learning together.";

    loginMessage.textContent = "";
    signupMessage.textContent = "";

}


// Switch between forms
loginTab.addEventListener("click", showLogin);
signupTab.addEventListener("click", showSignup);

document.getElementById("go-signup")
    .addEventListener("click", showSignup);

document.getElementById("go-login")
    .addEventListener("click", showLogin);


// Password visibility
document.querySelectorAll(".show-password").forEach(button => {

    button.addEventListener("click", function() {

        const input = document.getElementById(this.dataset.target);

        if (input.type === "password") {
            input.type = "text";
            this.textContent = "Hide";
        } else {
            input.type = "password";
            this.textContent = "Show";
        }

    });

});


// REGISTER NEW USER
signupForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("signup-name").value.trim();
    const email = document.getElementById("signup-email").value.trim().toLowerCase();
    const password = document.getElementById("signup-password").value;
    const confirmPassword = document.getElementById("confirm-password").value;

    const users = getUsers();

    // Check password length
    if (password.length < 6) {

        showMessage(signupMessage, "Password must contain at least 6 characters.", "error");
        return;

    }

    // Check password confirmation
    if (password !== confirmPassword) {

        showMessage(signupMessage, "Passwords do not match.", "error");
        return;

    }

    // Check existing email
    const existingUser = users.find(user => user.email === email);

    if (existingUser) {

        showMessage(signupMessage, "This email is already registered. Please login.", "error");
        return;

    }

    // Create new user
    const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        password: password,
        createdAt: new Date().toISOString()
    };

    // Save user
    users.push(newUser);

    localStorage.setItem("skillCircleUsers", JSON.stringify(users));

    // Set current user
    localStorage.setItem("skillCircleCurrentUser", JSON.stringify({
        id: newUser.id,
        name: newUser.name,
        email: newUser.email
    }));

    showMessage(signupMessage, "Account created successfully! Opening dashboard...", "success");

    signupForm.reset();

    setTimeout(() => {
        window.location.href = "index.html";
    }, 1000);

});


// LOGIN EXISTING USER
loginForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;

    const users = getUsers();

    // Find matching account
    const user = users.find(user =>
        user.email === email && user.password === password
    );

    if (!user) {

        showMessage(loginMessage, "Invalid email or password.", "error");
        return;

    }

    // Save login session
    localStorage.setItem("skillCircleCurrentUser", JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email
    }));

    showMessage(loginMessage, "Login successful! Opening dashboard...", "success");

    loginForm.reset();

    setTimeout(() => {
        window.location.href = "index.html";
    }, 800);

});


// Display validation messages
function showMessage(element, message, type) {

    element.textContent = message;
    element.className = "form-message " + type;

}
