
const addProjectBtn = document.getElementById("add-project-btn");
const projectsContainer = document.getElementById("projects-container");
const projectSearch = document.getElementById("project-search");
const projectStatusFilter = document.getElementById("project-status-filter");

let searchQuery = "";
let selectedStatus = "all";
const modal = document.getElementById("project-modal");
const closeModalBtn = document.getElementById("close-modal");
const cancelBtn = document.getElementById("cancel-project");
const projectForm = document.getElementById("project-form");
// PROJECT DETAILS ELEMENTS

const projectDetailsModal = document.getElementById("project-details-modal");
const closeDetailsModalBtn = document.getElementById("close-details-modal");
const detailsInfo = document.getElementById("details-info");
const projectNotesInput = document.getElementById("project-notes");
const saveProjectNotesBtn = document.getElementById("save-project-notes");
const progressForm = document.getElementById("progress-form");
const progressUpdateInput = document.getElementById("progress-update");
const progressHistory = document.getElementById("progress-history");

let viewingProjectId = null;
// FOLDER ELEMENTS

const addFolderBtn = document.getElementById("add-folder-btn");
const foldersContainer = document.getElementById("folders-container");
const folderModal = document.getElementById("folder-modal");
const folderForm = document.getElementById("folder-form");
const closeFolderModalBtn = document.getElementById("close-folder-modal");
const cancelFolderBtn = document.getElementById("cancel-folder");
const folderDeleteModal = document.getElementById("folder-delete-modal");
const cancelFolderDeleteBtn = document.getElementById("cancel-folder-delete");
const confirmFolderDeleteBtn = document.getElementById("confirm-folder-delete");

const renameFolderModal = document.getElementById("rename-folder-modal");
const renameFolderForm = document.getElementById("rename-folder-form");
const closeRenameFolderBtn = document.getElementById("close-rename-folder");
const cancelRenameFolderBtn = document.getElementById("cancel-rename-folder");

let folderToDelete = null;
let folderToRename = null;
// DATA

let projects = JSON.parse(localStorage.getItem("evergladeProjects")) || [];
let folders = JSON.parse(localStorage.getItem("evergladeFolders")) || [];

let editingProjectId = null;
let projectToDelete = null;
let selectedFolderId = "all";

// SAVE DATA

function saveProjects() {
    localStorage.setItem("evergladeProjects", JSON.stringify(projects));
}

function saveFolders() {
    localStorage.setItem("evergladeFolders", JSON.stringify(folders));
}

// ESCAPE HTML

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// DASHBOARD STATISTICS

function updateOverview() {
    document.getElementById("total-projects").textContent = projects.length;

    document.getElementById("active-projects").textContent =
        projects.filter(project => project.status === "In Progress").length;

    document.getElementById("review-projects").textContent =
        projects.filter(project => project.status === "Review").length;

    document.getElementById("completed-projects").textContent =
        projects.filter(project => project.status === "Completed").length;
}

// RENDER FOLDERS

function renderFolders() {
    foldersContainer.innerHTML = "";

    const unassignedCount = projects.filter(
        project => !project.folderId
    ).length;

    const allCard = document.createElement("div");
    allCard.className = `folder-card ${selectedFolderId === "all" ? "active" : ""}`;
    allCard.dataset.folderId = "all";

    allCard.innerHTML = `
        <div class="folder-icon">📁</div>
        <h3>All Projects</h3>
        <p>${projects.length} projects</p>
    `;

    foldersContainer.appendChild(allCard);

    const unassignedCard = document.createElement("div");
    unassignedCard.className = `folder-card ${selectedFolderId === "unassigned" ? "active" : ""}`;
    unassignedCard.dataset.folderId = "unassigned";

    unassignedCard.innerHTML = `
        <div class="folder-icon">📂</div>
        <h3>Unassigned</h3>
        <p>${unassignedCount} projects</p>
    `;

    foldersContainer.appendChild(unassignedCard);

    folders.forEach(folder => {
    const count = projects.filter(
        project => String(project.folderId) === String(folder.id)
    ).length;

    const card = document.createElement("div");
    card.className = `folder-card ${String(selectedFolderId) === String(folder.id) ? "active" : ""}`;
    card.dataset.folderId = folder.id;

    card.innerHTML = `
        <div class="folder-icon">📁</div>
        <h3>${escapeHTML(folder.name)}</h3>
        <p>${count} projects</p>

        <div class="folder-card-actions">
            <button class="rename-folder-btn" data-id="${folder.id}">
                Rename
            </button>

            <button class="delete-folder-btn" data-id="${folder.id}">
                Delete
            </button>
        </div>
    `;

    foldersContainer.appendChild(card);
});
}
// RENDER PROJECTS

