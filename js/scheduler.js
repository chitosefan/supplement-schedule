/**
 * 保健品排程與安全檢核引擎（樂高式獨立邏輯模組）
 * 包含：關鍵字正規化搜尋、複方展開、紅黃綠燈警示計算、一般推薦排程、懶人省時排程。
 */
(function (global) {
  "use strict";

  /**
   * 將搜尋字串正規化：NFKC 全形轉半形、小寫化、移除空白與標點、統一「維他命/維生素」同義詞。
   */
  function normalizeQuery(text) {
    if (!text) return "";
    return String(text)
      .normalize("NFKC")
      .toLowerCase()
      .replace(/維他命/g, "維生素")
      .replace(/[\s\-_／/()（）・,，、+＋]/g, "");
  }

  /**
   * 依關鍵字搜尋單方、複方與藥品名靜態提示。
   */
  function searchCatalog(query, rulesData) {
    const norm = normalizeQuery(query);
    if (!norm) {
      return {
        isSearching: false,
        supplements: rulesData.supplements || [],
        combos: rulesData.combos || [],
        drugNotices: [],
      };
    }

    const matchedSupplements = (rulesData.supplements || []).filter((item) => {
      const pool = [item.name, item.name_sub || "", ...(item.aliases || [])];
      return pool.some((term) => normalizeQuery(term).includes(norm));
    });

    const matchedCombos = (rulesData.combos || []).filter((combo) => {
      const pool = [combo.name, ...(combo.aliases || [])];
      return pool.some((term) => normalizeQuery(term).includes(norm));
    });

    const matchedDrugNotices = (rulesData.drug_brand_notices || []).filter((drug) => {
      const pool = [drug.brand, ...(drug.keywords || [])];
      return pool.some((term) => {
        const normTerm = normalizeQuery(term);
        return normTerm.includes(norm) || norm.includes(normTerm);
      });
    });

    return {
      isSearching: true,
      supplements: matchedSupplements,
      combos: matchedCombos,
      drugNotices: matchedDrugNotices,
    };
  }

  /**
   * 將 HH:MM 時間字串轉為小時浮點數（例如 "12:30" -> 12.5）。
   */
  function parseRefHours(refTime) {
    const parts = String(refTime || "08:00").split(":");
    const hours = parseInt(parts[0], 10) || 0;
    const mins = parseInt(parts[1], 10) || 0;
    return hours + mins / 60;
  }

  /**
   * 將使用者勾選的 ID 清單轉為排程單位（Scheduling Units），並展開複方成分。
   */
  function buildSchedulingUnits(selectedIds, rulesData) {
    const suppMap = new Map((rulesData.supplements || []).map((s) => [s.id, s]));
    const comboMap = new Map((rulesData.combos || []).map((c) => [c.id, c]));

    const units = [];
    const ingredientSources = new Map();
    let hasIngredientOverlap = false;

    selectedIds.forEach((id) => {
      if (suppMap.has(id)) {
        const s = suppMap.get(id);
        units.push({
          id: s.id,
          isCombo: false,
          name: s.name,
          nameSub: s.name_sub || null,
          tip: s.tip,
          extraNotices: (s.extra_notices || []).slice(),
          ingredients: [s.id],
          preferred: (s.schedule.preferred || []).slice(),
          alternatives: (s.schedule.alternatives || []).slice(),
          hasDangerRule: false,
        });
        if (!ingredientSources.has(s.id)) {
          ingredientSources.set(s.id, []);
        }
        ingredientSources.get(s.id).push(s.name);
      } else if (comboMap.has(id)) {
        const c = comboMap.get(id);
        const mergedNotices = [];
        (c.include_ids || []).forEach((incId) => {
          const baseSupp = suppMap.get(incId);
          if (baseSupp && baseSupp.extra_notices) {
            baseSupp.extra_notices.forEach((n) => {
              if (!mergedNotices.includes(n)) mergedNotices.push(n);
            });
          }
          if (!ingredientSources.has(incId)) {
            ingredientSources.set(incId, []);
          }
          ingredientSources.get(incId).push(c.name);
        });

        units.push({
          id: c.id,
          isCombo: true,
          name: c.name,
          nameSub: null,
          tip: c.tip,
          extraNotices: mergedNotices,
          ingredients: (c.include_ids || []).slice(),
          preferred: (c.schedule.preferred || []).slice(),
          alternatives: (c.schedule.alternatives || []).slice(),
          hasDangerRule: false,
        });
      }
    });

    // 若任一單一成分來自 2 個以上勾選項目（例如選了複方又選了重複單方），標記成分重疊
    ingredientSources.forEach((sources) => {
      if (sources.length > 1) {
        hasIngredientOverlap = true;
      }
    });

    return {
      units,
      ingredientSources,
      hasIngredientOverlap,
    };
  }

  /**
   * 依所選保健品直接檢核所有紅卡、黃卡、互斥衝突與綠燈神隊友。
   */
  function evaluateAlertsAndSynergies(units, ingredientSources, hasIngredientOverlap, rulesData) {
    const dangerCards = [];
    const warningCards = [];
    const synergyCards = [];
    const dangerIngredients = new Set();

    // 1. 檢核用藥與特殊體質安全規則
    (rulesData.safety_rules || []).forEach((rule) => {
      const matchedSourceNames = [];
      (rule.triggers || []).forEach((trigId) => {
        if (ingredientSources.has(trigId)) {
          if (rule.level === "danger") {
            dangerIngredients.add(trigId);
          }
          ingredientSources.get(trigId).forEach((srcName) => {
            if (!matchedSourceNames.includes(srcName)) {
              matchedSourceNames.push(srcName);
            }
          });
        }
      });

      if (matchedSourceNames.length > 0) {
        const card = {
          id: rule.id,
          level: rule.level,
          icon: rule.icon,
          categoryLabel: rule.label,
          matchedNames: matchedSourceNames,
          message: rule.message,
        };
        if (rule.level === "danger") {
          dangerCards.push(card);
        } else {
          warningCards.push(card);
        }
      }
    });

    // 標記帶有紅卡禁忌的排程單位，供時間軸旁醒目標示
    units.forEach((u) => {
      u.hasDangerRule = u.ingredients.some((ing) => dangerIngredients.has(ing));
    });

    // 2. 檢核複方與單方重複勾選重疊
    if (hasIngredientOverlap && rulesData.fixed_texts && rulesData.fixed_texts.combo_overlap_warning) {
      warningCards.push({
        id: "combo_single_overlap",
        level: "warning",
        icon: "⚠️",
        categoryLabel: "成分重複提醒",
        matchedNames: [],
        message: rulesData.fixed_texts.combo_overlap_warning,
      });
    }

    // 3. 檢核補劑之間的互斥與總量疊加規則
    (rulesData.supplement_conflicts || []).forEach((conflict) => {
      const [ingA, ingB] = conflict.items || [];
      if (!ingredientSources.has(ingA) || !ingredientSources.has(ingB)) return;

      // 確認並非僅來自同一顆複方本身
      const distinctUnits = units.filter(
        (u) => u.ingredients.includes(ingA) || u.ingredients.includes(ingB)
      );
      if (distinctUnits.length < 2 && !hasIngredientOverlap) return;

      const names = [];
      [ingA, ingB].forEach((ing) => {
        (ingredientSources.get(ing) || []).forEach((n) => {
          if (!names.includes(n)) names.push(n);
        });
      });

      warningCards.push({
        id: conflict.id,
        level: "warning",
        icon: "⚠️",
        categoryLabel: conflict.type === "separate" ? "系統已自動錯開" : "總量疊加留意",
        matchedNames: names,
        message: conflict.message,
      });
    });

    // 4. 檢核綠燈神隊友組合
    (rulesData.synergies || []).forEach((syn) => {
      const matchedIngs = (syn.items || []).filter((ing) => ingredientSources.has(ing));
      const minMatch = syn.min_match || (syn.items ? syn.items.length : 2);
      if (matchedIngs.length >= minMatch) {
        let msg = syn.message;
        if (matchedIngs.length === 2 && syn.pair_messages) {
          const sortedKey = matchedIngs.slice().sort().join("+");
          if (syn.pair_messages[sortedKey]) {
            msg = syn.pair_messages[sortedKey];
          }
        }
        const names = [];
        matchedIngs.forEach((ing) => {
          (ingredientSources.get(ing) || []).forEach((n) => {
            if (!names.includes(n)) names.push(n);
          });
        });

        synergyCards.push({
          id: syn.id,
          title: syn.title || "搭配加分",
          matchedNames: names,
          message: msg,
        });
      }
    });

    return {
      dangerCards,
      warningCards,
      synergyCards,
    };
  }

  /**
   * 建立排程單位間必須間隔 >= N 小時的約束清單。
   */
  function buildUnitConflictPairs(units, rulesData) {
    const separateRules = (rulesData.supplement_conflicts || []).filter(
      (c) => c.type === "separate" && c.min_gap_hours
    );
    const pairs = [];

    for (let i = 0; i < units.length; i++) {
      for (let j = i + 1; j < units.length; j++) {
        let requiredGap = 0;
        separateRules.forEach((rule) => {
          const [a, b] = rule.items;
          const hitAB =
            (units[i].ingredients.includes(a) && units[j].ingredients.includes(b)) ||
            (units[i].ingredients.includes(b) && units[j].ingredients.includes(a));
          if (hitAB) {
            requiredGap = Math.max(requiredGap, rule.min_gap_hours || 2);
          }
        });
        if (requiredGap > 0) {
          pairs.push({ u1: i, u2: j, minGap: requiredGap });
        }
      }
    }
    return pairs;
  }

  /**
   * 計算單一排程單位在指定模式與時段下的基礎成本（分數越低越優先）。
   */
  function unitSlotCost(unit, slotId, mode) {
    const prefIdx = unit.preferred.indexOf(slotId);
    const altIdx = unit.alternatives.indexOf(slotId);

    if (mode === "recommended") {
      if (prefIdx !== -1) return prefIdx * 4;
      if (altIdx !== -1) return 12 + altIdx * 4;
      return 200; // 超出建議時段的保底高懲罰
    }

    // 懶人交集集約模式：嚴守各品項適合時段範圍（超出範圍給予 +10000 懲罰，高於多開 1 個時段的 +1000）
    if (prefIdx !== -1) return prefIdx * 2;
    if (altIdx !== -1) return 10 + altIdx * 2;
    return 10000;
  }

  /**
   * 核心最佳化排程求解器（支援 "recommended" 一般推薦吃法 與 "lazy" 懶人省時吃法）。
   * 透過枚舉啟用時段子集（2^5 - 1 = 31 種）＋約束連通點回溯，在 < 2ms 內求得全域最佳解。
   */
  function solveSchedule(units, rulesData, mode) {
    const timeSlots = (rulesData.time_slots || []).slice().sort((a, b) => a.order - b.order);
    if (units.length === 0 || timeSlots.length === 0) {
      return { groups: [], usedSlotCount: 0, unresolvedConflict: false };
    }

    const slotHours = {};
    const slotOrder = {};
    timeSlots.forEach((s, idx) => {
      slotHours[s.id] = parseRefHours(s.ref_time);
      slotOrder[s.id] = idx;
    });

    const conflictPairs = buildUnitConflictPairs(units, rulesData);
    const constrainedSet = new Set();
    conflictPairs.forEach((p) => {
      constrainedSet.add(p.u1);
      constrainedSet.add(p.u2);
    });

    // 將維生素 C 與鐵劑也納入協同連動評估，確保飯後同吃獎勵能精確計算
    units.forEach((u, idx) => {
      if (u.ingredients.includes("vit_c") || u.ingredients.includes("iron")) {
        constrainedSet.add(idx);
      }
    });

    const constrainedIndices = Array.from(constrainedSet).sort((a, b) => a - b);
    const freeIndices = [];
    for (let i = 0; i < units.length; i++) {
      if (!constrainedSet.has(i)) freeIndices.push(i);
    }

    const mealSlots = new Set(["breakfast", "lunch", "dinner"]);
    let bestSolution = null;

    const totalMasks = (1 << timeSlots.length) - 1;
    for (let mask = 1; mask <= totalMasks; mask++) {
      const allowedSlots = [];
      for (let bit = 0; bit < timeSlots.length; bit++) {
        if (mask & (1 << bit)) {
          allowedSlots.push(timeSlots[bit].id);
        }
      }

      // 自由單位直接挑選 allowedSlots 中成本最低的時段
      const currentAssign = new Array(units.length);
      let freeCostSum = 0;
      for (let f = 0; f < freeIndices.length; f++) {
        const uIdx = freeIndices[f];
        let minC = Infinity;
        let bestS = allowedSlots[0];
        for (let s = 0; s < allowedSlots.length; s++) {
          const sid = allowedSlots[s];
          const c = unitSlotCost(units[uIdx], sid, mode);
          if (c < minC) {
            minC = c;
            bestS = sid;
          }
        }
        currentAssign[uIdx] = bestS;
        freeCostSum += minC;
      }

      // 對受互斥或協同影響的單位進行回溯搜尋
      function backtrack(pos, runningUnitCost) {
        if (pos === constrainedIndices.length) {
          // 統計實際被使用到的時段集合
          const usedSlots = new Set(currentAssign);
          const usedCount = usedSlots.size;

          let totalScore = runningUnitCost + freeCostSum;
          if (mode === "recommended") {
            totalScore += usedCount * 3;
          } else {
            totalScore += usedCount * 1000;
          }

          // 維生素 C + 鐵劑在飯後同吃的舒適協同獎勵
          let vitcSlot = null;
          let ironSlot = null;
          for (let i = 0; i < constrainedIndices.length; i++) {
            const idx = constrainedIndices[i];
            if (units[idx].ingredients.includes("vit_c")) vitcSlot = currentAssign[idx];
            if (units[idx].ingredients.includes("iron")) ironSlot = currentAssign[idx];
          }
          if (vitcSlot && ironSlot && vitcSlot === ironSlot && mealSlots.has(vitcSlot)) {
            totalScore -= 5;
          }

          // 同分時以時段索引與單位順序決定唯一確定解
          let tieBreaker = "";
          for (let i = 0; i < currentAssign.length; i++) {
            tieBreaker += String(slotOrder[currentAssign[i]]);
          }

          if (
            !bestSolution ||
            totalScore < bestSolution.score ||
            (totalScore === bestSolution.score && tieBreaker < bestSolution.tieBreaker)
          ) {
            bestSolution = {
              score: totalScore,
              tieBreaker,
              assign: currentAssign.slice(),
              usedCount,
            };
          }
          return;
        }

        const uIdx = constrainedIndices[pos];
        for (let s = 0; s < allowedSlots.length; s++) {
          const candidateSlot = allowedSlots[s];
          // 檢查與前面已指派單位是否違反 >= 2 小時間隔
          let conflictHit = false;
          for (let p = 0; p < conflictPairs.length; p++) {
            const pair = conflictPairs[p];
            let otherIdx = -1;
            if (pair.u1 === uIdx && currentAssign[pair.u2] !== undefined) {
              otherIdx = pair.u2;
            } else if (pair.u2 === uIdx && currentAssign[pair.u1] !== undefined) {
              otherIdx = pair.u1;
            }
            if (otherIdx !== -1) {
              const otherSlot = currentAssign[otherIdx];
              if (
                candidateSlot === otherSlot ||
                Math.abs(slotHours[candidateSlot] - slotHours[otherSlot]) < pair.minGap
              ) {
                conflictHit = true;
                break;
              }
            }
          }

          if (!conflictHit) {
            currentAssign[uIdx] = candidateSlot;
            backtrack(pos + 1, runningUnitCost + unitSlotCost(units[uIdx], candidateSlot, mode));
            currentAssign[uIdx] = undefined;
          }
        }
      }

      backtrack(0, 0);
    }

    // 極端保底：萬一超過 4 組以上完全互鎖導致無解，退回各自第一順位並標示需洽藥師
    let unresolvedConflict = false;
    let finalAssign = null;
    if (bestSolution) {
      finalAssign = bestSolution.assign;
    } else {
      unresolvedConflict = true;
      finalAssign = units.map((u) => u.preferred[0] || timeSlots[0].id);
    }

    // 依時段順序組裝輸出群組（只輸出有用到的時段）
    const groups = [];
    timeSlots.forEach((slot) => {
      const slotItems = [];
      units.forEach((u, idx) => {
        if (finalAssign[idx] === slot.id) {
          slotItems.push(u);
        }
      });
      if (slotItems.length > 0) {
        groups.push({
          slotId: slot.id,
          slotLabel: slot.label,
          refTime: slot.ref_time,
          items: slotItems,
        });
      }
    });

    return {
      groups,
      usedSlotCount: groups.length,
      unresolvedConflict,
    };
  }

  /**
   * 一次計算完整排程報表（包含警示卡、神隊友、一般推薦吃法、懶人省時吃法）。
   */
  function generateFullPlan(selectedIds, rulesData) {
    const { units, ingredientSources, hasIngredientOverlap } = buildSchedulingUnits(
      selectedIds,
      rulesData
    );
    const alerts = evaluateAlertsAndSynergies(
      units,
      ingredientSources,
      hasIngredientOverlap,
      rulesData
    );
    const recommendedPlan = solveSchedule(units, rulesData, "recommended");
    const lazyPlan = solveSchedule(units, rulesData, "lazy");

    return {
      units,
      dangerCards: alerts.dangerCards,
      warningCards: alerts.warningCards,
      synergyCards: alerts.synergyCards,
      recommendedPlan,
      lazyPlan,
    };
  }

  global.SupplementScheduler = {
    normalizeQuery,
    searchCatalog,
    buildSchedulingUnits,
    evaluateAlertsAndSynergies,
    solveSchedule,
    generateFullPlan,
  };
})(typeof window !== "undefined" ? window : globalThis);
