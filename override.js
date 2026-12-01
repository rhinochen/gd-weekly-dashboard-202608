const originalRenderLineChart = renderLineChart;
renderLineChart = function (id, previous, current, color, annotation = null) {
  return originalRenderLineChart(id, previous, current, color, id === "casesChart" ? null : annotation);
};

function moneyWan1(value) {
  return (Number(value || 0) / 10000).toLocaleString("zh-TW", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1
  });
}

function pct(actual, target, digits = 0) {
  if (!target) return 0;
  const value = actual / target * 100;
  return digits ? Number(value.toFixed(digits)) : Math.round(value);
}

// Both months use the same scale within each chart; amounts remain driven by rows.
function renderRevenueProgress(id, entries) {
  const target = document.getElementById(id);
  if (!target) return;
  const scale = Math.max(100, ...entries.map((entry) => pct(entry.actual, entry.target, 1)));
  target.innerHTML = entries.map((entry) => {
    const rate = pct(entry.actual, entry.target, 1);
    return `<div class="revenue-progress ${entry.color}">
      <div class="revenue-progress-label"><span>${escapeHtml(entry.label)}</span><strong>${rate}%</strong></div>
      <div class="revenue-progress-track" role="img" aria-label="${escapeHtml(entry.label)}：實績 ${moneyWan1(entry.actual)} 萬，目標 ${moneyWan1(entry.target)} 萬，達成 ${rate}%">
        <i style="width:${Math.min(100, Math.max(0, rate / scale * 100))}%"></i>
        <b style="left:${100 / scale * 100}%" title="目標 100%"></b>
      </div>
      <p>實績 ${moneyWan1(entry.actual)} 萬<span>目標 ${moneyWan1(entry.target)} 萬</span></p>
    </div>`;
  }).join("");
}

function quarterSum(columnIndex, startMonthIndex) {
  return [0,1,2].reduce((sum, offset) => sum + numeric(rows[startMonthIndex + offset]?.[columnIndex]), 0);
}

function updateSeptemberCloseSlide() {
  const row = rows[8] || [];
  const certTarget = 420000;
  const certActual = numeric(row[10]);
  const marketingTarget = 400000;
  const marketingActual = numeric(row[15]);
  const totalTarget = 820000;
  const totalActual = numeric(row[21]);

  const totalRate = pct(totalActual, totalTarget, 1);
  const certRate = pct(certActual, certTarget, 1);
  const marketingRate = pct(marketingActual, marketingTarget, 1);
  const excess = Math.max(0, totalActual - totalTarget);

  const setHtml = (id, value) => { const el = document.querySelector("#" + id); if (el) el.innerHTML = value; };
  const setText = (id, value) => { const el = document.querySelector("#" + id); if (el) el.textContent = value; };

  setHtml("sepTotalActual", `${moneyWan1(totalActual)}<small>萬</small>`);
  setText("sepTotalTargetText", `目標 ${moneyWan1(totalTarget)} 萬｜超標 ${moneyWan1(excess)} 萬`);
  setText("sepTotalRate", `${totalRate}%`);
  setHtml("sepCertActual", `${moneyWan1(certActual)}<small>萬</small>`);
  setText("sepCertTargetText", `目標 ${moneyWan1(certTarget)} 萬｜達成 ${certRate}%`);
  setHtml("sepMarketingActual", `${moneyWan1(marketingActual)}<small>萬</small>`);
  setText("sepMarketingTargetText", `目標 ${moneyWan1(marketingTarget)} 萬｜達成 ${marketingRate}%`);
  setHtml("sepTotalActualCard", `${moneyWan1(totalActual)}<small>萬</small>`);
  setText("sepTotalRateCard", `${moneyWan1(totalTarget)} 萬目標｜${totalRate}%`);
}

