'use strict';

// XMLHttpRequest ашиглан Ikon.mn RSS-ийн XML өгөгдлийг татна.
const RSS_URL = 'https://ikon.mn/rss';
const RSS_PROXY = 'https://proxy.cors.dev/' + RSS_URL;

const newsList = document.getElementById('newsList');
const statusElement = document.getElementById('status');
const refreshButton = document.getElementById('refreshBtn');

let cachedItems = [];

function requestRss(url, onSuccess, onError) {
  const xhr = new XMLHttpRequest();
  xhr.open('GET', url, true);
  xhr.timeout = 15000;

  xhr.onload = function () {
    if (xhr.status >= 200 && xhr.status < 300) {
      onSuccess(xhr.responseText);
    } else {
      onError(new Error('Серверээс мэдээлэл татахад алдаа гарлаа: HTTP ' + xhr.status));
    }
  };

  xhr.onerror = function () {
    onError(new Error('Сүлжээний алдаа эсвэл CORS хязгаарлалт үүссэн байна.'));
  };

  xhr.ontimeout = function () {
    onError(new Error('Хүсэлт хэт удаан хүлээгдлээ. Дахин оролдоно уу.'));
  };

  xhr.send();
}

function loadNews() {
  setStatus('Мэдээнүүдийг татаж байна...', false);
  newsList.replaceChildren();
  refreshButton.disabled = true;

  // RSS сервер CORS зөвшөөрөхгүй байж болох тул эхлээд шууд хүсэлт илгээнэ.
  requestRss(RSS_URL, handleXml, function () {
    // Шууд хүсэлт бүтэлгүйтвэл CORS proxy ашиглан дахин оролдоно.
    requestRss(RSS_PROXY, handleXml, function (error) {
      refreshButton.disabled = false;
      setStatus(error.message + ' RSS хаягийг шалгах эсвэл Live Server ашиглан нээнэ үү.', true);
      if (cachedItems.length) renderNews(cachedItems);
    });
  });
}

function handleXml(xmlText) {
  const parser = new DOMParser();
  const xml = parser.parseFromString(xmlText, 'text/xml');

  if (xml.querySelector('parsererror')) {
    refreshButton.disabled = false;
    setStatus('RSS-ийн XML өгөгдлийг унших боломжгүй байна.', true);
    return;
  }

  const items = [...xml.querySelectorAll('channel > item')].map((item, index) => {
    const getText = tag => {
      const node = item.getElementsByTagName(tag)[0];
      return node ? node.textContent.trim() : '';
    };

    const description = getText('description');
    const encoded = item.getElementsByTagNameNS('*', 'encoded')[0];
    const content = encoded ? encoded.textContent.trim() : description;

    return {
      id: String(index),
      title: getText('title') || 'Гарчиггүй мэдээ',
      link: getText('link'),
      pubDate: getText('pubDate'),
      description: description,
      content: content || description,
      category: getText('category') || 'Мэдээ'
    };
  });

  if (!items.length) {
    refreshButton.disabled = false;
    setStatus('RSS feed дотор мэдээ олдсонгүй.', true);
    return;
  }

  cachedItems = items;
  sessionStorage.setItem('ikonNewsCache', JSON.stringify(items));
  renderNews(items);
  setStatus(`${items.length} мэдээ амжилттай ачааллаа.`, false);
  refreshButton.disabled = false;
}

function setStatus(message, isError) {
  statusElement.textContent = message;
  statusElement.className = isError ? 'status error' : 'status';
}

function formatDate(dateString) {
  if (!dateString) return 'Огноо тодорхойгүй';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('mn-MN', {
    year: 'numeric', month: 'long', day: 'numeric'
  }).format(date);
}

function getExcerpt(text) {
  const clean = text.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  return clean.length > 170 ? clean.slice(0, 170) + '…' : clean;
}

function renderNews(items) {
  newsList.replaceChildren();

  items.forEach((item, index) => {
    const card = document.createElement('article');
    card.className = 'news-card';

    const meta = document.createElement('div');
    meta.className = 'card-meta';

    const category = document.createElement('span');
    category.className = 'category';
    category.textContent = item.category;

    const date = document.createElement('time');
    date.textContent = formatDate(item.pubDate);
    meta.append(category, date);

    const title = document.createElement('h3');
    title.textContent = item.title;

    const excerpt = document.createElement('p');
    excerpt.textContent = getExcerpt(item.description || item.content);

    const link = document.createElement('a');
    link.className = 'read-more';
    link.href = `detail.html?id=${encodeURIComponent(index)}`;
    link.textContent = 'Дэлгэрэнгүй унших →';

    card.append(meta, title, excerpt, link);
    newsList.appendChild(card);
  });
}

refreshButton.addEventListener('click', loadNews);

// Нүүр хуудсанд буцаж ирэхэд cache-ийг түрүүлж харуулж болно.
try {
  const saved = JSON.parse(sessionStorage.getItem('ikonNewsCache') || 'null');
  if (Array.isArray(saved) && saved.length) {
    cachedItems = saved;
    renderNews(saved);
  }
} catch (_) {
  // Cache эвдэрсэн бол RSS-ээс шинээр татна.
}

loadNews();
