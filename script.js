const accessBtn = document.getElementById('accessBtn');
const overlay = document.getElementById('modalOverlay');
const submitBtn = document.getElementById('submitBtn');
const passwordInput = document.getElementById('passwordInput');
const errorMsg = document.getElementById('errorMsg');

// The secret password for demonstration purposes
const SECRET_PASSWORD = "password";

accessBtn.addEventListener('click', () => {
    overlay.classList.add('active');
    passwordInput.value = ''; // clear previous inputs
    passwordInput.focus();
    errorMsg.textContent = '';
});

// Close modal when clicking outside
overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
        overlay.classList.remove('active');
    }
});

function verifyPassword() {
    if (passwordInput.value === SECRET_PASSWORD) {
        errorMsg.style.color = '#00ff00';
        errorMsg.textContent = 'Access Granted. Redirecting...';
        
        // Disable inputs
        passwordInput.disabled = true;
        submitBtn.disabled = true;
        
        setTimeout(() => {
            window.location.href = 'secret_page.html';
        }, 1200);
    } else {
        errorMsg.style.color = '#ff4d4d';
        errorMsg.textContent = 'ACCESS DENIED. INVALID CLEARANCE.';
        passwordInput.value = '';
        passwordInput.focus();
        
        // Shake effect on modal
        const modal = document.querySelector('.modal');
        modal.animate([
            { transform: 'translate(10px, 0) scale(1)' },
            { transform: 'translate(-10px, 0) scale(1)' },
            { transform: 'translate(10px, 0) scale(1)' },
            { transform: 'translate(-10px, 0) scale(1)' },
            { transform: 'translate(0, 0) scale(1)' }
        ], { duration: 400, easing: 'ease-in-out' });
    }
}

submitBtn.addEventListener('click', verifyPassword);

passwordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        verifyPassword();
    }
});
