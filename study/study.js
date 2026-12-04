/* SilverScroll study pages. The page sets window.STUDY_VERSION = 'A' or 'B' before loading this file.
   Steps: 0 = introduction, 1-5 = tasks, 6 = completion.
   The app runs in the iframe (same site: ../), so its state carries over between tasks.
   "Start" clears the app's saved settings once, so every participant starts logged out with default settings.
   Add ?reset to the link to start over in the same browser (for the team). */
(function () {
  var V = window.STUDY_VERSION === 'B' ? 'B' : 'A';
  var APP_URL = '../';
  var APP_KEY = 'silverscroll-settings';  // the app's only saved data (zustand persist)
  var FORM_URL = '';                       // optional: Google Form link for a button on the completion screen
  var SAVE = 'silverscroll-study-' + V;    // which step this tab is on (survives a refresh)

  var REMINDER = '<div class="reminder"><b>Reminder:</b> You may explore and use any features available within the application.</div>';
  var rem = V === 'B' ? REMINDER : '';

  var STEPS = [
    {
      eyebrow: 'Introduction', title: 'Thank you for taking part',
      html:
        '<p>Thank you for participating in this study. You will be asked to complete a series of tasks using a social media application.</p>' +
        '<p>Please complete the following tasks in the order presented. You may explore and use any features available within the application but should not seek any external assistance. If you encounter difficulties or are unable to complete a task after attempting it, please proceed to the next task and indicate any incomplete tasks and its difficulty in the Google Form survey at the end of the study.</p>' +
        '<p>Please note that the purpose of this study is to evaluate the application, not your individual abilities.</p>'
    },
    {
      eyebrow: 'Task 1', title: 'Log into your account', short: 'Log in',
      html:
        '<ol class="steps">' +
          '<li><b>Log into</b> the application using the following account credentials:' +
            '<div class="creds"><div><span class="k">Email:</span> <code>meiling@mail.com</code></div><div><span class="k">Password:</span> <code>silverscroll</code></div></div></li>' +
          (V === 'A'
            ? '<li>When prompted to enable Silver Mode, click <b>“Not now”</b>.</li>'
            : '<li><b>Enable Silver Mode</b> when prompted and <b>complete the tutorial</b>.</li>') +
        '</ol>' + rem
    },
    {
      eyebrow: 'Task 2', title: 'Customize the application', short: 'Customize',
      html: '<p>Navigate to the settings menu and customize the application’s settings according to your personal preferences.</p>' + rem
    },
    {
      eyebrow: 'Task 3', title: 'Like a post', short: 'Like a post',
      html: '<p>Scroll through the social media feed and locate the first post by <b>“Lim Siew Lan”</b> and like the post.</p>' + rem
    },
    {
      eyebrow: 'Task 4', title: 'Share a post', short: 'Share a post',
      html:
        '<p>Scroll through the social media feed.</p>' +
        '<ol class="steps">' +
          '<li>Scroll to a post by <b>“Purrfect Paws”</b>.<br><b>Share this post</b> with the family group chat named <b>“Wong Family”</b>.</li>' +
          '<li>Scroll to another post by <b>“SG Daily Updates”</b>.<br><b>Share this post</b> with the family group chat named <b>“Wong Family”</b> as well.</li>' +
        '</ol>' + rem
    },
    {
      eyebrow: 'Task 5', title: 'Comment on a post', short: 'Comment',
      html:
        '<p>Scroll through the social media feed to the birthday post by <b>“Tan Ah Hua”</b>.</p>' +
        '<p>Leave the following comment on her post:</p><div class="quote">“Happy birthday”</div>' + rem
    },
    {
      eyebrow: 'Completion', title: 'All done',
      html:
        '<p>You have reached the end of the assigned tasks. Thank you for your time and participation.</p>' +
        '<p>Please return to the Google Form to complete the remaining survey questions based on your experience with our application. Your feedback will help us identify areas of improvement.</p>'
    }
  ];
  var LAST = STEPS.length - 1, NTASKS = LAST - 1;

  // ---------- saved progress ----------
  function load() { try { return JSON.parse(sessionStorage.getItem(SAVE)) || {}; } catch (e) { return {}; } }
  function save(s) { try { sessionStorage.setItem(SAVE, JSON.stringify(s)); } catch (e) {} }
  if (/[?&]reset\b/.test(location.search)) {
    try { sessionStorage.removeItem(SAVE); localStorage.removeItem(APP_KEY); } catch (e) {}
    history.replaceState(null, '', location.pathname);
  }
  var st = load();
  var step = Math.max(0, Math.min(LAST, st.step | 0));

  var body = document.body;
  var $ = function (id) { return document.getElementById(id); };
  var frame = $('app'), card = $('card'), prog = $('progress'), mtitle = $('mbar-title');
  var phone = $('phone'), box = $('phone-box');

  var appLoaded = false;
  function appOn() {
    if (appLoaded) return;
    appLoaded = true;
    frame.setAttribute('src', APP_URL);
    body.classList.add('app-on');
  }

  // Restart: unload the app first (so it can't save again), wipe its data, back to the introduction.
  function restart() {
    frame.setAttribute('src', 'about:blank');
    appLoaded = false;
    body.classList.remove('app-on');
    try { localStorage.removeItem(APP_KEY); } catch (e) {}
    st = {}; confirmRestart = false;
    go(0);
  }
  var confirmRestart = false;

  function start() {
    if (!st.started) {
      try { localStorage.removeItem(APP_KEY); } catch (e) {}  // fresh app: logged out, default settings
      st.started = true;
    }
    appOn();
    go(1);
  }

  function go(n) {
    if (n !== LAST) confirmRestart = false;
    step = n; st.step = n; save(st);
    render();
    if (n >= 1 && n <= NTASKS) openSheet(true);
    try { card.scrollTop = 0; } catch (e) {}
  }

  function button(cls, text, fn) {
    var b = document.createElement('button');
    b.className = 'btn ' + cls; b.type = 'button'; b.textContent = text; b.onclick = fn;
    return b;
  }

  function render() {
    var s = STEPS[step];
    body.classList.toggle('step-intro', step === 0);
    body.classList.toggle('step-task', step >= 1 && step <= NTASKS);
    body.classList.toggle('step-done', step === LAST);

    card.innerHTML = '<p class="eyebrow">' + s.eyebrow + '</p><h1>' + s.title + '</h1>' + s.html;
    var nav = document.createElement('div'); nav.className = 'nav';
    if (step === 0) {
      nav.appendChild(button('primary', st.started ? 'Continue to Task 1' : 'Start Task 1', start));
    } else if (step <= NTASKS) {
      nav.appendChild(button('ghost', 'Back', function () { go(step - 1); }));
      nav.appendChild(button('primary', step === NTASKS ? 'Finish' : 'Go to Task ' + (step + 1), function () { go(step + 1); }));
    } else {
      if (FORM_URL) nav.appendChild(button('primary', 'Back to the Google Form', function () { location.href = FORM_URL; }));
    }
    card.appendChild(nav);

    if (step === LAST) {
      // go back to any task (the app keeps what they did), or restart from zero
      var more = document.createElement('div'); more.className = 'done-more';
      more.innerHTML = '<h2>Want to try a task again?</h2><p>Go back to a task. Everything you did in the app stays as it is.</p>';
      var row = document.createElement('div'); row.className = 'task-jump';
      for (var t = 1; t <= NTASKS; t++) {
        (function (n) {
          var b = button('ghost', 'Task ' + n, function () { go(n); });
          b.title = STEPS[n].title;
          row.appendChild(b);
        })(t);
      }
      more.appendChild(row);
      if (!confirmRestart) {
        more.appendChild(button('ghost restart', 'Restart the study', function () { confirmRestart = true; render(); }));
      } else {
        var c = document.createElement('div'); c.className = 'confirm'; c.setAttribute('role', 'alert');
        c.innerHTML = '<p><b>Restart from the beginning?</b> This logs you out and clears everything you did in the app.</p>';
        var cr = document.createElement('div'); cr.className = 'nav';
        cr.appendChild(button('ghost', 'Cancel', function () { confirmRestart = false; render(); }));
        cr.appendChild(button('primary danger', 'Yes, restart', restart));
        c.appendChild(cr);
        more.appendChild(c);
      }
      card.appendChild(more);
    }

    // phones: "Hide task" under the card
    var hide = button('ghost sheet-close', 'Hide task and use the app', function () { openSheet(false); });
    card.appendChild(hide);

    prog.innerHTML = '';
    for (var i = 1; i <= NTASKS; i++) {
      var seg = document.createElement('span');
      seg.className = i < step ? 'done' : (i === step ? 'now' : '');
      prog.appendChild(seg);
    }
    prog.setAttribute('aria-label', step >= 1 && step <= NTASKS ? 'Task ' + step + ' of ' + NTASKS : '');
    if (s.short) mtitle.textContent = 'Task ' + step + ' of ' + NTASKS + ' · ' + s.short;
    document.title = 'SilverScroll study · ' + (step === 0 ? 'Introduction' : step === LAST ? 'Completion' : 'Task ' + step);
  }

  // ---------- phones: task sheet ----------
  var toggle = $('sheet-toggle');
  function openSheet(on) {
    body.classList.toggle('sheet-open', !!on);
    toggle.textContent = on ? 'Hide task' : 'Show task';
    toggle.setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  toggle.onclick = function () { openSheet(!body.classList.contains('sheet-open')); };

  // ---------- desktop: scale the phone to fit ----------
  var mq = window.matchMedia('(max-width: 760px)');
  function fit() {
    if (mq.matches) { phone.style.transform = ''; return; }
    var W = 410, H = 864; // phone + 10px frame on each side
    var availH = window.innerHeight - 48;
    var availW = window.innerWidth - 48 - 40 - 340;
    var k = Math.max(0.45, Math.min(1, availH / H, availW / W));
    phone.style.transform = 'scale(' + k + ')';
    phone.style.left = (10 * k) + 'px'; phone.style.top = (10 * k) + 'px';
    box.style.width = Math.round(W * k) + 'px';
    box.style.height = Math.round(H * k) + 'px';
  }
  window.addEventListener('resize', fit);
  if (mq.addEventListener) mq.addEventListener('change', fit);
  fit();

  if (st.started) appOn();
  render();
  openSheet(step >= 1 && step <= NTASKS);
})();
