// Все филиалы работают одинаково: 10:00–22:00 по времени Астаны
const OPEN_HOUR = 10;
const CLOSE_HOUR = 22;
const ASTANA_UTC_OFFSET = 5;

// Открыт ли барбершоп прямо сейчас (по времени Астаны, где бы ни был клиент)
function isOpenNow() {
  const now = new Date();
  const astanaHour = (now.getUTCHours() + ASTANA_UTC_OFFSET) % 24;
  return astanaHour >= OPEN_HOUR && astanaHour < CLOSE_HOUR;
}

// Ссылка на WhatsApp филиала с готовым текстом сообщения
function whatsappLink(branch) {
  const text = "Здравствуйте! Хочу записаться в LOGOVO на " + branch.address;
  return "https://wa.me/" + branch.phone + "?text=" + encodeURIComponent(text);
}

// Ссылка на поиск филиала в 2GIS (там клиент построит маршрут)
function twoGisLink(branch) {
  return "https://2gis.kz/astana/search/" + encodeURIComponent("LOGOVO " + branch.address);
}

// ===== Услуги =====
// Цена с пробелами: 20000 → "20 000 ₸". null — прочерк, как в прайсе филиала
function formatPrice(price) {
  return price === null ? "—" : price.toLocaleString("ru-RU") + " ₸";
}

function renderServices() {
  const head = document.getElementById("price-head");
  const list = document.getElementById("service-list");

  // Шапка таблицы: «Услуга» и уровни мастеров
  head.innerHTML = '<th scope="col">Услуга</th>';
  levels.forEach(function (level) {
    head.innerHTML += '<th scope="col">' + level + '</th>';
  });

  services.forEach(function (service) {
    const note = service.note ? '<span class="prices__note">' + service.note + '</span>' : "";
    const row = document.createElement("tr");
    row.innerHTML = '<th scope="row"><span class="prices__name">' + service.name + '</span>' + note + '</th>';
    service.prices.forEach(function (price) {
      row.innerHTML += '<td>' + formatPrice(price) + '</td>';
    });
    list.appendChild(row);
  });
}

// ===== Филиалы =====
function renderBranches(query) {
  const list = document.getElementById("branch-list");
  const empty = document.getElementById("branch-empty");
  const open = isOpenNow();

  // Оставляем только филиалы, в адресе которых есть то, что ввёл клиент
  const found = branches.filter(function (branch) {
    return branch.address.toLowerCase().includes(query.toLowerCase());
  });

  list.innerHTML = "";
  empty.hidden = found.length > 0;

  found.forEach(function (branch) {
    const status = open
      ? '<span class="status status--open">Открыто · до 22:00</span>'
      : '<span class="status status--closed">Закрыто · откроется в 10:00</span>';

    const card = document.createElement("li");
    card.className = "branch";
    card.innerHTML =
      status +
      '<h3 class="branch__address">' + branch.address + '</h3>' +
      '<div class="branch__actions">' +
        '<a class="btn btn--small" target="_blank" rel="noopener" href="' + whatsappLink(branch) + '">Записаться в WhatsApp</a>' +
        '<a class="btn btn--small btn--ghost" target="_blank" rel="noopener" href="' + twoGisLink(branch) + '">2GIS</a>' +
      '</div>';
    list.appendChild(card);
  });
}

// Поиск: перерисовываем список при каждом вводе буквы
document.getElementById("branch-search").addEventListener("input", function (event) {
  renderBranches(event.target.value.trim());
});

renderServices();
renderBranches("");
