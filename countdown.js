// The countdown to the beta on 1 February 2027 (midnight UK time, which is GMT in February). Runs only in the
// visitor's browser: nothing is sent anywhere, and without JavaScript the page still shows the date.
(function () {
  var box = document.getElementById('countdown');
  if (!box) return;
  var target = Date.parse(box.getAttribute('data-target'));
  var parts = { days: box.querySelector('[data-unit="days"]'), hours: box.querySelector('[data-unit="hours"]'), minutes: box.querySelector('[data-unit="minutes"]'), seconds: box.querySelector('[data-unit="seconds"]') };
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function tick() {
    var left = Math.max(0, target - Date.now());
    if (left === 0) { box.hidden = true; var done = document.getElementById('countdown-done'); if (done) done.hidden = false; return; }
    var s = Math.floor(left / 1000);
    parts.days.textContent = String(Math.floor(s / 86400));
    parts.hours.textContent = pad(Math.floor(s % 86400 / 3600));
    parts.minutes.textContent = pad(Math.floor(s % 3600 / 60));
    parts.seconds.textContent = pad(s % 60);
    setTimeout(tick, 1000 - (Date.now() % 1000));
  }
  box.hidden = false;
  tick();
})();
