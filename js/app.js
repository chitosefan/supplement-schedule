/**
 * 保健品排程網頁 V1.1 — 極簡 2 步互動狀態機控制器（樂高式 UI 控制層）
 * 100% 本機瀏覽器運算，不向任何外部伺服器傳送勾選資料。
 */
(function () {
  "use strict";

  const rulesData = window.RULES_DATA;
  const scheduler = window.SupplementScheduler;
  const cardRenderer = window.CardRenderer;

  if (!rulesData || !scheduler) {
    console.error("規則庫或排程模組未載入");
    return;
  }

  // 應用程式狀態（極簡 2 步：Step 1 選品項 -> Step 2 看時間表與注意事項）
  const state = {
    currentStep: 1,
    activeCategory: "all",
    searchQuery: "",
    selectedIds: new Set(),
    activePlanTab: "recommended",
    seniorFont: false,
    latestReport: null,
    latestCardResult: null,
  };

  // DOM 節點快取
  const els = {
    fontToggleBtn: document.getElementById("fontToggleBtn"),
    stepNavs: [
      document.getElementById("stepNav1"),
      document.getElementById("stepNav2"),
    ],
    stepPanels: [
      document.getElementById("stepPanel1"),
      document.getElementById("stepPanel2"),
    ],
    searchInput: document.getElementById("searchInput"),
    searchClearBtn: document.getElementById("searchClearBtn"),
    drugNoticeContainer: document.getElementById("drugNoticeContainer"),
    presetBar: document.getElementById("presetBar"),
    presetButtonsWrap: document.getElementById("presetButtonsWrap"),
    clearSelectionBtn: document.getElementById("clearSelectionBtn"),
    categoryTabs: document.getElementById("categoryTabs"),
    supplementsSection: document.getElementById("supplementsSection"),
    supplementsSubtitle: document.getElementById("supplementsSubtitle"),
    supplementGrid: document.getElementById("supplementGrid"),
    combosSection: document.getElementById("combosSection"),
    comboGrid: document.getElementById("comboGrid"),
    emptySearchBox: document.getElementById("emptySearchBox"),
    step1BottomBar: document.getElementById("step1BottomBar"),
    selectedCountText: document.getElementById("selectedCountText"),
    selectedChipsText: document.getElementById("selectedChipsText"),
    goStep2Btn: document.getElementById("goStep2Btn"),
    resultSummarySub: document.getElementById("resultSummarySub"),
    dangerAnchorBar: document.getElementById("dangerAnchorBar"),
    tabRecommendedBtn: document.getElementById("tabRecommendedBtn"),
    tabLazyBtn: document.getElementById("tabLazyBtn"),
    plansContainer: document.getElementById("plansContainer"),
    noticesSection: document.getElementById("noticesSection"),
    synergyContainer: document.getElementById("synergyContainer"),
    alertsContainer: document.getElementById("alertsContainer"),
    waterReminderBanner: document.getElementById("waterReminderBanner"),
    openExportModalBtn: document.getElementById("openExportModalBtn"),
    editItemsBtn: document.getElementById("editItemsBtn"),
    resetAllBtn: document.getElementById("resetAllBtn"),
    disclaimerBox: document.getElementById("disclaimerBox"),
    pngModal: document.getElementById("pngModal"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    generatedCardImg: document.getElementById("generatedCardImg"),
    directDownloadBtn: document.getElementById("directDownloadBtn"),
    nativeShareBtn: document.getElementById("nativeShareBtn"),
  };

  // 建立名稱查找索引
  const itemById = new Map();
  (rulesData.supplements || []).forEach((s) => itemById.set(s.id, s));
  (rulesData.combos || []).forEach((c) => itemById.set(c.id, c));

  /**
   * 安全跳脫 HTML 字元，防止 XSS 注入。
   */
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * 平滑捲動至下方注意事項區塊。
   */
  function scrollToNotices() {
    if (els.noticesSection) {
      els.noticesSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /**
   * 切換 18px 一般字體與 22px 長輩大字模式（儲存於本機 localStorage）。
   */
  function applyFontMode(isSenior) {
    state.seniorFont = Boolean(isSenior);
    document.body.classList.toggle("senior-mode", state.seniorFont);
    els.fontToggleBtn.setAttribute("aria-pressed", state.seniorFont ? "true" : "false");
    els.fontToggleBtn.textContent = state.seniorFont ? "🔍 長輩大字：開" : "🔍 長輩大字：關";
    try {
      localStorage.setItem("supp_senior_font", state.seniorFont ? "1" : "0");
    } catch (_) {}
  }

  /**
   * 渲染快速情境包按鈕。
   */
  function renderPresetButtons() {
    els.presetButtonsWrap.innerHTML = "";
    (rulesData.preset_packs || []).forEach((pack) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset-btn";
      btn.textContent = pack.label;
      btn.addEventListener("click", () => {
        state.selectedIds.clear();
        (pack.items || []).forEach((id) => state.selectedIds.add(id));
        state.searchQuery = "";
        els.searchInput.value = "";
        els.searchClearBtn.classList.remove("visible");
        renderStep1();
      });
      els.presetButtonsWrap.appendChild(btn);
    });
  }

  /**
   * 渲染 6 大分類頁籤與各分類已勾選數量徽章。
   */
  function renderCategoryTabs() {
    const countsByCat = {};
    state.selectedIds.forEach((id) => {
      const obj = itemById.get(id);
      if (obj && obj.category) {
        countsByCat[obj.category] = (countsByCat[obj.category] || 0) + 1;
      }
    });

    const tabs = [{ id: "all", label: "全部品項" }, ...(rulesData.categories || [])];
    els.categoryTabs.innerHTML = "";

    tabs.forEach((tab) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cat-tab" + (state.activeCategory === tab.id ? " active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", state.activeCategory === tab.id ? "true" : "false");

      const count =
        tab.id === "all" ? state.selectedIds.size : countsByCat[tab.id] || 0;
      const badgeHtml = count > 0 ? `<span class="cat-badge">${count}</span>` : "";
      btn.innerHTML = `<span>${escapeHtml(tab.label)}</span>${badgeHtml}`;

      btn.addEventListener("click", () => {
        state.activeCategory = tab.id;
        renderStep1();
      });
      els.categoryTabs.appendChild(btn);
    });
  }

  /**
   * 建立單一品項或複方的點選按鈕卡片。
   */
  function createItemCardButton(item, isCombo) {
    const isSelected = state.selectedIds.has(item.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "supp-card-btn" + (isSelected ? " selected" : "");
    btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
    btn.dataset.itemId = item.id;

    const subHtml = item.name_sub
      ? `<span class="supp-sub">(${escapeHtml(item.name_sub)})</span>`
      : "";
    const aliasText = isCombo
      ? `含：${(item.include_ids || [])
          .map((id) => (itemById.get(id) ? itemById.get(id).name : id))
          .join("＋")}`
      : (item.aliases || []).slice(0, 2).join("、");

    btn.innerHTML = `
      <div class="supp-info">
        <div class="supp-name-row">
          <span class="supp-name">${escapeHtml(item.name)}</span>
          ${subHtml}
        </div>
        <div class="supp-alias-hint">${escapeHtml(aliasText)}</div>
      </div>
      <span class="check-circle" aria-hidden="true">✓</span>
    `;

    btn.addEventListener("click", () => {
      if (state.selectedIds.has(item.id)) {
        state.selectedIds.delete(item.id);
      } else {
        state.selectedIds.add(item.id);
      }
      renderStep1();
    });

    return btn;
  }

  /**
   * 渲染藥品名靜態提示區（搜尋維骨力、合利他命、表飛鳴、愛喜時提示為藥品）。
   */
  function renderDrugNotices(drugNotices) {
    els.drugNoticeContainer.innerHTML = "";
    if (!drugNotices || drugNotices.length === 0) return;

    drugNotices.forEach((notice) => {
      const card = document.createElement("div");
      card.className = "drug-notice-card";

      const relatedSupp = notice.related_supplement_id
        ? itemById.get(notice.related_supplement_id)
        : null;

      let altBtnHtml = "";
      if (relatedSupp) {
        const alreadySelected = state.selectedIds.has(relatedSupp.id);
        altBtnHtml = `
          <button type="button" class="drug-alt-btn" data-rel-id="${escapeHtml(relatedSupp.id)}">
            ${
              alreadySelected
                ? `✓ 已勾選一般食品級「${escapeHtml(relatedSupp.name)}」`
                : `＋ 改勾選一般食品級「${escapeHtml(relatedSupp.name)}」`
            }
          </button>
        `;
      }

      card.innerHTML = `
        <div class="drug-notice-title">💡 藥品級品名提醒：${escapeHtml(notice.brand)}</div>
        <div class="drug-notice-msg">${escapeHtml(notice.message)}</div>
        ${altBtnHtml}
      `;

      const altBtn = card.querySelector(".drug-alt-btn");
      if (altBtn && relatedSupp) {
        altBtn.addEventListener("click", () => {
          state.selectedIds.add(relatedSupp.id);
          renderStep1();
        });
      }

      els.drugNoticeContainer.appendChild(card);
    });
  }

  /**
   * 更新底部固定已選統計列與按鈕可用狀態。
   */
  function updateBottomSelectionBar() {
    const count = state.selectedIds.size;
    els.clearSelectionBtn.style.display = count > 0 ? "inline-flex" : "none";

    if (count === 0) {
      els.selectedCountText.textContent = "尚未選擇保健品";
      els.selectedChipsText.textContent = "請點選上方品項（建議 1～5 項）";
      els.goStep2Btn.disabled = true;
      els.stepNavs[1].disabled = true;
    } else {
      const names = Array.from(state.selectedIds).map((id) => {
        const obj = itemById.get(id);
        return obj ? obj.name : id;
      });
      els.selectedCountText.textContent = `已選 ${count} 項保健品`;
      els.selectedChipsText.textContent = names.join("、");
      els.goStep2Btn.disabled = false;
      els.stepNavs[1].disabled = false;
    }
  }

  /**
   * 完整渲染 Step 1 選品項畫面。
   */
  function renderStep1() {
    const searchRes = scheduler.searchCatalog(state.searchQuery, rulesData);
    const isSearching = searchRes.isSearching;

    els.categoryTabs.style.display = isSearching ? "none" : "flex";
    els.presetBar.style.display = isSearching ? "none" : "flex";

    renderDrugNotices(searchRes.drugNotices);
    if (!isSearching) {
      renderCategoryTabs();
    }

    let visibleSupps = searchRes.supplements;
    let visibleCombos = searchRes.combos;

    if (!isSearching && state.activeCategory !== "all") {
      visibleSupps = visibleSupps.filter((s) => s.category === state.activeCategory);
      visibleCombos = visibleCombos.filter((c) => c.category === state.activeCategory);
    }

    els.supplementGrid.innerHTML = "";
    els.comboGrid.innerHTML = "";

    // 在「全部品項」且非搜尋狀態下，依 6 大分類分組呈現
    if (!isSearching && state.activeCategory === "all") {
      els.supplementsSubtitle.style.display = "none";
      els.supplementGrid.style.display = "block";

      (rulesData.categories || []).forEach((cat) => {
        const catItems = visibleSupps.filter((s) => s.category === cat.id);
        if (catItems.length === 0) return;

        const heading = document.createElement("div");
        heading.className = "section-subtitle";
        heading.textContent = cat.label;
        els.supplementGrid.appendChild(heading);

        const subGrid = document.createElement("div");
        subGrid.className = "item-grid";
        catItems.forEach((item) => {
          subGrid.appendChild(createItemCardButton(item, false));
        });
        els.supplementGrid.appendChild(subGrid);
      });
    } else {
      els.supplementGrid.style.display = "grid";
      els.supplementsSubtitle.style.display =
        isSearching && visibleSupps.length > 0 ? "block" : "none";
      visibleSupps.forEach((item) => {
        els.supplementGrid.appendChild(createItemCardButton(item, false));
      });
    }

    els.supplementsSection.style.display = visibleSupps.length > 0 ? "block" : "none";
    els.combosSection.style.display = visibleCombos.length > 0 ? "block" : "none";

    visibleCombos.forEach((combo) => {
      els.comboGrid.appendChild(createItemCardButton(combo, true));
    });

    const totalShown =
      visibleSupps.length + visibleCombos.length + searchRes.drugNotices.length;
    els.emptySearchBox.style.display = totalShown === 0 ? "block" : "none";

    updateBottomSelectionBar();
  }

  /**
   * 建立單一排程方案（一般推薦吃法 或 懶人省時吃法）的時間軸區塊 DOM。
   * 時段顯示格式：「起床空腹（07:00）」、「早餐（隨餐／飯後）（08:00）」等，品項旁不另加隨餐/飯後標籤。
   */
  function buildPlanBoxElement(title, badgeText, plan, isPrimary, modeNote) {
    const box = document.createElement("div");
    box.className = "plan-box" + (isPrimary ? " primary-plan" : "");

    let html = `
      <div class="plan-header">
        <div class="plan-title">${escapeHtml(title)}</div>
        <span class="plan-badge">${escapeHtml(badgeText)}</span>
      </div>
    `;

    if (modeNote) {
      html += `<div class="plan-note">💡 ${escapeHtml(modeNote)}</div>`;
    }

    plan.groups.forEach((grp) => {
      html += `
        <div class="slot-group">
          <div class="slot-header">
            <span>🕒 ${escapeHtml(grp.slotLabel)}（${escapeHtml(grp.refTime)}）</span>
          </div>
          <div class="slot-items">
      `;

      grp.items.forEach((unit, uIdx) => {
        const drawerId = `drawer_${isPrimary ? "p1" : "p2"}_${grp.slotId}_${unit.id}_${uIdx}`;
        const hasExtra = unit.extraNotices && unit.extraNotices.length > 0;
        const dangerTagHtml = unit.hasDangerRule
          ? `<button type="button" class="danger-mini-tag" title="跳至下方紅卡禁忌">🔴 留意下方紅卡 ↓</button>`
          : "";
        const infoBtnHtml = hasExtra
          ? `<button type="button" class="info-toggle-btn" data-target="${escapeHtml(
              drawerId
            )}" aria-expanded="false">ⓘ 注意</button>`
          : "";
        const extraHtml = hasExtra
          ? `<div id="${escapeHtml(drawerId)}" class="extra-notice-drawer">${unit.extraNotices
              .map((n) => `• ${escapeHtml(n)}`)
              .join("<br>")}</div>`
          : "";

        const displayName = unit.nameSub
          ? `${escapeHtml(unit.name)}（${escapeHtml(unit.nameSub)}）`
          : escapeHtml(unit.name);

        html += `
          <div class="timeline-item">
            <div class="timeline-item-top">
              <div class="timeline-item-name">
                <span>${displayName}</span>
                ${dangerTagHtml}
              </div>
              ${infoBtnHtml}
            </div>
            <div class="timeline-item-tip">${escapeHtml(unit.tip)}</div>
            ${extraHtml}
          </div>
        `;
      });

      html += `
          </div>
        </div>
      `;
    });

    box.innerHTML = html;

    // 綁定「ⓘ 注意」展開／收合按鈕
    box.querySelectorAll(".info-toggle-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-target");
        const drawer = document.getElementById(targetId);
        if (!drawer) return;
        const willOpen = !drawer.classList.contains("open");
        drawer.classList.toggle("open", willOpen);
        btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
        btn.textContent = willOpen ? "✕ 收合" : "ⓘ 注意";
      });
    });

    // 點擊品項上的紅標小按鈕可平滑捲動到下方注意事項區
    box.querySelectorAll(".danger-mini-tag").forEach((tag) => {
      tag.addEventListener("click", scrollToNotices);
    });

    return box;
  }

  /**
   * 依當前選中的分頁（一般推薦 或 懶人吃法）原地渲染單一時間表卡片。
   */
  function renderActivePlanBox() {
    if (!state.latestReport) return;
    const isLazy = state.activePlanTab === "lazy";

    els.tabRecommendedBtn.classList.toggle("active", !isLazy);
    els.tabRecommendedBtn.setAttribute("aria-selected", !isLazy ? "true" : "false");
    els.tabLazyBtn.classList.toggle("active", isLazy);
    els.tabLazyBtn.setAttribute("aria-selected", isLazy ? "true" : "false");

    els.plansContainer.innerHTML = "";
    if (isLazy) {
      els.plansContainer.appendChild(
        buildPlanBoxElement(
          "⚡ 懶人省時吃法",
          "最大交集集約",
          state.latestReport.lazyPlan,
          true,
          rulesData.fixed_texts.lazy_mode_note
        )
      );
    } else {
      els.plansContainer.appendChild(
        buildPlanBoxElement(
          "🌟 一般推薦吃法",
          "依特性分時段",
          state.latestReport.recommendedPlan,
          true,
          null
        )
      );
    }
  }

  /**
   * 計算並渲染 Step 2 結果頁（嚴格依 1->3->4->2->5 視覺順序呈現）。
   */
  function renderResultStep() {
    const selectedArr = Array.from(state.selectedIds);
    const report = scheduler.generateFullPlan(selectedArr, rulesData);
    state.latestReport = report;
    state.latestCardResult = null;
    els.stepNavs[1].disabled = false;

    const itemNames = report.units.map((u) => u.name).join("、");
    els.resultSummarySub.textContent = `已選 ${report.units.length} 項：${itemNames}`;

    // [1] 頂部 1 行迷你紅卡跳轉錨點（僅有紅卡時顯示）
    if (report.dangerCards.length > 0) {
      els.dangerAnchorBar.style.display = "block";
      els.dangerAnchorBar.textContent = `🔴 含 ${report.dangerCards.length} 項重要用藥／體質禁忌，請務必查看下方注意事項 ↓`;
    } else {
      els.dangerAnchorBar.style.display = "none";
    }

    // [3] 依當前快捷分頁渲染對應吃法時間軸
    renderActivePlanBox();

    // [4] 注意事項區（綠燈搭配加分 + 紅卡禁忌 + 黃卡提醒）
    els.synergyContainer.innerHTML = "";
    report.synergyCards.forEach((syn) => {
      const div = document.createElement("div");
      div.className = "alert-card synergy";
      div.innerHTML = `
        <div class="alert-meta">🤝 搭配加分｜${escapeHtml(syn.title)}</div>
        <div class="alert-msg">${escapeHtml(syn.message)}</div>
      `;
      els.synergyContainer.appendChild(div);
    });

    els.alertsContainer.innerHTML = "";
    const allAlerts = [...report.dangerCards, ...report.warningCards];
    if (allAlerts.length === 0) {
      const safeDiv = document.createElement("div");
      safeDiv.className = "alert-card synergy";
      safeDiv.innerHTML = `
        <div class="alert-meta">✅ 基本安全檢核</div>
        <div class="alert-msg">所選品項無特殊交互衝突，請依時間表配常溫白開水食用</div>
      `;
      els.alertsContainer.appendChild(safeDiv);
    } else {
      allAlerts.forEach((card) => {
        const div = document.createElement("div");
        div.className = `alert-card ${card.level}`;
        const scopeText =
          card.matchedNames && card.matchedNames.length > 0
            ? `${card.categoryLabel}｜${card.matchedNames.join("、")}`
            : card.categoryLabel;
        div.innerHTML = `
          <div class="alert-meta">${escapeHtml(card.icon)} ${escapeHtml(scopeText)}</div>
          <div class="alert-msg">${escapeHtml(card.message)}</div>
        `;
        els.alertsContainer.appendChild(div);
      });
    }

    // [2] 固定白開水標記橫幅 ＆ [5] 底部免責條款
    els.waterReminderBanner.textContent = `💧 ${rulesData.fixed_texts.water_reminder}`;
    els.disclaimerBox.textContent = rulesData.fixed_texts.disclaimer;
  }

  /**
   * 切換步驟（1 或 2）並同步瀏覽器歷史紀錄（防止 LINE 返回鍵直接跳離網頁）。
   */
  function goToStep(stepNum, pushHistory) {
    if (stepNum > 1 && state.selectedIds.size === 0) {
      stepNum = 1;
    }
    state.currentStep = stepNum;

    els.stepPanels.forEach((panel, idx) => {
      panel.classList.toggle("active", idx + 1 === stepNum);
    });

    els.stepNavs.forEach((pill, idx) => {
      const s = idx + 1;
      pill.classList.toggle("active", s === stepNum);
      pill.classList.toggle("completed", s < stepNum);
    });

    els.step1BottomBar.style.display = stepNum === 1 ? "block" : "none";

    if (stepNum === 2) {
      renderResultStep();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });

    if (pushHistory) {
      try {
        history.pushState({ step: stepNum }, "", `#step${stepNum}`);
      } catch (_) {}
    }
  }

  /**
   * 開啟 9:16 大字 PNG 圖卡預覽與 LINE 長按另存彈窗。
   */
  async function openPngModal() {
    if (!state.latestReport || !cardRenderer) return;

    els.openExportModalBtn.disabled = true;
    const origText = els.openExportModalBtn.textContent;
    els.openExportModalBtn.textContent = "⏳ 正在產出高清圖卡...";

    try {
      const result = await cardRenderer.renderScheduleCardPNG(
        state.latestReport,
        rulesData,
        state.activePlanTab
      );
      state.latestCardResult = result;
      els.generatedCardImg.src = result.dataUrl;

      const canNativeShare = Boolean(
        result.blob && navigator.canShare && typeof File !== "undefined"
      );
      els.nativeShareBtn.style.display = canNativeShare ? "inline-block" : "none";

      els.pngModal.classList.add("open");
    } catch (err) {
      console.error("產出圖卡失敗:", err);
      alert("產出圖卡時發生錯誤，請直接螢幕截圖保存。");
    } finally {
      els.openExportModalBtn.disabled = false;
      els.openExportModalBtn.textContent = origText;
    }
  }

  function closePngModal() {
    els.pngModal.classList.remove("open");
  }

  /**
   * 初始化事件監聽與預設畫面。
   */
  function init() {
    let savedSenior = false;
    try {
      savedSenior = localStorage.getItem("supp_senior_font") === "1";
    } catch (_) {}
    applyFontMode(savedSenior);

    els.fontToggleBtn.addEventListener("click", () => {
      applyFontMode(!state.seniorFont);
    });

    els.dangerAnchorBar.addEventListener("click", scrollToNotices);

    // 雙分頁快捷切換（一般推薦 / 懶人吃法）
    els.tabRecommendedBtn.addEventListener("click", () => {
      if (state.activePlanTab !== "recommended") {
        state.activePlanTab = "recommended";
        state.latestCardResult = null;
        renderActivePlanBox();
      }
    });

    els.tabLazyBtn.addEventListener("click", () => {
      if (state.activePlanTab !== "lazy") {
        state.activePlanTab = "lazy";
        state.latestCardResult = null;
        renderActivePlanBox();
      }
    });

    // 頂部 2 步導覽切換
    els.stepNavs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = parseInt(btn.getAttribute("data-step"), 10);
        if (!btn.disabled && target !== state.currentStep) {
          goToStep(target, true);
        }
      });
    });

    // 搜尋輸入與清除
    els.searchInput.addEventListener("input", () => {
      state.searchQuery = els.searchInput.value || "";
      els.searchClearBtn.classList.toggle("visible", state.searchQuery.length > 0);
      renderStep1();
    });

    els.searchClearBtn.addEventListener("click", () => {
      state.searchQuery = "";
      els.searchInput.value = "";
      els.searchClearBtn.classList.remove("visible");
      els.searchInput.focus();
      renderStep1();
    });

    // 清空已選
    els.clearSelectionBtn.addEventListener("click", () => {
      state.selectedIds.clear();
      state.latestReport = null;
      renderStep1();
    });

    // Step 1 直達 Step 2 結果頁
    els.goStep2Btn.addEventListener("click", () => {
      if (state.selectedIds.size > 0) {
        goToStep(2, true);
      }
    });

    // 結果頁操作按鈕
    els.editItemsBtn.addEventListener("click", () => {
      goToStep(1, true);
    });

    els.resetAllBtn.addEventListener("click", () => {
      state.selectedIds.clear();
      state.latestReport = null;
      state.searchQuery = "";
      els.searchInput.value = "";
      els.searchClearBtn.classList.remove("visible");
      renderStep1();
      goToStep(1, true);
    });

    // PNG 彈窗與下載／原生分享
    els.openExportModalBtn.addEventListener("click", openPngModal);
    els.closeModalBtn.addEventListener("click", closePngModal);
    els.pngModal.addEventListener("click", (e) => {
      if (e.target === els.pngModal) closePngModal();
    });

    els.directDownloadBtn.addEventListener("click", () => {
      if (!state.latestCardResult) return;
      const link = document.createElement("a");
      const now = new Date();
      const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
        now.getDate()
      ).padStart(2, "0")}`;
      link.download = `保健品排程卡_${stamp}.png`;
      link.href = state.latestCardResult.dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });

    els.nativeShareBtn.addEventListener("click", async () => {
      if (!state.latestCardResult || !state.latestCardResult.blob) return;
      try {
        const file = new File([state.latestCardResult.blob], "supplement_schedule.png", {
          type: "image/png",
        });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: "我的保健品時間表",
            files: [file],
          });
        }
      } catch (_) {}
    });

    // 處理手機返回鍵
    window.addEventListener("popstate", (e) => {
      if (els.pngModal.classList.contains("open")) {
        closePngModal();
        return;
      }
      const targetStep = e.state && e.state.step ? e.state.step : 1;
      goToStep(targetStep, false);
    });

    renderPresetButtons();
    renderStep1();
    try {
      history.replaceState({ step: 1 }, "", "#step1");
    } catch (_) {}
  }

  init();
})();