function renderProjects() {
    projectsContainer.innerHTML = "";

   let visibleProjects = projects;

// FOLDER FILTER

if (selectedFolderId === "unassigned") {
    visibleProjects = visibleProjects.filter(project => !project.folderId);
} else if (selectedFolderId !== "all") {
    visibleProjects = visibleProjects.filter(
        project => String(project.folderId) === String(selectedFolderId)
    );
}

// SEARCH FILTER

if (searchQuery) {
    visibleProjects = visibleProjects.filter(project =>
        project.name.toLowerCase().includes(searchQuery) ||
        project.client.toLowerCase().includes(searchQuery)
    );
}

// STATUS FILTER

if (selectedStatus !== "all") {
    visibleProjects = visibleProjects.filter(
        project => project.status === selectedStatus
    );
}
    if (visibleProjects.length === 0) {
        projectsContainer.innerHTML = `
            <div class="empty-state">
                <h3>No projects here</h3>
                <p>Add a project or move one into this folder.</p>
            </div>
        `;
    }

    visibleProjects.forEach(project => {
        const card = document.createElement("div");
        card.className = "project-card";

        const folderOptions = `
            <option value="">Unassigned</option>
            ${folders.map(folder => `
                <option value="${folder.id}" ${String(project.folderId) === String(folder.id) ? "selected" : ""}>
                    ${escapeHTML(folder.name)}
                </option>
            `).join("")}
        `;

        card.innerHTML = `
            <div class="project-top">
                <div>
                    <h3>${escapeHTML(project.name)}</h3>
                    <p>${escapeHTML(project.client)}</p>
                </div>

                <span class="project-status">
                    ${escapeHTML(project.status)}
                </span>
            </div>

            <div class="project-details">
                <p><strong>Package:</strong> ${escapeHTML(project.package)}</p>
                <p><strong>Deadline:</strong> ${escapeHTML(project.deadline || "Not set")}</p>
                <p><strong>Email:</strong> ${escapeHTML(project.email || "Not provided")}</p>
            </div>

            <div class="project-folder-select">
                <label>Project Folder</label>
                <select class="move-project-folder" data-id="${project.id}">
                    ${folderOptions}
                </select>
            </div>

           <div class="project-actions">
    <button class="view-details-btn" data-id="${project.id}">
        View Details
    </button>

    <button class="edit-project-btn" data-id="${project.id}">
        Edit
    </button>

    <button class="invoice-project-btn" data-id="${project.id}">
        Create Invoice
    </button>

    <button class="delete-project-btn" data-id="${project.id}">
        Delete
    </button>
</div>
        `;

        projectsContainer.appendChild(card);
    });

    updateOverview();
    renderFolders();
}

// PROJECT MODAL

function openModal() {
    modal.classList.add("active");
    document.getElementById("project-name").focus();
}

function closeModal() {
    modal.classList.remove("active");
    projectForm.reset();

    editingProjectId = null;

    document.querySelector(".modal-header h2").innerHTML =
        'New <span>Project.</span>';

    document.querySelector(".save-btn").textContent = "Add Project";
}

addProjectBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);

modal.addEventListener("click", function(event) {
    if (event.target === modal) {
        closeModal();
    }
});

