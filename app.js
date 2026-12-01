
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? '✕' : '☰';
});

nav.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.textContent = '☰';
  });
});

document.getElementById('year').textContent = new Date().getFullYear();

// Supabase public project configuration
const SUPABASE_URL = 'https://qkgbthuhbzvxabvrrpgi.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_sfrJW33givH0bVIiz4lYbw_F8d8Mu_O';

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

const prayerForm = document.getElementById('prayer-form');
const testimonyForm = document.getElementById('testimony-form');

const prayerMessage = document.getElementById('prayer-message');
const testimonyMessage = document.getElementById('testimony-message');

function setMessage(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle('error-message', isError);
}

function safeText(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = value ?? '';
  return element;
}

// Submit prayer requests
prayerForm.addEventListener('submit', async event => {
  event.preventDefault();

  const button = prayerForm.querySelector('button[type="submit"]');
  button.disabled = true;

  setMessage(prayerMessage, 'Sending your prayer request…');

  const display_name =
    document.getElementById('prayer-name').value.trim() || 'Anonymous';

  const body = document.getElementById('prayer-text').value.trim();

  const { error } = await db
    .from('prayer_requests')
    .insert([{ display_name, body }]);

  button.disabled = false;

  if (error) {
    console.error(error);
    setMessage(
      prayerMessage,
      'We could not submit your request. Please try again.',
      true
    );
    return;
  }

  prayerForm.reset();

  setMessage(
    prayerMessage,
    'Thank you. Your prayer request has been received and will appear after moderation.'
  );

  loadPrayerWall();
});

// Submit testimonies
testimonyForm.addEventListener('submit', async event => {
  event.preventDefault();

  const button = testimonyForm.querySelector('button[type="submit"]');
  button.disabled = true;

  setMessage(testimonyMessage, 'Sending your testimony…');

  const display_name =
    document.getElementById('testimony-name').value.trim() || 'Anonymous';

  const title =
    document.getElementById('testimony-title').value.trim() || 'A testimony';

  const body = document.getElementById('testimony-text').value.trim();

  const { error } = await db
    .from('testimonies')
    .insert([{ display_name, title, body }]);

  button.disabled = false;

  if (error) {
    console.error(error);
    setMessage(
      testimonyMessage,
      'We could not submit your testimony. Please try again.',
      true
    );
    return;
  }

  testimonyForm.reset();

  setMessage(
    testimonyMessage,
    'Thank you for sharing. Your testimony will appear after moderation.'
  );

  loadTestimonyWall();
});

// Display approved prayer requests
async function loadPrayerWall() {
  const root = document.getElementById('prayer-wall');
  if (!root) return;

  root.replaceChildren(
    safeText('p', 'wall-empty', 'Loading prayer requests…')
  );

  const { data, error } = await db
    .from('prayer_requests')
    .select('id, display_name, body, created_at')
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(30);

  root.replaceChildren();

  if (error) {
    console.error(error);
    root.append(
      safeText('p', 'wall-empty', 'The prayer wall is temporarily unavailable.')
    );
    return;
  }

  if (!data.length) {
    root.append(
      safeText(
        'p',
        'wall-empty',
        'Approved prayer requests will appear here.'
      )
    );
    return;
  }

  data.forEach(item => {
    const card = document.createElement('article');
    card.className = 'wall-card';
card.dataset.postId = item.id;
card.dataset.postType = 'prayer';
    card.append(
      safeText('p', 'wall-card-body', item.body),
      safeText('small', 'wall-card-by', item.display_name || 'Anonymous')
    );

    card.append(createCommentSection(item, 'prayer'));
    root.append(card);
  });
}

