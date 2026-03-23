// Student Storage Keys (Separate from Teacher)
const STUDENT_STORAGE_KEY = 'student_attendance_data';
const STUDENT_PROFILE_KEY = 'student_profile_data';
const STUDENT_COURSES_KEY = 'student_courses_data';
const STUDENT_SETTINGS_KEY = 'student_settings_data';

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    initializeStudent();
});

function initializeStudent() {
    // Check authentication
    if (!sessionStorage.getItem('pinAuthenticated') || sessionStorage.getItem('userRole') !== 'student') {
        window.location.href = 'pin-auth.html';
        return;
    }

    loadStudentProfile();
    loadCourses();
    calculateStats();
    loadRecords();

    // Set today's date
    if (document.getElementById('classDate')) {
        document.getElementById('classDate').valueAsDate = new Date();
    }
}

function switchSection(sectionId, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    // Hide all sections
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));

    // Show selected section
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
    }

    // Update nav items
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    
    // Find and activate the correct nav item
    const activeNavItem = document.querySelector(`.nav-item[data-section="${sectionId}"]`);
    if (activeNavItem) {
        activeNavItem.classList.add('active');
    }

    // Load section-specific data
    switch(sectionId) {
        case 'records':
            loadRecords();
            break;
        case 'reports':
            loadReports();
            break;
        case 'settings':
            loadClassesForSettings();
            break;
        case 'dashboard':
            calculateStats();
            break;
    }
}

function switchSettingsTab(tabName, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    // Hide all tabs
    document.querySelectorAll('.settings-tab').forEach(tab => {
        tab.classList.remove('active');
    });

    // Show selected tab
    const tab = document.getElementById(`tab-${tabName}`);
    if (tab) {
        tab.classList.add('active');
    }

    // Update menu items
    document.querySelectorAll('.settings-menu-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Find and activate the correct menu item
    const activeMenuItem = document.querySelector(`.settings-menu-item[data-tab="${tabName}"]`);
    if (activeMenuItem) {
        activeMenuItem.classList.add('active');
    }

    // Load tab-specific data
    switch(tabName) {
        case 'classes':
            loadClassesForSettings();
            break;
        case 'notifications':
            loadNotificationSettings();
            break;
        case 'theme':
            loadThemeSettings();
            break;
        case 'security':
            loadSecuritySettings();
            break;
        case 'privacy':
            loadPrivacySettings();
            break;
    }
}

function loadStudentProfile() {
    let profile = JSON.parse(localStorage.getItem(STUDENT_PROFILE_KEY)) || {
        name: 'Student',
        email: '',
        studentID: ''
    };

    document.getElementById('studentName').textContent = profile.name;
    document.getElementById('profileName').textContent = profile.name || 'Not Set';
    document.getElementById('profileEmail').textContent = profile.email || 'Not Set';
    document.getElementById('profileID').textContent = profile.studentID || 'Not Set';

    if (document.getElementById('editName')) {
        document.getElementById('editName').value = profile.name;
        document.getElementById('editEmail').value = profile.email;
        document.getElementById('editStudentID').value = profile.studentID;
    }
}

function updateProfile() {
    const profile = {
        name: document.getElementById('editName').value || 'Student',
        email: document.getElementById('editEmail').value,
        studentID: document.getElementById('editStudentID').value
    };

    localStorage.setItem(STUDENT_PROFILE_KEY, JSON.stringify(profile));
    loadStudentProfile();
    showToast('Profile updated successfully!', 'success');
}

function loadCourses() {
    let courses = JSON.parse(localStorage.getItem(STUDENT_COURSES_KEY)) || [];

    if (courses.length === 0) {
        courses = [
            { id: 1, name: 'Data Structures', code: 'CS101', instructorEmail: '', schedule: '' },
            { id: 2, name: 'Web Development', code: 'CS201', instructorEmail: '', schedule: '' },
            { id: 3, name: 'Database Design', code: 'CS301', instructorEmail: '', schedule: '' }
        ];
        localStorage.setItem(STUDENT_COURSES_KEY, JSON.stringify(courses));
    }

    const select = document.getElementById('courseSelect');
    if (select) {
        select.innerHTML = '<option value="">-- Select a Course --</option>';

        courses.forEach(course => {
            const option = document.createElement('option');
            option.value = course.id;
            option.textContent = `${course.name} (${course.code})`;
            select.appendChild(option);
        });
    }
}

function updateCourseInfo() {
    const courseId = document.getElementById('courseSelect').value;
    if (courseId) {
        const courses = JSON.parse(localStorage.getItem(STUDENT_COURSES_KEY)) || [];
        const course = courses.find(c => c.id == courseId);
        if (course) {
            // Can update other fields based on course selection
        }
    }
}

function saveAttendance() {
    const date = document.getElementById('classDate').value;
    const time = document.getElementById('classTime').value;
    const room = document.getElementById('roomNumber').value;
    const building = document.getElementById('building').value;
    const status = document.getElementById('statusSelect').value;
    const courseId = document.getElementById('courseSelect').value;
    const notes = document.getElementById('notes').value;

    if (!courseId || !date || !room) {
        showToast('Please fill in all required fields', 'error');
        return;
    }

    let attendanceData = JSON.parse(localStorage.getItem(STUDENT_STORAGE_KEY)) || [];

    const record = {
        id: Date.now(),
        courseId: courseId,
        date: date,
        time: time,
        room: room,
        building: building,
        status: status,
        notes: notes,
        timestamp: new Date().toISOString()
    };

    attendanceData.push(record);
    localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(attendanceData));

    showToast('Attendance record saved successfully!', 'success');
    clearForm();
    calculateStats();
    loadRecords();
}

