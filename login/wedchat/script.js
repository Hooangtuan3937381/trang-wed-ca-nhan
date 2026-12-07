// =========================================================================
// DÁN LINK FIREBASE DATABASE CỦA BẠN VÀO ĐÂY:
// =========================================================================
const DATABASE_URL = "https://wedchat-b0c19-default-rtdb.asia-southeast1.firebasedatabase.app/";

let db = null;
let isRegisterMode = false;
let currentUser = null;
let currentRoom = 'global';
let usersCache = {};
let messagesCache = [];
let postsCache = [];

const statusBadge = document.getElementById('db-badge');

if (DATABASE_URL.includes("TEN-DU-AN-CUA-BAN")) {
  statusBadge.innerText = "⚠️ Chưa dán link Firebase";
  statusBadge.style.color = "#fa383e";
} else {
  firebase.initializeApp({ databaseURL: DATABASE_URL });
  db = firebase.database();

  db.ref('.info/connected').on('value', (snap) => {
    statusBadge.innerText = snap.val() === true ? "🟢 Đã kết nối mạng xã hội" : "🟡 Đang kết nối...";
    statusBadge.style.color = snap.val() === true ? "#31a24c" : "#f7b125";
  });

  // Lắng nghe dữ liệu thời gian thực
  db.ref('users').on('value', (s) => { usersCache = s.val() || {}; renderSidebar(); });
  db.ref('messages').on('value', (s) => {
    const data = s.val() || {};
    messagesCache = Object.keys(data).map(key => ({ id: key, ...data[key] }));
    renderMessages();
  });
  db.ref('posts').on('value', (s) => {
    const data = s.val() || {};
    postsCache = Object.keys(data).map(key => ({ id: key, ...data[key] })).reverse();
    renderPosts();
  });
}

// --- QUẢN LÝ TAB (BẢNG TIN & CHAT) ---
function switchTab(tabName) {
  document.getElementById('tab-feed').classList.toggle('hidden', tabName !== 'feed');
  document.getElementById('tab-chat').classList.toggle('hidden', tabName !== 'chat');
  document.querySelectorAll('.menu-btn').forEach((btn, idx) => {
    btn.classList.toggle('active', (tabName === 'feed' && idx === 0) || (tabName === 'chat' && idx === 1));
  });
}

// --- ĐĂNG KÝ & ĐĂNG NHẬP ---
function toggleAuthMode() {
  isRegisterMode = !isRegisterMode;
  document.getElementById('auth-title').innerText = isRegisterMode ? 'Đăng Ký Tài Khoản' : 'Đăng Nhập Mạng Xã Hội';
  document.getElementById('auth-btn').innerText = isRegisterMode ? 'Tạo Tài Khoản' : 'Đăng Nhập';
  document.getElementById('switch-label').innerText = isRegisterMode ? 'Đã có tài khoản?' : 'Chưa có tài khoản?';
  document.getElementById('display-name').classList.toggle('hidden', !isRegisterMode);
  document.getElementById('auth-error').innerText = '';
}

async function handleAuth() {
  const errorEl = document.getElementById('auth-error');
  if (!db) { errorEl.innerText = 'Chưa cấu hình link Database!'; return; }

  const username = document.getElementById('username').value.trim().toLowerCase();
  const password = document.getElementById('password').value.trim();
  const displayName = document.getElementById('display-name').value.trim();

  if (!username || !password) { errorEl.innerText = 'Vui lòng nhập đầy đủ thông tin!'; return; }

  try {
    const userRef = db.ref('users/' + username);
    const snap = await userRef.get();
    const existing = snap.val();

    if (isRegisterMode) {
      if (existing) { errorEl.innerText = 'Tên tài khoản đã tồn tại!'; return; }
      const newUser = { username, password, displayName: displayName || username };
      await userRef.set(newUser);
      loginSuccess(newUser);
    } else {
      if (!existing || existing.password !== password) { errorEl.innerText = 'Sai tài khoản hoặc mật khẩu!'; return; }
      loginSuccess(existing);
    }
  } catch (e) { errorEl.innerText = 'Lỗi kết nối cơ sở dữ liệu!'; }
}