// Display approved testimonies
async function loadTestimonyWall() {
  const root = document.getElementById('testimony-wall');
  if (!root) return;

  root.replaceChildren(
    safeText('p', 'wall-empty', 'Loading testimonies…')
  );

  const { data, error } = await db
    .from('testimonies')
    .select('id, display_name, title, body, created_at')
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(30);

  root.replaceChildren();

  if (error) {
    console.error(error);
    root.append(
      safeText('p', 'wall-empty', 'The testimony wall is temporarily unavailable.')
    );
    return;
  }

  if (!data.length) {
    root.append(
      safeText(
        'p',
        'wall-empty',
        'Approved testimonies will appear here. Be the first to share.'
      )
    );
    return;
  }

  data.forEach(item => {
    const card = document.createElement('article');
    card.className = 'wall-card';
card.dataset.postId = item.id;
card.dataset.postType = 'testimony';
    card.append(
      safeText('h4', 'wall-card-title', item.title || 'A testimony'),
      safeText('p', 'wall-card-body', item.body),
      safeText('small', 'wall-card-by', item.display_name || 'Anonymous')
    );
    card.append(createCommentSection(item, 'testimony'));
    root.append(card);
  });
}

loadPrayerWall();
loadTestimonyWall();
// CHRIST ALONE — COMMUNITY COMMENTS

function createCommentSection(item, postType) {
  const section = document.createElement('div');
  section.className = 'comment-section';

  const foreignKey = postType === 'prayer'
    ? 'prayer_request_id'
    : 'testimony_id';

  const heading = safeText('h5', 'comment-heading', 'Community comments');
  const list = safeText('div', 'comment-list', 'Loading comments…');

  const form = document.createElement('form');
  form.className = 'comment-form';

  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.maxLength = 60;
  nameInput.placeholder = 'Your name (optional)';

  const bodyInput = document.createElement('textarea');
  bodyInput.maxLength = 1000;
  bodyInput.required = true;
  bodyInput.placeholder = 'Write an encouraging comment…';

  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'comment-submit';
  button.textContent = 'Post comment';

  const message = safeText('p', 'comment-message', '');

  form.append(nameInput, bodyInput, button, message);
  section.append(heading, list, form);

  async function loadComments() {
    const { data, error } = await db
      .from('community_comments')
      .select('id, display_name, body, created_at')
      .eq(foreignKey, item.id)
      .eq('status', 'approved')
      .order('created_at', { ascending: true })
      .limit(30);

    list.replaceChildren();

    if (error) {
      console.error(error);
      list.append(safeText('p', 'wall-empty', 'Comments are temporarily unavailable.'));
      return;
    }

    if (!data || data.length === 0) {
      list.append(safeText('p', 'wall-empty', 'Be the first to leave an encouraging comment.'));
      return;
    }

    data.forEach(comment => {
      const card = document.createElement('div');
      card.className = 'comment-card';

      card.append(
        safeText('p', 'comment-body', comment.body),
        safeText('small', 'comment-author', comment.display_name || 'Anonymous')
      );

      list.append(card);
    });
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();

    const body = bodyInput.value.trim();

    if (body.length < 2) {
      message.textContent = 'Please write a comment before submitting.';
      return;
    }

    button.disabled = true;
    message.textContent = 'Submitting your comment…';

    const { error } = await db
      .from('community_comments')
      .insert([{
        [foreignKey]: item.id,
        display_name: nameInput.value.trim() || 'Anonymous',
        body
      }]);

    button.disabled = false;

    if (error) {
      console.error(error);
      message.textContent = 'We could not submit your comment. Please try again.';
      return;
    }

    form.reset();
    message.textContent = 'Thank you! Your comment will appear after moderation.';
  });

  loadComments();
  return section;
}

/* CHRIST ALONE — INTERACTIVE BIBLE READER */

const bibleTranslation = document.getElementById('bible-translation');
const bibleBook = document.getElementById('bible-book');
const bibleChapter = document.getElementById('bible-chapter');
const bibleStatus = document.getElementById('bible-status');
const bibleTitle = document.getElementById('bible-passage-title');
const bibleVerses = document.getElementById('bible-verses');
const bibleAttribution = document.getElementById('bible-attribution');
const biblePrevious = document.getElementById('bible-previous');
const bibleNext = document.getElementById('bible-next');

let bibleBooks = [];
let bibleChapters = [];
let bibleRequest = 0;

