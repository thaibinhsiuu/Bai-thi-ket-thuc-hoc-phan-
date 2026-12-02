const STORAGE_KEY = "cliniccare_appointments_v1";

const DEFAULT_APPOINTMENTS = [
    {
        id: "CC-4821-02122026",
        fullName: "Lê Thái Bình",
        phone: "0912345678",
        email: "binh94490@gmail.com",
        department: "Nội",
        date: "2026-12-03",
        timeSlot: "Sáng: 08:00 - 11:30",
        symptoms: "Khám sức khỏe tổng quát định kỳ.",
        status: "Đã xác nhận"
    },
    {
        id: "CC-7390-02122026",
        fullName: "Phạm Quỳnh Anh",
        phone: "0987654321",
        email: "quynhanh@gmail.com",
        department: "Răng Hàm Mặt",
        date: "2026-12-05",
        timeSlot: "Chiều: 13:30 - 17:00",
        symptoms: "Kiểm tra răng hàm định kỳ và lấy cao răng.",
        status: "Chờ xác nhận"
    },
    {
        id: "CC-2156-02122026",
        fullName: "Nguyễn Minh Tuấn",
        phone: "0934567890",
        email: "minhtuan@gmail.com",
        department: "Ngoại",
        date: "2026-12-02",
        timeSlot: "Sáng: 08:00 - 11:30",
        symptoms: "Đau khớp gối sau khi chơi thể thao.",
        status: "Chờ xác nhận"
    }
];

const tabClientBtn = document.getElementById("tabClientBtn");
const tabAdminBtn = document.getElementById("tabAdminBtn");
const navClientBtn = document.getElementById("navClientBtn");
const navAdminBtn = document.getElementById("navAdminBtn");
const clientPortal = document.getElementById("clientPortal");
const adminPortal = document.getElementById("adminPortal");

const bookingForm = document.getElementById("bookingForm");
const fullNameInput = document.getElementById("fullName");
const phoneInput = document.getElementById("phone");
const emailInput = document.getElementById("email");
const departmentInput = document.getElementById("department");
const examDateInput = document.getElementById("examDate");
const timeSlotInput = document.getElementById("timeSlot");
const symptomsInput = document.getElementById("symptoms");

const nameErr = document.getElementById("nameErr");
const phoneErr = document.getElementById("phoneErr");
const emailErr = document.getElementById("emailErr");
const deptErr = document.getElementById("deptErr");
const dateErr = document.getElementById("dateErr");
const slotErr = document.getElementById("slotErr");

const searchInput = document.getElementById("searchInput");
const sortAscBtn = document.getElementById("sortAscBtn");
const sortDescBtn = document.getElementById("sortDescBtn");
const appointmentTableBody = document.getElementById("appointmentTableBody");

const statTotal = document.getElementById("statTotal");
const statPending = document.getElementById("statPending");
const statConfirmed = document.getElementById("statConfirmed");
const statCancelled = document.getElementById("statCancelled");

const successModal = document.getElementById("successModal");
const modalCode = document.getElementById("modalCode");
const modalSummary = document.getElementById("modalSummary");
const closeModalBtn = document.getElementById("closeModalBtn");
const goAdminFromModalBtn = document.getElementById("goAdminFromModalBtn");

let currentSortOrder = "asc";

function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
}

function formatDateVN(isoDate) {
    if (!isoDate) return "";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    return parts[2] + "/" + parts[1] + "/" + parts[0];
}

function generateAppointmentCode(isoDate) {
    const random4 = Math.floor(1000 + Math.random() * 9000);
    const parts = isoDate.split("-");
    const ddmmyyyy = parts.length === 3 ? (parts[2] + parts[1] + parts[0]) : "02122026";
    return "CC-" + random4 + "-" + ddmmyyyy;
}

function getAppointments() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_APPOINTMENTS));
        return JSON.parse(JSON.stringify(DEFAULT_APPOINTMENTS));
    }
    return JSON.parse(saved);
}