// ADD / EDIT PROJECT

projectForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const projectData = {
        name: document.getElementById("project-name").value.trim(),
        client: document.getElementById("client-name").value.trim(),
        email: document.getElementById("client-email").value.trim(),
        package: document.getElementById("project-package").value,
        status: document.getElementById("project-status").value,
        deadline: document.getElementById("project-deadline").value
    };

    const previousProject = editingProjectId !== null
        ? projects.find(project => project.id === editingProjectId)
        : null;
    const previousEmail = previousProject ? previousProject.email : "";

    if (editingProjectId !== null) {
        projects = projects.map(project =>
            project.id === editingProjectId
                ? { ...project, ...projectData }
                : project
        );
    } else {
        const newFolderId =
            selectedFolderId !== "all" && selectedFolderId !== "unassigned"
                ? selectedFolderId
                : null;

        projects.push({
            id: Date.now(),
            ...projectData,
            folderId: newFolderId
        });
    }

    saveProjects();
    renderProjects();

    editingProjectId = null;
    closeModal();

    syncProjectEmails([previousEmail, projectData.email]);
});

// EDIT PROJECT

function editProject(id) {
    const project = projects.find(item => item.id === id);

    if (!project) return;

    editingProjectId = id;

    document.getElementById("project-name").value = project.name;
    document.getElementById("client-name").value = project.client;
    document.getElementById("client-email").value = project.email || "";
    document.getElementById("project-package").value = project.package;
    document.getElementById("project-status").value = project.status;
    document.getElementById("project-deadline").value = project.deadline || "";

    document.querySelector(".modal-header h2").innerHTML =
        'Edit <span>Project.</span>';

    document.querySelector(".save-btn").textContent = "Save Changes";

    openModal();
}

// DELETE PROJECT

const deleteModal = document.getElementById("delete-modal");
const cancelDeleteBtn = document.getElementById("cancel-delete");
const confirmDeleteBtn = document.getElementById("confirm-delete");

function deleteProject(id) {
    projectToDelete = id;
    deleteModal.classList.add("active");
}

function cancelDelete() {
    deleteModal.classList.remove("active");
    projectToDelete = null;
}

function confirmDelete() {
    if (projectToDelete === null) return;

    const deletedProject = projects.find(
        project => project.id === projectToDelete
    );
    const deletedEmail = deletedProject ? deletedProject.email : "";

    projects = projects.filter(
        project => project.id !== projectToDelete
    );

    saveProjects();
    renderProjects();
    cancelDelete();

    syncProjectEmails([deletedEmail]);
}

cancelDeleteBtn.addEventListener("click", cancelDelete);
confirmDeleteBtn.addEventListener("click", confirmDelete);

deleteModal.addEventListener("click", function(event) {
    if (event.target === deleteModal) {
        cancelDelete();
    }
});

// PROJECT DETAILS

function openProjectDetails(id) {
    const project = projects.find(item => item.id === id);

    if (!project) return;

    viewingProjectId = id;

    if (!Array.isArray(project.updates)) {
        project.updates = [];
    }

    if (typeof project.notes !== "string") {
        project.notes = "";
    }

    document.getElementById("details-project-title").innerHTML =
        `${escapeHTML(project.name)} <span>Details.</span>`;

    detailsInfo.innerHTML = `
        <div class="details-info-item">
            <p>Client</p>
            <strong>${escapeHTML(project.client || "Not provided")}</strong>
        </div>

        <div class="details-info-item">
            <p>Email</p>
            <strong>${escapeHTML(project.email || "Not provided")}</strong>
        </div>

        <div class="details-info-item">
            <p>Package</p>
            <strong>${escapeHTML(project.package || "Not specified")}</strong>
        </div>

        <div class="details-info-item">
            <p>Status</p>
            <strong>${escapeHTML(project.status || "Not specified")}</strong>
        </div>

        <div class="details-info-item">
            <p>Deadline</p>
            <strong>${escapeHTML(project.deadline || "Not set")}</strong>
        </div>
    `;

    projectNotesInput.value = project.notes;
    progressUpdateInput.value = "";

    saveProjectNotesBtn.textContent = "Save Notes";

    renderProgressHistory(project);

    saveProjects();

    projectDetailsModal.classList.add("active");
}

