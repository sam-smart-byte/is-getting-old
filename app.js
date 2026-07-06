const SUPABASE_URL = 'https://aezrbjlbkismqzmqwate.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_kkygecd_nGChch3sAeGUlA_zXFPMMks';

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const messageInput = document.getElementById('messageInput');
const imageInput = document.getElementById('imageInput');
const fileNameDisplay = document.getElementById('fileName');
const postBtn = document.getElementById('postBtn');

let slideshowEl = document.getElementById('backgroundSlideshow');
let slideTextEl = document.getElementById('slideText');
let slideTimeEl = document.getElementById('slideTime');

let posts = [];
let currentSlideIndex = 0;
let slideshowInterval = null;

// Update file name display when an image is selected
imageInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        fileNameDisplay.textContent = e.target.files[0].name.substring(0, 15) + '...';
    } else {
        fileNameDisplay.textContent = 'No file';
    }
});

function formatDate(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString();
}

function showSlide(index) {
    if (posts.length === 0) return;
    const post = posts[index];
    
    // Trigger animation re-flow
    const slideContent = document.querySelector('.slide-content');
    slideContent.style.animation = 'none';
    void slideContent.offsetHeight; // trigger reflow
    slideContent.style.animation = 'fadeIn 1s ease-in-out';
    
    // Set Background Image
    if (post.image_url) {
        slideshowEl.style.backgroundImage = `url('${post.image_url}')`;
    } else {
        slideshowEl.style.backgroundImage = 'none';
    }
    
    // Set Text
    if (post.text_content) {
        slideTextEl.textContent = post.text_content;
    } else {
        slideTextEl.textContent = '';
    }
    
    // Set Time
    slideTimeEl.textContent = `[ ${formatDate(post.created_at)} ]`;
}

function startSlideshow() {
    if (slideshowInterval) clearInterval(slideshowInterval);
    currentSlideIndex = 0;
    
    if (posts.length > 0) {
        showSlide(currentSlideIndex);
        if (posts.length > 1) {
            slideshowInterval = setInterval(() => {
                currentSlideIndex = (currentSlideIndex + 1) % posts.length;
                showSlide(currentSlideIndex);
            }, 6000); // 6 seconds per slide
        }
    }
}

// Fetch posts from database
async function loadPosts() {
    try {
        const { data, error } = await supabaseClient
            .from('messages')
            .select('*')
            .order('created_at', { ascending: false });
            
        if (error) throw error;
        
        posts = data;
        
        if (posts.length === 0) {
            slideTextEl.textContent = 'No transmissions found.';
            slideTimeEl.textContent = '';
            slideshowEl.style.backgroundImage = 'none';
            return;
        }
        
        startSlideshow();
        
    } catch (err) {
        console.error("Error fetching posts:", err);
        slideTextEl.textContent = 'Error retrieving data.';
        slideTimeEl.textContent = '';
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
    postBtn.textContent = "SENDING...";
    
    try {
        let imageUrl = null;
        
        // 1. Upload file to Supabase Storage if present
        if (file) {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
            const filePath = `uploads/${fileName}`;
            
            const { data: uploadData, error: uploadError } = await supabaseClient.storage
                .from('images')
                .upload(filePath, file);
                
            if (uploadError) throw uploadError;
            
            const { data: urlData } = supabaseClient.storage
                .from('images')
                .getPublicUrl(filePath);
                
            imageUrl = urlData.publicUrl;
        }
        
        // 2. Insert row into Database
        const { error: insertError } = await supabaseClient
            .from('messages')
            .insert([
                { text_content: text, image_url: imageUrl }
            ]);
            
        if (insertError) throw insertError;
        
        // 3. Reset UI and reload
        messageInput.value = '';
        imageInput.value = '';
        fileNameDisplay.textContent = 'No file';
        
        loadPosts();
        
    } catch (err) {
        console.error("Transmission failed:", err);
        alert("Transmission failed: " + err.message);
    } finally {
        postBtn.disabled = false;
        postBtn.textContent = "SEND";
    }
}

postBtn.addEventListener('click', transmitData);

// Initialize reference to DOM elements after the document is ready
let slideshowEl, slideTextEl, slideTimeEl;

document.addEventListener('DOMContentLoaded', () => {
    // Elements are now guaranteed to exist
    slideshowEl = document.getElementById('backgroundSlideshow');
    slideTextEl = document.getElementById('slideText');
    slideTimeEl = document.getElementById('slideTime');

    // Initial load of posts after DOM is ready
    loadPosts();
});

// Removed the direct loadPosts() call at the end of the file