function updateOctoberCloseSlide() {
  const row = rows[9] || [];
  const certTarget = numeric(row[6]);
  const certActual = numeric(row[10]);
  const marketingTarget = numeric(row[11]);
  const marketingActual = numeric(row[15]);
  const totalTarget = numeric(row[17]);
  const totalActual = numeric(row[21]);
  const cases = numeric(row[2]);

  const totalRate = pct(totalActual, totalTarget, 1);
  const certRate = pct(certActual, certTarget, 1);
  const marketingRate = pct(marketingActual, marketingTarget, 1);
  const excess = Math.max(0, totalActual - totalTarget);

  const setHtml = (id, value) => { const el = document.querySelector("#" + id); if (el) el.innerHTML = value; };
  const setText = (id, value) => { const el = document.querySelector("#" + id); if (el) el.textContent = value; };

  setHtml("octCloseTotalActual", `${moneyWan1(totalActual)}<small>萬</small>`);
  setText("octCloseTotalTargetText", `目標 ${moneyWan1(totalTarget)} 萬｜超標 ${moneyWan1(excess)} 萬`);
  setText("octCloseTotalRate", `${totalRate}%`);
  setHtml("octCloseCertActual", `${moneyWan1(certActual)}<small>萬</small>`);
  setText("octCloseCertTargetText", `目標 ${moneyWan1(certTarget)} 萬｜達成 ${certRate}%`);
  setHtml("octCloseMarketingActual", `${moneyWan1(marketingActual)}<small>萬</small>`);
  setText("octCloseMarketingTargetText", `目標 ${moneyWan1(marketingTarget)} 萬｜達成 ${marketingRate}%`);
  setHtml("octCloseCases", `${cases}<small>件</small>`);
  renderRevenueProgress("octRevenueProgress", [
    {label:"認證", actual:certActual, target:certTarget, color:"is-gold"},
    {label:"行銷", actual:marketingActual, target:marketingTarget, color:"is-blue"}
  ]);
}

function updateNovemberStartSlide() {
  const row = rows[10] || [];
  const certActual = numeric(row[10]);
  const marketingActual = numeric(row[15]);
  const totalActual = numeric(row[21]);
  const certTarget = numeric(row[6]);
  const marketingTarget = numeric(row[11]);
  const totalTarget = numeric(row[17]);
  const totalRate = pct(totalActual, totalTarget, 1);

  const nowParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());
  const part = (type) => nowParts.find((item) => item.type === type)?.value || "";
  const dateEl = document.querySelector("#novReportDate");
  if (dateEl) dateEl.textContent = `11 月業績｜資料更新 ${part("year")}/${part("month")}/${part("day")}`;

  const totalEl = document.querySelector("#novCurrentTotal");
  const rateEl = document.querySelector("#novCurrentRate");
  const certEl = document.querySelector("#novCertCurrent");
  const marketingEl = document.querySelector("#novMarketingCurrent");
  const ringEl = document.querySelector("#novProgressRing");

  if (totalEl) totalEl.innerHTML = `${moneyWan1(totalActual)}<small>萬</small>`;
  if (rateEl) rateEl.textContent = `${totalRate}%`;
  if (certEl) certEl.innerHTML = `${moneyWan1(certActual)}<small>萬</small>`;
  if (marketingEl) marketingEl.innerHTML = `${moneyWan1(marketingActual)}<small>萬</small>`;
  if (ringEl) ringEl.textContent = `${totalRate}%`;
  update("novTotalTarget", `${moneyWan1(totalTarget)}<small>萬</small>`, true);
  update("novCertTarget", `${moneyWan1(certTarget)}<small>萬</small>`, true);
  update("novMarketingTarget", `${moneyWan1(marketingTarget)}<small>萬</small>`, true);
  update("novStatusText", totalActual > 0 ?
    (totalActual >= totalTarget ? `超越 11 月目標 ${moneyWan1(totalActual - totalTarget)} 萬` : `距離 11 月目標還差 ${moneyWan1(totalTarget - totalActual)} 萬`) :
    "本月尚無業績入帳");
  renderRevenueProgress("novRevenueProgress", [
    {label:"認證", actual:certActual, target:certTarget, color:"is-gold"},
    {label:"行銷", actual:marketingActual, target:marketingTarget, color:"is-blue"}
  ]);
}