function renderProgressHistory(project) {
    const updates = Array.isArray(project.updates)
        ? project.updates
        : [];

    if (updates.length === 0) {
        progressHistory.innerHTML = `
            <p class="details-empty">No progress updates yet.</p>
        `;
        return;
    }

    progressHistory.innerHTML = updates
        .slice()
        .reverse()
        .map(update => `
            <div class="progress-entry">
                <p>${escapeHTML(update.text)}</p>
                <span>${escapeHTML(update.date)}</span>
            </div>
        `)
        .join("");
}

function closeProjectDetails() {
    projectDetailsModal.classList.remove("active");
    viewingProjectId = null;
}

closeDetailsModalBtn.addEventListener("click", closeProjectDetails);

projectDetailsModal.addEventListener("click", function(event) {
    if (event.target === projectDetailsModal) {
        closeProjectDetails();
    }
});

// SAVE PROJECT NOTES

saveProjectNotesBtn.addEventListener("click", function() {
    const project = projects.find(
        item => item.id === viewingProjectId
    );

    if (!project) return;

    project.notes = projectNotesInput.value;

    saveProjects();

    saveProjectNotesBtn.textContent = "Notes Saved ✓";
});

// ADD PROGRESS UPDATE

progressForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const project = projects.find(
        item => item.id === viewingProjectId
    );

    const updateText = progressUpdateInput.value.trim();

    if (!project || !updateText) return;

    if (!Array.isArray(project.updates)) {
        project.updates = [];
    }

    project.updates.push({
        id: Date.now(),
        text: updateText,
        date: new Date().toLocaleString()
    });

    saveProjects();

    progressUpdateInput.value = "";

    renderProgressHistory(project);
});

// PROJECT BUTTONS AND FOLDER MOVEMENT

function projectInvoiceUrl(project) {
    const params = new URLSearchParams();
    params.set("client", project.client || "");
    params.set("email", project.email || "");
    params.set("project", project.name || "");
    params.set("package", project.package || "");
    params.set("utm_source", "project_tracker");
    return "https://juk3p.github.io/Invoice-Generator/?" + params.toString();
}

function openInvoiceForProject(id) {
    const project = projects.find(item => item.id === id);
    if (!project) return;
    window.open(projectInvoiceUrl(project), "_blank", "noopener");
}

projectsContainer.addEventListener("click", function(event) {
    const editButton = event.target.closest(".edit-project-btn");
    const deleteButton = event.target.closest(".delete-project-btn");
    const detailsButton = event.target.closest(".view-details-btn");
    const invoiceButton = event.target.closest(".invoice-project-btn");

    if (detailsButton) {
        openProjectDetails(Number(detailsButton.dataset.id));
        return;
    }
    if (invoiceButton) {
        openInvoiceForProject(Number(invoiceButton.dataset.id));
        return;
    }
    if (editButton) {
        editProject(Number(editButton.dataset.id));
    }

    if (deleteButton) {
        deleteProject(Number(deleteButton.dataset.id));
    }
});

projectsContainer.addEventListener("change", function(event) {
    if (!event.target.matches(".move-project-folder")) return;

    const projectId = Number(event.target.dataset.id);
    const project = projects.find(item => item.id === projectId);

    if (!project) return;

    project.folderId = event.target.value || null;

    saveProjects();
    renderProjects();
});

// FOLDER MODAL

function openFolderModal() {
    folderModal.classList.add("active");
    document.getElementById("folder-name").focus();
}

function closeFolderModal() {
    folderModal.classList.remove("active");
    folderForm.reset();
}

