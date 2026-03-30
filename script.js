
  // ── DATA STORE ──
  let posts = JSON.parse(localStorage.getItem('portfolio_posts') || '[]');
  let comments = JSON.parse(localStorage.getItem('portfolio_comments') || '[]');
  let visitors = JSON.parse(localStorage.getItem('portfolio_visitors') || '[]');
  let currentPostId = null;
  const CATEGORIES = ['Technology','Lifestyle','Travel','Business','Creative','Personal'];
  let activeCategory = null;

  document.getElementById('year').textContent = new Date().getFullYear();
  document.getElementById('year2').textContent = new Date().getFullYear();

  function save() {
    localStorage.setItem('portfolio_posts', JSON.stringify(posts));
    localStorage.setItem('portfolio_comments', JSON.stringify(comments));
    localStorage.setItem('portfolio_visitors', JSON.stringify(visitors));
  }

  // ── GATE ──
  function enterPortfolio() {
    const name = document.getElementById('gate-name').value.trim();
    const email = document.getElementById('gate-email').value.trim();
    if (!name || !email) { alert('Please fill in both fields.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { alert('Please enter a valid email.'); return; }
    const visitor = { id: Date.now(), name, email, date: new Date().toISOString() };
    visitors.push(visitor);
    save();
    localStorage.setItem('portfolio_session', JSON.stringify({ name, email }));
    document.getElementById('nav-welcome').textContent = 'Welcome, ' + name;
    showPortfolio();
  }

  function leavePortfolio() {
    localStorage.removeItem('portfolio_session');
    document.getElementById('gate').style.display = 'flex';
    document.getElementById('portfolio').style.display = 'none';
    document.getElementById('post-detail').style.display = 'none';
    document.getElementById('gate-name').value = '';
    document.getElementById('gate-email').value = '';
  }

  // ── ROUTING ──
  function showPortfolio() {
    document.getElementById('gate').style.display = 'none';
    document.getElementById('portfolio').style.display = 'block';
    document.getElementById('post-detail').style.display = 'none';
    renderPosts();
  }

  function showPostDetail(id) {
    currentPostId = id;
    const post = posts.find(p => p.id === id);
    if (!post) return;
    document.getElementById('gate').style.display = 'none';
    document.getElementById('portfolio').style.display = 'none';
    document.getElementById('post-detail').style.display = 'block';

    const d = new Date(post.date);
    const dateStr = d.toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' });

    document.getElementById('post-detail-content').innerHTML = `
      ${post.image ? `<img class="post-cover" src="${post.image}" alt="${post.title}"/>` : ''}
      <div class="post-content-wrap">
        ${post.category ? `<span class="post-cat">${post.category}</span>` : ''}
        <h1 class="post-detail-title">${post.title}</h1>
        <div class="post-detail-meta">
          <span>📅 ${dateStr}</span>
          ${post.readingTime ? `<span>⏱ ${post.readingTime} min read</span>` : ''}
        </div>
        <div class="post-detail-body">${post.content}</div>
        ${post.tags ? `<div class="post-tags">${post.tags.split(',').map(t=>`<span class="post-tag">#${t.trim()}</span>`).join('')}</div>` : ''}
      </div>
    `;
    renderComments();
    window.scrollTo(0,0);
  }

  // ── POSTS ──
  function renderPosts() {
    const grid = document.getElementById('posts-grid');
    const cats = document.getElementById('categories');

    // Categories
    const used = [...new Set(posts.filter(p=>p.status==='published' && p.category).map(p=>p.category))];
    cats.innerHTML = `<button class="cat-btn ${!activeCategory?'active':''}" onclick="filterCat(null)">All</button>` +
      used.map(c=>`<button class="cat-btn ${activeCategory===c?'active':''}" onclick="filterCat('${c}')">${c}</button>`).join('');

    const filtered = posts.filter(p => p.status==='published' && (!activeCategory || p.category===activeCategory));

    if (!filtered.length) { grid.innerHTML = '<div class="empty-state">No posts yet.</div>'; return; }

    grid.innerHTML = filtered.map(post => {
      const d = new Date(post.date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
      return `<div class="post-card" onclick="showPostDetail(${post.id})">
        ${post.image ? `<div class="post-img-wrap"><img class="post-img" src="${post.image}" alt="${post.title}"/></div>` : ''}
        <div class="post-body">
          ${post.category ? `<span class="post-cat">${post.category}</span>` : ''}
          <div class="post-title">${post.title}</div>
          ${post.excerpt ? `<div class="post-excerpt">${post.excerpt}</div>` : ''}
          <div class="post-meta"><span>${d}</span>${post.readingTime?`<span>⏱ ${post.readingTime} min</span>`:''}</div>
        </div>
      </div>`;
    }).join('');
  }

  function filterCat(cat) { activeCategory = cat; renderPosts(); }

  // ── COMMENTS ──
  function renderComments() {
    const list = document.getElementById('comments-list');
    const postComments = comments.filter(c => c.postId === currentPostId);
    if (!postComments.length) { list.innerHTML = '<div class="no-comments">Be the first to comment.</div>'; return; }
    list.innerHTML = postComments.map(c => {
      const d = new Date(c.date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
      return `<div class="comment-item">
        <div class="comment-header"><span class="comment-author">${c.name}</span><span class="comment-date">${d}</span></div>
        <div class="comment-text">${c.text}</div>
      </div>`;
    }).join('');
  }

  function submitComment() {
    const name = document.getElementById('c-name').value.trim();
    const text = document.getElementById('c-text').value.trim();
    if (!name || !text) { alert('Please fill in both fields.'); return; }
    comments.push({ id: Date.now(), postId: currentPostId, name, text, date: new Date().toISOString() });
    save();
    document.getElementById('c-name').value = '';
    document.getElementById('c-text').value = '';
    renderComments();
  }

  // ── ADMIN (open console or add ?admin=1 to URL) ──
  // Access via: yoursite.html?admin=1
  const isAdmin = new URLSearchParams(location.search).get('admin') === '1';
  if (isAdmin) {
    showAdminPanel();
  } else {
    const session = localStorage.getItem('portfolio_session');
    if (session) {
      const s = JSON.parse(session);
      document.getElementById('nav-welcome').textContent = 'Welcome, ' + s.name;
      showPortfolio();
    }
  }

  function showAdminPanel() {
    document.getElementById('gate').style.display = 'none';
    document.getElementById('portfolio').style.display = 'none';
    document.getElementById('post-detail').style.display = 'none';
    document.body.innerHTML = buildAdminHTML();
    renderAdminPosts();
    renderAdminVisitors();
    document.getElementById('year-admin').textContent = new Date().getFullYear();
  }

  function buildAdminHTML() {
    return `
    <style>
      .admin-wrap { max-width: 960px; margin: 0 auto; padding: 40px 24px; font-family: 'Inter', sans-serif; }
      .admin-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; }
      .admin-header h1 { font-family: 'Playfair Display', serif; font-weight: 300; font-size: 30px; }
      .admin-tabs { display: flex; gap: 8px; margin-bottom: 28px; }
      .tab-btn { padding: 8px 20px; border-radius: 8px; border: 1px solid #e5e7eb; background: white; cursor: pointer; font-family: 'Inter', sans-serif; font-size: 14px; transition: all 0.2s; }
      .tab-btn.active, .tab-btn:hover { background: #1a1a1a; color: white; border-color: #1a1a1a; }
      .admin-table { width: 100%; border-collapse: collapse; background: white; border-radius: 12px; overflow: hidden; border: 1px solid #e5e7eb; font-size: 14px; }
      .admin-table th { background: #f9fafb; padding: 12px 16px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #6b7280; border-bottom: 1px solid #e5e7eb; }
      .admin-table td { padding: 14px 16px; border-bottom: 1px solid #f3f4f6; color: #374151; }
      .admin-table tr:last-child td { border-bottom: none; }
      .status-pub { background: #d1fae5; color: #065f46; padding: 2px 10px; border-radius: 999px; font-size: 11px; font-weight: 500; }
      .status-draft { background: #f3f4f6; color: #4b5563; padding: 2px 10px; border-radius: 999px; font-size: 11px; font-weight: 500; }
      .btn-sm { padding: 5px 12px; border-radius: 6px; border: 1px solid #e5e7eb; background: white; cursor: pointer; font-size: 12px; font-family: 'Inter', sans-serif; transition: all 0.2s; }
      .btn-sm:hover { background: #f3f4f6; }
      .btn-sm.del:hover { background: #fee2e2; border-color: #fca5a5; color: #dc2626; }
      .btn-new { padding: 10px 20px; background: #1a1a1a; color: white; border: none; border-radius: 10px; font-family: 'Inter', sans-serif; font-size: 14px; cursor: pointer; transition: background 0.2s; }
      .btn-new:hover { background: #000; }
      .form-wrap { background: white; border: 1px solid #e5e7eb; border-radius: 16px; padding: 32px; }
      .form-wrap input, .form-wrap textarea, .form-wrap select { width: 100%; padding: 11px 14px; border: 1px solid #e5e7eb; border-radius: 10px; font-family: 'Inter', sans-serif; font-size: 14px; margin-bottom: 14px; outline: none; transition: border-color 0.2s; }
      .form-wrap input:focus, .form-wrap textarea:focus, .form-wrap select:focus { border-color: #f59e0b; }
      .form-wrap textarea { height: 240px; resize: vertical; }
      .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
      .form-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #6b7280; margin-bottom: 4px; display: block; font-weight: 500; }
      .form-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 8px; }
      .btn-cancel { padding: 10px 20px; background: white; border: 1px solid #e5e7eb; border-radius: 10px; font-family: 'Inter', sans-serif; font-size: 14px; cursor: pointer; }
      .btn-save { padding: 10px 20px; background: #1a1a1a; color: white; border: none; border-radius: 10px; font-family: 'Inter', sans-serif; font-size: 14px; cursor: pointer; }
      .btn-pub { padding: 10px 20px; background: #f59e0b; color: #000; border: none; border-radius: 10px; font-family: 'Inter', sans-serif; font-size: 14px; cursor: pointer; font-weight: 500; }
      #tab-visitors { display: none; }
    </style>
    <div class="admin-wrap">
      <div class="admin-header">
        <h1>Admin Dashboard</h1>
        <a href__="${location.pathname}" style="font-size:13px;color:#9ca3af;text-decoration:none;">← View Portfolio</a>
      </div>
      <div class="admin-tabs">
        <button class="tab-btn active" onclick="switchTab('posts')">📝 Posts</button>
        <button class="tab-btn" onclick="switchTab('visitors')">👥 Visitors</button>
      </div>
      <div id="tab-posts">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
          <span id="posts-count" style="font-size:14px;color:#6b7280"></span>
          <button class="btn-new" onclick="showPostForm()">+ New Post</button>
        </div>
        <div id="admin-posts-table"></div>
      </div>
      <div id="tab-visitors">
        <div id="admin-visitors-table"></div>
      </div>
    </div>
    <span id="year-admin"></span>
    `;
  }

  function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach((b,i) => b.classList.toggle('active', (tab==='posts'&&i===0)||(tab==='visitors'&&i===1)));
    document.getElementById('tab-posts').style.display = tab==='posts'?'block':'none';
    document.getElementById('tab-visitors').style.display = tab==='visitors'?'block':'none';
  }

  function renderAdminPosts() {
    const el = document.getElementById('admin-posts-table');
    const ct = document.getElementById('posts-count');
    if (ct) ct.textContent = posts.length + ' post' + (posts.length!==1?'s':'');
    if (!posts.length) { el.innerHTML = '<p style="text-align:center;padding:40px;color:#9ca3af">No posts yet.</p>'; return; }
    el.innerHTML = `<table class="admin-table"><thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Date</th><th></th></tr></thead><tbody>` +
      posts.map(p => {
        const d = new Date(p.date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
        return `<tr>
          <td><strong>${p.title}</strong></td>
          <td>${p.category||'—'}</td>
          <td><span class="${p.status==='published'?'status-pub':'status-draft'}">${p.status}</span></td>
          <td>${d}</td>
          <td style="white-space:nowrap">
            <button class="btn-sm" onclick="editPost(${p.id})">Edit</button>
            <button class="btn-sm del" onclick="deletePost(${p.id})" style="margin-left:4px">Delete</button>
          </td>
        </tr>`;
      }).join('') + `</tbody></table>`;
  }

  function renderAdminVisitors() {
    const el = document.getElementById('admin-visitors-table');
    if (!el) return;
    if (!visitors.length) { el.innerHTML = '<p style="text-align:center;padding:40px;color:#9ca3af">No visitors yet.</p>'; return; }
    el.innerHTML = `<p style="font-size:14px;color:#6b7280;margin-bottom:16px">${visitors.length} visitor${visitors.length!==1?'s':''} total</p>
      <table class="admin-table"><thead><tr><th>Name</th><th>Email</th><th>Visited</th></tr></thead><tbody>` +
      visitors.map(v => {
        const d = new Date(v.date).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'});
        return `<tr><td><strong>${v.name}</strong></td><td>${v.email}</td><td>${d}</td></tr>`;
      }).join('') + `</tbody></table>`;
  }

  function showPostForm(postId) {
    const post = postId ? posts.find(p=>p.id===postId) : null;
    const el = document.getElementById('tab-posts');
    el.innerHTML = `
      <button class="btn-cancel" onclick="showAdminPanel()" style="margin-bottom:20px">← Back to posts</button>
      <div class="form-wrap">
        <div><label class="form-label">Title</label><input id="f-title" value="${post?.title||''}" placeholder="Post title..."/></div>
        <div><label class="form-label">Excerpt</label><input id="f-excerpt" value="${post?.excerpt||''}" placeholder="Short summary..."/></div>
        <div class="form-row">
          <div><label class="form-label">Category</label>
            <select id="f-cat"><option value="">None</option>${CATEGORIES.map(c=>`<option ${post?.category===c?'selected':''} value="${c}">${c}</option>`).join('')}</select>
          </div>
          <div><label class="form-label">Tags (comma separated)</label><input id="f-tags" value="${post?.tags||''}" placeholder="design, tech..."/></div>
        </div>
        <div>

           <label class="form-label">Upload Image</label>
           <input type="file" id="f-img-file" accept="image/*"/>
        
        </div>
        <div><label class="form-label">Content (HTML supported)</label><textarea id="f-content">${post?.content||''}</textarea></div>
        <div class="form-actions">
          <button class="btn-cancel" onclick="showAdminPanel()">Cancel</button>
      <button class="btn-pub" onclick="handlePublish(${postId||'null'})">Publish</button>

        </div>
      </div>`;
  }



function handlePublish(postId) {
  // Show loading alert
  const result = confirm("Ready to publish this post?");
  if (!result) return;
  
  try {
    savePost(postId, 'published');
  } catch (error) {
    console.error("Publish error:", error);
    alert("❌ Error publishing post. Check the console for details.");
  }
}




function handleSave(id, status) {
  alert("Publishing post..."); // 👈 popup when clicked

  savePost(id, status)
    .then(() => {
      alert("✅ Post published successfully!");
    })
    .catch(err => {
      console.error(err);
      alert("❌ Error saving post");
    });
}



  function editPost(id) { showPostForm(id); }


//========= savepost function========

async function savePost(id, status) {
  const title = document.getElementById('f-title').value.trim();
  if (!title) {
    alert('Title is required.');
    return;
  }

  const content = document.getElementById('f-content').value;
  const words = content.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length;
  const readingTime = Math.max(1, Math.ceil(words / 200));

  const fileInput = document.getElementById('f-img-file');
  let image = "";

  if (fileInput && fileInput.files.length > 0) {
    const file = fileInput.files[0];
    // Compress image before converting to Base64
    image = await compressImage(file);
  } else if (id) {
    const existingPost = posts.find(p => p.id === id);
    image = existingPost?.image || "";
  }

  const postData = {
    title,
    excerpt: document.getElementById('f-excerpt').value.trim(),
    category: document.getElementById('f-cat').value,
    tags: document.getElementById('f-tags').value.trim(),
    image,
    content,
    status,
    readingTime
  };

  if (id) {
    const index = posts.findIndex(p => p.id === id);
    posts[index] = { ...posts[index], ...postData };
  } else {
    posts.unshift({
      id: Date.now(),
      date: new Date().toISOString(),
      ...postData
    });
  }

  save();
  alert(status === 'published' ? "✅ Post Published!" : "💾 Draft Saved!");

  if (status === 'published') {
    window.location.href = window.location.pathname;
  } else {
    showAdminPanel();
  }
}

// NEW: Compress image function
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Resize if too large
        const maxWidth = 800;
        const maxHeight = 600;
        
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Compress quality to 70% (adjust if needed: 0.5 = 50%, 0.8 = 80%)
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
        resolve(compressedBase64);
      };
      img.onerror = () => reject(new Error('Failed to load image'));
    };
    reader.onerror = error => reject(error);
  });
}