function loginSuccess(user) {
  currentUser = user;
  document.getElementById('auth-screen').classList.add('hidden');
  document.getElementById('main-screen').classList.remove('hidden');
  document.getElementById('current-user-label').innerText = `👤 ${user.displayName}`;
}

function logout() {
  currentUser = null;
  document.getElementById('main-screen').classList.add('hidden');
  document.getElementById('auth-screen').classList.remove('hidden');
}

// --- TÍNH NĂNG BẢNG TIN (NEWSFEED) ---
function createPost() {
  const input = document.getElementById('post-input');
  const text = input.value.trim();
  if (!text || !currentUser) return;

  db.ref('posts').push({
    author: currentUser.displayName,
    username: currentUser.username,
    text: text,
    time: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
    likes: {}
  });

  input.value = '';
}

function toggleLike(postId) {
  if (!currentUser) return;
  const likeRef = db.ref(`posts/${postId}/likes/${currentUser.username}`);
  likeRef.get().then(snap => {
    if (snap.exists()) {
      likeRef.remove(); // Bỏ thích nếu đã thích rồi
    } else {
      likeRef.set(true); // Thả thích
    }
  });
}

function renderPosts() {
  const container = document.getElementById('posts-container');
  container.innerHTML = postsCache.map(p => {
    const likesCount = p.likes ? Object.keys(p.likes).length : 0;
    const isLiked = currentUser && p.likes && p.likes[currentUser.username];
    return `
      <div class="post-card">
        <div class="post-header">
          <span>👤 ${p.author}</span>
          <span class="post-time">${p.time}</span>
        </div>
        <div class="post-body">${p.text}</div>
        <div class="post-actions">
          <button class="like-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike('${p.id}')">
            ❤️ Thích (${likesCount})
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// --- TÍNH NĂNG NHẮN TIN TRỰC TUYẾN ---
function getDirectRoomId(a, b) { return 'dm_' + [a, b].sort().join('_'); }

function selectRoom(roomId, title) {
  currentRoom = roomId;
  document.getElementById('chat-header').innerText = title;
  renderSidebar();
  renderMessages();
}

function renderSidebar() {
  if (!currentUser) return;
  const listEl = document.getElementById('user-list');
  const otherUsers = Object.values(usersCache).filter(u => u.username !== currentUser.username);

  let html = `<li class="${currentRoom === 'global' ? 'active' : ''}" onclick="selectRoom('global', '🌐 Phòng Chat Chung')">🌐 Phòng Chat Chung</li>`;
  otherUsers.forEach(u => {
    const dmId = getDirectRoomId(currentUser.username, u.username);
    html += `<li class="${currentRoom === dmId ? 'active' : ''}" onclick="selectRoom('${dmId}', '💬 Chat với ${u.displayName}')">👤 ${u.displayName}</li>`;
  });
  listEl.innerHTML = html;
}

function sendMessage(e) {
  e.preventDefault();
  const input = document.getElementById('msg-input');
  const text = input.value.trim();
  if (!text || !currentUser) return;

  db.ref('messages').push({
    roomId: currentRoom,
    sender: currentUser.username,
    senderName: currentUser.displayName,
    text: text,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });

  input.value = '';
}

function renderMessages() {
  if (!currentUser) return;
  const box = document.getElementById('message-box');
  const roomMsgs = messagesCache.filter(m => m.roomId === currentRoom);

  box.innerHTML = roomMsgs.map(m => {
    const isMe = m.sender === currentUser.username;
    return `
      <div class="msg ${isMe ? 'me' : 'other'}">
        <div class="sender">${isMe ? 'Bạn' : m.senderName} • ${m.time}</div>
        <div>${m.text}</div>
      </div>
    `;
  }).join('');

  box.scrollTop = box.scrollHeight;
}