addFolderBtn.addEventListener("click", openFolderModal);
closeFolderModalBtn.addEventListener("click", closeFolderModal);
cancelFolderBtn.addEventListener("click", closeFolderModal);

folderModal.addEventListener("click", function(event) {
    if (event.target === folderModal) {
        closeFolderModal();
    }
});

// CREATE FOLDER

folderForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const folderName = document.getElementById("folder-name").value.trim();

    if (!folderName) return;

    const alreadyExists = folders.some(
        folder => folder.name.toLowerCase() === folderName.toLowerCase()
    );

    if (alreadyExists) {
        alert("A folder with that name already exists.");
        return;
    }

    folders.push({
        id: Date.now().toString(),
        name: folderName
    });

    saveFolders();
    closeFolderModal();
    renderProjects();
});

// FOLDER SELECTION AND MANAGEMENT

foldersContainer.addEventListener("click", function(event) {
    const renameButton = event.target.closest(".rename-folder-btn");
    const deleteButton = event.target.closest(".delete-folder-btn");

    if (renameButton) {
        event.stopPropagation();
        openRenameFolder(renameButton.dataset.id);
        return;
    }

    if (deleteButton) {
        event.stopPropagation();
        openFolderDelete(deleteButton.dataset.id);
        return;
    }

    const folderCard = event.target.closest(".folder-card");

    if (!folderCard) return;

    selectedFolderId = folderCard.dataset.folderId;
    renderProjects();
});

// RENAME FOLDER

function openRenameFolder(id) {
    const folder = folders.find(item => String(item.id) === String(id));

    if (!folder) return;

    folderToRename = folder.id;

    document.getElementById("rename-folder-name").value = folder.name;

    renameFolderModal.classList.add("active");
    document.getElementById("rename-folder-name").focus();
}

function closeRenameFolder() {
    renameFolderModal.classList.remove("active");
    renameFolderForm.reset();
    folderToRename = null;
}

closeRenameFolderBtn.addEventListener("click", closeRenameFolder);
cancelRenameFolderBtn.addEventListener("click", closeRenameFolder);

renameFolderModal.addEventListener("click", function(event) {
    if (event.target === renameFolderModal) {
        closeRenameFolder();
    }
});

renameFolderForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const newName = document.getElementById("rename-folder-name").value.trim();

    if (!newName) return;

    const duplicate = folders.some(folder =>
        String(folder.id) !== String(folderToRename) &&
        folder.name.toLowerCase() === newName.toLowerCase()
    );

    if (duplicate) {
        alert("A folder with that name already exists.");
        return;
    }

    folders = folders.map(folder =>
        String(folder.id) === String(folderToRename)
            ? { ...folder, name: newName }
            : folder
    );

    saveFolders();
    closeRenameFolder();
    renderProjects();
});

// DELETE FOLDER

function openFolderDelete(id) {
    folderToDelete = id;
    folderDeleteModal.classList.add("active");
}

function closeFolderDelete() {
    folderDeleteModal.classList.remove("active");
    folderToDelete = null;
}

cancelFolderDeleteBtn.addEventListener("click", closeFolderDelete);

folderDeleteModal.addEventListener("click", function(event) {
    if (event.target === folderDeleteModal) {
        closeFolderDelete();
    }
});

confirmFolderDeleteBtn.addEventListener("click", function() {
    if (folderToDelete === null) return;

    projects = projects.map(project =>
        String(project.folderId) === String(folderToDelete)
            ? { ...project, folderId: null }
            : project
    );

    folders = folders.filter(
        folder => String(folder.id) !== String(folderToDelete)
    );

    if (String(selectedFolderId) === String(folderToDelete)) {
        selectedFolderId = "all";
    }

    saveProjects();
    saveFolders();

    closeFolderDelete();
    renderProjects();
});
// LIVE PROJECT SEARCH

projectSearch.addEventListener("input", function() {
    searchQuery = projectSearch.value.trim().toLowerCase();
    renderProjects();
});

// PROJECT STATUS FILTER

