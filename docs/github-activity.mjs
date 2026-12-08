const repository = 'Puneetjaiswal01/Puneetjaiswal01';
const section = document.querySelector('#github');
const button = document.querySelector('#github-refresh');
const list = document.querySelector('#github-commits');
const status = document.querySelector('#github-status');
const formatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

function commitEntry({ sha, commit }) {
  const title = commit?.message?.split('\n')[0]?.trim();
  const date = new Date(commit?.committer?.date);
  if (!/^[a-f0-9]{40}$/.test(sha ?? '') || !title || Number.isNaN(date.valueOf())) return null;

  const entry = document.createElement('li');
  const link = document.createElement('a');
  link.href = `https://github.com/${repository}/commit/${sha}`;
  link.textContent = title;
  const time = document.createElement('time');
  time.dateTime = date.toISOString();
  time.textContent = formatter.format(date);
  entry.append(link, time);
  return entry;
}

let refreshed = false;

async function refresh() {
  if (button.getAttribute('aria-disabled') === 'true') return;
  button.setAttribute('aria-disabled', 'true');
  status.textContent = 'Checking GitHub…';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch(`https://api.github.com/repos/${repository}/commits?sha=main&per_page=4`, {
      signal: controller.signal,
      credentials: 'omit',
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!response.ok) throw new Error('GitHub unavailable');
    const commits = await response.json();
    if (!Array.isArray(commits)) throw new Error('GitHub response did not contain commits');
    const entries = commits.slice(0, 4).map(commitEntry).filter(Boolean);
    if (!entries.length) throw new Error('No usable commits');
    list.replaceChildren(...entries);
    status.textContent = 'Updated from GitHub.';
    refreshed = true;
  } catch {
    status.textContent = refreshed
      ? 'GitHub is unavailable. Showing the last loaded commits.'
      : 'GitHub is unavailable. Showing a saved snapshot.';
  } finally {
    clearTimeout(timeout);
    button.removeAttribute('aria-disabled');
  }
}

button.hidden = false;
button.addEventListener('click', refresh);
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect();
      refresh();
    }
  });
  observer.observe(section);
}
