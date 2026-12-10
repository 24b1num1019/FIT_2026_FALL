'use strict';

const RSS_URL = 'https://ikon.mn/rss';
const RSS_PROXY = 'https://proxy.cors.dev/' + RSS_URL;
const articleElement = document.getElementById('article');
const detailStatus = document.getElementById('detailStatus');
const params = new URLSearchParams(window.location.search);
const selectedId = Number(params.get('id'));

function requestRss(url, onSuccess, onError) {
  const xhr = new XMLHttpRequest();
  xhr.open('GET', url, true);
  xhr.timeout = 15000;
  xhr.onload = function () {
    if (xhr.status >= 200 && xhr.status < 300) onSuccess(xhr.responseText);
    else onError(new Error('HTTP ' + xhr.status));
  };
  xhr.onerror = function () { onError(new Error('Сүлжээний эсвэл CORS алдаа гарлаа.')); };
  xhr.ontimeout = function () { onError(new Error('Хүсэлт хэт удаан хүлээгдлээ.')); };
  xhr.send();
}

function getItems(xmlText) {
  const xml = new DOMParser().parseFromString(xmlText, 'text/xml');
  if (xml.querySelector('parsererror')) throw new Error('XML уншихад алдаа гарлаа.');

  return [...xml.querySelectorAll('channel > item')].map(item => {
    const getText = tag => {
      const node = item.getElementsByTagName(tag)[0];
      return node ? node.textContent.trim() : '';
    };
    const encoded = item.getElementsByTagNameNS('*', 'encoded')[0];
    const description = getText('description');
    return {
      title: getText('title'),
      link: getText('link'),
      pubDate: getText('pubDate'),
      description,
      content: encoded ? encoded.textContent.trim() : description,
      category: getText('category') || 'Мэдээ'
    };
  });
}

function loadArticle() {
  let cached = [];
  try { cached = JSON.parse(sessionStorage.getItem('ikonNewsCache') || '[]'); } catch (_) {}

  if (Number.isInteger(selectedId) && selectedId >= 0 && cached[selectedId]) {
    renderArticle(cached[selectedId]);
    // Шинэ RSS мэдээллээр тухайн мэдээг дахин баталгаажуулж, агуулгыг шинэчилнэ.
  }

  requestRss(RSS_URL, finish, () => {
    requestRss(RSS_PROXY, finish, error => {
      if (!cached[selectedId]) {
        detailStatus.textContent = 'Мэдээ татаж чадсангүй: ' + error.message;
        detailStatus.className = 'status error';
      }
    });
  });

  function finish(xmlText) {
    try {
      const items = getItems(xmlText);
      if (!Number.isInteger(selectedId) || selectedId < 0 || !items[selectedId]) {
        detailStatus.textContent = 'Таны сонгосон мэдээ олдсонгүй.';
        detailStatus.className = 'status error';
        return;
      }
      sessionStorage.setItem('ikonNewsCache', JSON.stringify(items));
      renderArticle(items[selectedId]);
    } catch (error) {
      detailStatus.textContent = error.message;
      detailStatus.className = 'status error';
    }
  }
}

function renderArticle(item) {
  articleElement.replaceChildren();

  const category = document.createElement('span');
  category.className = 'article-category';
  category.textContent = item.category;

  const title = document.createElement('h1');
  title.textContent = item.title;

  const meta = document.createElement('div');
  meta.className = 'article-meta';
  meta.textContent = formatDate(item.pubDate) + ' · Эх сурвалж: Ikon.mn';

  const content = document.createElement('div');
  content.className = 'article-content';
  // RSS-ийн description/content нь HTML агуулж болох тул DOMParser-аар шалгана.
  const parsed = new DOMParser().parseFromString(item.content || item.description || '', 'text/html');
  parsed.querySelectorAll('script, iframe, object, embed, form, link, style').forEach(node => node.remove());
  parsed.body.querySelectorAll('*').forEach(node => {
    [...node.attributes].forEach(attribute => {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim().toLowerCase();
      if (name.startsWith('on') || ((name === 'href' || name === 'src') &&
          (value.startsWith('javascript:') || value.startsWith('data:')))) {
        node.removeAttribute(attribute.name);
      }
    });
  });
  content.innerHTML = parsed.body.innerHTML || '<p>Энэ мэдээнд дэлгэрэнгүй агуулга байхгүй байна.</p>';

  const original = document.createElement('a');
  original.className = 'original-link';
  original.href = safeExternalUrl(item.link);
  original.target = '_blank';
  original.rel = 'noopener noreferrer';
  original.textContent = 'Ikon.mn сайтаас эх мэдээг унших →';

  articleElement.append(category, title, meta, content, original);
  document.title = item.title + ' — Мэдээний булан';
}

function safeExternalUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : 'https://ikon.mn/rss';
  } catch (_) {
    return 'https://ikon.mn/rss';
  }
}

function formatDate(dateString) {
  if (!dateString) return 'Огноо тодорхойгүй';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('mn-MN', {
    year: 'numeric', month: 'long', day: 'numeric'
  }).format(date);
}

loadArticle();
