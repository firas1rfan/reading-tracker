const listDiv = document.getElementById('list');
const msg     = document.getElementById('msg');
const filter  = document.getElementById('filter');
const sortSel = document.getElementById('sort');

let cache = [];

function row(b) {
  return `
    <div class="book">
      <div>
        <div class="title">${b.title}</div>
        <div class="meta">
          <span>Author: ${b.author}</span> •
          <span>Year: ${b.year ?? '—'}</span> •
          <span>E-book: ${b.ebook ? 'Available' : 'Not available'}</span> •
          <span>Status: ${b.isRead ? 'Read' : 'Not read'}</span>
        </div>
        <textarea data-id="${b.id}" class="summary" placeholder="Write a short summary...">${b.summary || ''}</textarea>
      </div>
      <div class="actions">
        <button class="btn" data-action="toggle" data-id="${b.id}">${b.isRead ? 'Mark Unread' : 'Mark Read'}</button>
        <button class="btn" data-action="save" data-id="${b.id}">Save Summary</button>
        <button class="btn danger" data-action="delete" data-id="${b.id}">Delete</button>
      </div>
    </div>
  `;
}

function applyFilterSort(list) {
  let arr = [...list];
  if (filter.value === 'read')   arr = arr.filter(b => b.isRead);
  if (filter.value === 'unread') arr = arr.filter(b => !b.isRead);

  const by = sortSel.value;
  arr.sort((a, b) => {
    if (by === 'title' || by === 'author') return String(a[by]).localeCompare(String(b[by]));
    if (by === 'year') return (a.year || 0) - (b.year || 0);
    if (by === 'updated') return (b.updatedAt || 0) - (a.updatedAt || 0);
    return 0;
  });
  return arr;
}

async function load() {
  cache = await window.readingAPI.getList();
  const view = applyFilterSort(cache);
  if (!view.length) {
    listDiv.innerHTML = '';
    msg.textContent = 'Your reading list is empty.';
    return;
  }
  msg.textContent = `${view.length} item(s)`;
  listDiv.innerHTML = view.map(row).join('');
}

listDiv.addEventListener('click', async (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const id = btn.dataset.id, action = btn.dataset.action;

  if (action === 'toggle') {
    const current = cache.find(x => x.id === id);
    await window.readingAPI.updateBook(id, { isRead: !current.isRead });
    msg.textContent = current.isRead ? 'Marked as unread.' : 'Marked as read ✓';
    await load();
  }
  if (action === 'save') {
    const ta = document.querySelector(`textarea[data-id="${id}"]`);
    await window.readingAPI.updateBook(id, { summary: ta.value });
    msg.textContent = 'Summary saved ✓';
    await load();
  }
  if (action === 'delete') {
    await window.readingAPI.deleteBook(id);
    msg.textContent = 'Deleted ✓';
    await load();
  }
});

filter.addEventListener('change', load);
sortSel.addEventListener('change', load);
load();
