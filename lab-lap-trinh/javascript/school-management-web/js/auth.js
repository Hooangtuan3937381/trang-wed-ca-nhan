
const API_URL = "http://127.0.0.1:8000";

// Token chi duoc giu trong bo nho cua trang hien tai.
let accessToken = null;

const loginForm = document.getElementById("loginForm");
const loginButton = document.getElementById("loginButton");
const studentsTableBody = document.getElementById("studentsTableBody");
const studentCount = document.getElementById("studentCount");
const studentsMessage = document.getElementById("studentsMessage");
const refreshStudentsButton = document.getElementById("refreshStudentsButton");
const pageContainer = document.querySelector(".page-container");
const loginMessage = document.getElementById("loginMessage");

const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");

const userEmail = document.getElementById("userEmail");
const userId = document.getElementById("userId");

const logoutButton = document.getElementById("logoutButton");

const addStudentForm = document.getElementById("addStudentForm");
const addStudentButton = document.getElementById("addStudentButton");
const addStudentMessage = document.getElementById("addStudentMessage");

function hienThiThongBao(message, type) {
    loginMessage.textContent = message;
    loginMessage.className = `message ${type}`;
}


loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginButton.disabled = true;
    loginButton.textContent = "Đang đăng nhập...";

    hienThiThongBao("", "");

    try {
        // 1. Gui thong tin dang nhap den FastAPI
        const loginResponse = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const loginData = await loginResponse.json();

        if (!loginResponse.ok) {
            throw new Error(
                typeof loginData.detail === "string"
                    ? loginData.detail
                    : "Đăng nhập thất bại."
            );
        }

        accessToken = loginData.access_token;

        // 2. Xac minh danh tinh tai khoan
        const verifyResponse = await fetch(`${API_URL}/auth/me`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${accessToken}`
            }
        });

        const verifyData = await verifyResponse.json();

        if (!verifyResponse.ok) {
            accessToken = null;
            throw new Error("Không thể xác minh tài khoản.");
        }

        // 3. Hien thi thong tin nguoi dung
        userEmail.textContent = verifyData.email || "";
        userId.textContent = verifyData.id || "";

        loginSection.classList.add("hidden");
        dashboardSection.classList.remove("hidden");
        pageContainer.classList.add("wide");

        await taiDanhSachHocSinh();
        loginForm.reset();

    } catch (error) {
        console.error("Login error:", error);
        hienThiThongBao(
            error.message || "Không thể kết nối máy chủ.",
            "error"
        );
    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Đăng nhập";
    }
});


// Dang xuat khoi ung dung
logoutButton.addEventListener("click", () => {
    accessToken = null;
    pageContainer.classList.remove("wide");
    studentsTableBody.replaceChildren();
    studentCount.textContent = "0";
    dashboardSection.classList.add("hidden");
    loginSection.classList.remove("hidden");

    loginForm.reset();
    hienThiThongBao("Bạn đã đăng xuất.", "success");
});

// ============================================
// TAI DANH SACH HOC SINH TU FASTAPI
// ============================================

async function taiDanhSachHocSinh() {

    studentsMessage.textContent = "Đang tải dữ liệu...";
    studentsMessage.className = "students-message";

    refreshStudentsButton.disabled = true;

    try {

        const response = await fetch(
            `${API_URL}/students?limit=50&offset=0`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${accessToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                typeof data.detail === "string"
                    ? data.detail
                    : "Không thể tải danh sách học sinh."
            );
        }

        // Cap nhat tong so hoc sinh
        studentCount.textContent = data.count;

        // Xoa du lieu cu
        studentsTableBody.replaceChildren();

        if (data.students.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 4;
            cell.textContent = "Chưa có học sinh nào.";

            row.appendChild(cell);
            studentsTableBody.appendChild(row);

        } else {

            // Hien thi tung hoc sinh
            for (const hs of data.students) {

                const row = document.createElement("tr");

                const ma = document.createElement("td");
                const hoTen = document.createElement("td");
                const ngaySinh = document.createElement("td");
                const trangThai = document.createElement("td");

                ma.textContent = hs.student_code;
                hoTen.textContent = hs.full_name;

                ngaySinh.textContent =
                    hs.date_of_birth || "Chưa cập nhật";

                trangThai.textContent =
                    hs.is_active ? "Đang hoạt động" : "Ngừng hoạt động";

                trangThai.className =
                    hs.is_active ? "status-active" : "status-inactive";

                row.append(ma, hoTen, ngaySinh, trangThai);

                studentsTableBody.appendChild(row);
            }
        }

        studentsMessage.textContent =
            "Dữ liệu đã được đồng bộ thành công.";

    } catch (error) {

        console.error("Student API error:", error);

        studentsMessage.textContent = error.message;
        studentsMessage.className = "students-message error";

    } finally {

        refreshStudentsButton.disabled = false;
    }
}


// Lam moi danh sach
refreshStudentsButton.addEventListener(
    "click",
    taiDanhSachHocSinh
);



// ============================================
// API: THEM HOC SINH TU WEBSITE
// ============================================

addStudentForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!accessToken) {
        addStudentMessage.textContent = "Vui lòng đăng nhập lại.";
        addStudentMessage.className = "students-message error";
        return;
    }

    const student = {
        student_code: document.getElementById("studentCode").value.trim(),
        full_name: document.getElementById("studentName").value.trim()
    };

    const dateOfBirth = document.getElementById("studentBirth").value;

    if (dateOfBirth) {
        student.date_of_birth = dateOfBirth;
    }

    addStudentButton.disabled = true;
    addStudentButton.textContent = "Đang lưu...";

    addStudentMessage.textContent = "";

    try {

        const response = await fetch(`${API_URL}/students`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${accessToken}`
            },
            body: JSON.stringify(student)
        });

        const data = await response.json();

        if (!response.ok) {

            let errorMessage = "Không thể thêm học sinh.";

            if (response.status === 409) {
                errorMessage = "Mã học sinh đã tồn tại.";
            } else if (typeof data.detail === "string") {
                errorMessage = data.detail;
            } else if (data.detail?.message) {
                errorMessage = data.detail.message;
            }

            throw new Error(errorMessage);
        }

        addStudentMessage.textContent =
            "Thêm học sinh thành công!";

        addStudentMessage.className = "students-message success";

        addStudentForm.reset();

        // Tai lai danh sach tu database
        await taiDanhSachHocSinh();

    } catch (error) {

        console.error("Add student error:", error);

        addStudentMessage.textContent = error.message;
        addStudentMessage.className = "students-message error";

    } finally {

        addStudentButton.disabled = false;
        addStudentButton.textContent = "+ Thêm học sinh";
    }
});