projectStatusFilter.addEventListener("change", function() {
    selectedStatus = projectStatusFilter.value;
    renderProjects();
});
// ESCAPE KEY

document.addEventListener("keydown", function(event) {
    if (event.key !== "Escape") return;
    if (projectDetailsModal.classList.contains("active")) {
        closeProjectDetails();
    } else
    if (deleteModal.classList.contains("active")) {
        cancelDelete();
    } else if (folderDeleteModal.classList.contains("active")) {
        closeFolderDelete();
    } else if (renameFolderModal.classList.contains("active")) {
        closeRenameFolder();
    } else if (folderModal.classList.contains("active")) {
        closeFolderModal();
    } else if (modal.classList.contains("active")) {
        closeModal();
    }
});
// INITIAL LOAD

renderProjects();

// PREFILL NEW PROJECT FROM CONTROL CENTER INBOX
function prefillProjectFromUrl() {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("new")) return;

    const projectNameField = document.getElementById("project-name");
    const clientNameField = document.getElementById("client-name");
    const clientEmailField = document.getElementById("client-email");
    const packageField = document.getElementById("project-package");

    if (projectNameField) projectNameField.value = (params.get("project") || "").trim();
    if (clientNameField) clientNameField.value = (params.get("client") || "").trim();
    if (clientEmailField) clientEmailField.value = (params.get("email") || "").trim();

    const wantedPackage = (params.get("package") || "").trim();
    if (packageField && wantedPackage) {
        const exists = Array.from(packageField.options).some(option => option.value === wantedPackage);
        if (exists) packageField.value = wantedPackage;
    }

    openModal();

    if (window.history && history.replaceState) {
        history.replaceState(null, "", window.location.pathname);
    }
}

prefillProjectFromUrl();

/* =====================================
   CLIENT PORTAL SYNC (Firebase)
   Writes each client's public project status to Firestore
   collection "clientProjects", keyed by the client email.
   The Everglade client portal reads the same document when
   that client signs in.
===================================== */

const SYNC_FIREBASE_CONFIG = {
    apiKey: "AIzaSyAfgVjED5cDZFttjZXzgC5d6-c_BtaqnKI",
    authDomain: "everglade-client-portal.firebaseapp.com",
    projectId: "everglade-client-portal",
    storageBucket: "everglade-client-portal.firebasestorage.app",
    messagingSenderId: "917902138649",
    appId: "1:917902138649:web:07bb59c1bbdb084cd6b988"
};

const SYNC_SDK = "https://www.gstatic.com/firebasejs/10.12.5";
const PROJECTS_COLLECTION = "clientProjects";
const SYNC_EMAIL_RE = /^\S+@\S+\.\S+$/;

const syncModal = document.getElementById("sync-modal");
const syncMessage = document.getElementById("sync-message");
const syncSignInBtn = document.getElementById("sync-signin-btn");
const syncNowBtn = document.getElementById("sync-now-btn");
const syncSignOutBtn = document.getElementById("sync-signout-btn");
const syncLoginForm = document.getElementById("sync-login-form");
const syncEmailInput = document.getElementById("sync-email");
const syncPasswordInput = document.getElementById("sync-password");
const syncLoginError = document.getElementById("sync-login-error");
const closeSyncModalBtn = document.getElementById("close-sync-modal");
const cancelSyncLoginBtn = document.getElementById("cancel-sync-login");

let cloudUser = null;
let syncFbPromise = null;
let syncChain = Promise.resolve();

function normalizeClientEmail(value) {
    return String(value || "").trim().toLowerCase();
}

function setSyncMessage(text, tone) {
    if (!syncMessage) return;
    syncMessage.textContent = text || "";
    syncMessage.classList.toggle("is-on", tone === "on");
    syncMessage.classList.toggle("is-error", tone === "error");
}

