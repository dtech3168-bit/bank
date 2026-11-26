const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const toast = (message) => {
  const node = $('#toast');
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => node.classList.remove('show'), 2600);
};

function setRole(role) {
  const admin = role === 'admin';
  $$('.role-button').forEach((button) => button.classList.toggle('active', button.dataset.role === role));
  $$('.user-only').forEach((node) => node.classList.toggle('hidden', admin));
  $$('.admin-only').forEach((node) => node.classList.toggle('hidden', !admin));
  $('#admin-workspace').classList.toggle('hidden', !admin);
  document.body.classList.toggle('admin-mode', admin);
  $('#profile-name').textContent = admin ? 'Alex Morgan' : 'Jordan Davis';
  $('#profile-role').textContent = admin ? 'Administrator' : 'Personal account';
  $('#page-label').textContent = admin ? 'Admin overview' : 'Overview';
  $('#welcome-eyebrow').textContent = admin ? 'ADMIN WORKSPACE' : 'PERSONAL ACCOUNT';
  $('#welcome-title').innerHTML = admin ? 'Welcome back, Alex <span class="wave">✦</span>' : 'Good morning, Jordan <span class="wave">✦</span>';
  $('#welcome-subtitle').textContent = admin ? 'Manage customer accounts, funding and withdrawal requests.' : 'Here’s what’s happening with your money today.';
  $('#balance').textContent = admin ? '18,420,500' : '2,485,000';
  $('#activity-heading').textContent = admin ? 'Latest account activity' : 'Recent activity';
  $('.transactions-panel .panel-heading p').textContent = admin ? 'Recent funding and payout activity across accounts' : 'Your latest account movements';
}

$$('.role-button').forEach((button) => button.addEventListener('click', () => setRole(button.dataset.role)));

const chatWindow = $('#chat-window');
function openChat() { chatWindow.hidden = false; $('#chat-input').focus(); }
$('#chat-fab').addEventListener('click', openChat);
$('#chat-launch').addEventListener('click', openChat);
$('#chat-close').addEventListener('click', () => { chatWindow.hidden = true; });
$('#chat-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = $('#chat-input');
  const message = input.value.trim();
  if (!message) return;
  const bubble = document.createElement('div');
  bubble.className = 'message user-message';
  bubble.append(document.createTextNode(message));
  const time = document.createElement('small');
  time.textContent = 'Just now';
  bubble.append(time);
  $('#chat-body').append(bubble);
  input.value = '';
  $('#chat-body').scrollTop = $('#chat-body').scrollHeight;
});

$('#withdraw-submit').addEventListener('click', () => {
  const amount = $('#amount').value.trim();
  if (!amount || Number(amount.replace(/,/g, '')) <= 0) return toast('Enter a valid withdrawal amount to continue.');
  if ($('#bank').selectedIndex === 0) return toast('Choose a bank account for this withdrawal.');
  toast('Withdrawal request submitted for admin review.');
  $('#amount').value = '';
});

$('#fund-submit').addEventListener('click', () => {
  if (!$('#customer-search').value.trim()) return toast('Select a customer account first.');
  if (!$('#fund-amount').value.trim() || Number($('#fund-amount').value.replace(/,/g, '')) <= 0) return toast('Enter a valid funding amount.');
  toast('Funding recorded in this demo.');
  $('#fund-amount').value = '';
});

$$('.approve-button').forEach((button) => button.addEventListener('click', () => toast('Request opened for manual review.')));

// This is a static frontend preview. PHP endpoints, authentication, persistence,
// realtime messaging and server-side financial validation belong in the build.
