<template>
	<view class="page">
		<!-- 顶部封面 -->
		<view class="hero">
			<view class="hero-blob blob-a"></view>
			<view class="hero-blob blob-b"></view>
			<view class="hero-blob blob-c"></view>

			<view class="hero-badges">
				<text class="hero-pill">🚙 纯电自驾</text>
				<text class="hero-pill">⛺ 车床房 0 元</text>
				<text class="hero-pill">📷 出片局</text>
			</view>

			<view class="hero-main">
				<view class="hero-titles">
					<text class="hero-kicker">NANCHANG ⇄ HANGZHOU</text>
					<text class="hero-title">三天两夜跨年安排</text>
					<text class="hero-title hero-title-sub">涛哥自驾游行程分享</text>
					<text class="hero-sub">南昌 → 桐庐 → 杭州 → 南昌</text>
				</view>
				<view class="mascot-wrap">
					<view class="mascot">🚙</view>
					<view class="mascot-shadow"></view>
				</view>
			</view>

			<view class="bubble">
				<text class="bubble-text">酒店？不存在的！车就是移动席梦思～</text>
			</view>

			<view class="route">
				<view class="route-node" v-for="(c, i) in routeCities" :key="c.name">
					<view class="route-dot">{{ c.emoji }}</view>
					<text class="route-name">{{ c.name }}</text>
					<view class="route-link" v-if="i < routeCities.length - 1"></view>
				</view>
			</view>

			<view class="stats">
				<view class="stat">
					<text class="stat-val">3天2夜</text>
					<text class="stat-label">行程时长</text>
				</view>
				<view class="stat">
					<text class="stat-val">≈1100km</text>
					<text class="stat-label">往返里程</text>
				</view>
				<view class="stat">
					<text class="stat-val">¥1160-1640</text>
					<text class="stat-label">预算(不含购物)</text>
				</view>
				<view class="stat stat-hot">
					<text class="stat-val">0 晚</text>
					<text class="stat-label">酒店(睡车里)</text>
				</view>
			</view>
		</view>

		<!-- 天数切换 -->
		<view class="day-tabs">
			<view v-for="(d, i) in days" :key="d.id" class="day-tab" :class="{ active: activeDay === i }" @tap="selectDay(i)">
				<text class="day-tab-tag">{{ d.tag }}</text>
				<text class="day-tab-route">{{ d.short }}</text>
			</view>
		</view>

		<!-- 当前天封面 -->
		<view class="day-cover">
			<image class="cover-img" :src="currentDay.cover" mode="aspectFill"></image>
			<view class="cover-mask"></view>
			<view class="cover-body">
				<view class="cover-top">
					<text class="cover-day">{{ currentDay.tag }} · {{ currentDay.en }}</text>
					<text class="cover-emoji">{{ currentDay.emoji }}</text>
				</view>
				<text class="cover-route">{{ currentDay.route }}</text>
				<text class="cover-theme">{{ currentDay.theme }}</text>
				<view class="cover-chips">
					<text class="cover-chip" v-for="s in currentDay.chips" :key="s">{{ s }}</text>
				</view>
			</view>
		</view>

		<!-- 打卡进度 -->
		<view class="progress-card">
			<view class="progress-top">
				<text class="progress-label">今日打卡进度</text>
				<text class="progress-num">{{ currentDayDone }} / {{ currentDay.items.length }}</text>
			</view>
			<view class="progress-bar">
				<view class="progress-fill" :class="{ full: currentDayPercent === 100 }" :style="{ width: currentDayPercent + '%' }"></view>
			</view>
			<text class="progress-tip" v-if="currentDayPercent === 100">今日行程全部打卡完成，你是这个 👍！</text>
			<text class="progress-tip" v-else>点一下卡片右下角的「打卡」，假装自己已经出发～</text>
		</view>

		<!-- 时间轴 -->
		<view class="timeline">
			<view class="tl-item" v-for="(item, idx) in currentDay.items" :key="idx" :class="{ done: isChecked(idx) }">
				<view class="tl-left">
					<text class="tl-time">{{ item.time }}</text>
					<view class="tl-dot">{{ item.icon }}</view>
					<view class="tl-line" v-if="idx < currentDay.items.length - 1"></view>
				</view>
				<view class="tl-card">
					<view class="tl-head">
						<text class="tl-title">{{ item.title }}</text>
					</view>
					<view class="tl-joke">
						<text class="tl-joke-text">{{ item.joke }}</text>
					</view>
					<view class="tl-place">
						<text class="tl-place-text">📍 {{ item.place }}</text>
					</view>
					<view class="tl-note" v-if="item.note">
						<text>📌 {{ item.note }}</text>
					</view>
					<view class="tl-foot">
						<text class="tl-tag">{{ item.tag }}</text>
						<view class="check-btn" :class="{ on: isChecked(idx) }" @tap.stop="toggleCheck(idx)">
							<text>{{ isChecked(idx) ? '✅ 已打卡' : '⭕ 打卡' }}</text>
						</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 当日总结 -->
		<view class="day-outro">
			<text class="day-outro-icon">💬</text>
			<text class="day-outro-text">{{ currentDay.outro }}</text>
		</view>

		<!-- 充电 & 停车 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-yellow">⚡</view>
				<view class="sec-titles">
					<text class="sec-title">电量续命站 & 过夜车位</text>
					<text class="sec-sub">人和车都不能饿着，也不能露宿街头</text>
				</view>
			</view>

			<view class="seg">
				<view class="seg-item" :class="{ active: utilityTab === 'charge' }" @tap="utilityTab = 'charge'">
					<text>🔋 快充补给</text>
				</view>
				<view class="seg-item" :class="{ active: utilityTab === 'park' }" @tap="utilityTab = 'park'">
					<text>🅿️ 过夜停车</text>
				</view>
			</view>

			<view v-if="utilityTab === 'charge'">
				<view class="util-card" v-for="(c, i) in chargers" :key="c.name">
					<view class="util-index">{{ i + 1 }}</view>
					<view class="util-body">
						<text class="util-name">{{ c.name }}</text>
						<text class="util-pos">📍 {{ c.pos }}</text>
						<text class="util-note">💡 {{ c.note }}</text>
					</view>
					<view class="util-emoji">🔌</view>
				</view>
			</view>

			<view v-else>
				<view class="util-card" v-for="p in parks" :key="p.name">
					<view class="util-index" :class="{ alt: p.type === '备选' }">{{ p.type === '过夜' ? '🌙' : '🧭' }}</view>
					<view class="util-body">
						<text class="util-name">{{ p.name }}</text>
						<text class="util-pos">📍 {{ p.pos }}</text>
						<text class="util-note">💡 {{ p.note }}</text>
					</view>
					<text class="util-tag" :class="{ alt: p.type === '备选' }">{{ p.type }}</text>
				</view>
				<view class="warn-bar">
					<text>⚠️ 杭州市区免费过夜车位紧张，以现场确认为准，遵守停车场夜间规定～</text>
				</view>
			</view>
		</view>

		<!-- 预算 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-pink">💰</view>
				<view class="sec-titles">
					<text class="sec-title">钱包瘦身指南</text>
					<text class="sec-sub">不算购物的话，穷游也能很有排面</text>
				</view>
			</view>

			<view class="budget-card">
				<view class="budget-row" v-for="b in budget" :key="b.label">
					<view class="budget-left">
						<view class="budget-emoji">{{ b.icon }}</view>
						<view class="budget-text">
							<text class="budget-label">{{ b.label }}</text>
							<text class="budget-desc">{{ b.desc }}</text>
						</view>
					</view>
					<text class="budget-amount">{{ b.amount }}</text>
				</view>
				<view class="budget-total">
					<view class="budget-total-left">
						<text class="budget-total-label">合计（含高速费，不含购物）</text>
						<text class="budget-total-sub">已含来回高速费约 560 元，购物的钱另算～</text>
					</view>
					<text class="budget-total-amount">¥1160-1640</text>
				</view>
			</view>
		</view>

		<!-- 保命小贴士 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-mint">🛡️</view>
				<view class="sec-titles">
					<text class="sec-title">保命小贴士</text>
					<text class="sec-sub">看完能少踩 99% 的坑，剩下 1% 靠导航</text>
				</view>
			</view>

			<view class="tip-card" v-for="t in tips" :key="t.title">
				<view class="tip-icon">{{ t.icon }}</view>
				<view class="tip-body">
					<text class="tip-title">{{ t.title }}</text>
					<text class="tip-text">{{ t.text }}</text>
				</view>
			</view>
		</view>

		<!-- 出发清单 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-blue">🎒</view>
				<view class="sec-titles">
					<text class="sec-title">出发前保命清单</text>
					<text class="sec-sub">准备进度 {{ packDone }} / {{ packList.length }}，勾完就能出发</text>
				</view>
			</view>

			<view class="pack-card">
				<view class="pack-item" v-for="(p, i) in packList" :key="p.text" :class="{ done: packChecked[i] }" @tap="togglePack(i)">
					<view class="pack-box" :class="{ on: packChecked[i] }">
						<text v-if="packChecked[i]">✓</text>
					</view>
					<text class="pack-text">{{ p.text }}</text>
				</view>
				<view class="pack-ready" v-if="packDone === packList.length">
					<text>🎉 准备就绪，发动机（电动机）已就位，出发！</text>
				</view>
			</view>
		</view>

		<view class="footer">
			<text class="footer-main">🚙 本行程由一位98年中登工作日摸鱼一下午规划提供</text>
			<text class="footer-sub">图片来自 Unsplash，迷路了别找作者（不是）</text>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			activeDay: 0,
			utilityTab: 'charge',
			checked: {},
			packChecked: {},
			routeCities: [
				{ name: '南昌', emoji: '🏠' },
				{ name: '桐庐', emoji: '🌿' },
				{ name: '杭州', emoji: '🌸' },
				{ name: '南昌', emoji: '🏠' }
			],
			days: [
				{
					id: 'd1',
					tag: 'D1',
					short: '南昌→桐庐',
					en: 'DAY 1',
					route: '南昌 → 桐庐',
					emoji: '🌿',
					theme: '逃离城市，去富春江边给人和车都充充电',
					cover: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=700&q=70',
					chips: ['🚗 约330km', '⚡ 补电2次', '⛺ 芦茨村过夜'],
					outro: '今日成就：跨越三百多公里，成功把「酒店」开进了免费停车场。',
					items: [
						{
							time: '08:00',
							icon: '🚗',
							title: '南昌出发（沪昆高速）',
							place: '南昌',
							note: '出发前在家充满 100%',
							tag: '出发',
							joke: '电量 100%，气势 1000%！后备箱塞满了自由（和零食）。'
						},
						{
							time: '11:30',
							icon: '🔋',
							title: '上饶服务区：快充 + 午餐',
							place: '沪昆高速上饶服务区',
							note: '补电至 80%',
							tag: '补电',
							joke: '人和车一起恰饭：它喝电，我吃面，谁也不许挑食。'
						},
						{
							time: '15:00',
							icon: '🅿️',
							title: '到达富春江畔古村，安顿停车',
							place: '桐庐·芦茨村 / 石舍村',
							note: '免费停车、有公厕、有监控',
							tag: '安顿',
							joke: '免费停车 + 有监控 = 今晚五星级「车景房」已就位。'
						},
						{
							time: '15:30',
							icon: '📷',
							title: '江边玩水、风景拍摄（斜阳最佳）',
							place: '芦茨村溪桥、石舍村老屋',
							note: '出片重点：江边逆光、老屋黄墙',
							tag: '出片',
							joke: '已提前练习：相机就绪，选择合适的滤镜，留住美好回忆。'
						},
						{
							time: '18:30',
							icon: '⚡',
							title: '桐庐县城补电（约 30 分钟）',
							place: '国网 / 小桔桐庐县城站',
							note: '车内过夜留 30% 以上电量',
							tag: '补电',
							joke: '睡前给车吃顿「夜宵」，明天它才有力气驮我们。'
						},
						{
							time: '19:30',
							icon: '🍲',
							title: '晚餐：农家菜或自带食材小锅煮',
							place: '芦茨村',
							note: '人均 50-80 元',
							tag: '干饭',
							joke: '山里的鸡都比我会做饭，认输，但真的好吃。'
						},
						{
							time: '21:00',
							icon: '⛺',
							title: '车内露营过夜',
							place: '芦茨村停车场',
							note: '铺床垫 + 遮光帘，空调 26℃ 约耗电 3-5kWh',
							tag: '住宿',
							joke: '今日房型：车景大床房，全景天窗，0 元 / 晚，隔音全靠心态。'
						}
					]
				},
				{
					id: 'd2',
					tag: 'D2',
					short: '桐庐→杭州',
					en: 'DAY 2',
					route: '桐庐 → 杭州',
					emoji: '🌸',
					theme: '晨雾、暴走、买买买：腿是租来的吗？',
					cover: 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?auto=format&fit=crop&w=700&q=70',
					chips: ['🌫️ 6:30 晨雾', '🚲 西湖暴走', '🛍️ 四季青', '🌙 湘湖过夜'],
					outro: '今日成就：步数两万五，钱包瘦三圈，腿已经不是我自己的了。',
					items: [
						{
							time: '06:30',
							icon: '🌫️',
							title: '富春江晨雾拍摄 + 早餐',
							place: '芦茨村',
							note: '6-8 点为黄金光线',
							tag: '出片',
							joke: '早起封印解除！江雾是免费的天然滤镜，值回闹钟。'
						},
						{
							time: '08:00',
							icon: '🚗',
							title: '出发前往杭州（约 1 小时）',
							place: '桐庐 → 杭州',
							note: '工作日注意外地车错峰限行',
							tag: '出发',
							joke: '「杭漂一日体验卡」启动，今日身份：西湖边最靓的仔。'
						},
						{
							time: '09:30',
							icon: '🚲',
							title: '北山街 → 断桥 → 孤山 → 苏堤（步行 / 骑行）',
							place: '西湖景区',
							note: '免费，梧桐夹道出片',
							tag: '游玩',
							joke: '断桥不断，腿会先断。建议扫辆单车，保命又出片。'
						},
						{
							time: '11:30',
							icon: '🍚',
							title: '午餐：新白鹿 / 弄堂里',
							place: '湖滨商圈',
							note: '人均 70-90 元，性价比高',
							tag: '干饭',
							joke: '干饭人充电桩到了（这次充的是人，不是车）。'
						},
						{
							time: '13:00',
							icon: '🛍️',
							title: '四季青服装市场（批发价零售）',
							place: '老四季青 / 常青 / 意法服饰城',
							note: '性价比服装，可问「能不能单拿」',
							tag: '买买买',
							joke: '砍价语气教学：老板，我第一次来，你看着办。'
						},
						{
							time: '17:00',
							icon: '🔌',
							title: '充电 + 停车',
							place: '西溪印象城（小桔，充电免停 2 小时）',
							note: '或停湘湖跨湖桥停车场',
							tag: '补电',
							joke: '车充电，人 Rest。免停 2 小时，够买一杯奶茶歇歇脚。'
						},
						{
							time: '18:30',
							icon: '🍢',
							title: '晚餐：胜利河美食街 / 河坊街夜市',
							place: '胜利河美食街',
							note: '人均 50-80 元',
							tag: '干饭',
							joke: '减肥？明天再说，明天的我比较懂事。'
						},
						{
							time: '21:00',
							icon: '🌙',
							title: '湘湖边车内过夜',
							place: '湘湖跨湖桥停车场',
							note: '夜间约 10-20 元或按次，有公厕 / 路灯',
							tag: '住宿',
							joke: '今日房型：湘湖湖景床车，两米大床，还带轮子。'
						}
					]
				},
				{
					id: 'd3',
					tag: 'D3',
					short: '杭州→南昌',
					en: 'DAY 3',
					route: '杭州 → 南昌',
					emoji: '🛣️',
					theme: '拍照收尾，满载而归，还有 6 小时车程呢',
					cover: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=700&q=70',
					chips: ['🌅 湘湖晨拍', '⛩️ A/B 二选一', '🛣️ 约 6h 返程'],
					outro: '今日成就：安全到家！洗澡睡觉，梦里继续自驾游。',
					items: [
						{
							time: '07:00',
							icon: '🌅',
							title: '湘湖晨拍 + 早餐',
							place: '湘湖·跨湖桥遗址、湘堤',
							note: '人少好拍',
							tag: '出片',
							joke: '人少景美，社恐友好型宝藏机位，放心大胆摆姿势。'
						},
						{
							time: '08:30',
							icon: '⛩️',
							title: '方案A：天目里 + 良渚文化村大屋顶 / 方案B：法喜寺 + 灵隐',
							place: '天目里（免费）/ 法喜寺（10 元）',
							note: '法喜寺黄墙适合汉服出片',
							tag: '二选一',
							joke: 'A 文艺青年 / B 佛系青年，选哪个都不虚此行。'
						},
						{
							time: '11:30',
							icon: '🥟',
							title: '午餐：外婆家 / 知味观',
							place: '市区',
							note: '人均 80 元',
							tag: '干饭',
							joke: '吃饱才有力气，和我一起在沪昆高速上看车屁股。'
						},
						{
							time: '13:00',
							icon: '🛣️',
							title: '返程：杭州 → 南昌（约 6 小时）',
							place: '沪昆高速',
							note: '诸暨 / 金华服务区补电',
							tag: '返程',
							joke: '导航：前方拥堵，请保持好心情（和好歌单）。'
						},
						{
							time: '20:00',
							icon: '🏠',
							title: '抵达南昌',
							place: '南昌',
							note: '',
							tag: '到家',
							joke: '到家！喵喵已不认识我了，但床认识。'
						}
					]
				}
			],
			chargers: [
				{ name: '上饶服务区充电站', pos: '沪昆高速（约 260km 处）', note: '去程补电，补至 80%' },
				{ name: '国网 / 小桔 桐庐县城站', pos: '桐庐县城', note: '第一晚露营前补电' },
				{ name: '西溪印象城（小桔）', pos: '西湖区', note: '充电免停 2 小时，市区首选' },
				{ name: '湖滨银泰 in77 地下车库', pos: '上城区', note: '市区备选' },
				{ name: '诸暨 / 金华服务区', pos: '沪昆高速', note: '返程补电' }
			],
			parks: [
				{ name: '芦茨村停车场', pos: '桐庐·富春江畔', note: '免费、有公厕、有监控（第一晚）', type: '过夜' },
				{ name: '湘湖跨湖桥停车场', pos: '萧山湘湖', note: '夜间约 10-20 元 / 按次（第二晚）', type: '过夜' },
				{ name: '西溪周家村停车场', pos: '西湖区', note: '夜间低费，靠近西溪湿地', type: '备选' },
				{ name: '窝友自驾 App 营位', pos: '桐庐 / 杭州周边', note: '按 App 实时查找水 / 电 / 卫配套营位', type: '备选' }
			],
			budget: [
				{ icon: '🔌', label: '充电费用', desc: '往返 + 市区约 1100km', amount: '¥250-350' },
				{ icon: '🛣️', label: '来回高速费', desc: '南昌 ⇄ 杭州往返，以实际收费站为准', amount: '约 ¥560' },
				{ icon: '🅿️', label: '停车 / 过夜', desc: '两晚 + 市区停车', amount: '¥0-60' },
				{ icon: '🎫', label: '门票', desc: '法喜寺 10 · 灵隐 75 · 天目里免费', amount: '¥0-170' },
				{ icon: '🍜', label: '餐饮（3 天）', desc: '农家菜 · 新白鹿 · 夜市小吃', amount: '¥300-500' }
			],
			tips: [
				{ icon: '🚦', title: '限行提醒', text: '杭州工作日 7:00-9:00、16:30-18:30 非浙A车牌禁止在绕城高速以内通行；周末不限。可停 P+R 换乘地铁。' },
				{ icon: '📸', title: '拍照建议', text: '浅色裙装（西湖 / 富春江）+ 深色套装（天目里 / 法喜寺）；7-9 点、16-18 点黄金光线；车内备反光板 / 补光灯。' },
				{ icon: '🛡️', title: '过夜安全', text: '选有监控照明的正规车位；纯电车无怠速可安心开空调；睡前电量 ≥ 30%；备好遮光帘与防潮垫。' },
				{ icon: '🔍', title: '出发前检查', text: '家充至 100%，检查胎压；关注「杭州交警」公众号确认当日限行与西湖景区单双号。' }
			],
			packList: [
				{ text: '给车充满 100%，检查胎压' },
				{ text: '铺床垫 + 遮光帘 + 防潮垫' },
				{ text: '下载「窝友自驾」App 找营位' },
				{ text: '关注「杭州交警」查限行 / 单双号' },
				{ text: '反光板 / 补光灯 + 充电线 + 零食' }
			]
		};
	},
	computed: {
		currentDay() {
			return this.days[this.activeDay];
		},
		currentDayDone() {
			let n = 0;
			for (let idx = 0; idx < this.currentDay.items.length; idx++) {
				if (this.checked[this.activeDay + '-' + idx]) n++;
			}
			return n;
		},
		currentDayPercent() {
			const total = this.currentDay.items.length;
			if (!total) return 0;
			return Math.round((this.currentDayDone / total) * 100);
		},
		packDone() {
			let n = 0;
			for (let idx = 0; idx < this.packList.length; idx++) {
				if (this.packChecked[idx]) n++;
			}
			return n;
		}
	},
	onLoad() {
		try {
			const saved = uni.getStorageSync('roadtrip_checkins_v1');
			if (saved && typeof saved === 'object') this.checked = saved;
			const savedPack = uni.getStorageSync('roadtrip_pack_v1');
			if (savedPack && typeof savedPack === 'object') this.packChecked = savedPack;
		} catch (e) {}
	},
	onShow() {
		if (typeof uni.showShareMenu === 'function') {
			uni.showShareMenu({
				withShareTicket: true,
				menus: ['shareAppMessage', 'shareTimeline']
			});
		}
	},
	onShareAppMessage() {
		return {
			title: '元旦自驾游｜南昌→桐庐→杭州 3天2夜躺平攻略🚙',
			path: '/pages/tabbar/tabbar-1/tabbar-1',
			imageUrl: 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?auto=format&fit=crop&w=500&h=400&q=75'
		};
	},
	onShareTimeline() {
		return {
			title: '元旦自驾游｜南昌→桐庐→杭州 3天2夜躺平攻略🚙',
			query: '',
			imageUrl: 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?auto=format&fit=crop&w=500&h=400&q=75'
		};
	},
	methods: {
		selectDay(i) {
			if (this.activeDay === i) return;
			this.activeDay = i;
		},
		isChecked(idx) {
			return !!this.checked[this.activeDay + '-' + idx];
		},
		toggleCheck(idx) {
			const key = this.activeDay + '-' + idx;
			const next = !this.checked[key];
			this.checked[key] = next;
			uni.setStorageSync('roadtrip_checkins_v1', this.checked);
			if (next) {
				const msgs = ['打卡成功，冲鸭！', '又搞定一个，离杭州更近了～', '干得漂亮，司机给你点赞！', '已标记，快乐+1！'];
				uni.showToast({
					title: msgs[Math.floor(Math.random() * msgs.length)],
					icon: 'none'
				});
			}
		},
		togglePack(i) {
			this.packChecked[i] = !this.packChecked[i];
			uni.setStorageSync('roadtrip_pack_v1', this.packChecked);
			if (this.packChecked[i]) {
				uni.showToast({
					title: '准备就绪 +1',
					icon: 'none'
				});
			}
		}
	}
};
</script>

