// ========== App Core ==========
const App = {
  currentPage: 'dashboard',
  charts: {},

  init() {
    document.querySelectorAll('.sidebar-nav a').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        App.navigate(a.dataset.page);
      });
    });
    document.getElementById('aiReportModal').addEventListener('click', function(e) {
      if (e.target === this) App.closeModal();
    });
    this.navigate('dashboard');
  },

  navigate(page) {
    this.currentPage = page;
    document.querySelectorAll('.sidebar-nav a').forEach(a => a.classList.toggle('active', a.dataset.page === page));
    document.getElementById('pageTitle').textContent = PAGE_TITLES[page] || page;
    Object.values(this.charts).forEach(c => c.destroy());
    this.charts = {};
    const renderer = this.pages[page];
    if (renderer) {
      document.getElementById('appContent').innerHTML = renderer();
      if (this.postRender[page]) this.postRender[page]();
    }
  },

  sparkline(data, color) {
    const max = Math.max(...data);
    return `<div class="sparkline">${data.map(v => `<div class="bar" style="height:${(v/max)*24}px;background:${color||'var(--primary)'}"></div>`).join('')}</div>`;
  },

  statusBadge(status) {
    const map = { danger:['需关注','badge-danger'], warning:['有预警','badge-warning'], good:['优','badge-success'], normal:['正常','badge-primary'] };
    const [label,cls] = map[status]||['--','badge-gray'];
    return `<span class="badge ${cls}">${label}</span>`;
  },

  openModal(title, bodyHtml) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = bodyHtml;
    document.getElementById('aiReportModal').classList.add('show');
  },

  closeModal() {
    document.getElementById('aiReportModal').classList.remove('show');
  },

  makeChart(id, config) {
    const ctx = document.getElementById(id);
    if (!ctx) return;
    this.charts[id] = new Chart(ctx.getContext('2d'), config);
  },

  pages: {},
  postRender: {},
};