async function loadBibleBooks() {
  try {
    const response = await fetch('https://bible-api.com/data/web');
    if (!response.ok) throw new Error('Could not load Bible books.');

    const data = await response.json();
    bibleBooks = data.books;

    bibleBook.replaceChildren();

    bibleBooks.forEach(book => {
      const option = document.createElement('option');
      option.value = book.id;
      option.textContent = book.name;
      bibleBook.append(option);
    });

    bibleBook.value = 'JHN';
    await loadBibleChapterList();

  } catch (error) {
    bibleStatus.textContent = 'The Bible reader could not connect. Please refresh and try again.';
    console.error(error);
  }
}

async function loadBibleChapterList() {
  bibleStatus.textContent = 'Loading chapters...';
  bibleVerses.replaceChildren();
  bibleTitle.textContent = '';
  bibleAttribution.textContent = '';

  try {
    const translation = bibleTranslation.value;
    const book = bibleBook.value;

    const response = await fetch(
      `https://bible-api.com/data/${translation}/${book}`
    );

    if (!response.ok) throw new Error('Could not load chapters.');

    const data = await response.json();
    bibleChapters = data.chapters;

    bibleChapter.replaceChildren();

    bibleChapters.forEach(chapter => {
      const option = document.createElement('option');
      option.value = chapter.chapter;
      option.textContent = chapter.chapter;
      bibleChapter.append(option);
    });

    bibleChapter.value = '1';
    await loadBiblePassage();

  } catch (error) {
    bibleStatus.textContent = 'Chapters are temporarily unavailable. Please try again.';
    console.error(error);
  }
}

async function loadBiblePassage() {
  const requestNumber = ++bibleRequest;

  bibleStatus.textContent = 'Opening Scripture...';
  bibleVerses.replaceChildren();
  bibleTitle.textContent = '';
  bibleAttribution.textContent = '';

  const translation = bibleTranslation.value;
  const book = bibleBook.value;
  const chapter = bibleChapter.value;

  try {
    const response = await fetch(
      `https://bible-api.com/data/${translation}/${book}/${chapter}`
    );

    if (!response.ok) throw new Error('Could not load passage.');

    const data = await response.json();

    if (requestNumber !== bibleRequest) return;

    if (!data.verses || !data.verses.length) {
      throw new Error('No verses returned.');
    }

    bibleStatus.textContent = '';
    bibleTitle.textContent =
      `${data.verses[0].book} ${chapter}`;

    data.verses.forEach(verse => {
      const row = document.createElement('p');
      row.className = 'bible-verse';

      const number = document.createElement('span');
      number.className = 'bible-verse-number';
      number.textContent = verse.verse;

      const text = document.createElement('span');
      text.textContent = verse.text.trim();

      const saveButton = document.createElement('button');
saveButton.type = 'button';
saveButton.textContent = '＋ Save';
saveButton.className = 'save-bible-verse';

saveButton.addEventListener('click', () => {
  const reference = `${data.verses[0].book} ${chapter}:${verse.verse}`;
  saveBibleVerse(reference, verse.text.trim(), translation);
});

row.append(number, text, saveButton);
      bibleVerses.append(row);
    });

    bibleAttribution.textContent =
      `${data.translation.name} · ${data.translation.license || 'Translation information'}`;

    updateBibleNavigation();

  } catch (error) {
    if (requestNumber !== bibleRequest) return;
    bibleStatus.textContent = 'This passage is temporarily unavailable. Please try again.';
    console.error(error);
  }
}

function updateBibleNavigation() {
  const current = Number(bibleChapter.value);
  biblePrevious.disabled = current <= 1;
  bibleNext.disabled = current >= bibleChapters.length;
}

bibleTranslation.addEventListener('change', loadBibleChapterList);
bibleBook.addEventListener('change', loadBibleChapterList);
bibleChapter.addEventListener('change', loadBiblePassage);

biblePrevious.addEventListener('click', () => {
  const current = Number(bibleChapter.value);
  if (current > 1) {
    bibleChapter.value = String(current - 1);
    loadBiblePassage();
  }
});

