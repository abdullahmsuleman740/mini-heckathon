
let users = JSON.parse(localStorage.getItem('miq_users')) || [
    { name: "Admin Boss", email: "admin@smit.com", password: "123", role: "admin" },
    { name: "Bilal Khan (Tech)", email: "tech@smit.com", password: "123", role: "tech" }
];

let assets = JSON.parse(localStorage.getItem('assets')) || [
    { id: "AST-101", name: "Saylani Lab 1 Projector", category: "Electronics", qr: "MAINTAINIQ-AST-101" },
    { id: "AST-102", name: "Auditorium AC 2", category: "Electrical", qr: "MAINTAINIQ-AST-102" }
];

let issues = JSON.parse(localStorage.getItem('issues')) || [
    { 
        id: "ISS-501", 
        assetId: "AST-101", 
        assetName: "Saylani Lab 1 Projector", 
        description: "Display is flickering constantly.", 
        priority: "high",
        status: "pending", 
        reportedAt: "11:24 AM",
        startedAt: null,
        resolvedAt: null
    }
];

let currentUser = null;

function getFormattedTime() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${minutes} ${ampm}`;
}

function saveData() {
    localStorage.setItem('assets', JSON.stringify(assets));
    localStorage.setItem('issues', JSON.stringify(issues));
    localStorage.setItem('miq_users', JSON.stringify(users));
    renderAll();
}

function switchAuthTab(tab) {
    document.getElementById('tab-login').classList.remove('active');
    document.getElementById('tab-signup').classList.remove('active');
    document.getElementById('box-login').classList.remove('active');
    document.getElementById('box-signup').classList.remove('active');

    document.getElementById(`tab-${tab}`).classList.add('active');
    document.getElementById(`box-${tab}`).classList.add('active');
}

function handleSignUp() {
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const role = document.getElementById('signup-role').value;

    if(!name || !email || !password) return alert("All fields are required!");
    if(users.some(u => u.email === email)) return alert("Email already exists!");

    users.push({ name, email, password, role });
    localStorage.setItem('miq_users', JSON.stringify(users));
    alert("Account registered successfully! Please Login.");
    switchAuthTab('login');
}

function handleLogin() {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    const user = users.find(u => u.email === email && u.password === password);

    if(!user) {
        return alert("Invalid Email or Password!");
    }

    currentUser = user;
    loadPlatform();
}

function handleLogout() {
    currentUser = null;
    document.getElementById('main-app').style.display = 'none';
    document.getElementById('auth-screen').style.display = 'block';
    document.getElementById('login-email').value = "";
    document.getElementById('login-password').value = "";
}

function loadPlatform() {
    document.getElementById('auth-screen').style.display = 'none';
    document.getElementById('main-app').style.display = 'block';

    document.getElementById('display-user-name').innerText = currentUser.name;
    document.getElementById('display-user-role').innerText = currentUser.role.toUpperCase();

    document.querySelectorAll('.app-portal').forEach(p => p.style.display = 'none');

    document.getElementById(`portal-${currentUser.role}`).style.display = 'block';

    renderAll();
}

function registerAsset() {
    const name = document.getElementById('asset-name').value.trim();
    const category = document.getElementById('asset-category').value;
    if(!name) return alert("Enter Asset Name!");

    const newId = "AST-" + Math.floor(100 + Math.random() * 900);
    assets.push({ id: newId, name, category, qr: `MAINTAINIQ-${newId}` });
    document.getElementById('asset-name').value = "";
    saveData();
}

function reportIssue() {
    const assetId = document.getElementById('report-asset-select').value;
    const priority = document.getElementById('report-priority').value;
    const description = document.getElementById('report-description').value.trim();
    if(!assetId || !description) return alert("Please fill all details!");

    const selectedAsset = assets.find(a => a.id === assetId);
    issues.push({
        id: "ISS-" + Math.floor(500 + Math.random() * 400),
        assetId,
        assetName: selectedAsset.name,
        description,
        priority,
        status: "pending",
        reportedAt: getFormattedTime(),
        startedAt: null,
        resolvedAt: null
    });
    document.getElementById('report-description').value = "";
    saveData();
    alert("Complaint sent directly to Technician's dashboard!");
}

function updateStatus(issueId, newStatus) {
    let issue = issues.find(i => i.id === issueId);
    if(issue) {
        issue.status = newStatus;
        if(newStatus === 'progress') {
            issue.startedAt = getFormattedTime();
        } else if(newStatus === 'resolved') {
            issue.resolvedAt = getFormattedTime();
        }
        saveData();
    }
}

function renderAll() {
    const totalCount = issues.length;
    const pendingCount = issues.filter(i => i.status === 'pending' || i.status === 'progress').length;
    const resolvedCount = issues.filter(i => i.status === 'resolved').length;

    document.getElementById('stat-total').innerText = totalCount;
    document.getElementById('stat-pending').innerText = pendingCount;
    document.getElementById('stat-resolved').innerText = resolvedCount;

    document.getElementById('admin-asset-list').innerHTML = assets.map(a => `
        <div class="list-item">
            <div><strong>${a.name}</strong> (${a.category})<br><span class="qr-box">QR: <code>${a.qr}</code></span></div>
            <span style="font-size:12px; color:#666;">${a.id}</span>
        </div>
    `).join('');

    document.getElementById('report-asset-select').innerHTML = assets.map(a => `<option value="${a.id}">${a.name}</option>`).join('');

    document.getElementById('admin-issues-list').innerHTML = issues.length ? issues.map(i => {
        let logText = `Reported: ${i.reportedAt}`;
        if(i.startedAt) logText += ` | Started: ${i.startedAt}`;
        if(i.resolvedAt) logText += ` | Resolved: ${i.resolvedAt}`;
        
        return `
        <div class="list-item">
            <div>
                <strong>${i.assetName}</strong> <span class="prio-badge prio-${i.priority}">${i.priority}</span>
                <p style="font-size:13px; color:#555; margin-top:2px;">${i.description}</p>
                <span class="time-log"> ${logText}</span>
            </div>
            <span class="badge badge-${i.status}">${i.status}</span>
        </div>
        `;
    }).join('') : '<p style="color:#999; padding: 10px;">No issues tracked yet.</p>';

    
    document.getElementById('tech-issues-list').innerHTML = issues.length ? issues.map(i => {
        let logText = `Assigned at: ${i.reportedAt}`;
        if(i.startedAt) logText = `Started at: ${i.startedAt}`;
        if(i.resolvedAt) logText = `Resolved at: ${i.resolvedAt}`;

        return `
        <div class="list-item">
            <div>
                <strong>${i.assetName}</strong> <span class="prio-badge prio-${i.priority}">${i.priority}</span> - <span style="font-size:13px; color:#555;">"${i.description}"</span>
                <span class="time-log">${logText}</span>
            </div>
            <div class="tech-actions">
                <span class="badge badge-${i.status}" style="margin-right:10px;">${i.status}</span>
                ${i.status === 'pending' ? `<button class="prog-btn" onclick="updateStatus('${i.id}', 'progress')">Start Work</button>` : ''}
                ${i.status === 'progress' ? `<button onclick="updateStatus('${i.id}', 'resolved')">Mark Resolved</button>` : ''}
            </div>
        </div>
        `;
    }).join('') : '<p style="color:#999; padding: 10px;">No jobs assigned yet by Admin.</p>';
}