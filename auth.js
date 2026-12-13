document.addEventListener("DOMContentLoaded", function () {
    const USERS_KEY = "kingOfToyUsers";
    const CURRENT_USER_KEY = "kingOfToyCurrentUser";

    function getUsers() {
        return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    }

    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    function getCurrentUser() {
        return JSON.parse(localStorage.getItem(CURRENT_USER_KEY)) || null;
    }

    function setCurrentUser(user) {
        if (user) {
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
        } else {
            localStorage.removeItem(CURRENT_USER_KEY);
        }
    }

    function updateHeaderAuth() {
        const authLinks = document.querySelector(".auth-links");
        if (!authLinks) return;

        const user = getCurrentUser();
        if (user) {
            authLinks.innerHTML = `
                <span>Xin chào, <strong>${user.fullname}</strong></span>
                <span>|</span>
                <a href="#" id="logoutBtn">Đăng xuất</a>
            `;
            const logoutBtn = document.getElementById("logoutBtn");
            if (logoutBtn) {
                logoutBtn.addEventListener("click", function (e) {
                    e.preventDefault();
                    setCurrentUser(null);
                    window.location.reload();
                });
            }
        }
    }

    const registerForm = document.getElementById("registerForm");
    if (registerForm) {
        registerForm.addEventListener("submit", function (e) {
            e.preventDefault();
            const fullname = document.getElementById("regFullname").value.trim();
            const phone = document.getElementById("regPhone").value.trim();
            const email = document.getElementById("regEmail").value.trim().toLowerCase();
            const address = document.getElementById("regAddress").value.trim();
            const password = document.getElementById("regPassword").value;
            const confirmPassword = document.getElementById("regConfirmPassword").value;
            const noticeEl = document.getElementById("authNotice");

            if (!fullname || !phone || !email || !password) {
                noticeEl.className = "auth-notice error";
                noticeEl.textContent = "Vui lòng điền đầy đủ thông tin bắt buộc!";
                return;
            }

            if (password.length < 6) {
                noticeEl.className = "auth-notice error";
                noticeEl.textContent = "Mật khẩu phải có ít nhất 6 ký tự!";
                return;
            }

            if (password !== confirmPassword) {
                noticeEl.className = "auth-notice error";
                noticeEl.textContent = "Mật khẩu xác nhận không khớp!";
                return;
            }

            const users = getUsers();
            if (users.some(u => u.email === email)) {
                noticeEl.className = "auth-notice error";
                noticeEl.textContent = "Email này đã được đăng ký!";
                return;
            }

            const newUser = { fullname, phone, email, address, password };
            users.push(newUser);
            saveUsers(users);
            setCurrentUser(newUser);

            noticeEl.className = "auth-notice success";
            noticeEl.textContent = "Đăng ký thành công! Đang chuyển về trang chủ...";
            setTimeout(() => {
                window.location.href = "LEGO.HTML";
            }, 1200);
        });
    }

    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();
            const email = document.getElementById("loginEmail").value.trim().toLowerCase();
            const password = document.getElementById("loginPassword").value;
            const noticeEl = document.getElementById("authNotice");

            const users = getUsers();
            const matchedUser = users.find(u => u.email === email && u.password === password);

            if (!matchedUser) {
                noticeEl.className = "auth-notice error";
                noticeEl.textContent = "Email hoặc mật khẩu không chính xác!";
                return;
            }

            setCurrentUser(matchedUser);
            noticeEl.className = "auth-notice success";
            noticeEl.textContent = "Đăng nhập thành công! Đang chuyển hướng...";
            setTimeout(() => {
                window.location.href = "LEGO.HTML";
            }, 1000);
        });
    }

    updateHeaderAuth();
});