// Simple client-side posts + comments demo using localStorage

const STORAGE_KEY = 'roundtable_posts_v1';

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function loadPosts() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch (e) {
    console.error('Failed to parse posts', e);
    return [];
  }
}

function savePosts(posts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

function timeLabel(ts) {
  const d = new Date(ts);
  return d.toLocaleString();
}

function renderPosts() {
  const container = document.getElementById('postsContainer');
  container.innerHTML = '';
  const posts = loadPosts().sort((a,b)=>b.ts - a.ts);

  if (posts.length === 0) {
    container.innerHTML = '<p>No posts yet — be the first to share!</p>';
    return;
  }

  posts.forEach(post => {
    const el = document.createElement('article');
    el.className = 'post';
    el.dataset.id = post.id;

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = `Posted ${timeLabel(post.ts)}`;

    const content = document.createElement('div');
    content.className = 'content';
    content.textContent = post.content;

    el.appendChild(meta);
    el.appendChild(content);

    if (post.image) {
      const img = document.createElement('img');
      img.src = post.image;
      img.alt = 'User uploaded image';
      el.appendChild(img);
    }

    // controls
    const controls = document.createElement('div');
    controls.className = 'controls';

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => startEdit(post.id));

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => deletePost(post.id));

    controls.appendChild(editBtn);
    controls.appendChild(delBtn);
    el.appendChild(controls);

    // comments
    const comments = document.createElement('div');
    comments.className = 'comments';

    const commentsList = document.createElement('div');
    commentsList.className = 'comments-list';
    (post.comments || []).forEach(c => {
      const cEl = document.createElement('div');
      cEl.className = 'comment';
      cEl.dataset.cid = c.id;
      cEl.textContent = `${c.text} — ${timeLabel(c.ts)}`;

      const delC = document.createElement('button');
      delC.textContent = 'x';
      delC.style.marginLeft = '8px';
      delC.addEventListener('click', () => deleteComment(post.id, c.id));
      cEl.appendChild(delC);

      commentsList.appendChild(cEl);
    });

    const commentForm = document.createElement('form');
    commentForm.className = 'comment-form';
    commentForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const input = commentForm.querySelector('input');
      const text = input.value.trim();
      if (!text) return;
      addComment(post.id, text);
      input.value = '';
    });

    const commentInput = document.createElement('input');
    commentInput.type = 'text';
    commentInput.placeholder = 'Add a comment';

    const commentBtn = document.createElement('button');
    commentBtn.type = 'submit';
    commentBtn.textContent = 'Comment';

    commentForm.appendChild(commentInput);
    commentForm.appendChild(commentBtn);

    comments.appendChild(commentsList);
    comments.appendChild(commentForm);

    el.appendChild(comments);

    container.appendChild(el);
  });
}

function addPost(content, imageData) {
  const posts = loadPosts();
  posts.push({ id: uid(), content, image: imageData || null, ts: Date.now(), comments: [] });
  savePosts(posts);
  renderPosts();
}

function deletePost(id) {
  if (!confirm('Delete this post?')) return;
  let posts = loadPosts();
  posts = posts.filter(p => p.id !== id);
  savePosts(posts);
  renderPosts();
}

function startEdit(id) {
  const posts = loadPosts();
  const post = posts.find(p => p.id === id);
  if (!post) return;
  const article = document.querySelector(`.post[data-id="${id}"]`);
  const contentEl = article.querySelector('.content');
  // replace content with textarea
  const ta = document.createElement('textarea');
  ta.value = post.content;
  ta.style.width = '100%';
  ta.rows = 4;

  const saveBtn = document.createElement('button');
  saveBtn.textContent = 'Save';
  saveBtn.addEventListener('click', () => {
    const newText = ta.value.trim();
    if (!newText) return alert('Content cannot be empty');
    post.content = newText;
    savePosts(posts);
    renderPosts();
  });

  const cancelBtn = document.createElement('button');
  cancelBtn.textContent = 'Cancel';
  cancelBtn.addEventListener('click', () => renderPosts());

  contentEl.innerHTML = '';
  contentEl.appendChild(ta);
  contentEl.appendChild(saveBtn);
  contentEl.appendChild(cancelBtn);
}

function addComment(postId, text) {
  const posts = loadPosts();
  const post = posts.find(p => p.id === postId);
  if (!post) return;
  post.comments = post.comments || [];
  post.comments.push({ id: uid(), text, ts: Date.now() });
  savePosts(posts);
  renderPosts();
}

function deleteComment(postId, commentId) {
  const posts = loadPosts();
  const post = posts.find(p => p.id === postId);
  if (!post) return;
  post.comments = (post.comments || []).filter(c => c.id !== commentId);
  savePosts(posts);
  renderPosts();
}

function setupForm() {
  const form = document.getElementById('postForm');
  const content = document.getElementById('content');
  const image = document.getElementById('image');
  const clearBtn = document.getElementById('clearBtn');

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const text = content.value.trim();
    if (!text) return alert('Please enter some text');

    const file = image.files && image.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function(e) {
        addPost(text, e.target.result);
        form.reset();
      };
      reader.readAsDataURL(file);
    } else {
      addPost(text, null);
      form.reset();
    }
  });

  clearBtn.addEventListener('click', () => {
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupForm();
  renderPosts();
});