// =======END of savepost function========

    
  function deletePost(id) {
    if (!confirm('Delete this post? This cannot be undone.')) return;
    posts = posts.filter(p=>p.id!==id);
    save();
    renderAdminPosts();
  }

// script.js

// Function to dynamically fetch and display images using GitHub's raw content URL
function displayImages(imagePaths) {
    const gallery = document.getElementById('image-gallery');
    gallery.innerHTML = ''; // Clear existing images

    imagePaths.forEach(path => {
        const img = document.createElement('img');
        img.src = `https://raw.githubusercontent.com/owner/repository/branch/${path}`; // Adjust to your owner, repo, and branch
        gallery.appendChild(img);
    });
}

// Example usage: displayImages(['path/to/image1.png', 'path/to/image2.jpg']);

function handleSave(id, status) {
  savePost(id, status).catch(err => {
    console.error(err);
    alert("Something went wrong!");
  });
}

// async function savePost(id, status) {
//   const title = document.getElementById('f-title').value.trim();
//   if (!title) {
//     alert('Title is required.');
//     return;
//   }

//   const content = document.getElementById('f-content').value;

//   const words = content.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length;
//   const readingTime = Math.max(1, Math.ceil(words / 200));

//   const fileInput = document.getElementById('f-img-file');
//   let image = "";

//   // 👉 HANDLE IMAGE UPLOAD
//   if (fileInput.files.length > 0) {
//     image = await getImageBase64(fileInput.files[0]);
//   } else if (id) {
//     const existingPost = posts.find(p => p.id === id);
//     image = existingPost?.image || "";
//   }

//   const postData = {
//     title,
//     excerpt: document.getElementById('f-excerpt').value.trim(),
//     category: document.getElementById('f-cat').value,
//     tags: document.getElementById('f-tags').value.trim(),
//     image,
//     content,
//     status,
//     readingTime
//   };

//   if (id) {
//     const index = posts.findIndex(p => p.id === id);
//     posts[index] = { ...posts[index], ...postData };
//   } else {
//     posts.unshift({
//       id: Date.now(),
//       date: new Date().toISOString(),
//       ...postData
//     });
//   }

//   save();
//   showAdminPanel();
// }