// ==================== 经营概览 ====================
App.pages.dashboard = function() {
  const s = DATA.stores;
  const totalSales = s.reduce((a,b) => a + b.sales, 0).toFixed(1);
  const avgSellThrough = (s.reduce((a,b) => a + b.sellThrough, 0) / s.length).toFixed(1);
  const alertCount = DATA.alerts.filter(a => !a.handled).length;

  return `
    <!-- 分析摘要 -->
    <div class="summary-panel">
      <div class="summary-panel-header">
        <div class="sp-icon">📋</div>
        <div>
          <h3>本周经营分析摘要</h3>
          <p>基于近 7 日 ${s.length} 家门店全量销售数据自动生成</p>
        </div>
      </div>
      <div class="summary-cards">
        <div class="summary-card">
          <div class="sc-label red">⚠️ 需立即处理</div>
          <div class="sc-text">天河店「碎花连衣裙 A208」销量连续 3 日下降 <strong>62%</strong>，库存 287 件积压，占用资金 ¥10.3 万。建议调拨 150 件至番禺/白云店，余量促销。</div>
          <div class="sc-link" onclick="App.navigate('alerts')">查看预警详情 →</div>
        </div>
        <div class="summary-card">
          <div class="sc-label yellow">⚡ 需尽快跟进</div>
          <div class="sc-text">防晒衫 S601 日均销量 69 件，当前库存仅 312 件，<strong>预计 4.5 天后断货</strong>。断货期间预计每天损失 ¥1.4 万销售额。</div>
          <div class="sc-link" onclick="App.navigate('products')">查看商品详情 →</div>
        </div>
        <div class="summary-card">
          <div class="sc-label green">📈 值得关注的机会</div>
          <div class="sc-text">番禺店 25-30 岁客群占比上升 <strong>14%</strong>，「简约通勤风」转化率高出均值 2.3 倍，建议增加该风格铺货比例。</div>
          <div class="sc-link" onclick="App.navigate('stores')">查看门店分析 →</div>
        </div>
      </div>
    </div>

    <!-- KPI -->
    <div class="kpi-grid">
      <div class="kpi-card"><div class="label">本周总销售额</div><div class="value">¥${totalSales}<span style="font-size:16px;font-weight:400">万</span></div><div class="change up">↑ 12.3% 较上周</div></div>
      <div class="kpi-card"><div class="label">平均动销率</div><div class="value">${avgSellThrough}%</div><div class="change down">↓ 2.1% 较上周</div></div>
      <div class="kpi-card"><div class="label">活跃预警</div><div class="value" style="color:var(--danger)">${alertCount}</div><div class="change down">其中 ${DATA.alerts.filter(a=>!a.handled&&a.level==='red').length} 条紧急</div></div>
      <div class="kpi-card"><div class="label">滞销商品数</div><div class="value" style="color:var(--warning)">${DATA.coldProducts.length}</div><div class="change down">积压资金约¥46万</div></div>
    </div>

    <!-- 趋势图 + 预警 -->
    <div class="grid-2-1">
      <div class="card">
        <div class="card-header"><h3>各门店近 7 日销售趋势</h3></div>
        <div class="card-body"><div class="chart-container"><canvas id="dashSalesTrend"></canvas></div></div>
      </div>
      <div class="card">
        <div class="card-header"><h3>最新预警</h3><span class="badge badge-danger">${alertCount} 条待处理</span></div>
        <div class="card-body" style="max-height:280px;overflow-y:auto;padding:0;">
          ${DATA.alerts.filter(a=>!a.handled).slice(0,5).map(a => `
            <div class="alert-item" onclick="App.navigate('alerts')">
              <div class="alert-dot ${a.level}"></div>
              <div class="alert-content">
                <div class="alert-title">${a.title}</div>
                <div class="alert-desc">${a.desc.substring(0,60)}...</div>
                <div class="alert-time">${a.time}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- 门店概览 -->
    <div class="card mb-24">
      <div class="card-header"><h3>门店经营概览</h3><span class="badge badge-primary">按风险程度排序</span></div>
      <div class="card-body" style="padding:0;">
        <table class="data-table"><thead><tr><th>门店</th><th>本周销售额</th><th>环比</th><th>动销率</th><th>预警</th><th>7日趋势</th><th>状态</th></tr></thead><tbody>
          ${s.map(st => {
            const change = ((st.sales - st.salesPrev) / st.salesPrev * 100).toFixed(1);
            const isUp = change >= 0;
            return `<tr>
              <td><strong>${st.name}</strong></td>
              <td>¥${st.sales}万</td>
              <td class="change ${isUp?'up':'down'}" style="font-size:12px">${isUp?'↑':'↓'}${Math.abs(change)}%</td>
              <td>${st.sellThrough}%</td>
              <td>${st.alerts > 0 ? `<span style="color:var(--danger);font-weight:600">${st.alerts}项</span>` : '<span style="color:var(--success)">无</span>'}</td>
              <td>${App.sparkline(st.trend, st.status==='danger'?'var(--danger)':st.status==='good'?'var(--success)':'var(--primary)')}</td>
              <td>${App.statusBadge(st.status)}</td>
            </tr>`;
          }).join('')}
        </tbody></table>
      </div>
    </div>

    <!-- 畅销/滞销 -->
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><h3>🔥 畅销 TOP 5</h3></div>
        <div class="card-body" style="padding:0;"><table class="data-table"><thead><tr><th>商品</th><th>周销量</th><th>库存</th><th>经营建议</th></tr></thead><tbody>
          ${DATA.hotProducts.map((p,i) => `<tr><td><strong>${i+1}.</strong> ${p.name}</td><td style="color:var(--success);font-weight:600">${p.weeklySales}</td><td>${p.stock}</td><td style="font-size:12px">${p.suggestion}</td></tr>`).join('')}
        </tbody></table></div>
      </div>
      <div class="card">
        <div class="card-header"><h3>❄️ 滞销预警</h3></div>
        <div class="card-body" style="padding:0;"><table class="data-table"><thead><tr><th>商品</th><th>周销量</th><th>库存</th><th>处理建议</th></tr></thead><tbody>
          ${DATA.coldProducts.map((p,i) => `<tr><td><strong>${i+1}.</strong> ${p.name}</td><td style="color:var(--danger);font-weight:600">${p.weeklySales}</td><td>${p.stock}</td><td style="font-size:12px">${p.suggestion}</td></tr>`).join('')}
        </tbody></table></div>
      </div>
    </div>
  `;
};

App.postRender.dashboard = function() {
  const labels = ['3/24','3/25','3/26','3/27','3/28','3/29','3/30'];
  const colors = ['#4f46e5','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4'];
  App.makeChart('dashSalesTrend', {
    type: 'line',
    data: { labels, datasets: DATA.stores.map((s,i) => ({ label:s.name.replace(/店$/,''), data:s.trend.map(v=>v*1000), borderColor:colors[i], borderWidth:2, tension:0.3, pointRadius:3, fill:false })) },
    options: { responsive:true, maintainAspectRatio:false, plugins:{ legend:{position:'bottom',labels:{boxWidth:12,padding:16,font:{size:11}}}, tooltip:{ callbacks:{ label:c=>`${c.dataset.label}: ¥${(c.raw/10000).toFixed(1)}万` } } }, scales:{ y:{ticks:{callback:v=>`¥${v/10000}万`,font:{size:11}},grid:{color:'#f1f5f9'}}, x:{grid:{display:false},ticks:{font:{size:11}}} } }
  });
};


// ==================== 商品分析 ====================
App.pages.products = function() {
  return `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="label">在售 SKU</div><div class="value">1,332</div><div class="change up">本周新增 28</div></div>
      <div class="kpi-card"><div class="label">畅销商品（周销>150）</div><div class="value" style="color:var(--success)">${DATA.hotProducts.length}</div><div class="change up">贡献 67% 销售额</div></div>
      <div class="kpi-card"><div class="label">滞销商品</div><div class="value" style="color:var(--danger)">${DATA.coldProducts.length}</div><div class="change down">积压资金约¥46万</div></div>
      <div class="kpi-card"><div class="label">平均毛利率</div><div class="value">62.4%</div><div class="change up">↑ 1.2%</div></div>
    </div>

    <div class="grid-2 mb-24">
      <div class="card"><div class="card-header"><h3>品类销售占比</h3></div><div class="card-body"><div class="chart-container"><canvas id="categoryPie"></canvas></div></div></div>
      <div class="card"><div class="card-header"><h3>重点商品销量趋势</h3></div><div class="card-body"><div class="chart-container"><canvas id="productTrend"></canvas></div></div></div>
    </div>

    <!-- 畅销商品 -->
    <div class="card mb-24">
      <div class="card-header"><h3>畅销商品明细</h3><span class="badge badge-success">表现良好</span></div>
      <div class="card-body" style="padding:0;">
        <table class="data-table"><thead><tr><th>编号</th><th>商品</th><th>品类</th><th>售价</th><th>成本</th><th>毛利率</th><th>周销量</th><th>环比</th><th>库存</th><th>经营建议</th></tr></thead><tbody>
          ${DATA.hotProducts.map(p => {
            const margin = ((p.price-p.cost)/p.price*100).toFixed(1);
            const chg = ((p.weeklySales-p.prevSales)/p.prevSales*100).toFixed(1);
            return `<tr><td>${p.id}</td><td><strong>${p.name}</strong></td><td>${p.category}</td><td>¥${p.price}</td><td>¥${p.cost}</td><td>${margin}%</td><td style="color:var(--success);font-weight:600">${p.weeklySales}</td><td style="font-size:12px;color:var(--success)">↑${chg}%</td><td>${p.stock}</td><td style="font-size:12px">${p.suggestion}</td></tr>`;
          }).join('')}
        </tbody></table>
      </div>
    </div>

    <!-- 滞销商品 -->
    <div class="card mb-24">
      <div class="card-header"><h3>滞销商品明细</h3><span class="badge badge-danger">需处理</span></div>
      <div class="card-body" style="padding:0;">
        <table class="data-table"><thead><tr><th>编号</th><th>商品</th><th>品类</th><th>售价</th><th>库存</th><th>周销量</th><th>环比</th><th>上架天数</th><th>积压金额</th><th>处理建议</th></tr></thead><tbody>
          ${DATA.coldProducts.map(p => {
            const chg = ((p.weeklySales-p.prevSales)/p.prevSales*100).toFixed(1);
            const backlog = ((p.stock * p.cost)/10000).toFixed(1);
            return `<tr><td>${p.id}</td><td><strong>${p.name}</strong></td><td>${p.category}</td><td>¥${p.price}</td><td>${p.stock}</td><td style="color:var(--danger);font-weight:600">${p.weeklySales}</td><td style="font-size:12px;color:var(--danger)">↓${Math.abs(chg)}%</td><td>${p.daysOnShelf}天</td><td style="color:var(--danger)">¥${backlog}万</td><td style="font-size:12px">${p.suggestion}</td></tr>`;
          }).join('')}
        </tbody></table>
      </div>
    </div>

    <!-- 各门店商品销量分布 -->
    <div class="card mb-24">
      <div class="card-header"><h3>各门店 TOP 商品销量分布</h3></div>
      <div class="card-body"><div class="chart-container-lg"><canvas id="storeProductBar"></canvas></div></div>
    </div>

    <!-- 经营建议 -->
    <div class="card mb-24">
      <div class="card-header"><h3>商品经营建议</h3></div>
      <div class="card-body"><div class="rec-list">
        <div class="rec-item"><div class="rec-type urgent">紧急 — 防晒衫 S601 即将断货</div><div class="rec-text">全渠道库存仅 312 件（日均销 69 件），预计 4.5 天后断货。结合气象数据，广州未来两周气温 28-32°C，防晒需求将继续上升。建议紧急追单 2000 件。</div><div class="rec-impact">延迟处理：每天损失约 ¥1.4万销售额</div></div>
        <div class="rec-item"><div class="rec-type urgent">紧急 — 碎花连衣裙 A208 库存调拨</div><div class="rec-text">天河店 287 件积压（周销仅 23 件），但番禺店该品类近 7 日搜索量上升 35%，库存仅 23 件。建议调拨 150 件至番禺/白云店，天河余量启动 7 折促销。</div><div class="rec-impact">预计减少滞销损失 ¥4.5万，增加番禺/白云周销售 ¥2.8万</div></div>
        <div class="rec-item"><div class="rec-type important">重要 — 春装外套加速清仓</div><div class="rec-text">越秀店 4 款外套周转 18 天，随气温升高将进一步滞销。建议启动阶梯降价：本周 8.5 折 → 下周 7 折，2 周内清完，为夏装腾出陈列空间。</div><div class="rec-impact">预计回收资金 ¥8.2万，释放 35% 陈列面积</div></div>
        <div class="rec-item"><div class="rec-type suggest">建议 — 组合搭配销售</div><div class="rec-text">数据显示购买「防晒衫 S601」的顾客中 38% 同时浏览了「碎花半裙 K108」。建议在门店设置搭配展示区，做组合推荐。</div><div class="rec-impact">预计提升连带率 25%，客单价提升 ¥85-120</div></div>
      </div></div>
    </div>
  `;
};

App.postRender.products = function() {
  App.makeChart('categoryPie', {
    type: 'doughnut',
    data: { labels:['连衣裙','防晒','裤装','套装','半裙','外套','T恤','其他'], datasets:[{ data:[22,15,18,12,9,8,8,8], backgroundColor:['#4f46e5','#f59e0b','#10b981','#8b5cf6','#06b6d4','#ef4444','#ec4899','#6b7280'] }] },
    options: { responsive:true, maintainAspectRatio:false, plugins:{ legend:{position:'right',labels:{boxWidth:12,padding:10,font:{size:11}}} } }
  });
  App.makeChart('productTrend', {
    type: 'line',
    data: { labels:['3/24','3/25','3/26','3/27','3/28','3/29','3/30'], datasets:[
      { label:'防晒衫S601（畅）', data:[52,58,65,72,78,68,76], borderColor:'#f59e0b', borderWidth:2, tension:0.3, pointRadius:3 },
      { label:'连衣裙D512（畅）', data:[42,45,48,52,50,47,53], borderColor:'#4f46e5', borderWidth:2, tension:0.3, pointRadius:3 },
      { label:'碎花裙A208（滞）', data:[12,10,8,5,4,3,2], borderColor:'#ef4444', borderWidth:2, tension:0.3, pointRadius:3, borderDash:[5,5] },
    ] },
    options: { responsive:true, maintainAspectRatio:false, plugins:{legend:{position:'bottom',labels:{boxWidth:12,font:{size:11}}}}, scales:{ y:{grid:{color:'#f1f5f9'},ticks:{font:{size:11},callback:v=>`${v}件/日`}}, x:{grid:{display:false},ticks:{font:{size:11}}} } }
  });
  const storeNames = DATA.stores.map(s=>s.name.replace(/店$/,''));
  App.makeChart('storeProductBar', {
    type: 'bar',
    data: { labels:storeNames, datasets:DATA.hotProducts.slice(0,3).map((p,i) => ({ label:p.name, data:p.stores, backgroundColor:['#4f46e5','#10b981','#f59e0b'][i], borderRadius:4 })) },
    options: { responsive:true, maintainAspectRatio:false, plugins:{legend:{position:'bottom',labels:{boxWidth:12,font:{size:11}}}}, scales:{ x:{grid:{display:false},ticks:{font:{size:11}}}, y:{grid:{color:'#f1f5f9'},ticks:{font:{size:11}}} } }
  });
};


// ==================== 门店分析 ====================
App.pages.stores = function() {
  const s = DATA.stores;
  return `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="label">门店总数</div><div class="value">${s.length}</div><div class="change up">全部运营中</div></div>
      <div class="kpi-card"><div class="label">总销售额</div><div class="value">¥${s.reduce((a,b)=>a+b.sales,0).toFixed(1)}万</div><div class="change up">↑ 12.3%</div></div>
      <div class="kpi-card"><div class="label">平均动销率</div><div class="value">${(s.reduce((a,b)=>a+b.sellThrough,0)/s.length).toFixed(1)}%</div><div class="change down">↓ 2.1%</div></div>
      <div class="kpi-card"><div class="label">需关注门店</div><div class="value" style="color:var(--danger)">${s.filter(x=>x.status==='danger').length}</div><div class="change down">连续下滑</div></div>
    </div>

    <div class="grid-2 mb-24">
      <div class="card"><div class="card-header"><h3>各门店销售额对比</h3></div><div class="card-body"><div class="chart-container"><canvas id="storeBarChart"></canvas></div></div></div>
      <div class="card"><div class="card-header"><h3>各门店动销率对比</h3></div><div class="card-body"><div class="chart-container"><canvas id="storeSellThrough"></canvas></div></div></div>
    </div>

    <h3 style="font-size:15px;font-weight:600;margin-bottom:16px;">各门店经营详情</h3>
    <div class="grid-2 mb-24">
      ${s.map(st => {
        const chg = ((st.sales-st.salesPrev)/st.salesPrev*100).toFixed(1);
        const isUp = chg >= 0;
        return `
        <div class="store-detail-card">
          <div class="store-name">${st.name} ${App.statusBadge(st.status)}</div>
          <div class="store-meta">${st.area} · ${st.size}㎡ · ${st.skuCount} SKU</div>
          <div class="store-kpis">
            <div class="store-kpi"><div class="kpi-val">¥${st.sales}万</div><div class="kpi-label">周销售额（${isUp?'↑':'↓'}${Math.abs(chg)}%）</div></div>
            <div class="store-kpi"><div class="kpi-val">${st.sellThrough}%</div><div class="kpi-label">动销率</div></div>
            <div class="store-kpi"><div class="kpi-val">${st.customers}</div><div class="kpi-label">周客流</div></div>
            <div class="store-kpi"><div class="kpi-val">¥${st.avgPrice}</div><div class="kpi-label">客单价</div></div>
          </div>
          <div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;">
            <div><span style="font-size:12px;color:var(--text-secondary);">7日趋势：</span>${App.sparkline(st.trend, st.status==='danger'?'var(--danger)':st.status==='good'?'var(--success)':'var(--primary)')}</div>
            <span style="font-size:12px;color:var(--text-secondary)">畅销TOP1：${st.top1}（${st.topSales}件/周）</span>
          </div>
          ${st.alerts > 0 ? `<div class="store-alert" style="background:var(--danger-light);color:var(--danger);">⚠️ ${st.alerts} 项预警：${st.statusText}</div>` : `<div class="store-alert" style="background:var(--success-light);color:#065f46;">✅ ${st.statusText}</div>`}
        </div>`;
      }).join('')}
    </div>

    <!-- 门店经营建议 -->
    <div class="card mb-24">
      <div class="card-header"><h3>门店经营建议</h3></div>
      <div class="card-body"><div class="rec-list">
        <div class="rec-item"><div class="rec-type urgent">海珠江南西店 — 需重点干预</div><div class="rec-text">销售额 ¥22.1万，环比下降 11.5%，<strong>连续 3 周下滑</strong>。坪效 ¥1.47万/㎡，低于全店均值 32%。建议：① 更换橱窗陈列方案 ② 增加周末引流活动 ③ 淘汰低效SKU释放陈列空间。</div><div class="rec-impact">若不干预，预计下周继续下滑 8-12%</div></div>
        <div class="rec-item"><div class="rec-type important">越秀北京路店 — 换季不及时</div><div class="rec-text">春装库存占比仍达 62%，但春装周销量已下降 22%。同时受周边 3 家竞品门店春装 5 折促销影响，客流被分流。建议加速春装清仓，并提前铺夏装新品。</div><div class="rec-impact">春装延迟清仓每周资金占用成本约 ¥1.2万</div></div>
        <div class="rec-item"><div class="rec-type suggest">番禺万达店 — 发挥增长势头</div><div class="rec-text">表现最优，动销率 82% 全店领先。但通勤风品类库存深度不足，热销款 B301 连续 2 天出现断码。建议增加铺货深度，并测试轻奢配饰品类交叉销售。</div><div class="rec-impact">优化后周销售额预计可达 ¥43-45万</div></div>
      </div></div>
    </div>
  `;
};

App.postRender.stores = function() {
  const s = DATA.stores;
  const colors = s.map(x => x.status==='danger'?'#ef4444':x.status==='warning'?'#f59e0b':x.status==='good'?'#10b981':'#4f46e5');
  App.makeChart('storeBarChart', {
    type: 'bar',
    data: { labels:s.map(x=>x.name.replace(/店$/,'')), datasets:[{ label:'销售额(万)', data:s.map(x=>x.sales), backgroundColor:colors, borderRadius:6 }] },
    options: { responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ y:{ticks:{callback:v=>`¥${v}万`,font:{size:11}},grid:{color:'#f1f5f9'}}, x:{grid:{display:false},ticks:{font:{size:11}}} } }
  });
  App.makeChart('storeSellThrough', {
    type: 'bar',
    data: { labels:s.map(x=>x.name.replace(/店$/,'')), datasets:[{ label:'动销率', data:s.map(x=>x.sellThrough), backgroundColor:s.map(x=>x.sellThrough>=75?'#10b981':x.sellThrough>=70?'#f59e0b':'#ef4444'), borderRadius:6 }] },
    options: { responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ y:{ticks:{callback:v=>`${v}%`,font:{size:11}},grid:{color:'#f1f5f9'},max:100}, x:{grid:{display:false},ticks:{font:{size:11}}} } }
  });
};


// ==================== 预警中心 ====================
App.pages.alerts = function() {
  const alerts = DATA.alerts;
  const unhandled = alerts.filter(a=>!a.handled).length;
  const redCount = alerts.filter(a=>a.level==='red'&&!a.handled).length;

  return `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="label">总预警数</div><div class="value">${alerts.length}</div><div class="change down">近24小时</div></div>
      <div class="kpi-card"><div class="label">未处理</div><div class="value" style="color:var(--danger)">${unhandled}</div><div class="change down">需跟进</div></div>
      <div class="kpi-card"><div class="label">紧急（红色）</div><div class="value" style="color:var(--danger)">${redCount}</div><div class="change down">优先处理</div></div>
      <div class="kpi-card"><div class="label">已处理率</div><div class="value" style="color:var(--success)">${((alerts.length-unhandled)/alerts.length*100).toFixed(0)}%</div><div class="change up">持续改善中</div></div>
    </div>

    <div class="filter-bar">
      <select onchange="App.filterAlerts(this.value)" id="alertFilter">
        <option value="all">全部预警</option>
        <option value="red">紧急（红色）</option>
        <option value="yellow">重要（黄色）</option>
        <option value="green">正向信号</option>
        <option value="unhandled">未处理</option>
      </select>
      <select><option>全部门店</option>${DATA.stores.map(s=>`<option>${s.name}</option>`).join('')}</select>
      <button class="btn btn-primary btn-sm" onclick="App.aiBatchAnalyze()">📋 生成综合分析</button>
    </div>

    <!-- 预警列表 -->
    <div class="card mb-24">
      <div class="card-header"><h3>预警列表</h3></div>
      <div class="card-body" style="padding:0;" id="alertsList">
        ${alerts.map(a => `
          <div class="alert-item" data-level="${a.level}" data-handled="${a.handled}">
            <div class="alert-dot ${a.level}"></div>
            <div class="alert-content">
              <div class="alert-title">${a.title}</div>
              <div class="alert-desc">${a.desc}</div>
              <div class="alert-tags">
                <span class="badge badge-${a.level==='red'?'danger':a.level==='yellow'?'warning':'success'}">${a.type}</span>
                <span class="badge badge-gray">${a.store}</span>
                ${a.handled ? '<span class="badge badge-success">已处理</span>' : '<span class="badge badge-danger">未处理</span>'}
              </div>
              <div class="alert-time">${a.time} · ${a.source}</div>
            </div>
            <div>${!a.handled ? `<button class="btn btn-sm" onclick="event.stopPropagation();App.handleAlert(${a.id})">标记已处理</button>` : ''}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- 综合分析区域 -->
    <div class="card mb-24" id="batchAnalysisResult">
      <div class="card-header"><h3>综合分析与处理建议</h3><span class="badge badge-gray" id="batchBadge">点击上方按钮生成</span></div>
      <div class="card-body" id="batchBody">
        <p style="font-size:13px;color:var(--text-secondary);">点击「生成综合分析」，系统将对所有未处理预警进行交叉分析，按优先级排序并给出处理建议。</p>
      </div>
    </div>
  `;
};

App.filterAlerts = function(val) {
  document.querySelectorAll('#alertsList .alert-item').forEach(el => {
    if (val === 'all') el.style.display = '';
    else if (val === 'unhandled') el.style.display = el.dataset.handled === 'true' ? 'none' : '';
    else el.style.display = el.dataset.level === val ? '' : 'none';
  });
};

App.handleAlert = function(id) {
  const a = DATA.alerts.find(x=>x.id===id);
  if (a) a.handled = true;
  App.navigate('alerts');
};

App.aiBatchAnalyze = function() {
  const container = document.getElementById('batchBody');
  const badge = document.getElementById('batchBadge');
  badge.textContent = '分析中...';
  badge.className = 'badge badge-warning';
  container.innerHTML = `<div class="ai-thinking"><div class="ai-thinking-dots"><span></span><span></span><span></span></div><div class="ai-thinking-text">正在分析 ${DATA.alerts.filter(a=>!a.handled).length} 条未处理预警，交叉关联门店和商品数据...</div></div>`;

  setTimeout(() => {
    badge.textContent = '分析完成';
    badge.className = 'badge badge-success';
    container.innerHTML = `
      <div class="rec-list">
        <div class="rec-item">
          <div class="rec-type urgent">优先级 1 — 防晒衫库存危机</div>
          <div class="rec-text">涉及预警：「防晒衫 S601 库存不足」+「白云店断货风险」。两条预警指向同一个核心问题：<strong>防晒衫全渠道即将断货</strong>。日均销量 69 件，库存仅 312 件，其中白云店仅剩 96 件（3天内断货）。这是当前最紧急的问题，延迟一天预计损失 ¥1.4万。</div>
          <div class="rec-impact">建议：今日联系供应商追加 2000 件，同时将天河/荔湾门店库存优先调拨至白云店应急</div>
        </div>
        <div class="rec-item">
          <div class="rec-type urgent">优先级 2 — 天河店滞销品积压</div>
          <div class="rec-text">碎花连衣裙 A208 库存 287 件（¥10.3万资金），周销仅 23 件，持续恶化中。但番禺店该品类搜索量上升 35%。问题不是"卖不动"，而是"放错了地方"。</div>
          <div class="rec-impact">建议：今日安排调拨 150 件至番禺/白云店，天河余量启动 7 折促销</div>
        </div>
        <div class="rec-item">
          <div class="rec-type important">优先级 3 — 越秀店综合问题</div>
          <div class="rec-text">涉及预警：「春装外套周转慢」+「多款春装动销异常」+「周边竞品促销」。三条预警互相关联：春装清仓慢 → 陈列被占用 → 新品无法铺开 → 客流被竞品分走。需要综合施策。</div>
          <div class="rec-impact">建议：① 本周启动春装全面降价 ② 腾出的陈列位铺夏装新品 ③ 周末增加引流活动对冲竞品影响</div>
        </div>
        <div class="rec-item">
          <div class="rec-type suggest">优先级 4 — 番禺店选品调整（机会）</div>
          <div class="rec-text">客群年龄结构变化 + 通勤风品类增长，两条信号指向同一个机会：番禺店正在吸引更多年轻白领客群。这不是风险，是增长机会，但需要选品跟上。</div>
          <div class="rec-impact">建议：下一次选品会议中讨论，将番禺店通勤风品类占比提升至 40%</div>
        </div>
      </div>
      <div class="confidence" style="margin-top:16px;">综合 ${DATA.alerts.length} 条预警交叉分析 · 关联 ${DATA.stores.length} 家门店 + ${DATA.hotProducts.length + DATA.coldProducts.length} 个重点商品数据</div>
    `;
  }, 2500);
};


// ==================== 客户反馈分析 ====================
App.feedbackState = { filterSku: 'all', filterStore: 'all', selectedConv: null };

App.pages.feedback = function() {
  const convs = DATA.conversations;
  const skus = [...new Set(convs.map(c => c.sku))];
  const stores = [...new Set(convs.map(c => c.store))];
  const posCount = convs.filter(c => c.sentiment === 'positive').length;
  const negCount = convs.filter(c => c.sentiment === 'negative').length;

  return `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="label">对话总数</div><div class="value">${convs.length}</div><div class="change up">近7日</div></div>
      <div class="kpi-card"><div class="label">正面反馈</div><div class="value" style="color:var(--success)">${posCount}</div><div class="change up">${(posCount/convs.length*100).toFixed(0)}%</div></div>
      <div class="kpi-card"><div class="label">负面反馈</div><div class="value" style="color:var(--danger)">${negCount}</div><div class="change down">${(negCount/convs.length*100).toFixed(0)}%</div></div>
      <div class="kpi-card"><div class="label">涉及SKU数</div><div class="value">${skus.length}</div><div class="change up">已自动打标</div></div>
    </div>

    <div class="filter-bar">
      <span style="font-size:13px;font-weight:500;">筛选维度：</span>
      <select id="fbSkuFilter" onchange="App.filterFeedback()">
        <option value="all">全部SKU</option>
        ${skus.map(s => {
          const name = convs.find(c=>c.sku===s).skuName;
          const cnt = convs.filter(c=>c.sku===s).length;
          return `<option value="${s}">${name}（${cnt}条）</option>`;
        }).join('')}
      </select>
      <select id="fbStoreFilter" onchange="App.filterFeedback()">
        <option value="all">全部门店</option>
        ${stores.map(s => `<option value="${s}">${s}（${convs.filter(c=>c.store===s).length}条）</option>`).join('')}
      </select>
      <select id="fbSentimentFilter" onchange="App.filterFeedback()">
        <option value="all">全部情感</option>
        <option value="positive">正面</option>
        <option value="negative">负面</option>
        <option value="neutral">中性</option>
      </select>
      <button class="btn btn-primary btn-sm" onclick="App.generateFbReport()" id="fbReportBtn">📋 生成反馈分析报告</button>
    </div>

    <div class="grid-2-1">
      <!-- 对话列表 -->
      <div class="card" style="max-height:620px;display:flex;flex-direction:column;">
        <div class="card-header"><h3>对话列表</h3><span class="badge badge-primary" id="fbConvCount">${convs.length} 条对话</span></div>
        <div class="card-body" style="padding:0;overflow-y:auto;flex:1;" id="fbConvList">
          ${App.renderConvList(convs)}
        </div>
      </div>

      <!-- 对话详情 -->
      <div class="card" style="max-height:620px;display:flex;flex-direction:column;">
        <div class="card-header"><h3>对话详情</h3></div>
        <div class="card-body" style="overflow-y:auto;flex:1;" id="fbConvDetail">
          <p style="font-size:13px;color:var(--text-secondary);text-align:center;margin-top:40px;">← 点击左侧对话查看详情</p>
        </div>
      </div>
    </div>

    <!-- 分析报告区域 -->
    <div class="card mb-24" style="margin-top:24px;" id="fbReportCard">
      <div class="card-header"><h3>反馈分析报告</h3><span class="badge badge-gray" id="fbReportBadge">选择SKU或门店后点击生成</span></div>
      <div class="card-body" id="fbReportBody">
        <p style="font-size:13px;color:var(--text-secondary);">选择具体的 SKU 或门店，点击「生成反馈分析报告」，系统将汇总该维度下所有客户对话，提炼共性问题和经营建议。</p>
      </div>
    </div>
  `;
};

App.renderConvList = function(convs) {
  if (convs.length === 0) return '<div style="padding:40px;text-align:center;color:var(--text-secondary);font-size:13px;">暂无匹配的对话记录</div>';
  // Group by SKU
  const groups = {};
  convs.forEach(c => {
    if (!groups[c.sku]) groups[c.sku] = { name: c.skuName, items: [] };
    groups[c.sku].items.push(c);
  });
  let html = '';
  Object.entries(groups).forEach(([sku, group]) => {
    html += `<div class="sku-group-header">${group.name}<span class="badge badge-gray">${group.items.length} 条</span></div>`;
    group.items.forEach(c => {
      const sentimentLabel = c.sentiment === 'positive' ? '正面' : c.sentiment === 'negative' ? '负面' : '中性';
      const sentimentCls = c.sentiment === 'positive' ? 'badge-success' : c.sentiment === 'negative' ? 'badge-danger' : 'badge-warning';
      html += `
        <div class="conv-item" onclick="App.showConvDetail(${c.id})">
          <div class="conv-sentiment ${c.sentiment}"></div>
          <div class="conv-info">
            <div class="conv-title">${c.customer} · ${c.store}</div>
            <div class="conv-summary">${c.summary}</div>
            <div class="conv-meta">
              <span class="badge ${sentimentCls}">${sentimentLabel}</span>
              ${c.tags.map(t => `<span class="badge badge-gray">${t}</span>`).join('')}
              <span class="conv-time">${c.time}</span>
            </div>
          </div>
        </div>`;
    });
  });
  return html;
};

App.filterFeedback = function() {
  const skuVal = document.getElementById('fbSkuFilter').value;
  const storeVal = document.getElementById('fbStoreFilter').value;
  const sentVal = document.getElementById('fbSentimentFilter').value;
  let filtered = DATA.conversations;
  if (skuVal !== 'all') filtered = filtered.filter(c => c.sku === skuVal);
  if (storeVal !== 'all') filtered = filtered.filter(c => c.store === storeVal);
  if (sentVal !== 'all') filtered = filtered.filter(c => c.sentiment === sentVal);
  document.getElementById('fbConvList').innerHTML = App.renderConvList(filtered);
  document.getElementById('fbConvCount').textContent = `${filtered.length} 条对话`;
  document.getElementById('fbConvDetail').innerHTML = '<p style="font-size:13px;color:var(--text-secondary);text-align:center;margin-top:40px;">← 点击左侧对话查看详情</p>';
};

App.showConvDetail = function(id) {
  const c = DATA.conversations.find(x => x.id === id);
  if (!c) return;
  // Parse content into bubbles
  const lines = c.content.split('\n').filter(l => l.trim());
  const bubblesHtml = lines.map(l => {
    const isCustomer = l.startsWith('顾客');
    const text = l.replace(/^(顾客|店员)[：:]/, '').trim();
    if (!text || text.startsWith('（')) return `<div style="font-size:11px;color:var(--text-secondary);text-align:center;margin:4px 0;">${text}</div>`;
    return `<div class="conv-bubble ${isCustomer ? 'customer' : 'staff'}">${isCustomer ? '👤 ' : '🏪 '}${text}</div>`;
  }).join('');

  const sentimentLabel = c.sentiment === 'positive' ? '正面' : c.sentiment === 'negative' ? '负面' : '中性';
  const sentimentCls = c.sentiment === 'positive' ? 'badge-success' : c.sentiment === 'negative' ? 'badge-danger' : 'badge-warning';

  document.getElementById('fbConvDetail').innerHTML = `
    <div class="conv-detail-header">${c.customer} · ${c.store} · ${c.time}</div>
    <div class="conv-detail-tags">
      <span class="badge badge-primary">${c.skuName}</span>
      <span class="badge ${sentimentCls}">${sentimentLabel}</span>
      ${c.tags.map(t => `<span class="badge badge-gray">${t}</span>`).join('')}
    </div>
    <div style="background:#fff;border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:14px;">
      <div style="font-size:12px;color:var(--text-secondary);margin-bottom:8px;font-weight:500;">📝 对话摘要</div>
      <div style="font-size:13px;line-height:1.6;">${c.summary}</div>
    </div>
    <div style="font-size:12px;color:var(--text-secondary);margin-bottom:8px;font-weight:500;">💬 完整对话</div>
    <div class="conv-bubbles">${bubblesHtml}</div>
  `;

  // Highlight active
  document.querySelectorAll('.conv-item').forEach(el => el.classList.remove('active'));
  event.currentTarget?.classList?.add('active');
};

App.generateFbReport = function() {
  const skuVal = document.getElementById('fbSkuFilter').value;
  const storeVal = document.getElementById('fbStoreFilter').value;
  const badge = document.getElementById('fbReportBadge');
  const body = document.getElementById('fbReportBody');

  let filtered = DATA.conversations;
  let dimension = '全部对话';
  if (skuVal !== 'all') { filtered = filtered.filter(c => c.sku === skuVal); dimension = filtered[0]?.skuName || skuVal; }
  if (storeVal !== 'all') { filtered = filtered.filter(c => c.store === storeVal); dimension = storeVal; }

  badge.textContent = '分析中...';
  badge.className = 'badge badge-warning';
  body.innerHTML = `<div class="ai-thinking"><div class="ai-thinking-dots"><span></span><span></span><span></span></div><div class="ai-thinking-text">正在分析「${dimension}」下 ${filtered.length} 条客户对话...</div></div>`;

  // Scroll to report
  document.getElementById('fbReportCard').scrollIntoView({ behavior: 'smooth', block: 'start' });

  setTimeout(() => {
    badge.textContent = '分析完成';
    badge.className = 'badge badge-success';

    const posCount = filtered.filter(c => c.sentiment === 'positive').length;
    const negCount = filtered.filter(c => c.sentiment === 'negative').length;
    const neuCount = filtered.filter(c => c.sentiment === 'neutral').length;

    // Generate report based on what's filtered
    let reportContent = '';

    if (skuVal === 'S601') {
      reportContent = `
        <div class="fb-report">
          <div class="fb-section"><h4>📊 轻薄防晒衫 S601 — 客户反馈综合分析</h4>
          <p>共分析 ${filtered.length} 条客户对话 | 正面 ${posCount} 条 · 负面 ${negCount} 条 · 中性 ${neuCount} 条</p></div>
          <div class="fb-section"><h4>✅ 客户认可点</h4>
          <ul>
            <li><strong>面料体感好</strong>：多位客户提到冰丝面料轻薄透气、不闷热，体感舒适是最大卖点</li>
            <li><strong>防晒效果实测好</strong>：有客户反馈海边一天没晒黑，形成了真实口碑</li>
            <li><strong>口碑传播强</strong>：多条对话显示客户是被朋友推荐来的，或者主动推荐给朋友/同事，说明自然传播链路通畅</li>
            <li><strong>颜色受欢迎</strong>：浅蓝色反馈最好，"显白"是高频关键词</li>
            <li><strong>连带销售潜力大</strong>：有客户在购买防晒衫时连带购买了碎花半裙</li>
          </ul></div>
          <div class="fb-section"><h4>⚠️ 需要关注的问题</h4>
          <ul>
            <li><strong>尺码偏大</strong>：番禺店客户反映S码穿着像M码，且"其他客户也有反映"，可能是该批次的系统性问题，需要排查供应商品控</li>
            <li><strong>起球投诉</strong>：天河店客户穿两次即起球，要求退款。虽然是个案，但199元的价位出现起球会严重伤害口碑</li>
            <li><strong>价格敏感</strong>：越秀店客户比价网上99元类似款，说明199的定价需要更清晰的价值感支撑</li>
          </ul></div>
          <div class="fb-section"><h4>🎯 经营建议</h4>
          <ul>
            <li><strong>品控排查</strong>：立即核查当前批次尺码标准和面料起球问题，避免大规模退换货影响口碑</li>
            <li><strong>话术升级</strong>：针对"网上也有便宜的"场景，建议门店统一话术，突出"冰丝 vs 涤纶"的面料差异和 UPF50+ 认证</li>
            <li><strong>搭配推荐</strong>：多条对话验证了防晒衫+碎花半裙的搭配需求，建议在所有门店设立组合展示区</li>
            <li><strong>口碑利用</strong>：客户自发推荐行为频繁，可设计"老带新"优惠机制，加速口碑转化</li>
          </ul></div>
        </div>`;
    } else if (skuVal === 'A208') {
      reportContent = `
        <div class="fb-report">
          <div class="fb-section"><h4>📊 碎花连衣裙 A208 — 客户反馈综合分析</h4>
          <p>共分析 ${filtered.length} 条客户对话 | 正面 ${posCount} 条 · 负面 ${negCount} 条 · 中性 ${neuCount} 条</p></div>
          <div class="fb-section"><h4>⚠️ 核心问题：产品与目标客群错配</h4>
          <p>综合所有对话，A208 的问题不是"质量差"，而是<strong>产品定位与当前客群严重不匹配</strong>：</p>
          <ul>
            <li><strong>款式被认为"老气"</strong>：多位年轻客户直接评价"像妈妈穿的"、"上一季的款式"、"大碎花年轻人不接受了"</li>
            <li><strong>面料不适应当季</strong>：当前气温已接近30°C，但A208是春季面料，客户试穿后反馈"不透气、闷热"</li>
            <li><strong>性价比被质疑</strong>：358元的定价在"同价位有真丝可选"的对比下缺乏竞争力</li>
            <li><strong>唯一需求场景</strong>：送长辈，但客户也嫌贵，明确表示"等打折再来"</li>
          </ul></div>
          <div class="fb-section"><h4>🎯 经营建议</h4>
          <ul>
            <li><strong>立即降价清仓</strong>：客户反馈验证了该款确实卖不动的原因是产品力不足而非铺货问题。建议直接降至 7 折（¥250），加速资金回笼</li>
            <li><strong>选品反思</strong>：大碎花、厚春季面料、非修身版型的组合已不被主力客群接受。下一季选品应减少此类 SKU</li>
            <li><strong>面料升级</strong>：如果保留碎花品类，面料需升级为透气夏季面料，版型改为修身</li>
            <li><strong>客户的声音很清楚</strong>："多进简约款"——这与番禺店客群变化数据（通勤风+2.3倍转化率）完全吻合</li>
          </ul></div>
        </div>`;
    } else {
      // Generic report
      const allTags = filtered.flatMap(c => c.tags);
      const tagCount = {};
      allTags.forEach(t => tagCount[t] = (tagCount[t]||0) + 1);
      const topTags = Object.entries(tagCount).sort((a,b) => b[1]-a[1]).slice(0, 6);

      reportContent = `
        <div class="fb-report">
          <div class="fb-section"><h4>📊 ${dimension} — 客户反馈综合分析</h4>
          <p>共分析 ${filtered.length} 条客户对话 | 正面 ${posCount} 条（${(posCount/filtered.length*100).toFixed(0)}%）· 负面 ${negCount} 条（${(negCount/filtered.length*100).toFixed(0)}%）· 中性 ${neuCount} 条</p></div>
          <div class="fb-section"><h4>🏷️ 高频标签</h4>
          <p>${topTags.map(([tag, cnt]) => `<span class="badge badge-gray" style="margin:2px">${tag}（${cnt}次）</span>`).join(' ')}</p></div>
          <div class="fb-section"><h4>✅ 正面信号</h4>
          <ul>
            <li>防晒衫 S601 口碑传播效应明显，多位客户由朋友推荐前来，且愿意再推荐给他人</li>
            <li>真丝连衣裙 D512 得到高端客群认可，"质感好"、"值这个价"是高频评价</li>
            <li>通勤西装套装 B301 在番禺万达店形成了"通勤首选"的心智定位</li>
            <li>基础T恤出现团购场景需求，客单量有放大空间</li>
          </ul></div>
          <div class="fb-section"><h4>⚠️ 需要关注的问题</h4>
          <ul>
            <li><strong>碎花连衣裙 A208 差评集中</strong>：款式过时、面料闷热、性价比低，客户反馈与销售数据下滑完全吻合</li>
            <li><strong>防晒衫 S601 品控隐患</strong>：出现尺码偏大和起球投诉，若不及时排查，可能影响爆款口碑</li>
            <li><strong>越秀店体验差</strong>：客户吐槽陈列杂乱、无人招呼，门店管理问题影响转化</li>
            <li><strong>竞品分流</strong>：海珠店客户反映隔壁竞品5折促销，存在客户流失风险</li>
          </ul></div>
          <div class="fb-section"><h4>🎯 经营建议</h4>
          <ul>
            <li>防晒衫S601：排查品控（尺码+起球），同时设计"老带新"机制放大口碑效应</li>
            <li>碎花裙A208：客户反馈验证了滞销原因，加速清仓，下季减少大碎花SKU</li>
            <li>越秀店：改善陈列和服务响应速度，客户体验问题在反馈中已有明确信号</li>
            <li>番禺店：客群偏好通勤简约风已被对话数据验证，加大该风格铺货</li>
          </ul></div>
        </div>`;
    }

    body.innerHTML = reportContent;
  }, 2500);
};


// ========== Init ==========
App.init();