function renderSyncUi() {
    const signedIn = !!cloudUser;
    if (syncSignInBtn) syncSignInBtn.hidden = signedIn;
    if (syncNowBtn) syncNowBtn.hidden = !signedIn;
    if (syncSignOutBtn) syncSignOutBtn.hidden = !signedIn;
    if (signedIn) {
        setSyncMessage("Portal sync on · " + (cloudUser.email || "signed in"), "on");
    } else {
        setSyncMessage("Portal sync off");
    }
}

function loadSyncFirebase() {
    if (syncFbPromise) return syncFbPromise;
    syncFbPromise = (async () => {
        const [appMod, authMod, dbMod] = await Promise.all([
            import(SYNC_SDK + "/firebase-app.js"),
            import(SYNC_SDK + "/firebase-auth.js"),
            import(SYNC_SDK + "/firebase-firestore.js")
        ]);
        const app = appMod.initializeApp(SYNC_FIREBASE_CONFIG);
        return {
            app,
            auth: authMod.getAuth(app),
            db: dbMod.getFirestore(app),
            authMod,
            dbMod
        };
    })();
    syncFbPromise.catch(() => { syncFbPromise = null; });
    return syncFbPromise;
}

function friendlySyncAuthError(err) {
    const code = err && err.code ? err.code : "";
    if (code === "auth/invalid-credential" || code === "auth/wrong-password" ||
        code === "auth/user-not-found" || code === "auth/invalid-login-credentials") {
        return "Email or password is not correct.";
    }
    if (code === "auth/invalid-email") return "Type a valid email address.";
    if (code === "auth/too-many-requests") return "Too many tries. Wait a few minutes and try again.";
    if (code === "auth/network-request-failed") return "Check your internet connection and try again.";
    if (code === "auth/unauthorized-domain") {
        return "This web address is not allowed for sign-in. Add it in Firebase Console → Authentication → Settings → Authorized domains.";
    }
    if (code === "auth/operation-not-allowed" || code === "auth/configuration-not-found") {
        return "Email sign-in is not turned on yet.";
    }
    return "Could not sign in right now. Check your internet connection and try again.";
}

function showSyncLoginError(message) {
    if (!syncLoginError) return;
    syncLoginError.textContent = message || "";
    syncLoginError.hidden = !message;
}

function openSyncModal() {
    if (!syncModal) return;
    showSyncLoginError("");
    syncModal.classList.add("active");
    if (syncEmailInput) syncEmailInput.focus();
}

function closeSyncModal() {
    if (!syncModal) return;
    syncModal.classList.remove("active");
    if (syncLoginForm) syncLoginForm.reset();
    showSyncLoginError("");
}

function setCloudUser(user) {
    const previousUid = cloudUser ? cloudUser.uid : null;
    const nextUid = user ? user.uid : null;
    cloudUser = user || null;
    if (previousUid !== nextUid) renderSyncUi();
}

function publicProject(project) {
    return {
        id: String(project.id),
        name: project.name || "",
        client: project.client || "",
        package: project.package || "",
        status: project.status || "Not Started",
        deadline: project.deadline || ""
    };
}

async function writeClientProjects(email) {
    if (!cloudUser || !email) return;
    const fb = await loadSyncFirebase();
    const ref = fb.dbMod.doc(fb.db, PROJECTS_COLLECTION, email);
    const list = projects
        .filter(project => normalizeClientEmail(project.email) === email)
        .map(publicProject);

    if (list.length === 0) {
        await fb.dbMod.deleteDoc(ref);
        return;
    }

    await fb.dbMod.setDoc(ref, {
        email: email,
        projects: list,
        updatedAt: fb.dbMod.serverTimestamp()
    });
}

function syncFailureMessage(err) {
    if (err && err.code === "permission-denied") {
        return "Firestore blocked the sync. Check that the tracker is signed in as julian.kepner@icloud.com and that the clientProjects rule is in Firebase Console.";
    }
    return "Could not sync to the client portal. Check your internet connection.";
}

