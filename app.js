'use strict';
const el = id => document.getElementById(id);
const money = value => '$' + value.toLocaleString('en-US');
const form = el('contact');
let summary = '';
function calculate() {
  const core = el('plan').value === 'Core';
  el('backup').disabled = !core;
  if (!core) el('backup').checked = false;
  const n = el('people').valueAsNumber;
  const offices = el('offices').valueAsNumber;
  const invalid = !Number.isSafeInteger(n) || !Number.isSafeInteger(offices) || n < 1 || offices < 0;
  const custom = invalid || n < 10 || n > 50 || offices > 50;
  summary = '';
  el('ask').hidden = invalid;
  el('ask').textContent = custom ? 'Talk through your options' : 'Discuss this estimate';
  if (custom) {
    el('total').textContent = invalid ? 'Check the numbers' : 'Let’s talk about your setup';
    el('math').textContent = invalid ? 'Use whole numbers, at least one person and zero or more extra offices.' :
      'The calculator covers teams of 10 to 50. Ask us about your needs and budget. Managed plans have monthly minimums.';
    if (!invalid) summary = 'Team size: ' + n + '. Extra offices: ' + offices + '. What would work for us?';
    return;
  }
  const rate = core ? 135 : 175;
  const floor = core ? 1500 : 1900;
  const base = Math.max(n * rate, floor);
  const backup = el('backup').checked ? n * 10 : 0;
  const extended = el('extended').checked ? Math.max(n * 35,500) : 0;
  const total = money(base + offices * 250 + backup + extended) + ' / month';
  const lines = [el('plan').value + ' for ' + n + ' people at ' + money(rate) + ' each' + (base > n * rate ? ' (' + money(base) + ' minimum applies)' : '')];
  if (offices) lines.push(money(offices * 250) + ' for ' + offices + ' extra ' + (offices === 1 ? 'office' : 'offices'));
  if (backup) lines.push(money(backup) + ' for backups');
  if (extended) lines.push(money(extended) + ' for after-hours support if available');
  el('total').textContent = total;
  el('math').textContent = lines.join(' + ');
  summary = 'Can we discuss this estimate? ' + total + ' for ' + lines.join(' + ') + '.';
}
el('estimator').hidden = false;
el('estimator').addEventListener('input', calculate);
calculate();
let prefill = '';
document.querySelectorAll('[data-plan], #ask').forEach(link => link.addEventListener('click', () => {
  const field = form.elements.message;
  if (!field.value.trim() || field.value === prefill) {
    prefill = link.id === 'ask' ? summary :
      'I’d like to learn about the ' + link.dataset.plan + ' plan.';
    field.value = prefill;
    field.dispatchEvent(new Event('input', {bubbles:true}));
  }
}));
// Only use service names we supply, and keep any draft the visitor has started.
const topics = {
  "it-support": "day-to-day IT support",
  "microsoft-365": "Microsoft 365",
  "cybersecurity": "email and account security",
  "office-wifi": "office Wi-Fi",
  "backups": "backups and file recovery",
  "it-projects": "a one-time IT project"
};
function suggestTopic(key) {
  if (!Object.hasOwn(topics, key)) return;
  const field = form.elements.message;
  if (!field.value.trim() || field.value === prefill) {
    prefill = 'I’d like to learn about ' + topics[key] + '.';
    field.value = prefill;
    field.dispatchEvent(new Event('input', {bubbles:true}));
  }
}
if (location.search) suggestTopic(new URLSearchParams(location.search).get('service'));
form.hidden = false;
let direct = false;
const endpoint = '/api/contact';
const statusLine = el('status');
if (location.protocol === 'https:') {
  fetch(endpoint, {cache:'no-store'}).then(r => r.ok && r.json()).then(data => {
    if (data?.ready === true && !form.matches(':focus-within') && !statusLine.textContent) {
      direct = true;
      el('send').textContent = 'Send request';
      el('mode').textContent = 'This sends an inquiry. Call times need confirmation.';
    }
  }).catch(() => {});
}
function prepareEmail(data) {
  const body = data.name + ' (' + data.email + ')\n\n' + data.message;
  const href = 'mailto:hello@workflowzeroit.com?subject=IT%20inquiry&body=' + encodeURIComponent(body);
  return {body, href: href.length < 1900 ? href : null};
}
const draftHint = el('mode').textContent;
form.addEventListener('input', () => {
  el('manual').hidden = true;
  el('retry').removeAttribute('href');
  el('copy').value = '';
  statusLine.textContent = '';
  if (!direct) {
    const {href} = prepareEmail(Object.fromEntries(new FormData(form)));
    el('send').textContent = href ? 'Open email draft ↗' : 'Show message to copy';
    el('mode').textContent = href ? draftHint : 'This message is too long for an email link. Copy it into your email app to send it.';
  }
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (data.website || !data.name.trim() || !data.message.trim()) {
    statusLine.textContent = 'Please include your name and a brief message.';
    return;
  }
  const {body, href} = prepareEmail(data);
  el('manual').hidden = true;
  if (direct) {
    el('send').disabled = true;
    statusLine.textContent = 'Sending your request…';
    try {
      const res = await fetch(endpoint, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify(data), signal:AbortSignal.timeout(12000)
      });
      if (!res.ok || (await res.json()).accepted !== true) throw Error();
      statusLine.textContent = 'Request submitted. We’ll follow up to confirm any call time.';
      form.reset();
      return;
    } catch {
      statusLine.textContent = 'We couldn’t confirm submission. ';
    } finally {
      el('send').disabled = false;
    }
  } else {
    statusLine.textContent = 'Nothing was sent by this page. ';
  }
  statusLine.textContent += href
    ? 'Review and send the draft in your email app, or copy the message below.'
    : 'Copy the message below into your email app and send it to hello@workflowzeroit.com.';
  el('copy').value = body;
  el('retry').hidden = !href;
  if (href) el('retry').href = href;
  else el('retry').removeAttribute('href');
  el('manual').hidden = false;
  if (!direct && href) location.href = href;
});