function updateAnnualGoalSlide() {
  const annualActual = rows.reduce((sum, row) => sum + numeric(row[21]), 0);
  const rate = pct(annualActual, ANNUAL_TARGET, 1);
  const gap = ANNUAL_TARGET - annualActual;
  const december = rows.find((row) => numeric(row[0]) === 12) || [];
  const money = (amount) => `${(amount / 10000).toLocaleString("zh-TW", { maximumFractionDigits: 2 })}<small>萬</small>`;

  update("yearGoalRate", `${rate}<small>%</small>`, true);
  update("yearGoalActual", money(annualActual), true);
  update("yearGoalTarget", money(ANNUAL_TARGET), true);
  update("yearGoalGap", money(Math.abs(gap)), true);
  update("yearGoalGapLabel", gap >= 0 ? "距離全年目標尚差" : "已超越全年目標");
  update("decGoalTotal", money(numeric(december[17])), true);
  update("decGoalCert", money(numeric(december[6])), true);
  update("decGoalMarketing", money(numeric(december[11])), true);
  const progress = document.getElementById("yearGoalProgress");
  if (progress) {
    progress.setAttribute("aria-valuenow", Math.min(100, Math.max(0, rate)));
    progress.setAttribute("aria-valuetext", `已達成 ${rate}%`);
  }
  const fill = document.getElementById("yearGoalProgressFill");
  if (fill) fill.style.width = `${Math.min(100, Math.max(0, rate))}%`;
  const date = sheetLastSyncedAt
    ? new Intl.DateTimeFormat("zh-TW", { timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit" }).format(sheetLastSyncedAt)
    : "2026/12/01";
  update("yearGoalSource", `2026 年度｜${sheetLastSyncedAt ? "業績表同步" : "備份資料"} ${date}`);
}

function updateQuarterDiagnosisSlide() {
  const years = [
    { label:"2024", col:8, className:"y2024" },
    { label:"2025", col:9, className:"y2025" },
    { label:"2026", col:10, className:"y2026" }
  ];
  const quarters = [0,3,6,9].map((start, idx) => ({
    label:`Q${idx+1}`,
    values: years.map((year) => quarterSum(year.col, start))
  }));
  const maxValue = Math.max(...quarters.flatMap((q)=>q.values), 1);
  const chart = document.querySelector("#quarterRevenueChart");
  if (chart) {
    chart.innerHTML = quarters.map((quarter) => `
      <div class="quarter-row">
        <b>${quarter.label}</b>
        <div class="quarter-series">
          ${quarter.values.map((value, idx) => {
            const y = years[idx];
            const currentNote = y.label === "2026" && quarter.label === "Q4" ? "＊" : "";
            return `
              <div class="quarter-bar-line ${y.className}">
                <span>${y.label}</span>
                <div class="quarter-track"><i style="width:${Math.max(2,value/maxValue*100)}%"></i></div>
                <strong>${moneyWan1(value)}${currentNote}</strong>
              </div>`;
          }).join("")}
        </div>
      </div>
    `).join("") + '<p style="margin:.5vw 0 0;color:var(--muted);font-size:clamp(8px,.6vw,11px);font-weight:800">＊2026 Q4 僅統計至 10/5，不與完整季度直接比較。</p>';
  }

  const q1_2025 = quarters[0].values[1], q1_2026 = quarters[0].values[2];
  const q2_2025 = quarters[1].values[1], q2_2026 = quarters[1].values[2];
  const q3_2025 = quarters[2].values[1], q3_2026 = quarters[2].values[2];
  const yoy = (a,b) => b ? Math.round((a/b-1)*100) : 0;
  const qText = document.querySelector("#quarterYoYText");
  if (qText) qText.textContent = `Q1 ${yoy(q1_2026,q1_2025)>=0?"+":""}${yoy(q1_2026,q1_2025)}%｜Q2 ${yoy(q2_2026,q2_2025)>=0?"+":""}${yoy(q2_2026,q2_2025)}%｜Q3 ${yoy(q3_2026,q3_2025)}%`;

  const q1_2024 = quarters[0].values[0], q2_2024 = quarters[1].values[0], q3_2024 = quarters[2].values[0];
  const q1q3_2024 = q1_2024 + q2_2024 + q3_2024;
  const q1q3_2025 = q1_2025 + q2_2025 + q3_2025;
  const q1q3_2026 = q1_2026 + q2_2026 + q3_2026;
  const base = q1q3_2024 || 1;
  const ratio2024 = 100;
  const ratio2025 = q1q3_2025 / base * 100;
  const ratio2026 = q1q3_2026 / base * 100;
  const vs2025 = q1q3_2025 ? (q1q3_2026 / q1q3_2025 - 1) * 100 : 0;
  const vs2024 = (q1q3_2026 / base - 1) * 100;
  const q1q3Compare = document.querySelector("#q1q3Compare");
  if (q1q3Compare) {
    q1q3Compare.innerHTML = `
      <div class="q1q3-row is-2024">
        <span>2024</span>
        <div class="q1q3-track"><i style="width:100%"></i></div>
        <strong>${moneyWan1(q1q3_2024)}<small>萬</small></strong>
        <b>${ratio2024.toFixed(0)}%</b>
      </div>
      <div class="q1q3-row is-2025">
        <span>2025</span>
        <div class="q1q3-track"><i style="width:${ratio2025.toFixed(1)}%"></i></div>
        <strong>${moneyWan1(q1q3_2025)}<small>萬</small></strong>
        <b>${ratio2025.toFixed(1)}%</b>
      </div>
      <div class="q1q3-row is-2026">
        <span>2026</span>
        <div class="q1q3-track"><i style="width:${ratio2026.toFixed(1)}%"></i></div>
        <strong>${moneyWan1(q1q3_2026)}<small>萬</small></strong>
        <b>${ratio2026.toFixed(1)}%</b>
      </div>
    `;
  }
  const compareNote = document.querySelector("#q1q3CompareNote");
  if (compareNote) {
    compareNote.textContent = `2026 較 2025 ${vs2025 >= 0 ? "+" : ""}${vs2025.toFixed(1)}%｜較 2024 ${vs2024 >= 0 ? "+" : ""}${vs2024.toFixed(1)}%`;
  }

  const cert2026 = rows.reduce((sum,row)=>sum+numeric(row[10]),0);
  const total2026 = rows.reduce((sum,row)=>sum+numeric(row[21]),0);
  const certEl = document.querySelector("#annualCert2026");
  const totalEl = document.querySelector("#annualTotal2026");
  if (certEl) certEl.innerHTML = `${moneyWan1(cert2026)}<small>萬</small>`;
  if (totalEl) totalEl.innerHTML = `${moneyWan1(total2026)}<small>萬</small>`;

  const annualCertBlock = certEl?.closest("section");
  if (annualCertBlock) {
    const note = annualCertBlock.querySelector("p");
    if (note) note.textContent = `調整後目標 1,040 萬｜目前 ${pct(cert2026,10400000,1)}%`;
  }
}

function updateAllianceOverviewSlide() {
  const slide = document.querySelector('[data-title="特約版圖"]');
  const meta = slide?.querySelector(".page-meta strong");
  if (meta) meta.textContent = "11 月進度｜12/01 更新合作名冊";

  const roster = alliancePartners.filter((item) => !item.excluded && item.status !== "不列入" && item.company);
  const unsigned = roster.filter((item) => String(item.status || "").includes("未簽"));
  const valid = roster.filter((item) => !String(item.status || "").includes("未簽"));
  const { joined } = summarizeAllianceMonth(valid, "2026-11");
  // November additions were confirmed in the November 17 meeting.
  // Keep this monthly figure separate from the live cumulative company roster.
  const confirmedNovemberAdditions = 2;
  const monthlyCount = document.querySelector("#allianceMonthNewCount");
  const monthlyNote = document.querySelector("#allianceMonthNewNote");
  if (monthlyCount) {
    monthlyCount.classList.remove("is-unconfirmed");
    monthlyCount.innerHTML = `+${confirmedNovemberAdditions}<small>位</small>`;
  }
  if (monthlyNote) monthlyNote.textContent = "11/17 週會已確認；完整月份依回簽紀錄核對";
  const recentEntries = document.querySelector("#allianceRecentEntries");
  const recent = [...valid].sort((a,b) => (b.number || 0) - (a.number || 0)).slice(0,2).reverse();
  if (recentEntries) recentEntries.innerHTML = recent.map((item) =>
    `<li><b>${escapeHtml(item.designer)}</b><span>${escapeHtml(item.company)}</span></li>`).join("");
  const unsignedNote = document.querySelector("#allianceUnsignedNote");
  if (unsignedNote) unsignedNote.textContent = unsigned.length ?
    `另有 ${unsigned.length} 家未簽合約，未列入合作總數` : "合作總數依目前有效名冊同步";
  const countByRegion = {};
  valid.forEach((item) => {
    const region = item.region || "待補";
    countByRegion[region] = (countByRegion[region] || 0) + 1;
  });
  const ordered = Object.entries(countByRegion).sort((a,b)=>b[1]-a[1]);
  const max = Math.max(...ordered.map(([,count])=>count),1);
  const known = ordered.filter(([region]) => region !== "待補");
  const top4 = known.slice(0,4).reduce((sum,[,count])=>sum+count,0);
  const topShare = joined ? Math.round(top4/joined*100) : 0;

  const joinedEl = document.querySelector("#allianceJoinedCount");
  const noteEl = document.querySelector("#allianceTopRegionNote");
  if (joinedEl) joinedEl.innerHTML = `${joined}<small>家</small>`;
  if (noteEl) noteEl.textContent = `前四區 ${top4} 家｜約占 ${topShare}%`;

  const mapPositions = {
    "台北": {x:65, y:10, color:"#ff6f61"},
    "新北": {x:53, y:14, color:"#f6c969"},
    "桃園": {x:43, y:20, color:"#9fd356"},
    "新竹": {x:36, y:29, color:"#62e6ac"},
    "宜蘭": {x:72, y:28, color:"#ff8d7f"},
    "台中": {x:38, y:46, color:"#70b9ff"},
    "台南": {x:30, y:70, color:"#ffd45a"},
    "高雄": {x:30, y:82, color:"#ff9f68"}
  };
  // CSV labels include both 桃園 and 桃園市; use the same geographic position.
  const positionFor = (region) => mapPositions[region.trim().replaceAll("臺", "台").replace(/[縣市]$/, "")];

  const markers = document.querySelector("#allianceMapMarkers");
  if (markers) {
    markers.innerHTML = known.filter(([region]) => positionFor(region)).map(([region,count]) => {
      const pos = positionFor(region);
      return `<div class="alliance-map-marker" style="left:${pos.x}%;top:${pos.y}%;--marker:${pos.color}">
        <b>${count}</b><span>${escapeHtml(region)}</span>
      </div>`;
    }).join("");
  }

  const legend = document.querySelector("#allianceRegionLegend");
  if (legend) {
    legend.innerHTML = known.map(([region,count]) => {
      const pos = positionFor(region) || {color:"#62e6ac"};
      return `<div class="alliance-legend-item">
        <i style="--legend:${pos.color}"></i>
        <span>${escapeHtml(region)}</span>
        <strong>${count} 家</strong>
      </div>`;
    }).join("");
  }
}

function updateWeeklyHighlightSlide() {
  const slide = document.querySelector('[data-title="本週重點"]');
  if (!slide) return;
  slide.classList.add("association-weekly-slide", "weekly-december-slide");
  const meta = slide.querySelector(".page-meta strong");
  if (meta) meta.textContent = "12/01（二）09:00 週會｜秘書日誌 2026/12/01";
  const header = slide.querySelector(".weekly-highlight-header");
  if (header) header.innerHTML = '<div><h2>協會本週重點</h2></div>';
  const grid = slide.querySelector(".weekly-highlight-grid");
  if (!grid) return;
  grid.innerHTML = `
    <article class="weekly-highlight-card is-gold is-wide craft-lecture-card">
      <div class="weekly-highlight-top"><span>12/01｜百年日本工藝來台講座</span><b>會員專屬</b></div>
      <div class="craft-lecture-layout">
        <div><strong class="weekly-highlight-number">8<small>個名額</small></strong><h3>開放協會會員參加</h3></div>
        <div>
          <h3>12/01（二）14:00–16:30</h3>
          <p class="weekly-highlight-em">TCI研究所｜西堀耕太郎社長</p>
          <p>日本工藝如何運用於室內裝修</p>
          <p>國立臺灣工藝研究發展中心<br>臺北當代工藝設計分館7樓多功能會議室</p>
          <p>臺北市中正區南海路41號</p>
        </div>
      </div>
    </article>
    <article class="weekly-highlight-card is-green membership-summary-card">
      <div class="weekly-highlight-top"><span>會員概況</span><b>截至 12/01</b></div>
      <strong class="weekly-highlight-number">252<small>家</small></strong>
      <h3>會員人數 283 位</h3>
      <p class="weekly-highlight-em">個人 221 家｜團體 31 家</p>
      <p>團體 62 位｜11 月梯次 12 家／14 位</p>
    </article>
    <article class="weekly-highlight-card is-blue guangzhou-status-card">
      <div class="weekly-highlight-top"><span>12/07–10｜廣州設計週</span><b>出團準備</b></div>
      <strong class="weekly-highlight-number">35<small>位報名</small></strong>
      <h3>12/09 晚間・灣區設計同盟</h3>
      <p class="weekly-highlight-em">武哥、政哥主講分享20分鐘</p>
      <p>3面錦旗＋布條已於11/23送達</p>
      <p>12/7–8看展｜12/9矩陣縱橫<br>12/10返台</p>
    </article>
    <article class="weekly-highlight-card is-green miaoli-status-card">
      <div class="weekly-highlight-top"><span>11/26–27｜苗栗二日遊</span><b>活動已結束</b></div>
      <strong class="weekly-highlight-number">19<small>位參與</small></strong>
      <h3>12/04 統整回饋問卷</h3>
      <p class="weekly-highlight-em">11/30 已製作問卷</p>
      <p>寶元紀之丘＋享沐時光</p>
      <p>一般 $9,800｜會員 $7,000<br>協會補助 $2,800／位</p>
    </article>
    <article class="weekly-highlight-card is-gold board-meeting-card">
      <div class="weekly-highlight-top"><span>理監事會・專款運用</span><b>12/01 待決議</b></div>
      <strong class="weekly-highlight-number">3.52<small>萬</small></strong>
      <h3>專款結餘 NT$35,181</h3>
      <p class="weekly-highlight-em">個人公仔製作提案</p>
      <p>待12/01最後決議<br>依決議確認後續執行</p>
    </article>
  `;
  let accountingNote = slide.querySelector(".association-accounting-note");
  if (!accountingNote) {
    accountingNote = document.createElement("p");
    accountingNote.className = "association-accounting-note";
    slide.append(accountingNote);
  }
  accountingNote.textContent = "帳務進度｜已處理至11/19，送金單與收據已完成";
}

function updateAssociationWeeklyEmphasis() {
  const brief = document.querySelector('[data-title="協會快報"]');
  if (brief) {
    const meta = brief.querySelector(".page-meta strong");
    if (meta) meta.textContent = "秘書工作日誌摘要｜更新至 2026/10/05";

    const memberPanel = brief.querySelector(".member-panel");
    if (memberPanel) {
      const main = memberPanel.querySelector(":scope > strong");
      const trend = memberPanel.querySelector(".member-trend-label");
      const weekly = memberPanel.querySelector(".member-weekly-grid");
      const structure = memberPanel.querySelector(".member-structure");
      const growth = memberPanel.querySelector(".member-growth");
      if (main) main.innerHTML = '232<small>家</small>';
      if (trend) trend.textContent = "統計截至 2026/10/05｜較 9/23 增加 3 家";
      if (weekly) weekly.innerHTML = '<div><span>會員人數</span><strong>258<small>位</small></strong></div><div><span>團體會員</span><strong>26<small>家</small></strong></div>';
      if (structure) structure.innerHTML = '<p><span>個人會員</span><strong>206<small>家</small></strong></p><p><span>廣州設計週</span><strong>35<small>位</small></strong></p><p><span>苗栗二日遊</span><strong>14<small>位</small></strong></p>';
      if (growth) growth.innerHTML = '<span>本期重點</span><div><p><b>會員增加</b><strong>+3<small>家</small></strong></p><p><b>會員人數</b><strong>258<small>位</small></strong></p></div><em class="new-line">年會、TTQS 與二日遊進入 10 月執行期。</em>';
    }

    const regionCards = [...brief.querySelectorAll(".region-card")];
    const north1 = regionCards.find((card)=>card.querySelector("b")?.textContent.includes("北1區"));
    if (north1) north1.innerHTML = '<div><b>北1區</b><span>11月暫訂</span></div><strong>北1區獎勵活動</strong><p>11/12 或 11/19 15:00–18:00；會員 $500／非會員 $1,500。</p>';
    const south = regionCards.find((card)=>card.querySelector("b")?.textContent.includes("南區"));
    if (south) south.innerHTML = '<div><b>南區</b><span>12/23 暫訂</span></div><strong>南區獎勵活動</strong><p>14:30 Open House＋廠商分享；17:30 晚餐活動。</p>';

    const eventPanel = brief.querySelector(".event-panel.host-events");
    if (eventPanel) eventPanel.innerHTML = `
      <div class="block-title"><span>本週新增進度</span><strong>年會／TTQS／二日遊</strong></div>
      <div class="event-list">
        <section><b>年會｜目前掌握 102 位</b><p>網站報名 90 位＋邀請貴賓 12 位；120 席達成 85%。</p><p class="is-new-text">NEXT｜10/6、10/13 更新報名；10/20 截止。</p></section>
        <section><b>TTQS｜10/20 正式評核</b><p>10/5–10/14 彙整指標資料，10/15 提交第一版。</p><p class="is-new-text">評核時間 10/20 14:00–17:00。</p></section>
        <section><b>苗栗二日遊｜目前 14 位</b><p>目標 30 位；訂金 $57,380 已付款。</p><p class="is-new-text">11/26–11/27｜持續確認交通、住宿、餐飲與保險。</p></section>
      </div>
    `;
  }

  const focus = document.querySelector('[data-title="協會重點"]');
  if (focus) {
    const title = focus.querySelector(".section-name strong");
    if (title) title.textContent = "協會重點專案";
    const meta = focus.querySelector(".page-meta strong");
    if (meta) meta.textContent = "年會 102／120｜TTQS 10/20｜苗栗 14／30";

    const annual = focus.querySelector(".annual-meeting-panel");
    if (annual) annual.innerHTML = `
      <div class="block-title"><span>一、2026 綠裝修年度盛會</span><strong>目前掌握 102 位｜85%</strong></div>
      <div class="annual-hero"><span>10/30</span><div><b>2026/10/30（五）18:00–22:00</b><strong>主題：綠見未來｜台北 W Hotel</strong><em>網站報名 90 位＋邀請貴賓 12 位</em></div></div>
      <div class="annual-price-grid">
        <section><span>席次目標</span><strong>120<small>位</small></strong></section>
        <section><span>目前掌握</span><strong>102<small>位</small></strong></section>
        <section><span>達成率</span><strong>85<small>%</small></strong></section>
        <section><span>尚差</span><strong>18<small>位</small></strong></section>
      </div>
      <div class="annual-cost-card"><span>招募節點</span><strong>10/6、10/13 更新｜10/20 截止</strong><p>各區區長協助聯繫；快譯通、光引科技贊助貴賓已報名。</p></div>
    `;

    const guild = focus.querySelector(".guild-panel");
    if (guild) guild.innerHTML = `
      <div class="block-title"><span>TTQS 申請案</span><strong>10/20 正式評核</strong></div>
      <div class="guild-list">
        <p class="is-new">10/05–10/14｜提供指標資料給李老師彙整</p>
        <p>10/15｜提交第一版資料（線上數位評核）</p>
        <p class="is-new">10/20 14:00–17:00｜協會正式評核</p>
        <p>參與｜理事長、Shawn、Gary、Mark、Joanne</p>
      </div>
    `;

    const share = focus.querySelector(".share-panel");
    if (share) share.innerHTML = `
      <div class="block-title"><span>六區下一步</span><strong>北1區＋南區</strong></div>
      <h3>獎勵活動規劃</h3>
      <div class="share-info-grid">
        <p><b>北1區</b><span>11/12 或 11/19｜15:00–18:00</span></p>
        <p><b>南區</b><span>12/23｜14:30 Open House＋17:30 晚餐</span></p>
        <p><b>費用</b><span>會員 $500｜非會員 $1,500</span></p>
        <p class="is-new"><b>NEW</b><span>北1區新增活動規劃</span></p>
      </div>
    `;

    const board = focus.querySelector(".focus-board-panel");
    if (board) board.innerHTML = `
      <div class="block-title"><span>參訪活動</span><strong>苗栗二日遊｜廣州設計週</strong></div>
      <div class="board-date-grid">
        <div><span>苗栗二日遊</span><strong>14<small>/30 位</small></strong></div>
        <div><span>廣州設計週</span><strong>35<small>位滿額</small></strong></div>
      </div>
      <div class="board-notes">
        <p class="is-new-text">苗栗｜11/26–11/27；訂金 $57,380 已付款，持續招募。</p>
        <p>廣州｜12/7–12/10，35 位已滿額。</p>
        <p>帳務已處理至 9/30；年會與二日遊費用持續對帳。</p>
      </div>
    `;

    const timeline = focus.querySelector(".timeline-list");
    if (timeline) timeline.innerHTML = `
      <p><b>10/06</b><span>年會報名資訊更新</span></p>
      <p><b>10/13</b><span>年會報名資訊更新</span></p>
      <p><b>10/15</b><span>TTQS 提交第一版｜北市公會年會</span></p>
      <p><b>10/20</b><span>TTQS 正式評核｜年會報名截止</span></p>
      <p><b>10/30</b><span>2026 綠裝修年度盛會</span></p>
      <p><b>11/26</b><span>苗栗二日遊</span></p>
      <p><b>12/07</b><span>廣州設計週</span></p>
    `;
  }
}

function removeSlidesForWeeklyReport() {
  const hiddenTitles = ["9月結算","10月結算","認證趨勢","協會快報","協會重點","認證件數","認證金額","總收入","目標達成率","9月目標","特約聯盟"];
  for (let i = slides.length - 1; i >= 0; i -= 1) {
    if (hiddenTitles.includes(slides[i].dataset.title)) {
      slides[i].remove();
      slides.splice(i, 1);
    }
  }
  slides.forEach((slide, index) => {
    slide.classList.add("report-slide");
    const number = slide.querySelector(".section-name span");
    if (number) number.textContent = String(index + 1).padStart(2, "0");
    slide.classList.toggle("is-active", index === 0);
  });
  const dots = document.querySelector("#slideDots");
  if (dots) dots.innerHTML = "";
  activeSlide = 0;
  buildControls();
}

const originalRenderDashboard = renderDashboard;
renderDashboard = function () {
  try {
    originalRenderDashboard();
  } catch (error) {
    console.warn("Base dashboard render skipped for hidden legacy slides:", error);
  }
  updateSeptemberCloseSlide();
  updateOctoberCloseSlide();
  updateNovemberStartSlide();
  updateAnnualGoalSlide();
  updateQuarterDiagnosisSlide();
  updateAllianceOverviewSlide();
  updateWeeklyHighlightSlide();
  updateAssociationWeeklyEmphasis();
};

function prepareReportLayout() {
  const october = document.querySelector('[data-title="10月結算"]');
  if (october && !document.getElementById("octRevenueProgress")) {
    const progress = document.createElement("div");
    progress.id = "octRevenueProgress";
    progress.className = "revenue-progress-list october-progress";
    october.append(progress);
  }
  // Each slide has a single main heading; the header retains section navigation.
  document.querySelectorAll('.page-title.compact > p').forEach((el) => el.remove());
  const allianceGrid = document.querySelector(".alliance-kpi-grid-current");
  const joined = document.getElementById("allianceJoinedCount")?.closest("section");
  if (allianceGrid && joined) {
    joined.classList.add("is-joined");
  }
}

prepareReportLayout();
removeSlidesForWeeklyReport();
renderDashboard();
document.getElementById("expenseDetailButton")?.addEventListener("click", () => {
  document.getElementById("expenseDetailDialog")?.showModal();
});
document.getElementById("expenseDetailDialog")?.addEventListener("keydown", (event) => {
  event.stopPropagation();
});
status("週報已更新：12/01 週會｜12月目標、年度達成與協會進度");
