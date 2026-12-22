/* Поиск и фильтрация по каталогу документов. */
"use strict";
document.addEventListener("DOMContentLoaded", function () {
  const documents = window.USSS_DOCUMENTS || [];
  const page = location.pathname.split("/").pop().replace(".html", "");
  const categoryMap = {
    codes: ["Кодексы"],
    laws: ["Законы"],
    security: ["USSS и безопасность"],
    regulations: ["Регламенты и уставы"],
    links: ["Ссылки и материалы"]
  };
  const allowed = categoryMap[page] || [];
  const list = page === "all" ? documents : documents.filter(function (doc) {
    return allowed.includes(doc.category);
  });
  const search = document.getElementById("docSearch");
  const sort = document.getElementById("docSort");
  const results = document.getElementById("docResults");
  const count = document.getElementById("docCount");

  function render() {
    const query = (search.value || "").trim().toLocaleLowerCase("ru");
    const mode = sort.value;
    const found = list.filter(function (doc) {
      return (doc.title + " " + doc.category + " " + doc.body)
        .toLocaleLowerCase("ru").includes(query);
    });
    found.sort(function (a, b) {
      if (mode === "za") return b.title.localeCompare(a.title, "ru");
      if (mode === "cat") return a.category.localeCompare(b.category, "ru") || a.title.localeCompare(b.title, "ru");
      return a.title.localeCompare(b.title, "ru");
    });
    count.textContent = "Найдено документов: " + found.length;
    results.innerHTML = found.map(function (doc, index) {
      const safeTitle = escapeHtml(doc.title);
      const safeCategory = escapeHtml(doc.category);
      const safeBody = escapeHtml(doc.body);
      return '<details class="document"><summary><span class="doc-number">' +
        String(index + 1).padStart(2, "0") + '</span><span><b>' + safeTitle +
        '</b><small>' + safeCategory + '</small></span></summary><pre>' +
        safeBody + '</pre></details>';
    }).join("") || '<div class="empty">По вашему запросу ничего не найдено.</div>';
  }
  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, function (char) {
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char];
    });
  }
  search.addEventListener("input", render);
  sort.addEventListener("change", render);
  render();
});
