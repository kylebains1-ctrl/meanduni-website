// Passes the "ref" from this page's address (for example meanduni.com/?ref=bristol-hiking) on to the waitlist form,
// so we know which society, poster or post a student came from. Nothing is stored or sent anywhere by this page.
(function () {
  var m = /[?&]ref=([a-z0-9-]{1,40})(?:&|$)/i.exec(window.location.search);
  if (!m) return;
  var ref = m[1].toLowerCase();
  var links = document.querySelectorAll('a.js-waitlist');
  for (var i = 0; i < links.length; i++) {
    var href = links[i].getAttribute('href');
    links[i].setAttribute('href', href + (href.indexOf('?') === -1 ? '?' : '&') + 'ref=' + ref);
  }
})();
