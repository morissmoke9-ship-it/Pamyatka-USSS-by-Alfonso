/* Общие интерактивные элементы сайта: меню, печать, подсветка навигации. */
"use strict";
document.addEventListener("DOMContentLoaded", function () {
  const menuButton = document.getElementById("menu");
  const sidebar = document.getElementById("sidebar");
  const printButton = document.getElementById("print");

  if (menuButton && sidebar) {
    menuButton.addEventListener("click", function () {
      sidebar.classList.toggle("open");
    });
    document.addEventListener("click", function (event) {
      if (window.innerWidth <= 900 &&
          sidebar.classList.contains("open") &&
          !sidebar.contains(event.target) &&
          !menuButton.contains(event.target)) {
        sidebar.classList.remove("open");
      }
    });
  }

  if (printButton) {
    printButton.addEventListener("click", function () {
      window.print();
    });
  }
});