function saveAppointments(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function switchPortal(portal) {
    const isClient = portal === "client";
    clientPortal.style.display = isClient ? "block" : "none";
    adminPortal.style.display = isClient ? "none" : "block";

    tabClientBtn.classList.toggle("active", isClient);
    tabAdminBtn.classList.toggle("active", !isClient);
    navClientBtn.classList.toggle("active", isClient);
    navAdminBtn.classList.toggle("active", !isClient);

    if (!isClient) {
        renderTable();
    }
}

function getStatusClass(status) {
    if (status === "Đã xác nhận") return "status-confirmed";
    if (status === "Đã hủy") return "status-cancelled";
    return "status-pending";
}

function updateStats(list) {
    statTotal.textContent = list.length;
    statPending.textContent = list.filter(function (item) { return item.status === "Chờ xác nhận"; }).length;
    statConfirmed.textContent = list.filter(function (item) { return item.status === "Đã xác nhận"; }).length;
    statCancelled.textContent = list.filter(function (item) { return item.status === "Đã hủy"; }).length;
}

function renderTable() {
    const allItems = getAppointments();
    updateStats(allItems);

    const keyword = searchInput.value.trim().toLowerCase();
    let filtered = allItems.filter(function (item) {
        if (!keyword) return true;
        return item.phone.toLowerCase().includes(keyword) || item.id.toLowerCase().includes(keyword);
    });

    filtered.sort(function (a, b) {
        if (currentSortOrder === "asc") {
            return a.date.localeCompare(b.date);
        }
        return b.date.localeCompare(a.date);
    });

    appointmentTableBody.innerHTML = "";

    if (filtered.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 6;
        td.className = "empty-row";
        td.textContent = "Không tìm thấy lịch hẹn nào phù hợp với từ khóa tra cứu.";
        tr.appendChild(td);
        appointmentTableBody.appendChild(tr);
        return;
    }

    filtered.forEach(function (item) {
        const tr = document.createElement("tr");

        const tdCode = document.createElement("td");
        const codeSpan = document.createElement("span");
        codeSpan.className = "code-tag";
        codeSpan.textContent = item.id;
        tdCode.appendChild(codeSpan);

        const tdName = document.createElement("td");
        const nameStrong = document.createElement("strong");
        nameStrong.textContent = item.fullName;
        const emailSmall = document.createElement("div");
        emailSmall.style.fontSize = "12.5px";
        emailSmall.style.color = "#64748b";
        emailSmall.textContent = item.email;
        tdName.appendChild(nameStrong);
        tdName.appendChild(emailSmall);

        const tdPhone = document.createElement("td");
        tdPhone.textContent = item.phone;

        const tdDept = document.createElement("td");
        tdDept.textContent = "Khoa " + item.department;

        const tdDateTime = document.createElement("td");
        const dateStrong = document.createElement("strong");
        dateStrong.textContent = formatDateVN(item.date);
        const slotDiv = document.createElement("div");
        slotDiv.style.fontSize = "12.5px";
        slotDiv.style.color = "#475569";
        slotDiv.textContent = item.timeSlot;
        tdDateTime.appendChild(dateStrong);
        tdDateTime.appendChild(slotDiv);

        const tdStatus = document.createElement("td");
        const pill = document.createElement("span");
        pill.className = "status-pill " + getStatusClass(item.status);
        pill.textContent = item.status;

        const br = document.createElement("br");

        const select = document.createElement("select");
        select.className = "status-select";
        ["Chờ xác nhận", "Đã xác nhận", "Đã hủy"].forEach(function (st) {
            const opt = document.createElement("option");
            opt.value = st;
            opt.textContent = st;
            if (st === item.status) opt.selected = true;
            select.appendChild(opt);
        });

        select.addEventListener("change", function () {
            updateAppointmentStatus(item.id, select.value);
        });

        tdStatus.appendChild(pill);
        tdStatus.appendChild(br);
        tdStatus.appendChild(select);

        tr.appendChild(tdCode);
        tr.appendChild(tdName);
        tr.appendChild(tdPhone);
        tr.appendChild(tdDept);
        tr.appendChild(tdDateTime);
        tr.appendChild(tdStatus);
        appointmentTableBody.appendChild(tr);
    });
}

function updateAppointmentStatus(id, newStatus) {
    const list = getAppointments();
    const target = list.find(function (item) { return item.id === id; });
    if (target) {
        target.status = newStatus;
        saveAppointments(list);
        renderTable();
    }
}

function setFieldError(inputEl, errEl, message) {
    errEl.textContent = message;
    if (message) {
        inputEl.classList.add("invalid");
    } else {
        inputEl.classList.remove("invalid");
    }
}

function showSuccessModal(record) {
    modalCode.textContent = record.id;
    modalSummary.innerHTML = "";

    const rows = [
        "Bệnh nhân: " + record.fullName,
        "Số điện thoại: " + record.phone,
        "Chuyên khoa: Khoa " + record.department,
        "Ngày khám: " + formatDateVN(record.date) + " (" + record.timeSlot + ")",
        "Trạng thái: " + record.status
    ];

    rows.forEach(function (text) {
        const p = document.createElement("p");
        p.textContent = text;
        modalSummary.appendChild(p);
    });

    successModal.classList.add("show");
}

bookingForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const fullName = fullNameInput.value.trim();
    const phone = phoneInput.value.trim();
    const email = emailInput.value.trim();
    const department = departmentInput.value;
    const examDate = examDateInput.value;
    const timeSlot = timeSlotInput.value;
    const symptoms = symptomsInput.value.trim();

    const todayISO = getTodayISO();
    const vnPhoneRegex = /^0\d{9}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    let isValid = true;

    if (fullName.length < 2) {
        setFieldError(fullNameInput, nameErr, "Vui lòng nhập họ tên bệnh nhân (ít nhất 2 ký tự).");
        isValid = false;
    } else {
        setFieldError(fullNameInput, nameErr, "");
    }

    if (!vnPhoneRegex.test(phone)) {
        setFieldError(phoneInput, phoneErr, "Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng số 0.");
        isValid = false;
    } else {
        setFieldError(phoneInput, phoneErr, "");
    }

    if (!emailRegex.test(email)) {
        setFieldError(emailInput, emailErr, "Vui lòng nhập địa chỉ email hợp lệ.");
        isValid = false;
    } else {
        setFieldError(emailInput, emailErr, "");
    }

    if (!department) {
        setFieldError(departmentInput, deptErr, "Vui lòng chọn khoa khám.");
        isValid = false;
    } else {
        setFieldError(departmentInput, deptErr, "");
    }

    if (!examDate) {
        setFieldError(examDateInput, dateErr, "Vui lòng chọn ngày khám.");
        isValid = false;
    } else if (examDate < todayISO) {
        setFieldError(examDateInput, dateErr, "Không được chọn ngày trong quá khứ.");
        isValid = false;
    } else {
        setFieldError(examDateInput, dateErr, "");
    }

    if (!timeSlot) {
        setFieldError(timeSlotInput, slotErr, "Vui lòng chọn khung giờ khám.");
        isValid = false;
    } else {
        setFieldError(timeSlotInput, slotErr, "");
    }

    if (!isValid) return;

    const newRecord = {
        id: generateAppointmentCode(examDate),
        fullName: fullName,
        phone: phone,
        email: email,
        department: department,
        date: examDate,
        timeSlot: timeSlot,
        symptoms: symptoms || "Không ghi chú thêm",
        status: "Chờ xác nhận"
    };

    const list = getAppointments();
    list.unshift(newRecord);
    saveAppointments(list);

    bookingForm.reset();
    examDateInput.min = todayISO;
    showSuccessModal(newRecord);
    renderTable();
});

