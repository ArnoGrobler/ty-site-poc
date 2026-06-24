/* Small Adjustments — live clock + next upcoming class.
   The colon blinks via CSS; this just keeps HH:MM current and fills in the
   next class/workshop from the schedule below. */
(function () {
  function pad(n) { return String(n).padStart(2, '0'); }

  /* ---- live clock (HH:MM) ---- */
  var hh = document.querySelector('.hh');
  var mm = document.querySelector('.mm');
  function tick() {
    var d = new Date();
    hh.textContent = pad(d.getHours());
    mm.textContent = pad(d.getMinutes());
  }
  tick();
  setInterval(tick, 1000);

  /* ---- next upcoming class / workshop ----
     Placeholder schedule — wire this to the real booking data later. */
  var schedule = [
    { title: 'Skyting Online',      when: '2026-06-24T18:00' },
    { title: 'Yin & Breathwork',    when: '2026-06-26T07:30' },
    { title: 'Workshop: Backbends', when: '2026-06-29T10:00' }
  ];

  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmt(dt) {
    return DAYS[dt.getDay()] + ' ' + dt.getDate() + ' ' + MONTHS[dt.getMonth()] +
           ', ' + pad(dt.getHours()) + ':' + pad(dt.getMinutes());
  }

  var now = new Date();
  var next = schedule
    .map(function (s) { return { title: s.title, dt: new Date(s.when) }; })
    .filter(function (s) { return s.dt >= now; })
    .sort(function (a, b) { return a.dt - b.dt; })[0];

  var el = document.querySelector('[data-next]');
  if (el) el.textContent = next ? (next.title + ' — ' + fmt(next.dt)) : 'No upcoming classes';
})();
