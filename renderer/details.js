const params  = new URLSearchParams(location.search);
const title   = params.get('title')  || '-';
const author  = params.get('author') || '-';
const year    = params.get('year')   || '-';
const ebook   = params.get('ebook') === '1';

const detail  = document.getElementById('detail');
const summary = document.getElementById('summary');
const addBtn  = document.getElementById('addBtn');
const status  = document.getElementById('status');

detail.innerHTML = `
  <h2>${title}</h2>
  <p><strong>Author:</strong> ${author}</p>
  <p><strong>First Published:</strong> ${year}</p>
  <p><strong>E-book:</strong> ${ebook ? 'Available' : 'Not available'}</p>
`;

addBtn.addEventListener('click', async () => {
  const book = {
    key: `${author}-${title}`.toLowerCase(),
    title, author, year: Number(year) || null, ebook,
    summary: summary.value.trim()
  };
  await window.readingAPI.addBook(book);
  status.textContent = "Added to reading list ✓";
});
