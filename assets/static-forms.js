/*
 * Static replacement for the WordPress (MetForm) contact form backend.
 *
 * - If FORM_ENDPOINT is set (e.g. a Formspree / Getform / Basin URL), form data is POSTed there.
 * - Otherwise the visitor's e-mail app opens with the message pre-filled, addressed to TO_EMAIL.
 */
(function () {
  var FORM_ENDPOINT = '';            // e.g. 'https://formspree.io/f/xxxxxxx'
  var TO_EMAIL = 'hello@creastic.com';
  var SUCCESS_TEXT = 'Thank you! Your message has been sent.';

  function collect(form) {
    var data = new FormData(form), lines = [], obj = {};
    data.forEach(function (v, k) {
      if (typeof v !== 'string' || !v.trim() || /^(_|action|form_nonce|hidden-fields)/i.test(k)) return;
      var label = k.replace(/^mf-/, '').replace(/[-_]+/g, ' ');
      obj[label] = v; lines.push(label + ': ' + v);
    });
    return { obj: obj, text: lines.join('\n') };
  }

  function notify(form, text, ok) {
    var box = form.querySelector('.static-form-msg');
    if (!box) {
      box = document.createElement('div');
      box.className = 'static-form-msg';
      box.style.cssText = 'margin-top:16px;padding:12px 16px;border-radius:8px;font-size:15px;';
      form.appendChild(box);
    }
    box.style.background = ok ? '#e7f6ec' : '#fdecec';
    box.style.color = ok ? '#1e6b3a' : '#9b1c1c';
    box.textContent = text;
  }

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || !form.matches || !form.matches('.metform-form-content, form[data-static-form]')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var d = collect(form);
    if (FORM_ENDPOINT) {
      fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(d.obj) })
        .then(function (r) { if (!r.ok) throw 0; form.reset(); notify(form, SUCCESS_TEXT, true); })
        .catch(function () { notify(form, 'Sorry, something went wrong. Please e-mail us at ' + TO_EMAIL + '.', false); });
    } else {
      window.location.href = 'mailto:' + TO_EMAIL + '?subject=' + encodeURIComponent('Website enquiry') + '&body=' + encodeURIComponent(d.text);
      notify(form, 'Your e-mail app has opened with your message — just press send.', true);
    }
  }, true);
})();
