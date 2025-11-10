const authorInput = document.getElementById('authorInput');
const searchBtn   = document.getElementById('searchBtn');
const resultsDiv  = document.getElementById('results');
const stateDiv    = document.getElementById('state');

function tplBookRow(b) {
  const ebook = b.has_fulltext ? 'Available' : 'Not available';
  const year  = b.first_publish_year ?? '—';
  const eds   = b.edition_count ?? 0;
  const author= b.author_name?.[0] ?? '-';
  return `
    <div class="book">
      <div>
        <div class="title">${b.title}</div>
        <div class="meta">
          <span>Author: ${author}</span> •
          <span>First Published: ${year}</span> •
          <span>Editions: ${eds}</span> •
          <span>E-book: ${ebook}</span>
        </div>
      </div>
      <div class="actions">
        <a class="btn" href="./details.html?title=${encodeURIComponent(b.title)}&author=${encodeURIComponent(author)}&year=${year}&ebook=${b.has_fulltext ? 1 : 0}">Details</a>
      </div>
    </div>
  `;
}

async function search() {
  const author = authorInput.value.trim();
  resultsDiv.innerHTML = '';
  stateDiv.innerHTML = '';

  if (!author) {
    stateDiv.innerHTML = `<div class="alert">Please enter an author name.</div>`;
    return;
  }

  // loading
  stateDiv.innerHTML = `<div class="loading">Loading…</div>`;
  try {
    const url = `https://openlibrary.org/search.json?author=${encodeURIComponent(author)}&limit=25`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Network error');
    const data = await res.json();

    if (!data.docs?.length) {
      stateDiv.innerHTML = `<div class="alert">No results found for <b>${author}</b>.</div>`;
      return;
    }
    stateDiv.innerHTML = `<div class="ok">${data.docs.length} results found.</div>`;
    resultsDiv.innerHTML = data.docs.map(tplBookRow).join('');
  } catch (e) {
    stateDiv.innerHTML = `<div class="error">Failed to fetch data. Please try again.</div>`;
  }
}

searchBtn.addEventListener('click', search);
authorInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') search(); });
