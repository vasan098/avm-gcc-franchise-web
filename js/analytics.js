window.AVM = window.AVM || {};

/**
 * Google Analytics 4 (Property: G-3G6LNS6X9V for bbc.avmlabs.com)
 *
 * Provides central tracking, GA4 initialization, and the AVM.track helper.
 * AVM.track(name, params) sends custom events in Google's standard vocabulary:
 * - search: keyword searched in rate list
 * - view_item: test detail drawer opened
 * - add_to_cart / remove_from_cart: test added/removed from custom health profile
 * - clear_profile: custom profile cleared
 * - file_download: rate list or profile exported to CSV/Excel
 * - print_profile: print/share profile view opened
 */
(function () {
  "use strict";

  var MEASUREMENT_ID = (window.AVM && AVM.CONFIG && AVM.CONFIG.GA_MEASUREMENT_ID) || "";

  // Opt-out guard if needed
  if (window.AVM_DISABLE_ANALYTICS === true || !MEASUREMENT_ID) {
    AVM.track = function () {};
    return;
  }

  window.dataLayer = window.dataLayer || [];

  function gtag() {
    window.dataLayer.push(arguments);
  }

  window.gtag = window.gtag || gtag;

  gtag("js", new Date());

  var configParams = {};
  if (window.AVM_ANALYTICS_INTERNAL === true) {
    configParams.traffic_type = "internal";
  }

  gtag("config", MEASUREMENT_ID, configParams);

  // Avoid injecting duplicate script tag if already present in head
  if (!document.querySelector('script[src*="' + MEASUREMENT_ID + '"]')) {
    var tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + MEASUREMENT_ID;
    document.head.appendChild(tag);
  }

  /**
   * Sends an analytics event to GA4.
   * Never pass personal identifiable information (PII).
   */
  AVM.track = function (name, params) {
    if (!name) return;
    if (typeof window.gtag === "function") {
      window.gtag("event", name, params || {});
    }
  };

  AVM.analyticsId = MEASUREMENT_ID;
  AVM.analyticsInternal = window.AVM_ANALYTICS_INTERNAL === true;
})();
