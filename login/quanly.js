import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
// Kiểm tra user đang đăng nhập
const currentUser = JSON.parse(localStorage.getItem('current_user'));

if (currentUser && currentUser.role === 'member') {
    // Nếu là thành viên thường, ẩn các nút thêm học sinh hoặc ghi nhận vi phạm
    const btnAddStudent = document.getElementById('btn-add-student');
    const btnAddViolation = document.getElementById('btn-add-violation');
    
    if (btnAddStudent) btnAddStudent.style.display = 'none';
    if (btnAddViolation) btnAddViolation.style.display = 'none';
}
const firebaseConfig = {
    apiKey: "AIzaSyAA-sTBGwq2GMysZVkuxtbgJoBcGdhMdfI",
    authDomain: "hoctap-e539a.firebaseapp.com",
    databaseURL: "https://hoctap-e539a-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "hoctap-e539a",
    storageBucket: "hoctap-e539a.firebasestorage.app",
    messagingSenderId: "1068368079200",
    appId: "1:1068368079200:web:d788c031458597b4865605",
    measurementId: "G-RSZT621V6T"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let studentsList = [];
let violationsList = [];

// Xử lý mở/đóng Modal Thêm Học Sinh
const studentModal = document.getElementById('student-modal');
document.getElementById('btn-add-student').addEventListener('click', () => {
    studentModal.classList.remove('hidden');
    studentModal.classList.add('flex');
});

const closeStudentModalFunc = () => {
    studentModal.classList.remove('flex');
    studentModal.classList.add('hidden');
};
document.getElementById('close-student-modal').addEventListener('click', closeStudentModalFunc);
document.getElementById('cancel-student-modal').addEventListener('click', closeStudentModalFunc);

// Xử lý mở/đóng Modal Vi Phạm
const violationModal = document.getElementById('violation-modal');
document.getElementById('btn-add-violation').addEventListener('click', () => {
    const select = document.getElementById('v-student');
    select.innerHTML = studentsList.length === 0 ? '<option>Chưa có học sinh nào</option>' : studentsList.map(s => `<option value="${s.id}">${s.code} - ${s.name} (Tổ ${s.org})</option>`).join('');
    violationModal.classList.remove('hidden');
    violationModal.classList.add('flex');
});

const closeViolationModalFunc = () => {
    violationModal.classList.remove('flex');
    violationModal.classList.add('hidden');
};
document.getElementById('close-violation-modal').addEventListener('click', closeViolationModalFunc);
document.getElementById('cancel-violation-modal').addEventListener('click', closeViolationModalFunc);

// Tải dữ liệu từ Firestore
async function loadData() {
    try {
        const studentSnapshot = await getDocs(collection(db, "students"));
        studentsList = studentSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        const violationSnapshot = await getDocs(collection(db, "violations"));
        violationsList = violationSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        renderUI();
    } catch (error) {
        console.error("Lỗi tải dữ liệu:", error);
        document.getElementById('db-status').innerHTML = `<span class="text-rose-400">❌ Lỗi Cloud DB</span>`;
    }
}

// Lưu học sinh mới
document.getElementById('save-student-btn').addEventListener('click', async () => {
    const code = document.getElementById('hs-code').value.trim();
    const name = document.getElementById('hs-name').value.trim();
    const org = document.getElementById('hs-org').value;

    if (!code || !name) {
        alert('Vui lòng nhập đầy đủ mã và tên học sinh!');
        return;
    }

    try {
        await addDoc(collection(db, "students"), {
            code, name, org, conductScore: 100, createdAt: new Date().toISOString()
        });
        closeStudentModalFunc();
        document.getElementById('hs-code').value = '';
        document.getElementById('hs-name').value = '';
        loadData();
    } catch (e) {
        alert("Lỗi khi thêm học sinh: " + e.message);
    }
});

// Xóa học sinh
window.deleteStudent = async function(id) {
    if (confirm("Bạn có chắc chắn muốn xóa học sinh này không?")) {
        try {
            await deleteDoc(doc(db, "students", id));
            loadData();
        } catch (e) {
            alert("Lỗi khi xóa: " + e.message);
        }
    }
};

// Lưu lỗi vi phạm
document.getElementById('save-violation-btn').addEventListener('click', async () => {
    const studentId = document.getElementById('v-student').value;
    const reason = document.getElementById('v-reason').value.trim();
    const points = parseInt(document.getElementById('v-points').value) || 0;

    if (!reason) {
        alert('Vui lòng nhập nội dung vi phạm!');
        return;
    }

    const student = studentsList.find(s => s.id === studentId);
    if (!student) return;

    try {
        await addDoc(collection(db, "violations"), {
            studentCode: student.code,
            studentName: student.name,
            reason,
            points,
            date: new Date().toLocaleDateString('vi-VN')
        });

        const newScore = Math.max(0, (student.conductScore ?? 100) - points);
        await updateDoc(doc(db, "students", studentId), { conductScore: newScore });

        closeViolationModalFunc();
        document.getElementById('v-reason').value = '';
        loadData();
    } catch (e) {
        alert("Lỗi khi ghi nhận vi phạm: " + e.message);
    }
});

// Hiển thị giao diện
function renderUI() {
    document.getElementById('total-students').innerText = studentsList.length;
    document.getElementById('stat-count').innerText = studentsList.length;
    document.getElementById('stat-violations').innerText = violationsList.length;

    const avgScore = studentsList.length > 0 ? (studentsList.reduce((acc, s) => acc + (s.conductScore ?? 100), 0) / studentsList.length).toFixed(1) : 100;
    document.getElementById('stat-score').innerText = avgScore + " / 100";

    const tbody = document.getElementById('student-table-body');
    if (studentsList.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-slate-500">Chưa có học sinh nào trong lớp. Bấm "Thêm Học Sinh" để bắt đầu.</td></tr>`;
    } else {
        tbody.innerHTML = studentsList.map(s => `
            <tr class="hover:bg-slate-800/40 transition-colors">
                <td class="p-3.5 font-medium text-indigo-400">${s.code}</td>
                <td class="p-3.5 font-bold text-white">
                    <a href="hs/chitiet.html?id=${s.id}" class="hover:text-indigo-400 transition flex items-center gap-1.5">
                        ${s.name} <span class="text-xs text-indigo-400 font-normal"></span>
                    </a>
                </td>
                <td class="p-3.5 text-slate-300 font-medium">Tổ ${s.org}</td>
                <td class="p-3.5 text-center">
                    <span class="px-3 py-1 rounded-full text-xs font-bold ${(s.conductScore ?? 100) < 80 ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30' : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'}">
                        ${s.conductScore ?? 100} đ
                    </span>
                </td>
                <td class="p-3.5 text-right">
                    <button onclick="deleteStudent('${s.id}')" class="text-slate-500 hover:text-rose-400 text-xs px-2.5 py-1.5 rounded-lg hover:bg-rose-500/10 transition cursor-pointer font-medium">🗑️ Xóa</button>
                </td>
            </tr>
        `).join('');
    }

    const vList = document.getElementById('violation-list');
    if (violationsList.length === 0) {
        vList.innerHTML = `<p class="text-xs text-slate-500 text-center py-12">Chưa có lỗi vi phạm nào được ghi nhận.</p>`;
    } else {
        vList.innerHTML = violationsList.slice().reverse().map(v => `
            <div class="bg-slate-900/80 border border-slate-800/80 p-3.5 rounded-2xl text-xs space-y-1.5 shadow-sm">
                <div class="flex justify-between font-bold text-white">
                    <span>${v.studentName} <span class="text-slate-400 font-normal">(${v.studentCode})</span></span>
                    <span class="text-rose-400 font-extrabold">-${v.points}đ</span>
                </div>
                <p class="text-slate-300 font-medium">${v.reason}</p>
                <p class="text-[10px] text-slate-500 text-right">${v.date}</p>
            </div>
        `).join('');
    }
}

document.getElementById('search-input').addEventListener('keyup', (e) => {
    const keyword = e.target.value.toLowerCase();
    const rows = document.querySelectorAll('#student-table-body tr');
    rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(keyword) ? '' : 'none';
    });
});

loadData();