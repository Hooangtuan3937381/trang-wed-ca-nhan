        function switchTab(tabId) {
            // Ẩn tất cả tab
            document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
            // Hiện tab được chọn
            document.getElementById('tab-' + tabId).classList.remove('hidden');

            // Cập nhật style nút điều hướng
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.classList.remove('bg-blue-600', 'text-white', 'shadow');
                btn.classList.add('text-slate-300', 'hover:bg-slate-700/60');
            });
            const activeBtn = document.getElementById('nav-' + tabId);
            activeBtn.classList.remove('text-slate-300', 'hover:bg-slate-700/60');
            activeBtn.classList.add('bg-blue-600', 'text-white', 'shadow');

            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        // Lưu ghi chú nhóm vào localStorage
        function saveGroupNotes() {
            const groupName = document.getElementById('groupNameInput').value;
            const notes = document.getElementById('groupNotesArea').value;
            const t1 = document.getElementById('task1').checked;
            const t2 = document.getElementById('task2').checked;
            const t3 = document.getElementById('task3').checked;

            const data = { groupName, notes, tasks: { t1, t2, t3 } };
            localStorage.setItem('physics_project_data', JSON.stringify(data));

            const status = document.getElementById('saveStatus');
            status.classList.remove('hidden');
            setTimeout(() => status.classList.add('hidden'), 3000);
        }

        // Khôi phục dữ liệu khi tải trang
        window.addEventListener('DOMContentLoaded', () => {
            const saved = localStorage.getItem('physics_project_data');
            if (saved) {
                try {
                    const data = JSON.parse(saved);
                    if (data.groupName) {
                        document.getElementById('groupNameInput').value = data.groupName;
                        document.getElementById('subGroupName').value = data.groupName;
                    }
                    if (data.notes) document.getElementById('groupNotesArea').value = data.notes;
                    if (data.tasks) {
                        document.getElementById('task1').checked = data.tasks.t1;
                        document.getElementById('task2').checked = data.tasks.t2;
                        document.getElementById('task3').checked = data.tasks.t3;
                    }
                } catch(e) {}
            }
        });

        // Chấm điểm trắc nghiệm
        function submitQuiz() {
            const q1 = document.querySelector('input[name="q1"]:checked');
            const q2 = document.querySelector('input[name="q2"]:checked');
            const q3 = document.querySelector('input[name="q3"]:checked');

            if (!q1 || !q2 || !q3) {
                alert('Vui lòng trả lời tất cả các câu hỏi trước khi nộp bài!');
                return;
            }

            let score = 0;
            if (q1.value === 'B') score++;
            if (q2.value === 'C') score++;
            if (q3.value === 'B') score++;

            document.getElementById('scoreVal').textContent = score;
            document.getElementById('quizScoreBadge').classList.remove('hidden');
            alert(`Bạn đã đạt ${score}/3 câu trả lời đúng!`);
        }

        // Nộp báo cáo dự án
        function submitProjectReport() {
            const name = document.getElementById('subGroupName').value;
            const link = document.getElementById('subLink').value;
            const content = document.getElementById('subContent').value;

            if (!name || !link) {
                alert('Vui lòng nhập tên nhóm và đường dẫn tài liệu báo cáo!');
                return;
            }

            document.getElementById('submitSuccessMsg').classList.remove('hidden');
            setTimeout(() => {
                document.getElementById('submitSuccessMsg').classList.add('hidden');
            }, 5000);
        }