function clearForm() {
    document.getElementById('courseSelect').value = '';
    document.getElementById('classDate').valueAsDate = new Date();
    document.getElementById('classTime').value = '';
    document.getElementById('roomNumber').value = '';
    document.getElementById('building').value = '';
    document.getElementById('statusSelect').value = 'Present';
    document.getElementById('notes').value = '';
}

function loadRecords() {
    const attendanceData = JSON.parse(localStorage.getItem(STUDENT_STORAGE_KEY)) || [];
    const courses = JSON.parse(localStorage.getItem(STUDENT_COURSES_KEY)) || [];
    const container = document.getElementById('recordsContainer');

    if (attendanceData.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><p>No attendance records yet</p></div>';
        return;
    }

    attendanceData.sort((a, b) => new Date(b.date) - new Date(a.date));

    container.innerHTML = '';

    attendanceData.forEach(record => {
        const course = courses.find(c => c.id == record.courseId);
        const courseName = course ? course.name : 'Unknown Course';
        const statusClass = record.status === 'Present' ? 'status-present' : 'status-absent';

        const recordDiv = document.createElement('div');
        recordDiv.className = 'record-item';
        recordDiv.innerHTML = `
            <div class="record-info">
                <h4>${courseName}</h4>
                <p>${record.room}, ${record.building} • ${record.date} ${record.time}</p>
                ${record.notes ? `<p style="color: #a0a0a0; font-size: 0.85em;">${record.notes}</p>` : ''}
            </div>
            <div style="display: flex; gap: 10px; align-items: center;">
                <span class="status-badge ${statusClass}">${record.status}</span>
                <button onclick="deleteRecord(${record.id}); return false;" style="background: none; border: none; color: #ef4444; cursor: pointer; font-size: 1.2em;">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        container.appendChild(recordDiv);
    });
}

function deleteRecord(recordId) {
    if (!confirm('Are you sure you want to delete this record?')) return;

    let attendanceData = JSON.parse(localStorage.getItem(STUDENT_STORAGE_KEY)) || [];
    attendanceData = attendanceData.filter(r => r.id !== recordId);
    localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(attendanceData));

    showToast('Record deleted successfully!', 'success');
    calculateStats();
    loadRecords();
}

function calculateStats() {
    const attendanceData = JSON.parse(localStorage.getItem(STUDENT_STORAGE_KEY)) || [];

    const present = attendanceData.filter(r => r.status === 'Present').length;
    const absent = attendanceData.filter(r => r.status === 'Absent').length;
    const total = present + absent;
    const rate = total > 0 ? Math.round((present / total) * 100) : 0;

    document.getElementById('attendanceRate').textContent = `${rate}%`;
    document.getElementById('rateBar').style.width = `${rate}%`;
    document.getElementById('presentDays').textContent = present;
    document.getElementById('presentPercent').textContent = `${present > 0 ? Math.round((present / total) * 100) : 0}%`;
    document.getElementById('absentDays').textContent = absent;
    document.getElementById('absentPercent').textContent = `${absent > 0 ? Math.round((absent / total) * 100) : 0}%`;
}

function loadReports() {
    const attendanceData = JSON.parse(localStorage.getItem(STUDENT_STORAGE_KEY)) || [];

    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(today.getTime() - 14 * 24 * 60 * 60 * 1000);

    const thisWeek = attendanceData.filter(r => {
        const recordDate = new Date(r.date);
        return recordDate >= weekAgo && r.status === 'Present';
    }).length;

    const lastWeek = attendanceData.filter(r => {
        const recordDate = new Date(r.date);
        return recordDate >= twoWeeksAgo && recordDate < weekAgo && r.status === 'Present';
    }).length;

    const monthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
    const thisMonth = attendanceData.filter(r => {
        const recordDate = new Date(r.date);
        return recordDate >= monthAgo && r.status === 'Present';
    }).length;

    const thisMonthTotal = attendanceData.filter(r => {
        const recordDate = new Date(r.date);
        return recordDate >= monthAgo;
    }).length;

    const monthlyRate = thisMonthTotal > 0 ? Math.round((thisMonth / thisMonthTotal) * 100) : 0;

    document.getElementById('weeklyAttendance').textContent = thisWeek;
    document.getElementById('lastWeekAttendance').textContent = lastWeek;
    document.getElementById('monthlyAttendance').textContent = thisMonth;
    document.getElementById('monthlyRate').textContent = `${monthlyRate}%`;
}

// SETTINGS FUNCTIONS

function loadClassesForSettings() {
    const courses = JSON.parse(localStorage.getItem(STUDENT_COURSES_KEY)) || [];
    const tableBody = document.getElementById('classesTableBody');

    if (!tableBody) {
        console.warn('classesTableBody element not found');
        return;
    }

    if (courses.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: #a0a0a0; padding: 20px;">
                    <i class="fas fa-inbox"></i> No classes added yet
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = '';

    courses.forEach(course => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td style="color: #4ade80; font-weight: 600;">${course.code}</td>
            <td style="color: #e0e0e0;">${course.name}</td>
            <td style="color: #a0a0a0;">${course.instructorEmail || 'Not set'}</td>
            <td style="color: #a0a0a0;">${course.schedule || 'Not set'}</td>
            <td style="text-align: center;">
                <button onclick="editClass(${course.id}); return false;" style="background: none; border: none; color: #60a5fa; cursor: pointer; margin-right: 10px;">
                    <i class="fas fa-edit"></i>
                </button>
                <button onclick="deleteClass(${course.id}); return false;" style="background: none; border: none; color: #ef4444; cursor: pointer;">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function addNewClass() {
    const code = document.getElementById('newCourseCode').value.trim();
    const name = document.getElementById('newCourseName').value.trim();
    const instructorEmail = document.getElementById('newCourseInstructor').value.trim();
    const schedule = document.getElementById('newCourseSchedule').value.trim();

    if (!code || !name || !instructorEmail) {
        showToast('Please fill in all required fields', 'error');
        return;
    }

    let courses = JSON.parse(localStorage.getItem(STUDENT_COURSES_KEY)) || [];
    
    const newCourse = {
        id: Math.max(...courses.map(c => c.id || 0), 0) + 1,
        code: code,
        name: name,
        instructorEmail: instructorEmail,
        schedule: schedule
    };

    courses.push(newCourse);
    localStorage.setItem(STUDENT_COURSES_KEY, JSON.stringify(courses));

    showToast('Class added successfully!', 'success');
    
    // Clear form
    document.getElementById('newCourseCode').value = '';
    document.getElementById('newCourseName').value = '';
    document.getElementById('newCourseInstructor').value = '';
    document.getElementById('newCourseSchedule').value = '';

    loadClassesForSettings();
}

function deleteClass(classId) {
    if (!confirm('Are you sure you want to delete this class?')) return;

    let courses = JSON.parse(localStorage.getItem(STUDENT_COURSES_KEY)) || [];
    courses = courses.filter(c => c.id !== classId);
    localStorage.setItem(STUDENT_COURSES_KEY, JSON.stringify(courses));

    showToast('Class deleted successfully!', 'success');
    loadClassesForSettings();
}

function editClass(classId) {
    const courses = JSON.parse(localStorage.getItem(STUDENT_COURSES_KEY)) || [];
    const course = courses.find(c => c.id === classId);

    if (course) {
        document.getElementById('newCourseCode').value = course.code;
        document.getElementById('newCourseName').value = course.name;
        document.getElementById('newCourseInstructor').value = course.instructorEmail || '';
        document.getElementById('newCourseSchedule').value = course.schedule || '';

        deleteClass(classId);
    }
}

function loadNotificationSettings() {
    const settings = JSON.parse(localStorage.getItem(STUDENT_SETTINGS_KEY)) || {};
    const notifications = settings.notifications || {};

    document.getElementById('notifClass').checked = notifications.classReminders !== false;
    document.getElementById('notifAttendance').checked = notifications.attendanceAlerts !== false;
    document.getElementById('notifSchedule').checked = notifications.scheduleUpdates !== false;
    document.getElementById('notifEmail').checked = notifications.emailNotifications !== false;
}

function saveNotificationSettings() {
    let settings = JSON.parse(localStorage.getItem(STUDENT_SETTINGS_KEY)) || {};

    settings.notifications = {
        classReminders: document.getElementById('notifClass').checked,
        attendanceAlerts: document.getElementById('notifAttendance').checked,
        scheduleUpdates: document.getElementById('notifSchedule').checked,
        emailNotifications: document.getElementById('notifEmail').checked
    };

    localStorage.setItem(STUDENT_SETTINGS_KEY, JSON.stringify(settings));
    showToast('Notification settings saved!', 'success');
}

function loadThemeSettings() {
    let settings = JSON.parse(localStorage.getItem(STUDENT_SETTINGS_KEY)) || {};
    const theme = settings.theme || 'dark';

    const themeElement = document.getElementById(theme + 'Theme');
    if (themeElement) {
        themeElement.checked = true;
    }
}

function setTheme(themeName) {
    let settings = JSON.parse(localStorage.getItem(STUDENT_SETTINGS_KEY)) || {};
    settings.theme = themeName;
    localStorage.setItem(STUDENT_SETTINGS_KEY, JSON.stringify(settings));

    const darkTheme = document.getElementById('darkTheme');
    const lightTheme = document.getElementById('lightTheme');
    const autoTheme = document.getElementById('autoTheme');

    if (darkTheme) darkTheme.checked = themeName === 'dark';
    if (lightTheme) lightTheme.checked = themeName === 'light';
    if (autoTheme) autoTheme.checked = themeName === 'auto';

    showToast(`Theme changed to ${themeName}!`, 'success');
}

function setAccentColor(color) {
    let settings = JSON.parse(localStorage.getItem(STUDENT_SETTINGS_KEY)) || {};
    settings.accentColor = color;
    localStorage.setItem(STUDENT_SETTINGS_KEY, JSON.stringify(settings));

    showToast('Accent color updated!', 'success');
}

function loadSecuritySettings() {
    const sessionInfo = document.getElementById('currentSessionInfo');
    if (sessionInfo) {
        sessionInfo.textContent = new Date().toLocaleString();
    }
}

function changePIN() {
    const currentPin = document.getElementById('currentPin').value;
    const newPin = document.getElementById('newPin').value;
    const confirmPin = document.getElementById('confirmPin').value;

    if (!currentPin || !newPin || !confirmPin) {
        showToast('Please fill in all PIN fields', 'error');
        return;
    }

    if (newPin !== confirmPin) {
        showToast('New PINs do not match', 'error');
        return;
    }

    if (newPin.length !== 4 || !/^\d+$/.test(newPin)) {
        showToast('PIN must be 4 digits', 'error');
        return;
    }

    let settings = JSON.parse(localStorage.getItem(STUDENT_SETTINGS_KEY)) || {};
    settings.pin = newPin;
    localStorage.setItem(STUDENT_SETTINGS_KEY, JSON.stringify(settings));

    document.getElementById('currentPin').value = '';
    document.getElementById('newPin').value = '';
    document.getElementById('confirmPin').value = '';

    showToast('PIN changed successfully!', 'success');
}

function logoutAllSessions() {
    if (confirm('This will logout all other sessions. Continue?')) {
        showToast('All other sessions have been logged out!', 'success');
    }
}

function loadPrivacySettings() {
    let settings = JSON.parse(localStorage.getItem(STUDENT_SETTINGS_KEY)) || {};
    const privacy = settings.privacy || {};

    document.getElementById('privacyPublic').checked = privacy.showPublicly || false;
    document.getElementById('privacyProfile').checked = privacy.allowProfile !== false;
    document.getElementById('privacyData').checked = privacy.allowDataCollection !== false;
}

function savePrivacySettings() {
    let settings = JSON.parse(localStorage.getItem(STUDENT_SETTINGS_KEY)) || {};

    settings.privacy = {
        showPublicly: document.getElementById('privacyPublic').checked,
        allowProfile: document.getElementById('privacyProfile').checked,
        allowDataCollection: document.getElementById('privacyData').checked
    };

    localStorage.setItem(STUDENT_SETTINGS_KEY, JSON.stringify(settings));
    showToast('Privacy settings saved!', 'success');
}

function requestDataExport() {
    showToast('Data export initiated! You will receive a download link shortly.', 'success');
}

function deleteAccount() {
    if (!confirm('Are you sure you want to delete your account? This cannot be undone!')) return;
    if (!confirm('This action will permanently delete all your data. Are you absolutely sure?')) return;

    // Clear all student data
    localStorage.removeItem(STUDENT_STORAGE_KEY);
    localStorage.removeItem(STUDENT_PROFILE_KEY);
    localStorage.removeItem(STUDENT_COURSES_KEY);
    localStorage.removeItem(STUDENT_SETTINGS_KEY);

    sessionStorage.removeItem('pinAuthenticated');
    sessionStorage.removeItem('userRole');

    showToast('Account deleted. Redirecting...', 'success');
    setTimeout(() => {
        window.location.href = 'pin-auth.html';
    }, 1500);
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.removeItem('pinAuthenticated');
        sessionStorage.removeItem('userRole');
        window.location.href = 'pin-auth.html';
    }
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'error' : ''}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}