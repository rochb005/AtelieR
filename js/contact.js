(function () {
  "use strict";

  const form = document.getElementById("contact-form");
  if (!form) return;

  const success = document.getElementById("form-success");
  const message = document.getElementById("c-message");
  const count = document.getElementById("c-count");
  const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

  const fields = {
    name:    { el: document.getElementById("c-name"),    err: document.getElementById("c-name-err"),
               check: v => (v.trim().length < 2 ? "Please tell us your name." : "") },
    email:   { el: document.getElementById("c-email"),   err: document.getElementById("c-email-err"),
               check: v => (!EMAIL_RE.test(v.trim()) ? "Please enter a valid email address." : "") },
    topic:   { el: document.getElementById("c-topic"),   err: document.getElementById("c-topic-err"),
               check: v => (!v ? "Please choose a topic." : "") },
    message: { el: message,                              err: document.getElementById("c-message-err"),
               check: v => (v.trim().length < 10 ? "Please write at least 10 characters." : "") },
  };

  function validate(field) {
    const msg = field.check(field.el.value);
    field.err.textContent = msg;
    field.el.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }

  // Validate a field when the user leaves it, then re-check as they fix it
  Object.values(fields).forEach(f => {
    f.el.addEventListener("blur", () => validate(f));
    f.el.addEventListener("input", () => { if (f.el.getAttribute("aria-invalid") === "true") validate(f); });
  });

  message.addEventListener("input", () => { count.textContent = message.value.length + " / " + message.maxLength; });

  form.addEventListener("submit", e => {
    e.preventDefault();

    // Spam trap: bots fill hidden fields. Pretend success and send nothing.
    const trapped = form.elements.website.value !== "";

    const results = Object.values(fields).map(validate);
    if (results.includes(false)) {
      Object.values(fields).find(f => f.el.getAttribute("aria-invalid") === "true").el.focus();
      return;
    }

    if (!trapped) {
      // DEMO: nothing is sent. To send for real, see "Connecting a real backend" below.
    }

    document.getElementById("success-name").textContent = fields.name.el.value.trim().split(" ")[0];
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });

  document.getElementById("send-another").addEventListener("click", () => {
    form.reset();
    count.textContent = "0 / " + message.maxLength;
    Object.values(fields).forEach(f => { f.err.textContent = ""; f.el.removeAttribute("aria-invalid"); });
    success.hidden = true;
    form.hidden = false;
    fields.name.el.focus();
  });
})();