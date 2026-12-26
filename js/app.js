// ==========================================
// SKILLCIRCLE APPLICATION
// HTML + CSS + VANILLA JAVASCRIPT
// ==========================================


// ==========================================
// CHECK LOGIN SESSION
// ==========================================

const currentUser = JSON.parse(
    localStorage.getItem("skillCircleCurrentUser")
);

if (!currentUser) {
    window.location.replace("auth.html");
}

const userEmail = currentUser?.email || "";
const userName = currentUser?.name || "Student";


// ==========================================
// DISPLAY LOGGED-IN USER DETAILS
// ==========================================

const initials = userName
    .split(" ")
    .filter(word => word.length > 0)
    .map(word => word[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

const sidebarName = document.getElementById("logged-user-name");
const welcomeName = document.getElementById("welcome-user-name");
const avatar = document.querySelector(".user-avatar");
const topAvatar = document.querySelector(".top-avatar");

if (sidebarName) sidebarName.textContent = userName;
if (welcomeName) welcomeName.textContent = userName;
if (avatar) avatar.textContent = initials;
if (topAvatar) topAvatar.textContent = initials;


// ==========================================
// APPLICATION ELEMENTS
// ==========================================

const navigationButtons = document.querySelectorAll(".nav-item");
const pageHeading = document.getElementById("page-heading");
const currentPage = document.getElementById("current-page");
const pageContent = document.getElementById("page-content");

const pageNames = {
    dashboard: "Dashboard",
    discover: "Discover Skills",
    matches: "Smart Matches",
    profile: "My Profile",
    requests: "Learning Requests",
    progress: "Progress Tracker",
    roadmaps: "Learning Roadmaps",
    accessibility: "AccessiCheck",
    settings: "Notifications & Settings"
};


// ==========================================
// LOGOUT
// ==========================================

function logoutUser() {
    localStorage.removeItem("skillCircleCurrentUser");
    window.location.replace("auth.html");
}

const logoutButton = document.getElementById("logout-button");

if (logoutButton) {
    logoutButton.addEventListener("click", logoutUser);
}


// ==========================================
// NOTIFICATIONS STORAGE
// ==========================================

function getUserNotifications() {
    const allNotifications = JSON.parse(
        localStorage.getItem("skillCircleNotifications")
    ) || {};

    return allNotifications[userEmail] || [];
}

function saveUserNotifications(notifications) {
    const allNotifications = JSON.parse(
        localStorage.getItem("skillCircleNotifications")
    ) || {};

    allNotifications[userEmail] = notifications;

    localStorage.setItem(
        "skillCircleNotifications",
        JSON.stringify(allNotifications)
    );
}

function addNotification(title, message) {
    const notifications = getUserNotifications();

    notifications.unshift({
        id: Date.now(),
        title: title,
        message: message,
        date: new Date().toLocaleString(),
        read: false
    });

    saveUserNotifications(notifications);

    updateNotificationBadge();
    renderNotificationDropdown();
}


// ==========================================
// INITIAL NOTIFICATIONS
// ==========================================

function initializeNotifications() {
    const allNotifications = JSON.parse(
        localStorage.getItem("skillCircleNotifications")
    ) || {};

    if (!allNotifications[userEmail]) {
        allNotifications[userEmail] = [
            {
                id: Date.now() + 1,
                title: "Welcome to SkillCircle!",
                message: "Start exploring skills and connect with learners.",
                date: new Date().toLocaleString(),
                read: false
            },
            {
                id: Date.now() + 2,
                title: "Complete Your Profile",
                message: "Add your skills to improve your learning experience.",
                date: new Date().toLocaleString(),
                read: false
            },
            {
                id: Date.now() + 3,
                title: "Explore Learning Roadmaps",
                message: "Create a roadmap and track your learning goals.",
                date: new Date().toLocaleString(),
                read: false
            }
        ];

        localStorage.setItem(
            "skillCircleNotifications",
            JSON.stringify(allNotifications)
        );
    }
}

initializeNotifications();


// ==========================================
// NOTIFICATION BADGE
// ==========================================

function updateNotificationBadge() {
    const button = document.getElementById("notification-button");

    if (!button) return;

    let badge = button.querySelector(".notification-badge");

    const unreadCount = getUserNotifications().filter(
        notification => !notification.read
    ).length;

    if (!badge) {
        badge = document.createElement("span");
        badge.className = "notification-badge";
        button.appendChild(badge);
    }

    if (unreadCount > 0) {
        badge.textContent = unreadCount > 99 ? "99+" : unreadCount;
        badge.style.display = "flex";
    } else {
        badge.style.display = "none";
    }

    button.setAttribute(
        "aria-label",
        `Notifications, ${unreadCount} unread`
    );
}


// ==========================================
// NOTIFICATION DROPDOWN
// ==========================================

function createNotificationDropdown() {
    const button = document.getElementById("notification-button");

    if (!button) return;

    const parent = button.parentElement;

    if (!parent) return;

    parent.classList.add("notification-wrapper");

    let dropdown = document.getElementById("notification-dropdown");

    if (!dropdown) {
        dropdown = document.createElement("div");
        dropdown.id = "notification-dropdown";
        dropdown.className = "notification-dropdown";
        dropdown.setAttribute("aria-label", "Recent notifications");

        parent.appendChild(dropdown);
    }

    renderNotificationDropdown();

    button.addEventListener("click", function(event) {
        event.stopPropagation();

        const isOpen = dropdown.classList.toggle("show");

        button.setAttribute("aria-expanded", String(isOpen));
    });

    dropdown.addEventListener("click", function(event) {
        event.stopPropagation();
    });

    document.addEventListener("click", function(event) {
        if (!parent.contains(event.target)) {
            dropdown.classList.remove("show");
            button.setAttribute("aria-expanded", "false");
        }
    });

    document.addEventListener("keydown", function(event) {
        if (event.key === "Escape") {
            dropdown.classList.remove("show");
            button.setAttribute("aria-expanded", "false");
        }
    });
}


function renderNotificationDropdown() {
    const dropdown = document.getElementById("notification-dropdown");

    if (!dropdown) return;

    const notifications = getUserNotifications();
    const recentNotifications = notifications.slice(0, 5);

    dropdown.innerHTML = `
        <div class="notification-dropdown-header">
            <div>
                <h3>Notifications</h3>
                <p>${notifications.filter(item => !item.read).length} unread</p>
            </div>

            <button
                type="button"
                class="notification-mark-all"
                id="dropdown-mark-all"
            >
                Mark all read
            </button>
        </div>

        <div class="notification-dropdown-list">
            ${
                recentNotifications.length === 0
                ? `<p class="notification-empty">You're all caught up!</p>`
                : recentNotifications.map(notification => `
                    <div class="dropdown-notification ${notification.read ? "is-read" : "is-unread"}">

                        <div class="dropdown-notification-content">
                            <strong>${escapeHTML(notification.title)}</strong>
                            <p>${escapeHTML(notification.message)}</p>
                            <small>${escapeHTML(notification.date)}</small>
                        </div>

                        ${
                            notification.read
                            ? `<span class="dropdown-read-label">Read ✓</span>`
                            : `
                                <button
                                    type="button"
                                    class="dropdown-read-button"
                                    data-dropdown-read="${notification.id}"
                                >
                                    Mark read
                                </button>
                            `
                        }

                    </div>
                `).join("")
            }
        </div>

        <button
            type="button"
            class="notification-view-all"
            id="notification-view-all"
        >
            View All Notifications →
        </button>
    `;

    const markAllButton = document.getElementById("dropdown-mark-all");

    if (markAllButton) {
        markAllButton.addEventListener("click", function() {
            const all = getUserNotifications();

            all.forEach(notification => {
                notification.read = true;
            });

            saveUserNotifications(all);
            updateNotificationBadge();
            renderNotificationDropdown();
        });
    }

    dropdown.querySelectorAll("[data-dropdown-read]")
        .forEach(button => {
            button.addEventListener("click", function() {
                const id = Number(this.dataset.dropdownRead);
                const all = getUserNotifications();

                const notification = all.find(
                    item => item.id === id
                );

                if (notification) {
                    notification.read = true;
                    saveUserNotifications(all);
                    updateNotificationBadge();
                    renderNotificationDropdown();
                }
            });
        });

    const viewAllButton = document.getElementById(
        "notification-view-all"
    );

    if (viewAllButton) {
        viewAllButton.addEventListener("click", function() {
            dropdown.classList.remove("show");
            navigateToPage("settings");
        });
    }
}


// Prevent HTML from being interpreted as markup in notification text.
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


// ==========================================
// NAVIGATION BETWEEN PAGES
// ==========================================

function navigateToPage(page) {
    navigationButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === page
        );
    });

    if (pageHeading) {
        pageHeading.textContent = pageNames[page] || "Dashboard";
    }

    if (currentPage) {
        currentPage.textContent = pageNames[page] || "Dashboard";
    }

    const pageFunctions = {
        discover: showDiscoverPage,
        requests: showRequestsPage,
        matches: showMatchesPage,
        profile: showProfilePage,
        progress: showProgressPage,
        roadmaps: showRoadmapsPage,
        accessibility: showAccessibilityPage,
        settings: showSettingsPage
    };

    if (page === "dashboard") {
        window.location.reload();
        return;
    }

    if (pageFunctions[page]) {
        pageFunctions[page]();
    }
}


// ==========================================
// SIDEBAR NAVIGATION EVENTS
// ==========================================

navigationButtons.forEach(button => {
    button.addEventListener("click", function() {
        navigateToPage(this.dataset.page);
    });
});


// ==========================================
// DASHBOARD NAVIGATION BUTTONS
// ==========================================

document.addEventListener("click", function(event) {
    const targetButton = event.target.closest("[data-go]");

    if (targetButton) {
        navigateToPage(targetButton.dataset.go);
    }
});


// ==========================================
// DISCOVER SKILLS DATA
// ==========================================

const skillsData = [
    {
        name: "Java Programming",
        category: "Programming",
        student: "Ananya Sharma",
        level: "Intermediate",
        description: "Learn Java fundamentals, OOP concepts and problem solving.",
        icon: "☕"
    },
    {
        name: "Web Development",
        category: "Programming",
        student: "Rahul Verma",
        level: "Beginner",
        description: "Learn HTML, CSS and JavaScript by building projects.",
        icon: "💻"
    },
    {
        name: "UI/UX Design",
        category: "Design",
        student: "Priya Reddy",
        level: "Intermediate",
        description: "Explore user interfaces, wireframes and design principles.",
        icon: "🎨"
    },
    {
        name: "Public Speaking",
        category: "Communication",
        student: "Sneha Rao",
        level: "Beginner",
        description: "Improve confidence, presentation and communication skills.",
        icon: "🎤"
    },
    {
        name: "Python Programming",
        category: "Programming",
        student: "Arjun Kumar",
        level: "Advanced",
        description: "Explore Python, automation and programming concepts.",
        icon: "🐍"
    },
    {
        name: "Digital Marketing",
        category: "Business",
        student: "Meera Shah",
        level: "Intermediate",
        description: "Learn social media, SEO and digital marketing strategies.",
        icon: "📈"
    }
];


// ==========================================
// DISCOVER SKILLS PAGE
// ==========================================

function showDiscoverPage() {
    pageContent.innerHTML = `
        <div class="discover-intro">
            <h2>Discover New Skills ✨</h2>
            <p>Explore skills shared by students and find your next learning partner.</p>
        </div>

        <div class="discover-controls">
            <input
                type="text"
                id="skill-search"
                placeholder="Search skills..."
            >

            <select id="category-filter">
                <option value="All">All Categories</option>
                <option value="Programming">Programming</option>
                <option value="Design">Design</option>
                <option value="Communication">Communication</option>
                <option value="Business">Business</option>
            </select>
        </div>

        <div class="skill-grid" id="skill-grid"></div>
    `;

    displaySkills(skillsData);

    const searchInput = document.getElementById("skill-search");
    const categoryFilter = document.getElementById("category-filter");

    function filterSkills() {
        const searchValue = searchInput.value.toLowerCase();
        const categoryValue = categoryFilter.value;

        const filteredSkills = skillsData.filter(skill => {
            const matchesSearch = skill.name.toLowerCase()
                .includes(searchValue);

            const matchesCategory =
                categoryValue === "All" ||
                skill.category === categoryValue;

            return matchesSearch && matchesCategory;
        });

        displaySkills(filteredSkills);
    }

    searchInput.addEventListener("input", filterSkills);
    categoryFilter.addEventListener("change", filterSkills);
}


// ==========================================
// DISPLAY SKILL CARDS
// ==========================================

function displaySkills(skills) {
    const skillGrid = document.getElementById("skill-grid");

    if (!skillGrid) return;

    if (skills.length === 0) {
        skillGrid.innerHTML =
            "<p>No skills found. Try another search.</p>";
        return;
    }

    skillGrid.innerHTML = skills.map(skill => `
        <div class="skill-card">
            <div class="skill-icon">${skill.icon}</div>
            <span class="skill-category">${skill.category}</span>
            <h3>${skill.name}</h3>
            <p>${skill.description}</p>

            <div class="skill-student">
                <strong>👤 ${skill.student}</strong>
                <span>${skill.level}</span>
            </div>

            <button
                class="request-button"
                data-skill="${skill.name}"
            >
                Request to Learn
            </button>
        </div>
    `).join("");

    document.querySelectorAll(".request-button[data-skill]")
        .forEach(button => {
            button.addEventListener("click", function() {
                const skillName = this.dataset.skill;

                const requests = JSON.parse(
                    localStorage.getItem("skillCircleRequests")
                ) || [];

                const alreadyRequested = requests.some(request =>
                    request.skillName === skillName &&
                    request.requestedBy === userEmail
                );

                if (alreadyRequested) {
                    alert("You have already requested this skill!");
                    return;
                }

                requests.push({
                    skillName: skillName,
                    requestedBy: userEmail,
                    status: "Pending",
                    requestedAt: new Date().toLocaleDateString()
                });

                localStorage.setItem(
                    "skillCircleRequests",
                    JSON.stringify(requests)
                );

                addNotification(
                    "Learning Request Sent",
                    `Your request for ${skillName} has been saved.`
                );

                alert("Learning request saved successfully!");
            });
        });
}


// ==========================================
// LEARNING REQUESTS PAGE
// ==========================================

function showRequestsPage() {
    const allRequests = JSON.parse(
        localStorage.getItem("skillCircleRequests")
    ) || [];

    const myRequests = allRequests.filter(request =>
        request.requestedBy === userEmail
    );

    pageContent.innerHTML = `
        <div class="discover-intro">
            <h2>My Learning Requests 📩</h2>
            <p>Track the skills you have requested to learn.</p>
        </div>

        <div class="request-list">
            ${
                myRequests.length === 0
                ? "<p>You haven't sent any learning requests yet.</p>"
                : myRequests.map(request => `
                    <div class="skill-card">
                        <h3>${escapeHTML(request.skillName)}</h3>
                        <p>Requested on: ${escapeHTML(request.requestedAt)}</p>
                        <span class="skill-category">
                            ${escapeHTML(request.status)}
                        </span>
                    </div>
                `).join("")
            }
        </div>
    `;
}


// ==========================================
// SMART MATCHES DATA
// ==========================================

const studentsData = [
    {
        name: "Ananya Sharma",
        email: "ananya@example.com",
        teaches: ["Java", "Python", "SQL"],
        learns: ["Web Development"],
        level: "Intermediate",
        avatar: "AS"
    },
    {
        name: "Rahul Verma",
        email: "rahul@example.com",
        teaches: ["HTML", "CSS", "JavaScript"],
        learns: ["Java"],
        level: "Beginner",
        avatar: "RV"
    },
    {
        name: "Priya Reddy",
        email: "priya@example.com",
        teaches: ["UI/UX Design", "Figma"],
        learns: ["JavaScript"],
        level: "Intermediate",
        avatar: "PR"
    },
    {
        name: "Arjun Kumar",
        email: "arjun@example.com",
        teaches: ["Python", "Machine Learning"],
        learns: ["SQL"],
        level: "Advanced",
        avatar: "AK"
    },
    {
        name: "Meera Shah",
        email: "meera@example.com",
        teaches: ["Communication", "Public Speaking"],
        learns: ["UI/UX Design"],
        level: "Beginner",
        avatar: "MS"
    }
];


// ==========================================
// SMART MATCHES PAGE
// ==========================================

function showMatchesPage() {
    const mySkills = ["Java", "JavaScript", "HTML", "CSS", "SQL"];

    const matches = studentsData.filter(student => {
        if (student.email === userEmail) return false;

        return student.teaches.some(skill =>
            mySkills.includes(skill)
        );
    });

    pageContent.innerHTML = `
        <div class="discover-intro">
            <h2>Your Smart Matches ✨</h2>
            <p>Students who can help you learn new skills.</p>
        </div>

        <div class="skill-grid">
            ${
                matches.length === 0
                ? "<p>No matching students found.</p>"
                : matches.map(student => {
                    const commonSkills = student.teaches.filter(skill =>
                        mySkills.includes(skill)
                    );

                    return `
                        <div class="skill-card">
                            <div class="skill-icon">👤 ${student.avatar}</div>
                            <h3>${student.name}</h3>
                            <p>Level: ${student.level}</p>
                            <p><strong>Can teach:</strong></p>
                            <p>${student.teaches.join(", ")}</p>
                            <p><strong>Matching skills:</strong></p>
                            <p>${commonSkills.join(", ")}</p>

                            <button
                                class="request-button"
                                data-student="${student.name}"
                            >
                                Connect
                            </button>
                        </div>
                    `;
                }).join("")
            }
        </div>
    `;

    document.querySelectorAll("[data-student]")
        .forEach(button => {
            button.addEventListener("click", function() {
                const studentName = this.dataset.student;

                addNotification(
                    "Connection Request",
                    `Your connection request to ${studentName} was recorded locally.`
                );

                alert("Connection request sent to " + studentName + "!");
            });
        });
}


// ==========================================
// MY PROFILE PAGE
// ==========================================

function showProfilePage() {
    const profiles = JSON.parse(
        localStorage.getItem("skillCircleProfiles")
    ) || {};

    const myProfile = profiles[userEmail] || {
        teachSkills: "",
        learnSkills: "",
        level: "Beginner",
        bio: ""
    };

    pageContent.innerHTML = `
        <div class="discover-intro">
            <h2>My Profile 👤</h2>
            <p>Manage your learning identity and skills.</p>
        </div>

        <div class="profile-card">
            <div class="profile-avatar">${initials}</div>
            <h2>${escapeHTML(userName)}</h2>
            <p>${escapeHTML(userEmail)}</p>

            <form id="profile-form">
                <label for="profile-bio">About Me</label>
                <textarea
                    id="profile-bio"
                    placeholder="Tell others about yourself..."
                ></textarea>

                <label for="teach-skills">Skills I Can Teach</label>
                <input
                    type="text"
                    id="teach-skills"
                    placeholder="Example: Java, SQL"
                >

                <label for="learn-skills">Skills I Want to Learn</label>
                <input
                    type="text"
                    id="learn-skills"
                    placeholder="Example: Python, React"
                >

                <label for="profile-level">Proficiency Level</label>
                <select id="profile-level">
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                </select>

                <button type="submit" class="request-button">
                    Save Profile
                </button>
            </form>

            <p id="profile-message"></p>
        </div>
    `;

    document.getElementById("profile-bio").value = myProfile.bio;
    document.getElementById("teach-skills").value = myProfile.teachSkills;
    document.getElementById("learn-skills").value = myProfile.learnSkills;
    document.getElementById("profile-level").value = myProfile.level;

    document.getElementById("profile-form")
        .addEventListener("submit", function(event) {
            event.preventDefault();

            profiles[userEmail] = {
                bio: document.getElementById("profile-bio").value,
                teachSkills: document.getElementById("teach-skills").value,
                learnSkills: document.getElementById("learn-skills").value,
                level: document.getElementById("profile-level").value
            };

            localStorage.setItem(
                "skillCircleProfiles",
                JSON.stringify(profiles)
            );

            document.getElementById("profile-message").textContent =
                "Profile saved successfully!";

            addNotification(
                "Profile Updated",
                "Your profile details were saved successfully."
            );
        });
}


// ==========================================
// PROGRESS TRACKER PAGE
// ==========================================

function showProgressPage() {
    const storageKey = "skillCircleProgress";

    const allProgress = JSON.parse(
        localStorage.getItem(storageKey)
    ) || {};

    const myProgress = allProgress[userEmail] || {
        skills: [],
        completedSessions: 0,
        learningHours: 0
    };

    function calculateProgress() {
        if (myProgress.skills.length === 0) return 0;

        const completed = myProgress.skills.filter(
            skill => skill.completed
        ).length;

        return Math.round(
            completed / myProgress.skills.length * 100
        );
    }

    function saveProgress() {
        allProgress[userEmail] = myProgress;

        localStorage.setItem(
            storageKey,
            JSON.stringify(allProgress)
        );
    }

    function renderProgress() {
        const percentage = calculateProgress();

        pageContent.innerHTML = `
            <div class="discover-intro">
                <h2>My Learning Progress 📊</h2>
                <p>Track your learning journey and celebrate achievements.</p>
            </div>

            <div class="progress-stats">
                <div class="progress-box">
                    <h3>${myProgress.skills.length}</h3>
                    <p>Total Skills</p>
                </div>

                <div class="progress-box">
                    <h3>${myProgress.completedSessions}</h3>
                    <p>Completed Sessions</p>
                </div>

                <div class="progress-box">
                    <h3>${myProgress.learningHours}</h3>
                    <p>Learning Hours</p>
                </div>
            </div>

            <div class="profile-card">
                <h3>Overall Completion</h3>
                <div class="progress-track">
                    <div class="progress-fill" style="width:${percentage}%"></div>
                </div>
                <p>${percentage}% Completed</p>
            </div>

            <div class="profile-card progress-add">
                <h3>Add a Skill to Track</h3>

                <form id="progress-form">
                    <input
                        type="text"
                        id="progress-skill"
                        placeholder="Enter skill name"
                        required
                    >
                    <button class="request-button" type="submit">
                        Add Skill
                    </button>
                </form>
            </div>

            <div class="profile-card">
                <h3>My Skills</h3>

                <div class="tracked-skills">
                    ${
                        myProgress.skills.length === 0
                        ? "<p>No skills added yet.</p>"
                        : myProgress.skills.map((skill, index) => `
                            <div class="tracked-skill">
                                <span>${escapeHTML(skill.name)}</span>

                                <div class="skill-actions">
                                    <button
                                        class="complete-button"
                                        data-index="${index}"
                                        ${skill.completed ? "disabled" : ""}
                                    >
                                        ${skill.completed ? "Completed ✓" : "Mark Complete"}
                                    </button>

                                    <button
                                        class="delete-skill-button"
                                        data-delete="${index}"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        `).join("")
                    }
                </div>
            </div>
        `;

        document.getElementById("progress-form")
            .addEventListener("submit", function(event) {
                event.preventDefault();

                const skillName = document
                    .getElementById("progress-skill")
                    .value.trim();

                if (!skillName) return;

                const exists = myProgress.skills.some(skill =>
                    skill.name.toLowerCase() === skillName.toLowerCase()
                );

                if (exists) {
                    alert("This skill is already being tracked!");
                    return;
                }

                myProgress.skills.push({
                    name: skillName,
                    completed: false
                });

                saveProgress();
                renderProgress();
            });

        document.querySelectorAll(".complete-button[data-index]")
            .forEach(button => {
                button.addEventListener("click", function() {
                    const index = Number(this.dataset.index);
                    const skill = myProgress.skills[index];

                    if (!skill || skill.completed) return;

                    skill.completed = true;
                    myProgress.completedSessions++;

                    saveProgress();

                    addNotification(
                        "Skill Completed!",
                        `Congratulations! You completed ${skill.name}.`
                    );

                    renderProgress();
                });
            });

        document.querySelectorAll(".delete-skill-button[data-delete]")
            .forEach(button => {
                button.addEventListener("click", function() {
                    const index = Number(this.dataset.delete);
                    const skill = myProgress.skills[index];

                    if (!skill) return;

                    if (confirm("Are you sure you want to delete this skill?")) {
                        if (skill.completed) {
                            myProgress.completedSessions = Math.max(
                                0,
                                myProgress.completedSessions - 1
                            );
                        }

                        myProgress.skills.splice(index, 1);
                        saveProgress();
                        renderProgress();
                    }
                });
            });
    }

    renderProgress();
}


// ==========================================
// LEARNING ROADMAPS MODULE
// ==========================================

function showRoadmapsPage() {
    const storageKey = "skillCircleRoadmaps";

    const allRoadmaps = JSON.parse(
        localStorage.getItem(storageKey)
    ) || {};

    const myRoadmaps = allRoadmaps[userEmail] || [];

    const roadmapData = {
        JavaScript: [
            "JavaScript Fundamentals",
            "Variables and Data Types",
            "Conditional Statements and Loops",
            "Functions and Scope",
            "Arrays and Objects",
            "DOM Manipulation",
            "JavaScript Events",
            "Build a Mini Project"
        ],
        Java: [
            "Java Fundamentals",
            "Variables and Data Types",
            "Conditional Statements and Loops",
            "Methods and Arrays",
            "Object-Oriented Programming",
            "Exception Handling",
            "Collections Framework",
            "Build a Java Project"
        ],
        Python: [
            "Python Fundamentals",
            "Variables and Data Types",
            "Conditional Statements and Loops",
            "Functions",
            "Lists and Dictionaries",
            "Object-Oriented Programming",
            "File Handling",
            "Build a Python Project"
        ],
        HTML: [
            "HTML Fundamentals",
            "HTML Document Structure",
            "Text and Formatting Tags",
            "Links and Images",
            "Tables and Lists",
            "HTML Forms",
            "Semantic HTML",
            "Build a Web Page"
        ],
        CSS: [
            "CSS Fundamentals",
            "Selectors",
            "Colors and Typography",
            "Box Model",
            "Flexbox",
            "CSS Grid",
            "Responsive Design",
            "Build a Responsive Website"
        ]
    };

    function saveRoadmaps() {
        allRoadmaps[userEmail] = myRoadmaps;

        localStorage.setItem(
            storageKey,
            JSON.stringify(allRoadmaps)
        );
    }

    function renderRoadmaps() {
        pageContent.innerHTML = `
            <div class="discover-intro">
                <h2>Smart Learning Roadmaps 🗺️</h2>
                <p>Create a structured learning journey and achieve your goals step by step.</p>
            </div>

            <div class="profile-card">
                <h3>Generate Your Learning Roadmap</h3>

                <form id="roadmap-form">
                    <label for="roadmap-skill">Select a Skill</label>
                    <select id="roadmap-skill" required>
                        <option value="">Choose a skill</option>
                        <option value="JavaScript">JavaScript</option>
                        <option value="Java">Java</option>
                        <option value="Python">Python</option>
                        <option value="HTML">HTML</option>
                        <option value="CSS">CSS</option>
                    </select>

                    <label for="roadmap-level">Current Proficiency</label>
                    <select id="roadmap-level">
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                    </select>

                    <label for="roadmap-goal">Your Goal</label>
                    <input
                        type="text"
                        id="roadmap-goal"
                        placeholder="Example: Become a frontend developer"
                        required
                    >

                    <label for="roadmap-time">Available Time Per Day</label>
                    <select id="roadmap-time">
                        <option value="30">30 minutes</option>
                        <option value="60">1 hour</option>
                        <option value="120">2 hours</option>
                    </select>

                    <button type="submit" class="request-button">
                        Generate Roadmap ✨
                    </button>
                </form>
            </div>

            <div id="generated-roadmaps">
                ${
                    myRoadmaps.length === 0
                    ? "<p>No learning roadmaps generated yet.</p>"
                    : myRoadmaps.map((roadmap, index) => {
                        const completedCount = roadmap.steps.filter(
                            step => step.completed
                        ).length;

                        const percentage = roadmap.steps.length
                            ? Math.round(
                                completedCount / roadmap.steps.length * 100
                            )
                            : 0;

                        return `
                            <div class="profile-card roadmap-card">
                                <h3>${escapeHTML(roadmap.skill)} Roadmap</h3>
                                <p>Goal: ${escapeHTML(roadmap.goal)}</p>
                                <p>Level: ${escapeHTML(roadmap.level)}</p>
                                <p>Daily study time: ${escapeHTML(roadmap.time)} minutes</p>

                                <p>
                                    ${completedCount} / ${roadmap.steps.length}
                                    milestones completed
                                </p>

                                <div class="progress-track">
                                    <div class="progress-fill" style="width:${percentage}%"></div>
                                </div>

                                <div class="roadmap-steps">
                                    ${roadmap.steps.map((step, stepIndex) => `
                                        <div class="tracked-skill">
                                            <span>${stepIndex + 1}. ${escapeHTML(step.name)}</span>

                                            <button
                                                class="complete-button"
                                                data-roadmap="${index}"
                                                data-step="${stepIndex}"
                                                ${step.completed ? "disabled" : ""}
                                            >
                                                ${step.completed ? "Completed ✓" : "Mark Complete"}
                                            </button>
                                        </div>
                                    `).join("")}
                                </div>

                                <button
                                    class="delete-skill-button"
                                    data-delete-roadmap="${index}"
                                >
                                    Delete Roadmap
                                </button>
                            </div>
                        `;
                    }).join("")
                }
            </div>
        `;

        document.getElementById("roadmap-form")
            .addEventListener("submit", function(event) {
                event.preventDefault();

                const skill = document.getElementById("roadmap-skill").value;
                const level = document.getElementById("roadmap-level").value;
                const goal = document.getElementById("roadmap-goal").value.trim();
                const time = document.getElementById("roadmap-time").value;

                if (!skill || !goal) return;

                const steps = roadmapData[skill].map(name => ({
                    name: name,
                    completed: false
                }));

                myRoadmaps.push({
                    skill: skill,
                    level: level,
                    goal: goal,
                    time: time,
                    steps: steps
                });

                saveRoadmaps();

                addNotification(
                    "Roadmap Created",
                    `Your ${skill} learning roadmap has been created.`
                );

                renderRoadmaps();
            });

        document.querySelectorAll("[data-roadmap]")
            .forEach(button => {
                button.addEventListener("click", function() {
                    const roadmapIndex = Number(this.dataset.roadmap);
                    const stepIndex = Number(this.dataset.step);

                    const roadmap = myRoadmaps[roadmapIndex];
                    if (!roadmap) return;

                    const step = roadmap.steps[stepIndex];
                    if (!step || step.completed) return;

                    step.completed = true;

                    saveRoadmaps();

                    addNotification(
                        "Roadmap Progress Updated",
                        `You completed: ${step.name}.`
                    );

                    renderRoadmaps();
                });
            });

        document.querySelectorAll("[data-delete-roadmap]")
            .forEach(button => {
                button.addEventListener("click", function() {
                    const index = Number(this.dataset.deleteRoadmap);

                    if (!myRoadmaps[index]) return;

                    if (confirm("Delete this learning roadmap?")) {
                        myRoadmaps.splice(index, 1);
                        saveRoadmaps();
                        renderRoadmaps();
                    }
                });
            });
    }

    renderRoadmaps();
}


// ==========================================
// ACCESSICHECK MODULE
// ==========================================

function showAccessibilityPage() {
    pageContent.innerHTML = `
        <div class="discover-intro">
            <h2>AccessiCheck ♿</h2>
            <p>Check basic website accessibility issues and improve inclusive design.</p>
        </div>

        <div class="profile-card">
            <h3>🎨 Color Contrast Checker</h3>
            <p>Check whether your text and background colors provide sufficient contrast.</p>

            <div class="accessibility-controls">
                <label for="foreground-color">Text Color</label>
                <input type="color" id="foreground-color" value="#000000">

                <label for="background-color">Background Color</label>
                <input type="color" id="background-color" value="#ffffff">
            </div>

            <div id="contrast-preview">
                <h3>Accessibility Preview</h3>
                <p>This is sample text for contrast testing.</p>
            </div>

            <button class="request-button" id="check-contrast">
                Check Contrast
            </button>

            <div id="contrast-result"></div>
        </div>

        <div class="profile-card accessibility-card">
            <h3>🔍 HTML Accessibility Scanner</h3>
            <p>Paste your HTML code below to identify common accessibility issues.</p>

            <textarea
                id="html-accessibility-input"
                rows="10"
                placeholder="Paste your HTML code here..."
            ></textarea>

            <button class="request-button" id="scan-html">
                Scan HTML
            </button>

            <div id="html-scan-results"></div>
        </div>
    `;

    const foreground = document.getElementById("foreground-color");
    const background = document.getElementById("background-color");
    const preview = document.getElementById("contrast-preview");
    const contrastButton = document.getElementById("check-contrast");
    const contrastResult = document.getElementById("contrast-result");

    function updatePreview() {
        preview.style.color = foreground.value;
        preview.style.backgroundColor = background.value;
    }

    foreground.addEventListener("input", updatePreview);
    background.addEventListener("input", updatePreview);

    function hexToRgb(hex) {
        return {
            r: parseInt(hex.substring(1, 3), 16),
            g: parseInt(hex.substring(3, 5), 16),
            b: parseInt(hex.substring(5, 7), 16)
        };
    }

    function getLuminance(hex) {
        const rgb = hexToRgb(hex);

        const values = [rgb.r, rgb.g, rgb.b].map(value => {
            value = value / 255;

            return value <= 0.04045
                ? value / 12.92
                : Math.pow((value + 0.055) / 1.055, 2.4);
        });

        return (
            0.2126 * values[0] +
            0.7152 * values[1] +
            0.0722 * values[2]
        );
    }

    contrastButton.addEventListener("click", function() {
        const color1 = getLuminance(foreground.value);
        const color2 = getLuminance(background.value);

        const lighter = Math.max(color1, color2);
        const darker = Math.min(color1, color2);

        const ratio = (lighter + 0.05) / (darker + 0.05);

        const aa = ratio >= 4.5;
        const aaa = ratio >= 7;
        const largeAA = ratio >= 3;

        contrastResult.innerHTML = `
            <div class="accessibility-results">
                <h3>Contrast Ratio: ${ratio.toFixed(2)}:1</h3>

                <p>
                    WCAG AA (Normal Text):
                    <strong>${aa ? "Pass ✓" : "Fail ✗"}</strong>
                </p>

                <p>
                    WCAG AAA (Normal Text):
                    <strong>${aaa ? "Pass ✓" : "Fail ✗"}</strong>
                </p>

                <p>
                    WCAG AA (Large Text):
                    <strong>${largeAA ? "Pass ✓" : "Fail ✗"}</strong>
                </p>
            </div>
        `;
    });

    const scanButton = document.getElementById("scan-html");
    const htmlInput = document.getElementById("html-accessibility-input");
    const scanResults = document.getElementById("html-scan-results");

    scanButton.addEventListener("click", function() {
        const htmlCode = htmlInput.value.trim();

        if (!htmlCode) {
            alert("Please paste HTML code before scanning.");
            return;
        }

        const parser = new DOMParser();

        const documentData = parser.parseFromString(
            htmlCode,
            "text/html"
        );

        const issues = [];

        // Check images
        documentData.querySelectorAll("img").forEach(image => {
            if (!image.hasAttribute("alt")) {
                issues.push("Image is missing alt attribute.");
            }
        });

        // Check form fields
        const inputs = documentData.querySelectorAll(
            "input, select, textarea"
        );

        inputs.forEach(input => {
            const id = input.id;

            const hasLabel = id && Array.from(
                documentData.querySelectorAll("label")
            ).some(label => label.htmlFor === id);

            const hasAriaLabel = input.hasAttribute("aria-label");
            const hasAriaLabelledBy = input.hasAttribute("aria-labelledby");

            if (!hasLabel && !hasAriaLabel && !hasAriaLabelledBy) {
                issues.push("Form field is missing an accessible label.");
            }
        });

        // Check language
        if (!documentData.documentElement.hasAttribute("lang")) {
            issues.push("HTML element is missing the lang attribute.");
        }

        // Check title
        const title = documentData.querySelector("title");

        if (!title || !title.textContent.trim()) {
            issues.push("Page is missing a title.");
        }

        // Check H1
        if (!documentData.querySelector("h1")) {
            issues.push("Page is missing an H1 heading.");
        }

        // Check heading hierarchy
        const headings = Array.from(
            documentData.querySelectorAll("h1, h2, h3, h4, h5, h6")
        );

        for (let i = 1; i < headings.length; i++) {
            const previousLevel = Number(
                headings[i - 1].tagName.substring(1)
            );

            const currentLevel = Number(
                headings[i].tagName.substring(1)
            );

            if (currentLevel > previousLevel + 1) {
                issues.push("Heading hierarchy skips a heading level.");
                break;
            }
        }

        // Display results
        if (issues.length === 0) {
            scanResults.innerHTML = `
                <div class="accessibility-results">
                    <h3>Scan Completed ✓</h3>
                    <p>No issues were detected by these basic checks.</p>
                </div>
            `;
        } else {
            scanResults.innerHTML = `
                <div class="accessibility-results">
                    <h3>Scan Completed</h3>
                    <p>Found ${issues.length} potential issue(s):</p>
                    <ul>
                        ${issues.map(issue => `<li>${issue}</li>`).join("")}
                    </ul>
                </div>
            `;
        }
    });
}


// ==========================================
// NOTIFICATIONS & SETTINGS MODULE
// ==========================================

function showSettingsPage() {
    let myNotifications = getUserNotifications();

    const settingsKey = "skillCircleSettings";

    const allSettings = JSON.parse(
        localStorage.getItem(settingsKey)
    ) || {};

    const mySettings = allSettings[userEmail] || {
        theme: "light",
        profileVisibility: "public"
    };

    function saveSettings() {
        allSettings[userEmail] = mySettings;

        localStorage.setItem(
            settingsKey,
            JSON.stringify(allSettings)
        );
    }

    function renderSettings() {
        const unreadCount = myNotifications.filter(
            notification => !notification.read
        ).length;

        pageContent.innerHTML = `
            <div class="discover-intro">
                <h2>Notifications & Settings ⚙️</h2>
                <p>Manage your notifications, account preferences and privacy settings.</p>
            </div>

            <div class="profile-card settings-card">
                <div class="settings-heading">
                    <h3>🔔 Notifications</h3>
                    <span class="unread-count">${unreadCount} Unread</span>
                </div>

                <div class="settings-actions">
                    <button class="complete-button" id="mark-all-read">
                        Mark All as Read
                    </button>

                    <button class="delete-skill-button" id="clear-notifications">
                        Clear All
                    </button>
                </div>

                <div class="notification-list">
                    ${
                        myNotifications.length === 0
                        ? "<p>No notifications available.</p>"
                        : myNotifications.map(notification => `
                            <div class="notification-item">
                                <div class="notification-content">
                                    <h4>
                                        ${escapeHTML(notification.title)}
                                        ${notification.read ? "" : '<span class="unread-dot">●</span>'}
                                    </h4>

                                    <p>${escapeHTML(notification.message)}</p>
                                    <small>${escapeHTML(notification.date)}</small>
                                </div>

                                ${
                                    notification.read
                                    ? '<span class="read-label">Read ✓</span>'
                                    : `
                                        <button
                                            class="complete-button"
                                            data-read="${notification.id}"
                                        >
                                            Mark Read
                                        </button>
                                    `
                                }
                            </div>
                        `).join("")
                    }
                </div>
            </div>

            <div class="profile-card settings-card">
                <h3>👤 Account Settings</h3>

                <div class="settings-detail">
                    <label>Full Name</label>
                    <p>${escapeHTML(userName)}</p>
                </div>

                <div class="settings-detail">
                    <label>Email Address</label>
                    <p>${escapeHTML(userEmail)}</p>
                </div>

                <p class="settings-note">
                    Your account details are currently read-only.
                </p>
            </div>

            <div class="profile-card settings-card">
                <h3>🎨 Appearance</h3>
                <p>Choose how SkillCircle looks on your device.</p>

                <label for="theme-preference">Theme Preference</label>

                <select id="theme-preference">
                    <option value="light">Light Mode</option>
                    <option value="dark">Dark Mode</option>
                </select>
            </div>

            <div class="profile-card settings-card">
                <h3>🔒 Privacy Settings</h3>
                <p>Control your profile visibility preference.</p>

                <label for="profile-visibility">Profile Visibility</label>

                <select id="profile-visibility">
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                </select>

                <p class="settings-note" id="privacy-message"></p>
            </div>

            <div class="profile-card settings-card">
                <h3>🚪 Account</h3>
                <p>Sign out of your SkillCircle account.</p>

                <button
                    class="delete-skill-button"
                    id="settings-logout"
                >
                    Logout
                </button>
            </div>
        `;

        document.getElementById("theme-preference").value =
            mySettings.theme;

        document.getElementById("profile-visibility").value =
            mySettings.profileVisibility;

        // Mark individual notification as read
        document.querySelectorAll("[data-read]")
            .forEach(button => {
                button.addEventListener("click", function() {
                    const id = Number(this.dataset.read);

                    const notification = myNotifications.find(
                        item => item.id === id
                    );

                    if (notification) {
                        notification.read = true;

                        saveUserNotifications(myNotifications);
                        updateNotificationBadge();
                        renderNotificationDropdown();

                        renderSettings();
                    }
                });
            });

        // Mark all notifications as read
        document.getElementById("mark-all-read")
            .addEventListener("click", function() {
                myNotifications.forEach(notification => {
                    notification.read = true;
                });

                saveUserNotifications(myNotifications);
                updateNotificationBadge();
                renderNotificationDropdown();

                renderSettings();
            });

        // Clear all notifications
        document.getElementById("clear-notifications")
            .addEventListener("click", function() {
                if (confirm("Clear all notifications?")) {
                    myNotifications = [];

                    saveUserNotifications(myNotifications);
                    updateNotificationBadge();
                    renderNotificationDropdown();

                    renderSettings();
                }
            });

        // Change theme
        document.getElementById("theme-preference")
            .addEventListener("change", function() {
                mySettings.theme = this.value;

                saveSettings();
                applyTheme(mySettings.theme);
            });

        // Change profile visibility preference
        document.getElementById("profile-visibility")
            .addEventListener("change", function() {
                mySettings.profileVisibility = this.value;

                saveSettings();

                document.getElementById("privacy-message")
                    .textContent =
                    "Profile visibility preference saved successfully!";
            });

        // Logout
        document.getElementById("settings-logout")
            .addEventListener("click", logoutUser);
    }

    renderSettings();
}


// ==========================================
// APPLY THEME
// ==========================================

function applyTheme(theme) {
    document.body.classList.toggle(
        "dark-theme",
        theme === "dark"
    );
}


// ==========================================
// THEME TOGGLE BUTTON
// ==========================================

const themeButton = document.getElementById("theme-toggle");

const allSavedSettings = JSON.parse(
    localStorage.getItem("skillCircleSettings")
) || {};

const savedUserSettings = allSavedSettings[userEmail] || {};

applyTheme(savedUserSettings.theme || "light");

if (themeButton) {
    themeButton.addEventListener("click", function() {
        const isDark = document.body.classList.contains("dark-theme");
        const newTheme = isDark ? "light" : "dark";

        savedUserSettings.theme = newTheme;
        allSavedSettings[userEmail] = savedUserSettings;

        localStorage.setItem(
            "skillCircleSettings",
            JSON.stringify(allSavedSettings)
        );

        applyTheme(newTheme);
    });
}


// ==========================================
// TOP NOTIFICATION BUTTON
// ==========================================

createNotificationDropdown();
updateNotificationBadge();


// ==========================================
// END OF SKILLCIRCLE APPLICATION
// ==========================================