const $ = (selector) => document.querySelector(selector);
$("time").textContent = new Date().getFullYear();
function toggle(button, open) {
  button.setAttribute("aria-expanded", open);
  if (button.id === "menu") $("#nav").classList.toggle("open", open);
  else $(".floating").hidden = !open;
}
document.addEventListener("click", (e) => {
  for (const btn of [$("#menu"), $("#whatsapp")])
    toggle(
      btn,
      btn.contains(e.target) && btn.getAttribute("aria-expanded") === "false",
    );
});
document.onkeydown = (e) => {
  if (e.key === "Escape")
    for (const btn of [$("#menu"), $("#whatsapp")]) toggle(btn, false);
};
function active() {
  for (const a of document.querySelectorAll("nav a"))
    a.classList.toggle("active", a.href === location.href);
}
active();
window.onhashchange = active;
window.onscroll = () => ($("#top").hidden = scrollY < 500);
$("#top").onclick = () => scrollTo(0, 0);
$("#more")?.addEventListener("click", function () {
  const open = $(".grid").classList.toggle("open");
  this.setAttribute("aria-expanded", open);
  this.firstChild.textContent = open ? "कमी दाखवा " : "सर्व सेवा पहा ";
  this.querySelector("svg").style.rotate = open ? "180deg" : "0deg";
  if (!open) $("#services").scrollIntoView();
});
for (const a of document.querySelectorAll(".service"))
  a.onclick = () => ($("form").elements.service.value = a.textContent.trim());
for (const btn of document.querySelectorAll(".share"))
  btn.onclick = async () => {
    const url = new URL(btn.dataset.url, document.baseURI).href;
    try {
      if (navigator.share) return await navigator.share({ url });
      await navigator.clipboard.writeText(url);
      btn.parentNode.nextElementSibling.textContent = "दुवा कॉपी केला";
    } catch (e) {
      if (e.name !== "AbortError")
        btn.parentNode.nextElementSibling.textContent = url;
    }
  };
const form = $("form");
if (form) {
  const { phone, _honey } = form.elements,
    button = form.querySelector("button"),
    status = form.querySelector("output"),
    label = button.innerHTML;
  const digits = () =>
    phone.value
      .replace(/[०-९]/g, (d) => d.charCodeAt(0) - 2406)
      .replace(/[ -]/g, "")
      .replace(/^(?:\+?91|0)(?=\d{10}$)/, "");
  phone.oninput = () =>
    phone.setCustomValidity(
      /^[6-9]\d{9}$/.test(digits()) ? "" : "वैध दहा अंकी मोबाईल क्रमांक द्या.",
    );
  let pending = false,
    last;
  form.onsubmit = async (e) => {
    e.preventDefault();
    phone.oninput();
    if (pending || !form.reportValidity() || _honey.value) return;
    const data = Object.fromEntries(new FormData(form));
    data.phone = digits();
    const body = JSON.stringify(data);
    if (last === body) {
      status.textContent = "ही चौकशी आधीच पाठवली आहे.";
      return;
    }
    pending = true;
    button.disabled = true;
    button.textContent = "पाठवत आहोत…";
    status.textContent = "";
    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body,
        signal: AbortSignal.timeout(25000),
      });
      const result = await res.json();
      if (
        !res.ok ||
        ![true, "true"].includes(result.success) ||
        /activat|confirm your email/i.test(result.message)
      )
        throw Error();
      status.textContent = status.dataset.success;
      last = body;
      form.reset();
    } catch {
      status.textContent =
        "चौकशी मिळाल्याची पुष्टी झाली नाही. कृपया पुन्हा प्रयत्न करा किंवा फोनवर संपर्क साधा.";
    } finally {
      pending = false;
      button.disabled = false;
      button.innerHTML = label;
    }
  };
}
