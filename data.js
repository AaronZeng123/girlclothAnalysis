// ========== 模拟数据 ==========
const DATA = {
  stores: [
    { id: 1, name: '天河城旗舰店', area: '天河区', size: 280, sales: 52.3, salesPrev: 46.6, sellThrough: 78, top1: '真丝印花连衣裙 D512', topSales: 186, alerts: 2, trend: [42,45,48,52,50,47,53], status: 'warning', statusText: '2项预警待处理', skuCount: 342, customers: 1280, avgPrice: 408 },
    { id: 2, name: '番禺万达店', area: '番禺区', size: 200, sales: 38.7, salesPrev: 33.6, sellThrough: 82, top1: '通勤西装套装 B301', topSales: 142, alerts: 0, trend: [28,30,33,35,37,39,41], status: 'good', statusText: '运营良好', skuCount: 256, customers: 960, avgPrice: 403 },
    { id: 3, name: '白云汇店', area: '白云区', size: 180, sales: 31.2, salesPrev: 30.8, sellThrough: 71, top1: '轻薄防晒衫 S601', topSales: 128, alerts: 1, trend: [30,31,29,28,30,32,31], status: 'normal', statusText: '表现平稳', skuCount: 218, customers: 820, avgPrice: 380 },
    { id: 4, name: '越秀北京路店', area: '越秀区', size: 160, sales: 28.4, salesPrev: 31.0, sellThrough: 65, top1: '高腰阔腿裤 P205', topSales: 97, alerts: 2, trend: [32,30,28,27,26,25,24], status: 'danger', statusText: '坪效持续下降', skuCount: 198, customers: 680, avgPrice: 418 },
    { id: 5, name: '海珠江南西店', area: '海珠区', size: 150, sales: 22.1, salesPrev: 25.0, sellThrough: 63, top1: '碎花半裙 K108', topSales: 76, alerts: 2, trend: [26,25,24,22,21,20,19], status: 'danger', statusText: '需重点关注', skuCount: 176, customers: 520, avgPrice: 425 },
    { id: 6, name: '荔湾上下九店', area: '荔湾区', size: 130, sales: 9.9, salesPrev: 10.1, sellThrough: 69, top1: '基础T恤 T001', topSales: 64, alerts: 0, trend: [9,10,9,10,11,10,10], status: 'normal', statusText: '表现平稳', skuCount: 142, customers: 380, avgPrice: 261 },
  ],

  hotProducts: [
    { id: 'S601', name: '轻薄防晒衫 S601', category: '防晒', price: 199, weeklySales: 486, prevSales: 268, stock: 312, cost: 68, suggestion: '紧急补货 — 预计5日内售罄', stores: [82,120,96,78,64,46] },
    { id: 'D512', name: '真丝印花连衣裙 D512', category: '连衣裙', price: 599, weeklySales: 342, prevSales: 298, stock: 580, cost: 185, suggestion: '库存充足，建议调整至入口黄金位', stores: [186,52,38,28,22,16] },
    { id: 'B301', name: '通勤西装套装 B301', category: '套装', price: 458, weeklySales: 287, prevSales: 245, stock: 415, cost: 142, suggestion: '销售稳定，维持当前铺货量', stores: [56,142,34,22,18,15] },
    { id: 'P205', name: '高腰阔腿裤 P205', category: '裤装', price: 268, weeklySales: 234, prevSales: 210, stock: 368, cost: 82, suggestion: '浅色款偏少，建议补浅色款200件', stores: [48,42,38,97,5,4] },
    { id: 'K108', name: '碎花半裙 K108', category: '半裙', price: 228, weeklySales: 198, prevSales: 175, stock: 290, cost: 72, suggestion: '可搭配防晒衫做组合推荐', stores: [32,28,24,22,76,16] },
  ],

  coldProducts: [
    { id: 'A208', name: '碎花连衣裙 A208', category: '连衣裙', price: 358, weeklySales: 23, prevSales: 61, stock: 287, cost: 118, suggestion: '立即调拨150件至番禺/白云，余量促销', daysOnShelf: 42, stores: [5,3,4,6,3,2] },
    { id: 'W402', name: '厚款风衣 W402', category: '外套', price: 698, weeklySales: 12, prevSales: 35, stock: 195, cost: 228, suggestion: '已过季，启动阶梯降价（8.5折→7折）', daysOnShelf: 56, stores: [3,2,2,3,1,1] },
    { id: 'L107', name: '短款皮夹克 L107', category: '外套', price: 528, weeklySales: 8, prevSales: 22, stock: 143, cost: 175, suggestion: '线下下架，转线上特卖消化', daysOnShelf: 63, stores: [2,1,2,1,1,1] },
    { id: 'C303', name: '毛呢大衣 C303', category: '外套', price: 899, weeklySales: 5, prevSales: 18, stock: 167, cost: 295, suggestion: '退仓入库，明年冬季复用（经典款）', daysOnShelf: 78, stores: [1,1,1,1,1,0] },
    { id: 'H210', name: '加绒卫衣 H210', category: '卫衣', price: 188, weeklySales: 15, prevSales: 42, stock: 98, cost: 58, suggestion: '打折清仓，回收流动资金', daysOnShelf: 35, stores: [4,3,2,3,2,1] },
  ],

  alerts: [
    { id: 1, level: 'red', type: '滞销预警', store: '天河城旗舰店', title: '碎花连衣裙 A208 持续滞销', desc: '连续3日销量低于预期60%，库存287件，积压资金¥10.3万。建议调拨150件至番禺/白云店，余量启动促销。', time: '10 分钟前', source: '自动检测', handled: false },
    { id: 2, level: 'red', type: '坪效预警', store: '海珠江南西店', title: '门店坪效持续下滑', desc: '本周坪效较上周下降23%，连续3周下滑，低于区域平均水平32%。需排查陈列方案和引流策略。', time: '25 分钟前', source: '自动检测', handled: false },
    { id: 3, level: 'yellow', type: '备货预警', store: '全渠道', title: '防晒衫 S601 库存不足', desc: '日均销量69件，当前库存312件，预计4.5天后全渠道断货。需紧急补货。', time: '1 小时前', source: '趋势分析', handled: false },
    { id: 4, level: 'yellow', type: '周转预警', store: '越秀北京路店', title: '春装外套周转过慢', desc: '4款外套周转天数达18天，超安全线(12天)。合计338件，占用资金约¥18万。建议本周启动降价清仓。', time: '2 小时前', source: '自动检测', handled: false },
    { id: 5, level: 'green', type: '正向信号', store: '番禺万达店', title: '通勤风品类持续增长', desc: '简约通勤系列周销量增长45%，25-30岁客群占比上升14%。建议加大该风格铺货比例。', time: '3 小时前', source: '趋势分析', handled: false },
    { id: 6, level: 'red', type: '断货风险', store: '白云汇店', title: '防晒衫 S601 即将断货', desc: '当前库存仅96件，按日均销量3天内售罄，将直接损失销售额。', time: '4 小时前', source: '自动检测', handled: true },
    { id: 7, level: 'yellow', type: '客群变化', store: '番禺万达店', title: '客群年龄结构变化', desc: '25-30岁客群占比从31%升至45%，原30-40岁客群下降。选品策略需跟进调整。', time: '5 小时前', source: '画像分析', handled: false },
    { id: 8, level: 'red', type: '滞销预警', store: '越秀北京路店', title: '多款春装外套动销异常', desc: '4款春装外套7日动销率低于15%，合计库存338件，占用资金约¥18万。', time: '昨天', source: '自动检测', handled: false },
  ],
  // ========== 客户对话数据 ==========
  conversations: [
    // --- S601 轻薄防晒衫 ---
    { id: 1, sku: 'S601', skuName: '轻薄防晒衫 S601', store: '天河城旗舰店', customer: '顾客A', time: '03-30 13:22', sentiment: 'positive', tags: ['面料好评','复购意向'], summary: '客户说面料很轻薄透气，穿着不闷热，问有没有其他颜色，想再买一件给妈妈。', content: '顾客：这件防晒衫面料好舒服啊，很轻薄，今天穿出去一点都不闷。\n店员：谢谢您的认可！这款用的是冰丝面料，UPF50+防晒的。\n顾客：难怪，我朋友都问我在哪买的。还有别的颜色吗？我想给我妈也买一件。\n店员：有白色、浅蓝、浅粉三个色，白色和浅蓝卖得最好。\n顾客：那帮我留一件浅蓝色M码，我明天来拿。' },
    { id: 2, sku: 'S601', skuName: '轻薄防晒衫 S601', store: '番禺万达店', customer: '顾客B', time: '03-30 11:05', sentiment: 'negative', tags: ['尺码偏大','退换货'], summary: '客户反映尺码偏大，S码穿着像M码，要求换货。建议关注该批次尺码标准。', content: '顾客：你们这个防晒衫尺码是不是标错了？我平时穿S码，这件穿着像M码一样大。\n店员：不好意思，我帮您看看。确实这一批好像偏大一些，其他客户也有反映。\n顾客：能换一件吗？或者有没有XS码？\n店员：XS码暂时没有，我帮您换一件试试，或者可以申请退货。\n顾客：那先换一件S码我再试试吧，不行就退了。' },
    { id: 3, sku: 'S601', skuName: '轻薄防晒衫 S601', store: '白云汇店', customer: '顾客C', time: '03-30 09:40', sentiment: 'positive', tags: ['防晒效果好','推荐给朋友'], summary: '客户特意回店反馈，说海边玩了一天没晒黑，会推荐给同事。', content: '顾客：上次在你们这买的防晒衫太好用了！上周去海边玩了一整天，回来一点都没晒黑。\n店员：是吗？那太好了，这款确实防晒指数很高。\n顾客：我同事都说要买，你们还有货吗？可能要5-6件。\n店员：目前库存不太多了，我帮您先预留，明天确认一下数量给您回电话。\n顾客：好的好的，尽快哦，她们等着呢。' },
    { id: 4, sku: 'S601', skuName: '轻薄防晒衫 S601', store: '越秀北京路店', customer: '顾客D', time: '03-29 16:30', sentiment: 'neutral', tags: ['价格敏感','比价'], summary: '客户觉得199偏贵，说网上类似款只要99，最终没有购买。', content: '顾客：这件防晒衫多少钱？\n店员：199元，UPF50+的冰丝面料。\n顾客：有点贵啊，网上差不多的款才99块。\n店员：我们这款面料不一样，是真正的冰丝，网上很多是普通涤纶的。\n顾客：嗯……我再看看吧，考虑一下。\n店员：好的，最近买的话可以加入会员享9折优惠。\n顾客：好，我先考虑下。' },
    { id: 5, sku: 'S601', skuName: '轻薄防晒衫 S601', store: '天河城旗舰店', customer: '顾客E', time: '03-29 14:15', sentiment: 'negative', tags: ['起球问题','质量投诉'], summary: '客户投诉穿了两次就起球，要求退款。需关注该批次质量问题。', content: '顾客：这件防晒衫我才穿了两次就起球了，你看，袖子这里。\n店员：不好意思，我看一下……确实有些起球。\n顾客：199块钱穿两次就这样，质量也太差了吧。\n店员：很抱歉给您带来不好的体验，我帮您申请退款或者换一件新的可以吗？\n顾客：直接退款吧，我不想再试了。' },
    { id: 6, sku: 'S601', skuName: '轻薄防晒衫 S601', store: '海珠江南西店', customer: '顾客F', time: '03-29 10:20', sentiment: 'positive', tags: ['颜色好评','搭配咨询'], summary: '客户很喜欢浅蓝色，问搭配建议，最终连带购买了碎花半裙。', content: '顾客：这个浅蓝色好好看啊，穿起来显白。\n店员：是的，这个色号卖得最好，很多客户都说显气色。\n顾客：我搭什么裙子好看？\n店员：配这条碎花半裙很合适，你试试看。\n顾客：哇，确实好看！这两件一起多少钱？\n店员：防晒衫199加半裙228，一起的话给您会员价385。\n顾客：行，都要了。' },

    // --- A208 碎花连衣裙 ---
    { id: 7, sku: 'A208', skuName: '碎花连衣裙 A208', store: '天河城旗舰店', customer: '顾客G', time: '03-30 12:10', sentiment: 'negative', tags: ['款式过时','不愿购买'], summary: '客户觉得花色和版型偏老气，适合40岁以上，年轻人不会选。', content: '顾客：这条裙子花色是不是有点老气啊？\n店员：这是我们今年春季的碎花款。\n顾客：嗯……感觉像我妈会穿的，版型也不太修身。现在流行那种更简约的。\n店员：我们也有简约款的，您看这边——\n顾客：好，我看看那边的。这条就算了。' },
    { id: 8, sku: 'A208', skuName: '碎花连衣裙 A208', store: '番禺万达店', customer: '顾客H', time: '03-30 10:30', sentiment: 'negative', tags: ['面料不舒服','闷热'], summary: '客户试穿后觉得面料不透气，现在天气已经热了，穿着会闷。', content: '顾客：这条裙子能试穿吗？\n店员：可以的，试衣间在这边。\n（试穿后）\n顾客：这个面料不太透气啊，穿着有点闷。\n店员：这款是春季面料，确实稍微厚一点。\n顾客：现在都快30度了，穿不了啊。你们有没有薄一点的连衣裙？\n店员：有的，这边这款真丝的就很透气。' },
    { id: 9, sku: 'A208', skuName: '碎花连衣裙 A208', store: '白云汇店', customer: '顾客I', time: '03-29 15:40', sentiment: 'negative', tags: ['价格偏高','性价比低'], summary: '客户觉得358的价格配这个面料和款式不值，同价位有更好的选择。', content: '顾客：这条碎花裙多少钱？\n店员：358元。\n顾客：358？这个面料感觉不值这个价啊。我在隔壁看了一条真丝的才399。\n店员：我们这款版型比较好，而且碎花是今年流行元素。\n顾客：但是同样价位我肯定选真丝啊，穿着舒服多了。算了，不了。' },
    { id: 10, sku: 'A208', skuName: '碎花连衣裙 A208', store: '越秀北京路店', customer: '顾客J', time: '03-29 11:00', sentiment: 'neutral', tags: ['送长辈','打折意向'], summary: '客户想买来送婆婆，但觉得原价贵，问什么时候打折。', content: '顾客：这条裙子挺适合送给我婆婆的，她就喜欢这种碎花的。\n店员：是的，这款穿起来很端庄大方。\n顾客：就是358有点贵了，送礼物嘛，300以内比较合适。有活动吗？\n店员：目前还没有折扣活动，不过您可以关注我们的公众号，有活动会推送的。\n顾客：那我等打折再来吧。' },

    // --- D512 真丝印花连衣裙 ---
    { id: 11, sku: 'D512', skuName: '真丝印花连衣裙 D512', store: '天河城旗舰店', customer: '顾客K', time: '03-30 14:00', sentiment: 'positive', tags: ['质感好','高端认可'], summary: '客户对真丝质感非常满意，觉得599很值，当场购买并推荐给朋友。', content: '顾客：这条裙子面料真的好，滑滑的，一看就是真丝。\n店员：对的，这款是100%桑蚕丝，手感和垂坠感都很好。\n顾客：穿起来显瘦，599值了。帮我包起来吧。\n店员：好的，需要礼品包装吗？\n顾客：不用，自己穿。对了你们有微信群吗？我朋友肯定也喜欢。' },
    { id: 12, sku: 'D512', skuName: '真丝印花连衣裙 D512', store: '天河城旗舰店', customer: '顾客L', time: '03-29 16:45', sentiment: 'negative', tags: ['洗涤麻烦','犹豫'], summary: '客户喜欢但担心真丝难打理，犹豫了很久，最终没买。', content: '顾客：真丝的确实好看，但是洗起来好麻烦吧？不能机洗？\n店员：建议手洗或者干洗，真丝面料需要注意保养。\n顾客：哎，我就是懒得手洗……会不会皱？\n店员：收纳的时候注意不要折叠太紧就好。\n顾客：我再想想吧，喜欢是喜欢，就是怕打理不来。' },
    { id: 13, sku: 'D512', skuName: '真丝印花连衣裙 D512', store: '番禺万达店', customer: '顾客M', time: '03-30 11:30', sentiment: 'positive', tags: ['通勤适合','多次购买'], summary: '客户是回头客，之前买过一条，这次来买第二个颜色，通勤穿很合适。', content: '顾客：我之前买过你们这款蓝色的，穿去上班同事都问在哪买的。今天来看看有没有新颜色。\n店员：有的！新到了一个香槟色，很百搭。\n顾客：哇好看！帮我拿M码试试。\n（试穿后）\n顾客：不错不错，这个颜色更显气质。包起来吧。' },

    // --- B301 通勤西装套装 ---
    { id: 14, sku: 'B301', skuName: '通勤西装套装 B301', store: '番禺万达店', customer: '顾客N', time: '03-30 12:40', sentiment: 'positive', tags: ['版型好评','通勤首选'], summary: '客户说版型好不压身，穿去开会很体面。主动要求加店员微信方便新款通知。', content: '顾客：这套西装版型真好，不像有些西装穿着很硬。\n店员：我们这款做了改良，收腰设计，面料也加了弹力。\n顾客：穿去开会特别合适，老板夸我穿衣有品味哈哈。\n店员：谢谢您的反馈！\n顾客：你加我微信吧，有新款通勤装到了通知我。' },
    { id: 15, sku: 'B301', skuName: '通勤西装套装 B301', store: '番禺万达店', customer: '顾客O', time: '03-29 17:20', sentiment: 'neutral', tags: ['断码','等货'], summary: '客户想买S码但断码了，留了电话等补货通知。说明该门店该SKU库存深度不足。', content: '顾客：这套西装有S码吗？\n店员：不好意思，S码目前卖完了，只有M码和L码。\n顾客：啊……M码我穿太大了。什么时候能补货？\n店员：我帮您登记一下，到货第一时间通知您。\n顾客：好吧，尽快哦，我下周有个重要会议想穿。' },

    // --- 门店维度对话 ---
    { id: 16, sku: 'P205', skuName: '高腰阔腿裤 P205', store: '越秀北京路店', customer: '顾客P', time: '03-30 13:50', sentiment: 'negative', tags: ['店内体验差','陈列杂乱'], summary: '客户吐槽门店陈列太乱，找不到想要的款，而且店员忙不过来没人招呼。', content: '顾客：你们店怎么这么乱啊，我找条裤子找了半天。\n店员：不好意思，最近在换季调整。\n顾客：货架上春装夏装混在一起，根本分不清。而且我进来好一会儿了都没人理我。\n店员：实在抱歉，今天人手不够……\n顾客：算了，我去别家看吧。' },
    { id: 17, sku: 'K108', skuName: '碎花半裙 K108', store: '海珠江南西店', customer: '顾客Q', time: '03-30 10:15', sentiment: 'negative', tags: ['周边竞品低价','流失风险'], summary: '客户说隔壁店类似款打5折，质量差不多，问我们打不打折。暂时流失。', content: '顾客：你们这条半裙和隔壁那家的差不多啊，人家现在5折。\n店员：我们的面料会好一些，做工也不同。\n顾客：但是穿起来差不多啊，我买两条人家那个才两百多。\n店员：这个……我们暂时没有折扣活动。\n顾客：那我先去隔壁买了啊，你们打折了再来看。' },
    { id: 18, sku: 'T001', skuName: '基础T恤 T001', store: '荔湾上下九店', customer: '顾客R', time: '03-29 14:30', sentiment: 'positive', tags: ['性价比好','团购意向'], summary: '客户觉得基础T恤性价比高，想给公司员工团购20件做工服。', content: '顾客：这件T恤多少钱？手感还不错。\n店员：89元，纯棉的。\n顾客：89？这个价格可以啊。我们公司想买一批做团建的T恤，大概20件左右，能便宜点吗？\n店员：20件的话我帮您问问经理能不能给个团购价。\n顾客：好，你问问，我留个电话给你。' },
    { id: 19, sku: 'S601', skuName: '轻薄防晒衫 S601', store: '番禺万达店', customer: '顾客S', time: '03-28 16:00', sentiment: 'positive', tags: ['朋友推荐','指名购买'], summary: '客户被朋友种草，专程来买，说明口碑传播效果好。', content: '顾客：你们是不是有一款冰丝防晒衫？我朋友推荐我来买的。\n店员：有的，就是这款，S601。\n顾客：对对对，她说穿着特别舒服。我要一件白色M码。\n店员：好的，试穿一下吗？\n顾客：不用了，她跟我身材差不多，直接包起来吧。' },
    { id: 20, sku: 'A208', skuName: '碎花连衣裙 A208', store: '海珠江南西店', customer: '顾客T', time: '03-28 11:20', sentiment: 'negative', tags: ['不适合年轻人','风格过时'], summary: '客户直言这款裙子风格过时，周围年轻人不会穿，建议店里多进点简约款。', content: '顾客：这些碎花裙都好像上一季的款式啊。\n店员：这是我们今年春季新款。\n顾客：真的吗？但是这个碎花图案和版型感觉好old school，我同事都不会穿这种了。\n店员：那您喜欢什么风格呢？\n顾客：简约一点的，纯色的，有设计感但不花哨的那种。你们有吗？\n店员：那边有几款您看看。\n顾客：建议你们多进点简约款，年轻人真的不太接受这种大碎花了。' },
  ],
};

const PAGE_TITLES = {
  dashboard: '经营概览',
  stores: '门店分析',
  products: '商品分析',
  alerts: '预警中心',
  feedback: '客户反馈分析',
};
