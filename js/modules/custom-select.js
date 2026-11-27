window.AVM = window.AVM || {};
AVM.modules = AVM.modules || {};

(function () {
  function initCustomSelect(select) {
    if (!select || select.dataset.customized === "true") return;
    select.dataset.customized = "true";
    select.classList.add("custom-select-native-hidden");

    const parent = select.parentElement;
    const dropdown = document.createElement("div");
    dropdown.className = "custom-dropdown";
    dropdown.id = (select.id || "select") + "Dropdown";

    const triggerBtn = document.createElement("button");
    triggerBtn.type = "button";
    triggerBtn.className = "custom-dropdown__btn";
    triggerBtn.setAttribute("aria-haspopup", "listbox");
    triggerBtn.setAttribute("aria-expanded", "false");

    const labelSpan = document.createElement("span");
    labelSpan.className = "custom-dropdown__label";

    const arrowSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    arrowSvg.setAttribute("class", "custom-dropdown__arrow");
    arrowSvg.setAttribute("viewBox", "0 0 24 24");
    arrowSvg.setAttribute("fill", "none");
    arrowSvg.setAttribute("aria-hidden", "true");
    arrowSvg.innerHTML = '<path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';

    triggerBtn.appendChild(labelSpan);
    triggerBtn.appendChild(arrowSvg);

    const menu = document.createElement("div");
    menu.className = "custom-dropdown__menu";
    menu.setAttribute("role", "listbox");
    menu.hidden = true;

    function buildOptions() {
      menu.innerHTML = "";
      const selectedOption = select.options[select.selectedIndex] || select.options[0];
      labelSpan.textContent = selectedOption ? selectedOption.text : "";

      Array.from(select.options).forEach(opt => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "custom-dropdown__item" + (opt.value === select.value ? " is-selected" : "");
        item.dataset.value = opt.value;
        item.innerHTML = `<span>${opt.text}</span><svg class="custom-dropdown__check" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

        item.addEventListener("click", (e) => {
          e.stopPropagation();
          if (select.value !== opt.value) {
            select.value = opt.value;
            select.dispatchEvent(new Event("change", { bubbles: true }));
          }
          closeMenu();
        });

        menu.appendChild(item);
      });
    }

    function openMenu() {
      // Close other open custom dropdowns
      document.querySelectorAll(".custom-dropdown.is-open").forEach(d => {
        if (d !== dropdown) {
          d.classList.remove("is-open");
          const m = d.querySelector(".custom-dropdown__menu");
          const b = d.querySelector(".custom-dropdown__btn");
          if (m) m.hidden = true;
          if (b) b.setAttribute("aria-expanded", "false");
        }
      });
      dropdown.classList.add("is-open");
      menu.hidden = false;
      triggerBtn.setAttribute("aria-expanded", "true");
    }

    function closeMenu() {
      dropdown.classList.remove("is-open");
      menu.hidden = true;
      triggerBtn.setAttribute("aria-expanded", "false");
    }

    triggerBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (dropdown.classList.contains("is-open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    select.addEventListener("change", () => {
      buildOptions();
    });

    const observer = new MutationObserver(() => {
      buildOptions();
    });
    observer.observe(select, { childList: true, subtree: true });

    const handleOutsideClick = (e) => {
      if (!dropdown.contains(e.target)) {
        closeMenu();
      }
    };
    document.addEventListener("click", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick, { passive: true });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && dropdown.classList.contains("is-open")) {
        closeMenu();
        triggerBtn.focus();
      }
    });

    buildOptions();

    dropdown.appendChild(triggerBtn);
    dropdown.appendChild(menu);
    parent.appendChild(dropdown);
  }

  AVM.modules.customSelect = { initCustomSelect };
})();