bibleNext.addEventListener('click', () => {
  const current = Number(bibleChapter.value);
  if (current < bibleChapters.length) {
    bibleChapter.value = String(current + 1);
    loadBiblePassage();
  }
});

loadBibleBooks();

/* CHRIST ALONE — BIBLE PASSAGE SEARCH */

const bibleSearchButton = document.getElementById('bible-search-button');
const bibleSearchInput = document.getElementById('bible-search-input');
const bibleSearchStatus = document.getElementById('bible-search-status');
const bibleSearchResults = document.getElementById('bible-search-results');

if (bibleSearchButton) {
  bibleSearchButton.addEventListener('click', async function() {
    const reference = bibleSearchInput.value.trim();
    const translation = bibleTranslation.value;

    if (!reference) {
      bibleSearchStatus.textContent = 'Enter a Bible reference first.';
      return;
    }

    bibleSearchStatus.textContent = 'Searching the Scriptures...';
    bibleSearchResults.replaceChildren();

    try {
      const url =
        `https://bible-api.com/${encodeURIComponent(reference)}` +
        `?translation=${encodeURIComponent(translation)}`;

      const response = await fetch(url);

      if (!response.ok) throw new Error('Passage not found.');

      const data = await response.json();

      if (!data.verses || !data.verses.length) {
        throw new Error('No verses found.');
      }

      const heading = document.createElement('h3');
      heading.textContent = data.reference || reference;
      heading.style.color = 'var(--gold)';
      heading.style.fontFamily = "'Cormorant Garamond', serif";
      heading.style.fontSize = '30px';

      bibleSearchResults.append(heading);

      data.verses.forEach(verse => {
        const paragraph = document.createElement('p');
        paragraph.className = 'bible-verse';

        const number = document.createElement('span');
        number.className = 'bible-verse-number';
        number.textContent = verse.verse;

        const verseText = document.createElement('span');
        verseText.textContent = verse.text.trim();

        paragraph.append(number, verseText);
        bibleSearchResults.append(paragraph);
      });

      bibleSearchStatus.textContent =
        `Found in ${data.translation_name || translation.toUpperCase()}.`;

    } catch (error) {
      bibleSearchStatus.textContent =
        'We could not find that passage. Check the reference and try again.';
      console.error(error);
    }
  });
}
/* CHRIST ALONE — SAVED BIBLE VERSES */

function getSavedBibleVerses() {
  return JSON.parse(localStorage.getItem('christAloneSavedVerses') || '[]');
}

function saveBibleVerse(reference, verseText, translation) {
  const saved = getSavedBibleVerses();

  if (saved.some(item => item.reference === reference && item.translation === translation)) {
    alert('This verse is already saved.');
    return;
  }

  saved.push({
    reference,
    text: verseText,
    translation,
    date: new Date().toISOString()
  });

  localStorage.setItem('christAloneSavedVerses', JSON.stringify(saved));
  renderSavedBibleVerses();
}

function renderSavedBibleVerses() {
  const container = document.getElementById('saved-bible-verses');
  if (!container) return;

  const saved = getSavedBibleVerses();
  container.replaceChildren();

  if (saved.length === 0) {
    container.textContent = 'Your saved Scriptures will appear here.';
    return;
  }

  saved.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'saved-verse-card';

    const heading = document.createElement('h4');
    heading.textContent = item.reference + ' · ' + item.translation.toUpperCase();

    const verse = document.createElement('p');
    verse.textContent = item.text;

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Remove';
    remove.addEventListener('click', () => {
      const updated = getSavedBibleVerses();
      updated.splice(index, 1);
      localStorage.setItem('christAloneSavedVerses', JSON.stringify(updated));
      renderSavedBibleVerses();
    });

    card.append(heading, verse, remove);
    container.append(card);
  });
}

renderSavedBibleVerses();



/* CHRIST ALONE — DAILY SCRIPTURE & DEVOTIONAL */

