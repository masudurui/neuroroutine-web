/* NeuroRoutine website: picks the look from the visitor's own clock.
   The White look in the day, the Black look at night, the same two looks as the app.
   To move the switch, change the two hours below (24-hour clock, the visitor's local time).
   This file is loaded in the <head>, so the page never flashes the wrong look first. */
(function () {
  "use strict";

  var LIGHT_FROM = 6; /* White look from 06:00 ... */
  var LIGHT_UNTIL = 18; /* ... until 18:00 */

  var root = document.documentElement;
  var hour = new Date().getHours();
  var light = hour >= LIGHT_FROM && hour < LIGHT_UNTIL;

  root.setAttribute("data-theme", light ? "light" : "dark");

  /* The browser bar on phones follows the page. */
  var bars = document.querySelectorAll('meta[name="theme-color"]');
  for (var i = 0; i < bars.length; i++) {
    bars[i].removeAttribute("media");
    bars[i].setAttribute("content", light ? "#f1f3f6" : "#161616");
  }
})();
