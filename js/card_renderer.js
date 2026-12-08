/**
 * 9:16 高解析度大字 PNG 排程圖卡繪製器 V1.1（純原生 Canvas 2D，零外部 CDN 依賴）
 * 繪製順序同步 1->3->4->2->5：標題與迷你紅卡提示 -> 雙吃法時間表 -> 注意事項 -> 白開水提醒 -> 免責與署名浮水印。
 */
(function (global) {
  "use strict";

  // 製作者品牌浮水印
  const WATERMARK_LABEL = "整理製作｜健康管理師 chitosefan";
  const CANVAS_WIDTH = 1080;
  const MIN_CANVAS_HEIGHT = 1920;
  const FONT_FAMILY = '"PingFang TC", "Microsoft JhengHei", "Heiti TC", sans-serif';

  /**
   * 繪製相容舊版瀏覽器的圓角矩形路徑。
   */
  function drawRoundRect(ctx, x, y, w, h, r, fillStyle, strokeStyle, lineWidth) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    if (strokeStyle) {
      ctx.lineWidth = lineWidth || 2;
      ctx.strokeStyle = strokeStyle;
      ctx.stroke();
    }
  }

  /**
   * 將中文與英數混合字串依最大像素寬度自動斷行。
   */
  function wrapLines(ctx, text, maxWidth) {
    const chars = Array.from(String(text || ""));
    const lines = [];
    let current = "";

    for (let i = 0; i < chars.length; i++) {
      const testLine = current + chars[i];
      if (ctx.measureText(testLine).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = chars[i];
      } else {
        current = testLine;
      }
    }
    if (current) lines.push(current);
    return lines.length > 0 ? lines : [""];
  }

  /**
   * 內部排版與繪製核心：dryRun=true 時僅計算高度，dryRun=false 時實際繪製。
   * activePlanTab 為 "lazy" 時僅印出懶人省時吃法，否則僅印出一般推薦吃法（跟隨當前分頁）。
   */
  function layoutOrDraw(ctx, report, rulesData, activePlanTab, canvasHeight, dryRun) {
    const padX = 56;
    const contentW = CANVAS_WIDTH - padX * 2;
    let y = 60;

    if (!dryRun) {
      ctx.fillStyle = "#F6F3EC";
      ctx.fillRect(0, 0, CANVAS_WIDTH, canvasHeight);
    }

    // 標題與日期署名列
    ctx.font = `800 54px ${FONT_FAMILY}`;
    if (!dryRun) {
      ctx.fillStyle = "#221F1D";
      ctx.fillText("💊 我的保健品時間表", padX, y + 50);
    }
    y += 70;

    const today = new Date();
    const dateStr = `${today.getFullYear()}/${String(today.getMonth() + 1).padStart(2, "0")}/${String(
      today.getDate()
    ).padStart(2, "0")} 整理｜共 ${report.units.length} 項｜健康管理師 chitosefan`;
    ctx.font = `600 28px ${FONT_FAMILY}`;
    if (!dryRun) {
      ctx.fillStyle = "#5C554E";
      ctx.fillText(dateStr, padX, y + 28);
    }
    y += 52;

    // [1] 頂部 1 行迷你紅卡提示（僅在有紅卡時顯示）
    if (report.dangerCards.length > 0) {
      const anchorText = `🔴 含 ${report.dangerCards.length} 項重要禁忌提醒，請務必一併詳閱下方注意事項`;
      const anchorH = 68;
      if (!dryRun) {
        drawRoundRect(ctx, padX, y, contentW, anchorH, 16, "#FFF1F0", "#D92D20", 3);
        ctx.font = `800 28px ${FONT_FAMILY}`;
        ctx.fillStyle = "#912018";
        ctx.fillText(anchorText, padX + 24, y + 44);
      }
      y += anchorH + 24;
    }

    // [3] 依當前分頁僅繪製單一選中吃法時間軸（不印時段數）
    const isLazy = activePlanTab === "lazy";
    const orderedPlans = isLazy
      ? [
          {
            title: "⚡ 懶人省時吃法",
            plan: report.lazyPlan,
            isPrimary: true,
            note: rulesData.fixed_texts.lazy_mode_note,
          },
        ]
      : [
          {
            title: "🌟 一般推薦吃法",
            plan: report.recommendedPlan,
            isPrimary: true,
            note: null,
          },
        ];

    orderedPlans.forEach((section) => {
      let innerH = 80;
      if (section.note) innerH += 50;

      const slotBlocks = section.plan.groups.map((grp) => {
        let grpH = 56;
        const itemDraws = grp.items.map((u) => {
          const titleStr = u.nameSub ? `${u.name}（${u.nameSub}）` : u.name;
          ctx.font = `600 28px ${FONT_FAMILY}`;
          const tipLines = wrapLines(ctx, u.tip, contentW - 100);
          const itemH = 48 + tipLines.length * 38 + 22;
          grpH += itemH + 12;
          return { unit: u, titleStr, tipLines, itemH };
        });
        return { grp, itemDraws, grpH };
      });

      slotBlocks.forEach((b) => {
        innerH += b.grpH + 14;
      });
      innerH += 16;

      if (!dryRun) {
        drawRoundRect(
          ctx,
          padX,
          y,
          contentW,
          innerH,
          26,
          "#FFFFFF",
          section.isPrimary ? "#C05621" : "#D6CFC2",
          section.isPrimary ? 4 : 2
        );
      }

      let curY = y + 24;
      ctx.font = `800 35px ${FONT_FAMILY}`;
      if (!dryRun) {
        ctx.fillStyle = section.isPrimary ? "#C05621" : "#221F1D";
        ctx.fillText(section.title, padX + 30, curY + 34);
      }
      curY += 60;

      if (section.note) {
        ctx.font = `600 26px ${FONT_FAMILY}`;
        if (!dryRun) {
          ctx.fillStyle = "#5C554E";
          ctx.fillText(`💡 ${section.note}`, padX + 30, curY + 26);
        }
        curY += 48;
      }

      slotBlocks.forEach((block) => {
        const slotHeaderStr = `🕒 ${block.grp.slotLabel}（${block.grp.refTime}）`;
        ctx.font = `800 30px ${FONT_FAMILY}`;
        const pillW = Math.min(contentW - 60, ctx.measureText(slotHeaderStr).width + 44);
        if (!dryRun) {
          drawRoundRect(ctx, padX + 30, curY, pillW, 46, 23, "#F4EFE6", null, 0);
          ctx.fillStyle = "#221F1D";
          ctx.fillText(slotHeaderStr, padX + 52, curY + 33);
        }
        curY += 56;

        block.itemDraws.forEach((d) => {
          if (!dryRun) {
            drawRoundRect(
              ctx,
              padX + 42,
              curY,
              contentW - 76,
              d.itemH,
              16,
              "#FAF9F6",
              "#E2DBD0",
              2
            );
            ctx.font = `800 32px ${FONT_FAMILY}`;
            ctx.fillStyle = "#221F1D";
            const dangerBadge = d.unit.hasDangerRule ? " 🔴留意下方紅卡" : "";
            ctx.fillText(`${d.titleStr}${dangerBadge}`, padX + 64, curY + 40);

            ctx.font = `600 28px ${FONT_FAMILY}`;
            ctx.fillStyle = "#5C554E";
            d.tipLines.forEach((tl, tIdx) => {
              ctx.fillText(tl, padX + 64, curY + 80 + tIdx * 38);
            });
          }
          curY += d.itemH + 12;
        });
        curY += 14;
      });

      y += innerH + 26;
    });

    // [4] 安全與搭配注意事項區（綠卡搭配加分 + 紅卡禁忌 + 黃卡提醒）
    ctx.font = `800 34px ${FONT_FAMILY}`;
    if (!dryRun) {
      ctx.fillStyle = "#221F1D";
      ctx.fillText("📋 安全與搭配注意事項", padX, y + 34);
    }
    y += 50;

    // 綠卡搭配加分
    (report.synergyCards || []).forEach((syn) => {
      const synText = `🤝 【${syn.title}】${syn.message}`;
      ctx.font = `700 30px ${FONT_FAMILY}`;
      const lines = wrapLines(ctx, synText, contentW - 56);
      const cardH = lines.length * 44 + 28;
      if (!dryRun) {
        drawRoundRect(ctx, padX, y, contentW, cardH, 18, "#ECFDF3", "#079455", 3);
        ctx.fillStyle = "#065F46";
        lines.forEach((line, idx) => {
          ctx.fillText(line, padX + 28, y + 43 + idx * 44);
        });
      }
      y += cardH + 14;
    });

    // 紅卡與黃卡
    const keyAlerts = [...report.dangerCards, ...report.warningCards];
    if (keyAlerts.length === 0) {
      const safeText = "✅ 所選品項無特殊交互衝突，請依時間表配常溫白開水食用";
      ctx.font = `700 30px ${FONT_FAMILY}`;
      const lines = wrapLines(ctx, safeText, contentW - 56);
      const cardH = lines.length * 44 + 28;
      if (!dryRun) {
        drawRoundRect(ctx, padX, y, contentW, cardH, 18, "#ECFDF3", "#079455", 3);
        ctx.fillStyle = "#065F46";
        lines.forEach((line, idx) => {
          ctx.fillText(line, padX + 28, y + 43 + idx * 44);
        });
      }
      y += cardH + 14;
    } else {
      keyAlerts.forEach((card) => {
        const isDanger = card.level === "danger";
        const prefix =
          card.matchedNames && card.matchedNames.length > 0
            ? `【${card.matchedNames.join("、")}】`
            : `【${card.categoryLabel}】`;
        const fullAlertText = `${card.icon} ${prefix}${card.message}`;

        ctx.font = `700 30px ${FONT_FAMILY}`;
        const lines = wrapLines(ctx, fullAlertText, contentW - 56);
        const cardH = lines.length * 44 + 28;

        if (!dryRun) {
          drawRoundRect(
            ctx,
            padX,
            y,
            contentW,
            cardH,
            18,
            isDanger ? "#FFF1F0" : "#FFFAEB",
            isDanger ? "#D92D20" : "#DC6803",
            3
          );
          ctx.fillStyle = isDanger ? "#912018" : "#93370D";
          lines.forEach((line, idx) => {
            ctx.fillText(line, padX + 28, y + 43 + idx * 44);
          });
        }
        y += cardH + 14;
      });
    }
    y += 14;

    // [2] 固定白開水標記橫幅
    const waterText = `💧 ${rulesData.fixed_texts.water_reminder}`;
    ctx.font = `800 31px ${FONT_FAMILY}`;
    const waterLines = wrapLines(ctx, waterText, contentW - 56);
    const waterBoxH = waterLines.length * 44 + 34;
    if (!dryRun) {
      drawRoundRect(ctx, padX, y, contentW, waterBoxH, 20, "#EFF8FF", "#2E90FA", 3);
      ctx.fillStyle = "#175CD3";
      waterLines.forEach((line, idx) => {
        ctx.fillText(line, padX + 28, y + 46 + idx * 44);
      });
    }
    y += waterBoxH + 24;

    // [5] 底部醫療免責條款與製作者浮水印（若總高未滿 1920，自動推到底部保持完美 9:16）
    ctx.font = `600 26px ${FONT_FAMILY}`;
    const disclaimerLines = wrapLines(ctx, rulesData.fixed_texts.disclaimer, contentW - 40);
    const footerBlockH = disclaimerLines.length * 38 + 90;

    const targetFooterY = dryRun ? y + 16 : Math.max(y + 16, canvasHeight - footerBlockH - 36);

    if (!dryRun) {
      drawRoundRect(
        ctx,
        padX,
        targetFooterY,
        contentW,
        disclaimerLines.length * 38 + 32,
        16,
        "#EFECE4",
        "#D6CFC2",
        2
      );
      ctx.font = `600 26px ${FONT_FAMILY}`;
      ctx.fillStyle = "#5C554E";
      disclaimerLines.forEach((dl, idx) => {
        ctx.fillText(dl, padX + 20, targetFooterY + 38 + idx * 38);
      });

      // 浮水印署名
      ctx.font = `800 29px ${FONT_FAMILY}`;
      ctx.fillStyle = "#5C554E";
      const wmWidth = ctx.measureText(WATERMARK_LABEL).width;
      ctx.fillText(
        WATERMARK_LABEL,
        (CANVAS_WIDTH - wmWidth) / 2,
        targetFooterY + disclaimerLines.length * 38 + 78
      );
    }

    return targetFooterY + footerBlockH + 36;
  }

  /**
   * 產出 PNG DataURL 與 Blob，供預覽長按另存、直接下載與手機原生分享使用。
   */
  function renderScheduleCardPNG(report, rulesData, activePlanTab) {
    const planKey = activePlanTab === "lazy" ? "lazy" : "recommended";
    return new Promise((resolve, reject) => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = CANVAS_WIDTH;
        canvas.height = MIN_CANVAS_HEIGHT;
        const ctx = canvas.getContext("2d");

        const neededHeight = layoutOrDraw(
          ctx,
          report,
          rulesData,
          planKey,
          MIN_CANVAS_HEIGHT,
          true
        );
        const finalHeight = Math.max(MIN_CANVAS_HEIGHT, Math.ceil(neededHeight));
        canvas.height = finalHeight;

        layoutOrDraw(ctx, report, rulesData, planKey, finalHeight, false);

        const dataUrl = canvas.toDataURL("image/png");
        if (canvas.toBlob) {
          canvas.toBlob((blob) => {
            resolve({ dataUrl, blob, width: CANVAS_WIDTH, height: finalHeight });
          }, "image/png");
        } else {
          resolve({ dataUrl, blob: null, width: CANVAS_WIDTH, height: finalHeight });
        }
      } catch (err) {
        reject(err);
      }
    });
  }

  global.CardRenderer = {
    renderScheduleCardPNG,
  };
})(typeof window !== "undefined" ? window : globalThis);