(function () {
  const dateElement = document.getElementById('daily-date');
  const referenceElement = document.getElementById('daily-scripture-reference');
  const scriptureElement = document.getElementById('daily-scripture-text');
  const reflectionElement = document.getElementById('daily-reflection');

  if (!dateElement || !referenceElement || !scriptureElement || !reflectionElement) {
    return;
  }

  const devotionals = [
    {
      reference: 'John 14:6',
      scripture: 'Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me.',
      reflection: 'Jesus does not merely show us a way to God; He is the way. He is the truth that reveals the Father and the life that brings us into fellowship with Him. Christianity is not centred on a philosophy or a human achievement. It is centred on the person of Jesus Christ. In Him, we find our access to the Father.'
    },
    {
      reference: 'John 1:14',
      scripture: 'And the Word was made flesh, and dwelt among us, (and we beheld his glory, the glory as of the only begotten of the Father,) full of grace and truth.',
      reflection: 'The eternal Word entered human history in the person of Jesus Christ. God did not remain distant from humanity; the Son came among us. In Jesus, we see the glory of God revealed through grace and truth. He is not simply a teacher sent from God. He is God the Son, who came to make the Father known.'
    },
    {
      reference: 'Colossians 1:15',
      scripture: 'Who is the image of the invisible God, the firstborn of every creature:',
      reflection: 'Jesus makes the invisible God known. When we look to Christ, we see the perfect revelation of the Father. He is supreme over creation, not merely part of it. Our understanding of who God is must therefore begin and remain with Jesus, the image of the invisible God.'
    },
    {
      reference: 'Romans 5:8',
      scripture: 'But God commendeth his love toward us, in that, while we were yet sinners, Christ died for us.',
      reflection: 'The cross reveals the depth of God’s love. Christ did not wait for us to become worthy before giving Himself for us. While we were still sinners, He died in our place. Our hope rests not in the strength of our goodness, but in the finished work of Jesus Christ.'
    },
    {
      reference: 'Philippians 2:8',
      scripture: 'And being found in fashion as a man, he humbled himself, and became obedient unto death, even the death of the cross.',
      reflection: 'The humility of Jesus is beyond comparison. The Son of God willingly took the form of a servant and obeyed the Father even unto death on a cross. His sacrifice was not an accident or a defeat. It was the willing obedience through which He accomplished our redemption.'
    },
    {
      reference: 'Hebrews 1:3',
      scripture: 'Who being the brightness of his glory, and the express image of his person, and upholding all things by the word of his power, when he had by himself purged our sins, sat down on the right hand of the Majesty on high;',
      reflection: 'Jesus is the radiance of God’s glory and the exact representation of His being. The One who sustains all things by His powerful word also made purification for our sins. His sacrifice was sufficient, and He is exalted at the Father’s right hand. Our confidence rests in the greatness and completed work of Christ.'
    },
    {
      reference: 'Revelation 1:17–18',
      scripture: 'And when I saw him, I fell at his feet as dead. And he laid his right hand upon me, saying unto me, Fear not; I am the first and the last: I am he that liveth, and was dead; and, behold, I am alive for evermore, Amen; and have the keys of hell and of death.',
      reflection: 'Jesus is the first and the last, the One who died and is alive for evermore. Death could not hold Him. The risen Christ reigns with authority over death itself. Our faith is anchored in a living Saviour, not a memory of someone who once lived. Jesus Christ is alive for evermore.'
    }
  ];

  
  const archiveList = document.getElementById('devotional-archive-list');

  const dayNames = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday'
  ];

  function displayDevotional(index, fromArchive = false) {
    const devotional = devotionals[index];

    const today = new Date();

    dateElement.textContent = fromArchive
      ? dayNames[index] + ' · Devotional archive'
      : today.toLocaleDateString('en-GB', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        });

    referenceElement.textContent = devotional.reference;
    scriptureElement.textContent = devotional.scripture;
    reflectionElement.textContent = devotional.reflection;

    document.querySelector('.devotional-card').scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  }

  function renderDevotionalArchive() {
    if (!archiveList) return;

    archiveList.replaceChildren();

    devotionals.forEach((devotional, index) => {
      const entry = document.createElement('div');
      entry.className = 'archive-entry';

      const details = document.createElement('div');
      details.className = 'archive-entry-details';

      const day = document.createElement('span');
      day.className = 'archive-entry-day';
      day.textContent = dayNames[index];

      const reference = document.createElement('h4');
      reference.textContent = devotional.reference;

      details.append(day, reference);

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'archive-view-button';
      button.textContent = 'Read reflection ↗';

      button.addEventListener('click', () => {
        displayDevotional(index, true);
      });

      entry.append(details, button);
      archiveList.append(entry);
    });
  }

  renderDevotionalArchive();
  displayDevotional(new Date().getDay());
})();
/* CHRIST ALONE — DAILY NKJV SCRIPTURE */