tabClientBtn.addEventListener("click", function () { switchPortal("client"); });
tabAdminBtn.addEventListener("click", function () { switchPortal("admin"); });
navClientBtn.addEventListener("click", function () { switchPortal("client"); });
navAdminBtn.addEventListener("click", function () { switchPortal("admin"); });

searchInput.addEventListener("input", renderTable);

sortAscBtn.addEventListener("click", function () {
    currentSortOrder = "asc";
    sortAscBtn.classList.add("btn-primary");
    sortAscBtn.classList.remove("btn-secondary");
    sortDescBtn.classList.add("btn-secondary");
    sortDescBtn.classList.remove("btn-primary");
    renderTable();
});

sortDescBtn.addEventListener("click", function () {
    currentSortOrder = "desc";
    sortDescBtn.classList.add("btn-primary");
    sortDescBtn.classList.remove("btn-secondary");
    sortAscBtn.classList.add("btn-secondary");
    sortAscBtn.classList.remove("btn-primary");
    renderTable();
});

closeModalBtn.addEventListener("click", function () {
    successModal.classList.remove("show");
});

goAdminFromModalBtn.addEventListener("click", function () {
    successModal.classList.remove("show");
    switchPortal("admin");
});

examDateInput.min = getTodayISO();
renderTable();
