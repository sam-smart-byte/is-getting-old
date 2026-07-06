const SUPABASE_URL = 'https://aezrbjlbkismqzmqwate.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_kkygecd_nGChch3sAeGUlA_zXFPMMks';

// Initialize Supabase
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const feedContainer = document.getElementById('feed');
const messageInput = document.getElementById('messageInput');
const imageInput = document.getElementById('imageInput');
const fileNameDisplay = document.getElementById('fileName');
const postBtn = document.getElementById('postBtn');

// Update file name display when an image is selected
imageInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        fileNameDisplay.textContent = e.target.files[0].name;
    } else {
        fileNameDisplay.textContent = 'No file selected';
    }
});

// Format date securely
function formatDate(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString();
}

// Fetch posts from database
async function loadPosts() {
    feedContainer.innerHTML = '<p style="color:#0a0">Fetching transmissions...</p>';
    
    try {
        const { data, error } = await supabase
            .from('messages')
            .select('*')
            .order('created_at', { ascending: false });
            
        if (error) throw error;
        
        feedContainer.innerHTML = '';
        
        if (data.length === 0) {
            feedContainer.innerHTML = '<p style="color:#0a0">No transmissions found. The channel is clear.</p>';
            return;
        }
        
        data.forEach(post => {
            const postElement = document.createElement('div');
            postElement.className = 'post-modern';
            
            let html = `<div class="post-time">[${formatDate(post.created_at)}]</div>`;
            if (post.text_content) {
                // Escape HTML to prevent XSS
                const safeText = post.text_content.replace(/</g, "&lt;").replace(/>/g, "&gt;");
                html += `<div class="post-text">${safeText}</div>`;
            }
            if (post.image_url) {
                html += `<img src="${post.image_url}" class="post-image" alt="Classified Image">`;
            }
            
            postElement.innerHTML = html;
            feedContainer.appendChild(postElement);
        });
        
    } catch (err) {
        console.error("Error fetching posts:", err);
        feedContainer.innerHTML = '<p style="color:#f00">Error retrieving data. Check connection.</p>';
    }
}

// Upload image if selected and then save post to database
async function transmitData() {
    const text = messageInput.value.trim();
    const file = imageInput.files[0];
    
    if (!text && !file) {
        alert("Cannot transmit empty message.");
        return;
    }
    
    postBtn.disabled = true;
    postBtn.textContent = "TRANSMITTING...";
    
    try {
        let imageUrl = null;
        
        // 1. Upload file to Supabase Storage if present
        if (file) {
            // Generate unique filename
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
            const filePath = `uploads/${fileName}`;
            
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('images')
                .upload(filePath, file);
                
            if (uploadError) throw uploadError;
            
            // Get public URL
            const { data: urlData } = supabase.storage
                .from('images')
                .getPublicUrl(filePath);
                
            imageUrl = urlData.publicUrl;
        }
        
        // 2. Insert row into Database
        const { error: insertError } = await supabase
            .from('messages')
            .insert([
                { text_content: text, image_url: imageUrl }
            ]);
            
        if (insertError) throw insertError;
        
        // 3. Reset UI and reload
        messageInput.value = '';
        imageInput.value = '';
        fileNameDisplay.textContent = 'No file selected';
        
        loadPosts();
        
    } catch (err) {
        console.error("Transmission failed:", err);
        alert("Transmission failed: " + err.message);
    } finally {
        postBtn.disabled = false;
        postBtn.textContent = "TRANSMIT";
    }
}

postBtn.addEventListener('click', transmitData);

// Initial load
loadPosts();