(function () {
  const dateElement = document.getElementById('scripture-date');
  const referenceElement = document.getElementById('scripture-reference');
  const scriptureElement = document.getElementById('scripture-text');
  const archiveElement = document.getElementById('scripture-archive-list');

  if (!dateElement || !referenceElement || !scriptureElement || !archiveElement) {
    return;
  }

  function getLagosDate() {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Lagos',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date());

    const year = parts.find(p => p.type === 'year').value;
    const month = parts.find(p => p.type === 'month').value;
    const day = parts.find(p => p.type === 'day').value;

    return `${year}-${month}-${day}`;
  }

  function formatDate(date) {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Lagos',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date(date + 'T12:00:00Z'));
  }

  function displayScripture(entry) {
    dateElement.textContent = formatDate(entry.scripture_date);
    referenceElement.textContent = entry.scripture_reference;
    scriptureElement.textContent = entry.scripture_text;
  }

  async function loadScriptures() {
    const today = getLagosDate();

    referenceElement.textContent = '';
    scriptureElement.textContent = "Loading today's Scripture...";
    dateElement.textContent = formatDate(today);
    archiveElement.replaceChildren();

    const { data: todayEntry, error: todayError } = await db
      .from('daily_scriptures')
      .select('scripture_date, scripture_reference, scripture_text')
      .eq('scripture_date', today)
      .eq('published', true)
      .maybeSingle();

    if (todayError) {
      scriptureElement.textContent = 'Unable to load today’s Scripture. Please try again later.';
      console.error(todayError);
      return;
    }

    if (todayEntry) {
      displayScripture(todayEntry);
    } else {
      referenceElement.textContent = 'Coming soon';
      scriptureElement.textContent = 'Today’s featured Scripture has not been published yet.';
    }

    const { data: archive, error: archiveError } = await db
      .from('daily_scriptures')
      .select('scripture_date, scripture_reference, scripture_text')
      .lt('scripture_date', today)
      .eq('published', true)
      .order('scripture_date', { ascending: false })
      .limit(100);

    if (archiveError) {
      console.error(archiveError);
      return;
    }

    if (!archive || archive.length === 0) {
      const empty = document.createElement('p');
      empty.textContent = 'Previous Scripture selections will appear here.';
      archiveElement.append(empty);
      return;
    }

    archive.forEach(entry => {
      const item = document.createElement('div');
      item.className = 'archive-entry';

      const details = document.createElement('div');
      details.className = 'archive-entry-details';

      const date = document.createElement('span');
      date.className = 'archive-entry-day';
      date.textContent = formatDate(entry.scripture_date);

      const reference = document.createElement('h4');
      reference.textContent = entry.scripture_reference;

      details.append(date, reference);

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'archive-view-button';
      button.textContent = 'View Scripture';

      button.addEventListener('click', () => {
        displayScripture(entry);
        document.getElementById('daily-scriptures').scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      });

      item.append(details, button);
      archiveElement.append(item);
    });
  }

  loadScriptures();

  // Refresh the featured Scripture at the next Lagos midnight.
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(now);

  const year = Number(parts.find(p => p.type === 'year').value);
  const month = Number(parts.find(p => p.type === 'month').value);
  const day = Number(parts.find(p => p.type === 'day').value);

  const nextMidnight = Date.UTC(year, month - 1, day + 1) - 3600000;

  setTimeout(loadScriptures, Math.max(1000, nextMidnight - now.getTime() + 1000));
})();
