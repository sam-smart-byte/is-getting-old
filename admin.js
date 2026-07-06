const SUPABASE_URL = 'https://aezrbjlbkismqzmqwate.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_kkygecd_nGChch3sAeGUlA_zXFPMMks';

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const adminModal = document.getElementById('adminModalOverlay');
const adminPasswordInput = document.getElementById('adminPasswordInput');
const adminSubmitBtn = document.getElementById('adminSubmitBtn');
const adminErrorMsg = document.getElementById('adminErrorMsg');
const adminDashboard = document.getElementById('adminDashboard');
const feedContainer = document.getElementById('feed');

// Set a simple password for the admin panel
const ADMIN_PASSWORD = "admin";

// Login Logic
adminSubmitBtn.addEventListener('click', () => {
    if (adminPasswordInput.value === ADMIN_PASSWORD) {
        adminModal.style.opacity = '0';
        adminModal.style.pointerEvents = 'none';
        setTimeout(() => {
            adminDashboard.style.display = 'block';
            loadAdminPosts();
        }, 300);
    } else {
        adminErrorMsg.textContent = "INVALID DIRECTOR CLEARANCE.";
        adminPasswordInput.value = '';
    }
});

function formatDate(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString();
}

async function loadAdminPosts() {
    feedContainer.innerHTML = '<p style="color:#ff4d4d">Accessing secure database...</p>';
    
    try {
        const { data, error } = await supabaseClient
            .from('messages')
            .select('*')
            .order('created_at', { ascending: false });
            
        if (error) throw error;
        
        feedContainer.innerHTML = '';
        
        if (data.length === 0) {
            feedContainer.innerHTML = '<p style="color:#ff4d4d">No transmissions found in the database.</p>';
            return;
        }
        
        data.forEach(post => {
            const postElement = document.createElement('div');
            postElement.className = 'post-modern';
            
            let html = `<div class="post-time">[${formatDate(post.created_at)}]</div>`;
            if (post.text_content) {
                const safeText = post.text_content.replace(/</g, "&lt;").replace(/>/g, "&gt;");
                html += `<div class="post-text">${safeText}</div>`;
            }
            if (post.image_url) {
                html += `<img src="${post.image_url}" class="post-image" alt="Classified Image">`;
            }
            
            // Delete button
            html += `<button class="delete-btn-modern" onclick="deletePost('${post.id}', '${post.image_url || ''}')">PURGE DATA</button>`;
            
            postElement.innerHTML = html;
            feedContainer.appendChild(postElement);
        });
        
    } catch (err) {
        console.error("Database access error:", err);
        feedContainer.innerHTML = '<p style="color:#ff4d4d">Error retrieving data.</p>';
    }
}

window.deletePost = async function(id, imageUrl) {
    if (!confirm("Are you sure you want to permanently purge this transmission?")) return;
    
    try {
        // 1. Delete from database
        const { error: dbError } = await supabaseClient
            .from('messages')
            .delete()
            .eq('id', id);
            
        if (dbError) throw dbError;
        
        // 2. If it had an image, delete it from storage
        if (imageUrl) {
            // Extract file path from public URL
            // The URL format is roughly: https://[URL]/storage/v1/object/public/images/uploads/filename.ext
            const urlParts = imageUrl.split('/images/');
            if (urlParts.length === 2) {
                const filePath = urlParts[1];
                await supabaseClient.storage.from('images').remove([filePath]);
            }
        }
        
        // Reload to show updated feed
        loadAdminPosts();
        
    } catch (err) {
        console.error("Purge failed:", err);
        alert("Purge failed: " + err.message);
    }
}