<style scoped>
.page {
	min-height: 100vh;
	background: linear-gradient(180deg, #fff6ec 0%, #fff0f3 22%, #edf8ff 55%, #fffaf0 100%);
	padding-bottom: 60rpx;
	font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
	color: #4a3b45;
	box-sizing: border-box;
}

/* ============ 顶部封面 ============ */
.hero {
	position: relative;
	padding: 28rpx 32rpx 40rpx;
	background: linear-gradient(140deg, #ffe3ee 0%, #fff2d6 48%, #d9f3ff 100%);
	border-radius: 0 0 56rpx 56rpx;
	overflow: hidden;
	box-shadow: 0 12rpx 32rpx rgba(255, 170, 190, 0.22);
}
.hero-blob {
	position: absolute;
	border-radius: 50%;
	opacity: 0.55;
}
.blob-a {
	width: 220rpx;
	height: 220rpx;
	background: #ffd1e0;
	top: -70rpx;
	right: -50rpx;
}
.blob-b {
	width: 150rpx;
	height: 150rpx;
	background: #ffe9a8;
	top: 180rpx;
	left: -60rpx;
}
.blob-c {
	width: 90rpx;
	height: 90rpx;
	background: #bdeaff;
	bottom: 120rpx;
	right: 40rpx;
}
.hero-badges {
	position: relative;
	z-index: 2;
	display: flex;
	flex-wrap: wrap;
}
.hero-pill {
	font-size: 22rpx;
	font-weight: 600;
	color: #b3546f;
	background: rgba(255, 255, 255, 0.82);
	padding: 8rpx 20rpx;
	border-radius: 999rpx;
	margin: 0 12rpx 12rpx 0;
	box-shadow: 0 4rpx 10rpx rgba(255, 160, 180, 0.18);
}
.hero-main {
	position: relative;
	z-index: 2;
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 8rpx;
}
.hero-titles {
	display: flex;
	flex-direction: column;
	flex: 1;
}
.hero-kicker {
	font-size: 20rpx;
	letter-spacing: 4rpx;
	color: #c78a9c;
	font-weight: 700;
	margin-bottom: 8rpx;
}
.hero-title {
	font-size: 58rpx;
	font-weight: 900;
	line-height: 1.18;
	color: #4a3b45;
	letter-spacing: 2rpx;
}
.hero-title-sub {
	font-size: 42rpx;
}
.hero-sub {
	margin-top: 14rpx;
	font-size: 24rpx;
	font-weight: 600;
	color: #8c7b85;
	background: rgba(255, 255, 255, 0.7);
	border-radius: 999rpx;
	padding: 8rpx 20rpx;
	align-self: flex-start;
}
.mascot-wrap {
	position: relative;
	width: 170rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	margin-left: 12rpx;
}
.mascot {
	font-size: 110rpx;
	line-height: 1;
	animation: carBounce 1.8s ease-in-out infinite;
}
.mascot-shadow {
	width: 96rpx;
	height: 18rpx;
	border-radius: 50%;
	background: rgba(120, 80, 100, 0.16);
	margin-top: 6rpx;
	animation: shadowPulse 1.8s ease-in-out infinite;
}
@keyframes carBounce {
	0%, 100% { transform: translateY(0) rotate(-3deg); }
	50% { transform: translateY(-14rpx) rotate(-3deg); }
}
@keyframes shadowPulse {
	0%, 100% { transform: scaleX(1); opacity: 0.9; }
	50% { transform: scaleX(0.78); opacity: 0.55; }
}
.bubble {
	position: relative;
	z-index: 2;
	background: #ffffff;
	border-radius: 26rpx;
	padding: 18rpx 24rpx;
	margin-top: 20rpx;
	box-shadow: 0 6rpx 16rpx rgba(255, 150, 175, 0.18);
	border: 3rpx solid #ffe3ea;
}
.bubble-text {
	font-size: 24rpx;
	color: #8c6a78;
	line-height: 1.5;
	font-weight: 500;
}
.route {
	position: relative;
	z-index: 2;
	display: flex;
	margin-top: 30rpx;
	background: rgba(255, 255, 255, 0.66);
	border-radius: 28rpx;
	padding: 20rpx 12rpx 16rpx;
}
.route-node {
	position: relative;
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
}
.route-dot {
	width: 64rpx;
	height: 64rpx;
	border-radius: 50%;
	background: #fff;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 30rpx;
	box-shadow: 0 4rpx 12rpx rgba(255, 160, 180, 0.25);
	position: relative;
	z-index: 2;
}
.route-name {
	font-size: 24rpx;
	font-weight: 700;
	color: #6b5a64;
	margin-top: 8rpx;
}
.route-link {
	position: absolute;
	top: 30rpx;
	left: 58%;
	width: 84%;
	height: 0;
	border-top: 4rpx dashed #ffb3c6;
	z-index: 1;
}
.stats {
	position: relative;
	z-index: 2;
	display: flex;
	margin-top: 20rpx;
}
.stat {
	flex: 1;
	background: rgba(255, 255, 255, 0.82);
	border-radius: 24rpx;
	padding: 16rpx 6rpx 14rpx;
	margin-right: 12rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	box-shadow: 0 4rpx 12rpx rgba(255, 170, 190, 0.14);
}
.stat:last-child {
	margin-right: 0;
}
.stat-val {
	font-size: 25rpx;
	font-weight: 800;
	color: #4a3b45;
	white-space: nowrap;
}
.stat-label {
	font-size: 18rpx;
	color: #9b8a94;
	margin-top: 4rpx;
	white-space: nowrap;
}
.stat-hot {
	background: linear-gradient(135deg, #ffd6e2, #ffe9b8);
}
.stat-hot .stat-val {
	color: #c2516f;
}

/* ============ 天数切换 ============ */
.day-tabs {
	display: flex;
	padding: 28rpx 24rpx 8rpx;
}
.day-tab {
	flex: 1;
	margin: 0 8rpx;
	padding: 16rpx 6rpx 14rpx;
	background: #ffffff;
	border-radius: 26rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	border: 3rpx solid #ffe9ef;
	box-shadow: 0 6rpx 14rpx rgba(255, 170, 190, 0.12);
	transition: all 0.2s ease;
}
.day-tab:first-child {
	margin-left: 0;
}
.day-tab:last-child {
	margin-right: 0;
}
.day-tab.active {
	background: linear-gradient(135deg, #ff8fa9, #ffb37f);
	border-color: transparent;
	transform: translateY(-6rpx);
	box-shadow: 0 12rpx 22rpx rgba(255, 143, 169, 0.35);
}
.day-tab-tag {
	font-size: 30rpx;
	font-weight: 900;
	color: #ff7a9a;
	line-height: 1.2;
}
.day-tab-route {
	font-size: 20rpx;
	color: #9b8a94;
	margin-top: 6rpx;
	white-space: nowrap;
}
.day-tab.active .day-tab-tag,
.day-tab.active .day-tab-route {
	color: #ffffff;
}

/* ============ 当日封面 ============ */
.day-cover {
	position: relative;
	margin: 20rpx 24rpx 0;
	height: 320rpx;
	border-radius: 36rpx;
	overflow: hidden;
	background: linear-gradient(135deg, #ffb3c8, #ffd8a8);
	box-shadow: 0 12rpx 26rpx rgba(255, 150, 175, 0.25);
}
.cover-img {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	height: 100%;
}
.cover-mask {
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	background: linear-gradient(180deg, rgba(46, 30, 44, 0.08) 0%, rgba(46, 30, 44, 0.72) 100%);
}
.cover-body {
	position: absolute;
	left: 28rpx;
	right: 28rpx;
	bottom: 24rpx;
	z-index: 2;
	display: flex;
	flex-direction: column;
}
.cover-top {
	display: flex;
	justify-content: space-between;
	align-items: center;
}
.cover-day {
	font-size: 22rpx;
	font-weight: 800;
	letter-spacing: 2rpx;
	color: #ffffff;
	background: rgba(255, 255, 255, 0.24);
	padding: 6rpx 18rpx;
	border-radius: 999rpx;
}
.cover-emoji {
	font-size: 44rpx;
}
.cover-route {
	font-size: 44rpx;
	font-weight: 900;
	color: #ffffff;
	margin-top: 12rpx;
}
.cover-theme {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.9);
	margin-top: 6rpx;
	line-height: 1.45;
}
.cover-chips {
	display: flex;
	flex-wrap: wrap;
	margin-top: 14rpx;
}
.cover-chip {
	font-size: 20rpx;
	color: #ffffff;
	background: rgba(255, 255, 255, 0.22);
	border-radius: 999rpx;
	padding: 6rpx 16rpx;
	margin: 0 10rpx 8rpx 0;
}

/* ============ 打卡进度 ============ */
.progress-card {
	margin: 20rpx 24rpx 0;
	background: #ffffff;
	border-radius: 30rpx;
	padding: 22rpx 26rpx;
	border: 3rpx solid #fff0f3;
	box-shadow: 0 8rpx 20rpx rgba(255, 170, 190, 0.12);
}
.progress-top {
	display: flex;
	justify-content: space-between;
	align-items: center;
}
.progress-label {
	font-size: 25rpx;
	font-weight: 700;
	color: #6b5a64;
}
.progress-num {
	font-size: 26rpx;
	font-weight: 900;
	color: #ff7a9a;
}
.progress-bar {
	height: 20rpx;
	background: #fff0f3;
	border-radius: 999rpx;
	margin-top: 14rpx;
	overflow: hidden;
}
.progress-fill {
	height: 100%;
	border-radius: 999rpx;
	background: linear-gradient(90deg, #ff9eb5, #ffc48f);
	transition: width 0.3s ease;
}
.progress-fill.full {
	background: linear-gradient(90deg, #6fe0c8, #9be7a9);
}
.progress-tip {
	display: block;
	font-size: 21rpx;
	color: #a7949e;
	margin-top: 12rpx;
}

/* ============ 时间轴 ============ */
.timeline {
	padding: 8rpx 20rpx 0;
}
.tl-item {
	display: flex;
	align-items: stretch;
}
.tl-left {
	width: 108rpx;
	flex-shrink: 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	padding-top: 22rpx;
}
.tl-time {
	font-size: 20rpx;
	font-weight: 800;
	color: #ff7a9a;
	background: #fff0f3;
	padding: 4rpx 12rpx;
	border-radius: 999rpx;
	white-space: nowrap;
}
.tl-dot {
	width: 62rpx;
	height: 62rpx;
	border-radius: 50%;
	background: #ffffff;
	border: 4rpx solid #ffe0e8;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 28rpx;
	margin-top: 12rpx;
	box-shadow: 0 4rpx 10rpx rgba(255, 154, 176, 0.25);
	flex-shrink: 0;
}
.tl-line {
	flex: 1;
	width: 0;
	min-height: 24rpx;
	border-left: 4rpx dashed #ffd3de;
	margin: 6rpx 0;
}
.tl-item.done .tl-dot {
	background: #fff8e6;
	border-color: #ffd76e;
}
.tl-card {
	position: relative;
	flex: 1;
	background: #ffffff;
	border-radius: 30rpx;
	padding: 24rpx 24rpx 20rpx;
	margin: 14rpx 0 14rpx 12rpx;
	border: 3rpx solid #fff0f3;
	box-shadow: 0 8rpx 20rpx rgba(255, 170, 190, 0.12);
}
.tl-item.done .tl-card {
	background: #fffdf6;
	border-color: #ffe6b3;
}
.tl-title {
	font-size: 30rpx;
	font-weight: 800;
	color: #4a3b45;
	line-height: 1.4;
}
.tl-joke {
	background: #fff7ec;
	border-radius: 20rpx;
	padding: 14rpx 18rpx;
	margin-top: 14rpx;
}
.tl-joke-text {
	font-size: 24rpx;
	line-height: 1.55;
	color: #9a6c55;
}
.tl-place {
	margin-top: 14rpx;
}
.tl-place-text {
	font-size: 23rpx;
	color: #5f86d8;
	font-weight: 600;
}
.tl-note {
	font-size: 22rpx;
	color: #91808a;
	line-height: 1.5;
	margin-top: 8rpx;
}
.tl-foot {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-top: 16rpx;
}
.tl-tag {
	font-size: 20rpx;
	font-weight: 700;
	color: #b3546f;
	background: #ffeaf0;
	border-radius: 999rpx;
	padding: 6rpx 18rpx;
}
.check-btn {
	font-size: 22rpx;
	font-weight: 700;
	color: #ff7a9a;
	background: #fff5f7;
	border: 3rpx solid #ffd3de;
	border-radius: 999rpx;
	padding: 8rpx 20rpx;
}
.check-btn.on {
	color: #3fa98f;
	background: #eafaf5;
	border-color: #b6ecdf;
}
.day-outro {
	display: flex;
	align-items: flex-start;
	margin: 18rpx 28rpx 0;
	background: rgba(255, 255, 255, 0.72);
	border-radius: 26rpx;
	padding: 20rpx 24rpx;
	border: 3rpx dashed #ffd9c2;
}
.day-outro-icon {
	font-size: 30rpx;
	margin-right: 12rpx;
	line-height: 1.4;
}
.day-outro-text {
	flex: 1;
	font-size: 24rpx;
	line-height: 1.6;
	color: #8c6a78;
	font-weight: 600;
}

/* ============ 通用小节 ============ */
.section {
	margin: 40rpx 24rpx 0;
}
.sec-head {
	display: flex;
	align-items: center;
	margin-bottom: 20rpx;
	padding-left: 4rpx;
}
.sec-icon {
	width: 76rpx;
	height: 76rpx;
	border-radius: 26rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 38rpx;
	margin-right: 16rpx;
	flex-shrink: 0;
	box-shadow: 0 6rpx 14rpx rgba(255, 170, 190, 0.18);
}
.sec-icon-yellow {
	background: #fff1c9;
}
.sec-icon-pink {
	background: #ffe1ea;
}
.sec-icon-mint {
	background: #d8f7ef;
}
.sec-icon-blue {
	background: #dcecff;
}
.sec-titles {
	display: flex;
	flex-direction: column;
	flex: 1;
}
.sec-title {
	font-size: 34rpx;
	font-weight: 900;
	color: #4a3b45;
}
.sec-sub {
	font-size: 21rpx;
	color: #a7949e;
	margin-top: 4rpx;
}

/* ============ 充电 / 停车 ============ */
.seg {
	display: flex;
	background: #ffffff;
	border-radius: 999rpx;
	padding: 8rpx;
	margin-bottom: 18rpx;
	box-shadow: 0 6rpx 14rpx rgba(255, 170, 190, 0.12);
}
.seg-item {
	flex: 1;
	text-align: center;
	padding: 14rpx 0;
	border-radius: 999rpx;
	font-size: 24rpx;
	font-weight: 700;
	color: #9b8a94;
}
.seg-item.active {
	background: linear-gradient(135deg, #ff8fa9, #ffb37f);
	color: #ffffff;
	box-shadow: 0 6rpx 14rpx rgba(255, 143, 169, 0.3);
}
.util-card {
	display: flex;
	align-items: center;
	background: #ffffff;
	border-radius: 28rpx;
	padding: 22rpx 22rpx;
	margin-bottom: 14rpx;
	border: 3rpx solid #fff0f3;
	box-shadow: 0 6rpx 16rpx rgba(255, 170, 190, 0.1);
}
.util-index {
	width: 58rpx;
	height: 58rpx;
	border-radius: 50%;
	background: #fff3cd;
	color: #d99a1f;
	font-size: 26rpx;
	font-weight: 900;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 16rpx;
	flex-shrink: 0;
}
.util-index.alt {
	background: #e5f4ff;
	color: #4f8fd6;
	font-size: 28rpx;
}
.util-body {
	flex: 1;
	display: flex;
	flex-direction: column;
	min-width: 0;
}
.util-name {
	font-size: 27rpx;
	font-weight: 800;
	color: #4a3b45;
}
.util-pos {
	font-size: 22rpx;
	color: #5f86d8;
	margin-top: 4rpx;
}
.util-note {
	font-size: 22rpx;
	color: #91808a;
	margin-top: 4rpx;
	line-height: 1.45;
}
.util-emoji {
	font-size: 34rpx;
	margin-left: 10rpx;
}
.util-tag {
	font-size: 20rpx;
	font-weight: 700;
	color: #c86a3d;
	background: #ffeadb;
	border-radius: 999rpx;
	padding: 6rpx 16rpx;
	margin-left: 10rpx;
	flex-shrink: 0;
}
.util-tag.alt {
	color: #5f86d8;
	background: #e5f4ff;
}
.warn-bar {
	background: #fff6e6;
	border-radius: 24rpx;
	padding: 18rpx 22rpx;
	font-size: 22rpx;
	color: #b07c3a;
	line-height: 1.55;
	border: 3rpx dashed #ffd9a8;
}

/* ============ 预算 ============ */
.budget-card {
	background: #ffffff;
	border-radius: 34rpx;
	padding: 10rpx 26rpx 22rpx;
	border: 3rpx solid #fff0f3;
	box-shadow: 0 8rpx 20rpx rgba(255, 170, 190, 0.12);
}
.budget-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 22rpx 0;
	border-bottom: 2rpx dashed #f5e6eb;
}
.budget-left {
	display: flex;
	align-items: center;
	flex: 1;
	min-width: 0;
}
.budget-emoji {
	width: 62rpx;
	height: 62rpx;
	border-radius: 20rpx;
	background: #fff4e2;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 30rpx;
	margin-right: 16rpx;
	flex-shrink: 0;
}
.budget-text {
	display: flex;
	flex-direction: column;
	flex: 1;
	min-width: 0;
}
.budget-label {
	font-size: 27rpx;
	font-weight: 800;
	color: #4a3b45;
}
.budget-desc {
	font-size: 21rpx;
	color: #a7949e;
	margin-top: 4rpx;
}
.budget-amount {
	font-size: 26rpx;
	font-weight: 900;
	color: #ff7a9a;
	margin-left: 14rpx;
	white-space: nowrap;
}
.budget-total {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 20rpx;
	background: linear-gradient(135deg, #fff1c9, #ffe0e8);
	border-radius: 24rpx;
	padding: 20rpx 22rpx;
}
.budget-total-left {
	display: flex;
	flex-direction: column;
	flex: 1;
	min-width: 0;
}
.budget-total-label {
	font-size: 26rpx;
	font-weight: 900;
	color: #a34a62;
}
.budget-total-sub {
	font-size: 19rpx;
	color: #b58a8a;
	margin-top: 4rpx;
}
.budget-total-amount {
	font-size: 34rpx;
	font-weight: 900;
	color: #e05073;
	margin-left: 12rpx;
	white-space: nowrap;
}

/* ============ 贴士 ============ */
.tip-card {
	display: flex;
	align-items: flex-start;
	background: #ffffff;
	border-radius: 28rpx;
	padding: 22rpx 24rpx;
	margin-bottom: 14rpx;
	border: 3rpx solid #f0f8ff;
	box-shadow: 0 6rpx 16rpx rgba(170, 200, 255, 0.12);
}
.tip-icon {
	width: 60rpx;
	height: 60rpx;
	border-radius: 50%;
	background: #eef7ff;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 30rpx;
	margin-right: 16rpx;
	flex-shrink: 0;
}
.tip-body {
	flex: 1;
	display: flex;
	flex-direction: column;
	min-width: 0;
}
.tip-title {
	font-size: 27rpx;
	font-weight: 800;
	color: #4a3b45;
}
.tip-text {
	font-size: 23rpx;
	line-height: 1.6;
	color: #7d6d77;
	margin-top: 6rpx;
}

/* ============ 出发清单 ============ */
.pack-card {
	background: #ffffff;
	border-radius: 34rpx;
	padding: 12rpx 26rpx 20rpx;
	border: 3rpx solid #eaf3ff;
	box-shadow: 0 8rpx 20rpx rgba(170, 200, 255, 0.12);
}
.pack-item {
	display: flex;
	align-items: center;
	padding: 20rpx 0;
	border-bottom: 2rpx dashed #edf3fa;
}
.pack-item:last-of-type {
	border-bottom: none;
}
.pack-box {
	width: 42rpx;
	height: 42rpx;
	border-radius: 14rpx;
	border: 4rpx solid #d6e6ff;
	background: #ffffff;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 16rpx;
	flex-shrink: 0;
	font-size: 24rpx;
	font-weight: 900;
	color: #ffffff;
}
.pack-box.on {
	background: #6fd8c3;
	border-color: #6fd8c3;
}
.pack-text {
	font-size: 26rpx;
	color: #5f505a;
	font-weight: 600;
	line-height: 1.4;
}
.pack-item.done .pack-text {
	color: #b0a3ab;
	text-decoration: line-through;
}
.pack-ready {
	margin-top: 14rpx;
	background: linear-gradient(135deg, #e3fbf4, #e6f2ff);
	border-radius: 22rpx;
	padding: 18rpx 22rpx;
	font-size: 24rpx;
	font-weight: 700;
	color: #3d9c86;
	text-align: center;
}

/* ============ 页脚 ============ */
.footer {
	display: flex;
	flex-direction: column;
	align-items: center;
	margin: 46rpx 24rpx 0;
}
.footer-main {
	font-size: 22rpx;
	color: #a7949e;
}
.footer-sub {
	font-size: 19rpx;
	color: #c3b3bb;
	margin-top: 8rpx;
}
</style>