function processSyncJob(emails, doneMessage) {
    if (!cloudUser) return;
    const clean = emails.filter(Boolean);
    if (!clean.length) return;

    syncChain = syncChain.then(async () => {
        if (!cloudUser) return;
        for (const email of clean) {
            await writeClientProjects(email);
        }
        if (doneMessage) setSyncMessage(doneMessage, "on");
    }).catch(err => {
        console.error("Client portal sync failed:", err);
        setSyncMessage(syncFailureMessage(err), "error");
    });
}

function syncProjectEmails(emails) {
    const clean = Array.from(new Set(
        (emails || []).map(normalizeClientEmail).filter(Boolean)
    ));

    if (!clean.length) {
        if (cloudUser) {
            setSyncMessage("Add a client email to sync this project to the portal.", "error");
        }
        return;
    }

    if (!cloudUser) return;

    processSyncJob(
        clean,
        "Synced to client portal · " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    );
}

function syncAllProjects() {
    if (!cloudUser) return;

    const emails = Array.from(new Set(
        projects.map(project => normalizeClientEmail(project.email)).filter(Boolean)
    ));

    if (!emails.length) {
        setSyncMessage("No projects with a client email to sync yet.");
        return;
    }

    setSyncMessage("Syncing " + emails.length + (emails.length === 1 ? " client…" : " clients…"), "on");
    processSyncJob(
        emails,
        "Synced " + emails.length + (emails.length === 1 ? " client" : " clients") +
            " to the portal · " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    );
}

if (syncSignInBtn) syncSignInBtn.addEventListener("click", openSyncModal);
if (syncNowBtn) syncNowBtn.addEventListener("click", syncAllProjects);
if (closeSyncModalBtn) closeSyncModalBtn.addEventListener("click", closeSyncModal);
if (cancelSyncLoginBtn) cancelSyncLoginBtn.addEventListener("click", closeSyncModal);
if (syncModal) {
    syncModal.addEventListener("click", function(event) {
        if (event.target === syncModal) closeSyncModal();
    });
}

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape" && syncModal && syncModal.classList.contains("active")) {
        closeSyncModal();
    }
});

if (syncLoginForm) {
    syncLoginForm.addEventListener("submit", async function(event) {
        event.preventDefault();
        const email = syncEmailInput ? syncEmailInput.value.trim() : "";
        const pass = syncPasswordInput ? syncPasswordInput.value : "";
        const submitBtn = syncLoginForm.querySelector('button[type="submit"]');

        if (!SYNC_EMAIL_RE.test(email)) {
            showSyncLoginError("Type your email address.");
            if (syncEmailInput) syncEmailInput.focus();
            return;
        }
        if (!pass) {
            showSyncLoginError("Type your password.");
            if (syncPasswordInput) syncPasswordInput.focus();
            return;
        }

        showSyncLoginError("");
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = "Signing in…";
        }

        try {
            const fb = await loadSyncFirebase();
            const cred = await fb.authMod.signInWithEmailAndPassword(fb.auth, email, pass);
            if (syncPasswordInput) syncPasswordInput.value = "";
            closeSyncModal();
            setCloudUser(cred.user);
            syncAllProjects();
        } catch (err) {
            console.warn("Portal sync sign-in failed:", err && err.code);
            showSyncLoginError(friendlySyncAuthError(err));
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = "Sign In";
            }
        }
    });
}

if (syncSignOutBtn) {
    syncSignOutBtn.addEventListener("click", async function() {
        try {
            const fb = await loadSyncFirebase();
            await fb.authMod.signOut(fb.auth);
        } catch (err) { /* ignore */ }
        cloudUser = null;
        renderSyncUi();
    });
}

renderSyncUi();

(async function startPortalSync() {
    try {
        const fb = await loadSyncFirebase();
        fb.authMod.onAuthStateChanged(fb.auth, function(user) {
            if (user) {
                setCloudUser(user);
            } else {
                setCloudUser(null);
            }
        });
    } catch (err) {
        console.error("Portal sync could not start:", err);
        renderSyncUi();
    }
})();
