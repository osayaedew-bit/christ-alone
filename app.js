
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

    card.append(createCommentSection(item, 'testimony'));
    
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

    root.append(card);
  });
}

loadPrayerWall();
loadTestimonyWall();
