<template>
	<view class="watch-page">
		<!-- 顶部封面 -->
		<view class="hero">
			<view class="hero-blob blob-a"></view>
			<view class="hero-blob blob-b"></view>
			<view class="hero-blob blob-c"></view>

			<view class="hero-badges">
				<text class="hero-pill">🎬 副驾追剧清单</text>
				<text class="hero-pill">🔥 热播精选</text>
				<text class="hero-pill">🤖 红果 AI 短剧</text>
			</view>

			<view class="hero-main">
				<view class="hero-titles">
					<text class="hero-kicker">DRIVE-IN THEATER</text>
					<text class="hero-title">副驾看剧指南</text>
					<text class="hero-sub">堵车两小时？正好追完一部小短剧</text>
				</view>
				<view class="mascot-wrap">
					<view class="mascot">🍿</view>
					<view class="mascot-shadow"></view>
				</view>
			</view>

			<view class="bubble">
				<text class="bubble-text">司机负责看路，副驾负责追剧——但别把剧情讲给司机听，容易开错路口～</text>
			</view>
		</view>

		<!-- 数据卡 -->
		<view class="stats-card">
			<view class="stat">
				<text class="stat-num">{{ hotDramas.length }}</text>
				<text class="stat-label">热播精选</text>
			</view>
			<view class="stat-divider"></view>
			<view class="stat">
				<text class="stat-num">{{ aiDramas.length }}</text>
				<text class="stat-label">AI 脑洞短剧</text>
			</view>
			<view class="stat-divider"></view>
			<view class="stat">
				<text class="stat-num">{{ favorites.length }}</text>
				<text class="stat-label">我的追剧单</text>
			</view>
		</view>

		<!-- 热播影视精选 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-pink">🎬</view>
				<view class="sec-titles">
					<text class="sec-title">热播影视精选</text>
					<text class="sec-sub">高分热剧与热门电影，路上补番不踩雷</text>
				</view>
			</view>

			<scroll-view class="hot-scroll" scroll-x="true" :show-scrollbar="false">
				<view class="hot-track">
					<view class="hot-card" v-for="(item, idx) in hotDramas" :key="item.id" @tap="openDetail(item)">
						<view class="hot-poster" :style="{ background: item.palette }">
							<text class="rank" v-if="idx < 3" :class="'rank-' + (idx + 1)">TOP{{ idx + 1 }}</text>
							<view class="hot-fav" @tap.stop="toggleFav(item)">
								<text>{{ isFav(item.id) ? '❤️' : '🤍' }}</text>
							</view>
							<text class="hot-emoji">{{ item.emoji }}</text>
							<view class="poster-shade"></view>
							<view class="poster-caption">
								<text class="poster-name">{{ item.title }}</text>
								<text class="poster-badge">{{ item.badge }}</text>
							</view>
						</view>
						<view class="hot-info">
							<text class="hot-meta">{{ item.meta }}</text>
							<view class="hot-foot">
								<text class="hot-heat">🔥 {{ item.heat }}</text>
								<text class="hot-platform">{{ item.platform }}</text>
							</view>
						</view>
					</view>
				</view>
			</scroll-view>
		</view>

		<!-- 红果 AI 短剧 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-purple">🤖</view>
				<view class="sec-titles">
					<text class="sec-title">红果 AI 短剧</text>
					<text class="sec-sub">脑洞大开 · 每集约 1 分钟 · 虚构推荐</text>
				</view>
				<view class="refresh-btn" @tap="switchBatch">
					<text>🔄 换一批</text>
				</view>
			</view>

			<scroll-view class="genre-scroll" scroll-x="true" :show-scrollbar="false">
				<view class="genre-row">
					<view
						class="genre-chip"
						v-for="g in genres"
						:key="g"
						:class="{ 'genre-active': activeGenre === g }"
						@tap="setGenre(g)"
					>
						<text>{{ g }}</text>
					</view>
				</view>
			</scroll-view>

			<view class="ai-grid">
				<view class="ai-card" v-for="item in visibleAi" :key="item.id" @tap="openDetail(item)">
					<view class="ai-cover" :style="{ background: item.palette }">
						<text class="ai-ribbon">AI 短剧</text>
						<view class="ai-fav" @tap.stop="toggleFav(item)">
							<text>{{ isFav(item.id) ? '❤️' : '🤍' }}</text>
						</view>
						<text class="ai-emoji">{{ item.emoji }}</text>
						<view class="ai-eps">
							<text>{{ item.eps }} 集</text>
						</view>
					</view>
					<view class="ai-body">
						<text class="ai-title">{{ item.title }}</text>
						<text class="ai-hook">{{ item.hook }}</text>
						<view class="ai-tags">
							<text class="ai-tag" v-for="t in item.tags" :key="t">{{ t }}</text>
							<text class="ai-heat">🔥{{ item.heat }}</text>
						</view>
					</view>
				</view>
			</view>

			<view class="ai-note">
				<text>💡 以上为 AI 脑洞虚构推荐，可在红果短剧搜索同名或类似题材～</text>
			</view>
		</view>

		<!-- 选择困难救星 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-yellow">🎲</view>
				<view class="sec-titles">
					<text class="sec-title">选择困难？帮你选一部</text>
					<text class="sec-sub">摇一摇副驾的快乐，今天就看它</text>
				</view>
			</view>

			<view class="pick-card">
				<image
					v-if="!pickImgErr"
					class="pick-bg"
					src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=700&q=70"
					mode="aspectFill"
					@error="pickImgErr = true"
				/>
				<view class="pick-mask"></view>

				<view class="pick-content" v-if="!pickResult">
					<text class="pick-emoji">🎬</text>
					<text class="pick-title">今晚看什么？</text>
					<text class="pick-desc">点一下按钮，从热播影视和 AI 短剧里随机抽一部</text>
					<view class="pick-btn" @tap="pickRandom">
						<text>🎲 帮我选一部</text>
					</view>
				</view>

				<view class="pick-content" v-else>
					<text class="pick-tag">{{ pickResult.kindLabel }}</text>
					<text class="pick-result-title">{{ pickResult.emoji }} {{ pickResult.title }}</text>
					<text class="pick-result-desc">{{ pickResult.hook || pickResult.desc }}</text>
					<text class="pick-result-reason">💡 {{ pickResult.reason }}</text>
					<view class="pick-actions">
						<view class="pick-btn ghost" @tap="pickRandom">
							<text>🎲 换一部</text>
						</view>
						<view class="pick-btn" @tap="openDetail(pickResult)">
							<text>查看详情 →</text>
						</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 我的追剧单 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-mint">❤️</view>
				<view class="sec-titles">
					<text class="sec-title">我的追剧单</text>
					<text class="sec-sub">收藏的剧会乖乖躺在这里（仅保存在本机）</text>
				</view>
			</view>

			<view class="fav-card" v-if="favItems.length">
				<view class="fav-item" v-for="item in favItems" :key="item.id" @tap="openDetail(item)">
					<view class="fav-cover" :style="{ background: item.palette }">
						<text>{{ item.emoji }}</text>
					</view>
					<view class="fav-info">
						<text class="fav-title">{{ item.title }}</text>
						<text class="fav-meta">{{ item.kindLabel }} · {{ item.eps ? item.eps + ' 集' : item.type }}</text>
					</view>
					<view class="fav-remove" @tap.stop="toggleFav(item)">
						<text>移除</text>
					</view>
				</view>
			</view>
			<view class="fav-empty" v-else>
				<text class="fav-empty-emoji">🍿</text>
				<text class="fav-empty-text">追剧单还空着～ 点卡片上的 🤍 把想看的剧收进来吧</text>
			</view>
		</view>

		<view class="foot-note">
			<text>📺 本页仅提供剧单推荐与脑洞安利，不提供在线播放；请前往正版平台观看，支持正版～</text>
		</view>

		<!-- 详情弹层 -->
		<view class="sheet-mask" v-if="detail" @tap="closeDetail">
			<view class="sheet" @tap.stop>
				<view class="sheet-head" :style="{ background: detail.palette }">
					<text class="sheet-badge">{{ detail.kindLabel }}</text>
					<text class="sheet-emoji">{{ detail.emoji }}</text>
					<view class="sheet-close" @tap.stop="closeDetail">
						<text>✕</text>
					</view>
				</view>
				<view class="sheet-body">
					<text class="sheet-title">{{ detail.title }}</text>
					<view class="sheet-tags">
						<text class="sheet-tag">{{ detail.type }}</text>
						<text class="sheet-tag">{{ detail.eps ? detail.eps + ' 集' : detail.meta }}</text>
						<text class="sheet-tag" v-for="t in detail.tags || []" :key="t">{{ t }}</text>
					</view>
					<text class="sheet-desc">{{ detail.desc || detail.hook }}</text>

					<view class="sheet-reason">
						<text class="reason-title">💡 为什么适合副驾</text>
						<text class="reason-text">{{ detail.reason }}</text>
					</view>

					<view class="sheet-extra">
						<text class="extra-item">🔥 热度 {{ detail.heat }}</text>
						<text class="extra-item">📺 {{ detail.platform }}</text>
						<text class="extra-item" v-if="detail.kind === 'ai'">⏱ 每集约 1 分钟</text>
					</view>

					<view class="sheet-btns">
						<view class="btn" :class="isFav(detail.id) ? 'btn-added' : 'btn-ghost'" @tap="addFav(detail)">
							<text>{{ isFav(detail.id) ? '❤️ 已在追剧单' : '🤍 加入追剧单' }}</text>
						</view>
						<view class="btn btn-primary" @tap="copyTitle(detail)">
							<text>{{ detail.kind === 'ai' ? '📋 复制剧名去红果搜' : '📋 复制剧名去搜索' }}</text>
						</view>
					</view>
					<view class="sheet-remove-row" v-if="isFav(detail.id)">
						<text class="sheet-remove" @tap="removeFav(detail)">移出追剧单</text>
					</view>
					<text class="sheet-note">本小程序不提供播放链接，复制剧名后请打开对应正版 App 搜索～</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	const FAV_KEY = 'watch_favorites_v1';

	const HOT_DRAMAS = [
		{
			id: 'h1',
			kind: 'hot',
			kindLabel: '热播影视',
			emoji: '🌺',
			title: '繁花',
			type: '剧集',
			badge: '口碑神剧',
			meta: '2023 · 商战 / 年代 · 30 集',
			platform: '腾讯视频',
			heat: '98.6万',
			palette: 'linear-gradient(150deg, #ffd6a5 0%, #ff9a9e 55%, #c97b9a 100%)',
			desc: '九十年代上海滩，阿宝在机遇与情义之间浮沉。',
			reason: '腔调拿捏得死死的，画面精致到每一帧都能当壁纸。'
		},
		{
			id: 'h2',
			kind: 'hot',
			kindLabel: '热播影视',
			emoji: '🎭',
			title: '庆余年第二季',
			type: '剧集',
			badge: '下饭神剧',
			meta: '2024 · 古装 / 权谋 / 喜剧 · 36 集',
			platform: '腾讯视频',
			heat: '97.2万',
			palette: 'linear-gradient(150deg, #d4f1f9 0%, #a8d8ea 50%, #7ea8d8 100%)',
			desc: '范闲重返京都，在权谋局里见招拆招。',
			reason: '又下饭又烧脑，堵车两小时刚好刷两集。'
		},
		{
			id: 'h3',
			kind: 'hot',
			kindLabel: '热播影视',
			emoji: '🏔️',
			title: '我的阿勒泰',
			type: '剧集',
			badge: '治愈公路',
			meta: '2024 · 治愈 / 公路 / 风景 · 8 集',
			platform: '爱奇艺',
			heat: '95.8万',
			palette: 'linear-gradient(150deg, #c7f0db 0%, #8fd3c1 55%, #6ba8bf 100%)',
			desc: '少女回到阿勒泰草原，在旷野与烟火里慢慢长大。',
			reason: '比服务区风景还治愈，看完只想把方向盘打去新疆。'
		},
		{
			id: 'h4',
			kind: 'hot',
			kindLabel: '热播影视',
			emoji: '🌬️',
			title: '去有风的地方',
			type: '剧集',
			badge: '旅行治愈',
			meta: '2023 · 治愈 / 旅行 · 40 集',
			platform: '芒果TV',
			heat: '93.4万',
			palette: 'linear-gradient(150deg, #fff3c4 0%, #bfe9d8 55%, #8cc8e8 100%)',
			desc: '辞职去大理，在有风小院重新找回生活的节奏。',
			reason: '节奏慢得像服务区散步，专治长途焦躁。'
		},
		{
			id: 'h5',
			kind: 'hot',
			kindLabel: '热播影视',
			emoji: '🌹',
			title: '玫瑰的故事',
			type: '剧集',
			badge: '都市爆款',
			meta: '2024 · 都市 / 情感 · 38 集',
			platform: '腾讯视频',
			heat: '94.1万',
			palette: 'linear-gradient(150deg, #ffe0ec 0%, #ffb3c9 55%, #e889a8 100%)',
			desc: '黄亦玫跨越二十年的成长与爱情选择。',
			reason: '颜值和剧情双在线，副驾追剧司机都忍不住瞟两眼。'
		},
		{
			id: 'h6',
			kind: 'hot',
			kindLabel: '热播影视',
			emoji: '🗡️',
			title: '唐朝诡事录之西行',
			type: '剧集',
			badge: '古装探案',
			meta: '2024 · 古装 / 探案 / 奇幻 · 40 集',
			platform: '爱奇艺',
			heat: '92.7万',
			palette: 'linear-gradient(150deg, #d9d4ff 0%, #b8a9e8 55%, #8a7bc8 100%)',
			desc: '大唐西行路上诡案频发，双男主联手破局。',
			reason: '一路西行一路破案，比找充电桩还上头。'
		},
		{
			id: 'h7',
			kind: 'hot',
			kindLabel: '热播影视',
			emoji: '🍂',
			title: '漫长的季节',
			type: '剧集',
			badge: '悬疑高分',
			meta: '2023 · 悬疑 / 生活 / 年代 · 12 集',
			platform: '腾讯视频',
			heat: '91.5万',
			palette: 'linear-gradient(150deg, #ffe6b8 0%, #e8c280 52%, #b48a5a 100%)',
			desc: '一桩旧案，缠绕东北小城几个家庭的二十年。',
			reason: '细节多到适合二刷，服务区休息时还能和司机讨论案情。'
		},
		{
			id: 'h8',
			kind: 'hot',
			kindLabel: '热播影视',
			emoji: '🪷',
			title: '莲花楼',
			type: '剧集',
			badge: '武侠探案',
			meta: '2023 · 武侠 / 悬疑 · 40 集',
			platform: '爱奇艺',
			heat: '90.3万',
			palette: 'linear-gradient(150deg, #d9f5ee 0%, #a8e0d0 55%, #7ab8b0 100%)',
			desc: '昔日武林高手化身游医，携友闯荡江湖。',
			reason: '江湖气和烟火气都有，适合开着车窗吹风看。'
		},
		{
			id: 'h9',
			kind: 'hot',
			kindLabel: '热播影视',
			emoji: '🔥',
			title: '哪吒之魔童闹海',
			type: '电影',
			badge: '动画电影',
			meta: '2025 · 动画 / 奇幻 / 喜剧',
			platform: '电影院 / 正版平台',
			heat: '99.0万',
			palette: 'linear-gradient(150deg, #ffd6c2 0%, #ff9a8a 55%, #e05a6a 100%)',
			desc: '小哪吒再闹东海，热血又好笑。',
			reason: '情绪拉满，适合到服务区休息时当全家快乐源泉。'
		},
		{
			id: 'h10',
			kind: 'hot',
			kindLabel: '热播影视',
			emoji: '🕵️',
			title: '唐探1900',
			type: '电影',
			badge: '喜剧悬疑',
			meta: '2025 · 喜剧 / 悬疑',
			platform: '电影院 / 正版平台',
			heat: '89.6万',
			palette: 'linear-gradient(150deg, #ffe9c9 0%, #e8b98a 55%, #a8785a 100%)',
			desc: '唐人街神探祖孙档，在旧金山笑闹探案。',
			reason: '笑点密集，提神效果堪比冰美式。'
		}
	];

	const AI_DRAMAS = [
		{
			id: 'a1',
			kind: 'ai',
			kindLabel: '红果 AI 短剧',
			emoji: '🚗',
			title: '重生之我在副驾当团宠',
			type: 'AI 短剧',
			eps: 60,
			heat: '9.8分',
			tags: ['逆袭', '甜宠'],
			palette: 'linear-gradient(150deg, #ffe0ec 0%, #ffb3c9 58%, #ff8fae 100%)',
			hook: '上一世被嫌话多，这一世全车都宠我。',
			reason: '每集 1 分钟，爽点比服务区烤肠还密集。'
		},
		{
			id: 'a2',
			kind: 'ai',
			kindLabel: '红果 AI 短剧',
			emoji: '🤖',
			title: 'AI霸总只听导航的话',
			type: 'AI 短剧',
			eps: 48,
			heat: '9.6分',
			tags: ['脑洞', '甜宠'],
			palette: 'linear-gradient(150deg, #dcecff 0%, #b3d4ff 58%, #8fb3f0 100%)',
			hook: '霸总只听导航的话，爱情一路堵车。',
			reason: 'AI 编剧的脑回路，比盘山公路还十八弯。'
		},
		{
			id: 'a3',
			kind: 'ai',
			kindLabel: '红果 AI 短剧',
			emoji: '📖',
			title: '穿书后我靠服务区逆袭',
			type: 'AI 短剧',
			eps: 72,
			heat: '9.5分',
			tags: ['穿越', '逆袭'],
			palette: 'linear-gradient(150deg, #efe3ff 0%, #d4bcff 58%, #b197fc 100%)',
			hook: '穿成炮灰女配，靠服务区逆袭成团宠。',
			reason: '边看边想吃泡面，建议司机在下一个服务区停车。'
		},
		{
			id: 'a4',
			kind: 'ai',
			kindLabel: '红果 AI 短剧',
			emoji: '🛣️',
			title: '我在高速上捡了个霸总',
			type: 'AI 短剧',
			eps: 40,
			heat: '9.4分',
			tags: ['脑洞', '甜宠'],
			palette: 'linear-gradient(150deg, #fff1c9 0%, #ffe0a8 58%, #f0c27a 100%)',
			hook: '高速上捡到失忆霸总，还倒贴一箱油。',
			reason: '公路感拉满，适合长途路上边看边吐槽。'
		},
		{
			id: 'a5',
			kind: 'ai',
			kindLabel: '红果 AI 短剧',
			emoji: '⚡',
			title: '末世第一充电桩',
			type: 'AI 短剧',
			eps: 55,
			heat: '9.7分',
			tags: ['脑洞', '逆袭'],
			palette: 'linear-gradient(150deg, #d8fff2 0%, #a8f0dc 58%, #6fd0bf 100%)',
			hook: '别人囤粮她囤电，全城求她充电。',
			reason: '纯电车主的爽文，看到电量 80% 特别解压。'
		},
		{
			id: 'a6',
			kind: 'ai',
			kindLabel: '红果 AI 短剧',
			emoji: '🍼',
			title: '萌宝助攻：爸爸在开车',
			type: 'AI 短剧',
			eps: 50,
			heat: '9.3分',
			tags: ['萌宝', '甜宠'],
			palette: 'linear-gradient(150deg, #fff3e0 0%, #ffddc2 58%, #ffc0a8 100%)',
			hook: '三岁萌宝在线助攻，追回逃跑妈咪。',
			reason: '可爱浓度超标，适合堵车时召唤姨母笑。'
		},
		{
			id: 'a7',
			kind: 'ai',
			kindLabel: '红果 AI 短剧',
			emoji: '🚙',
			title: '真假千金之谁是老司机',
			type: 'AI 短剧',
			eps: 64,
			heat: '9.2分',
			tags: ['逆袭'],
			palette: 'linear-gradient(150deg, #ffe3ee 0%, #ffc2d6 58%, #f09ab8 100%)',
			hook: '真千金会开车，假千金会撒娇。',
			reason: '反转一个接一个，服务区上个厕所都要暂停看。'
		},
		{
			id: 'a8',
			kind: 'ai',
			kindLabel: '红果 AI 短剧',
			emoji: '🎭',
			title: '我的替身是 ETC',
			type: 'AI 短剧',
			eps: 36,
			heat: '9.5分',
			tags: ['悬疑', '脑洞'],
			palette: 'linear-gradient(150deg, #d9f5ee 0%, #b3eadf 58%, #7cc8c0 100%)',
			hook: '每次过站都自动扣费，直到替身开口。',
			reason: '微悬疑不吓人，刚好适合夜路提神。'
		},
		{
			id: 'a9',
			kind: 'ai',
			kindLabel: '红果 AI 短剧',
			emoji: '🎧',
			title: '退婚后我成了导航语音包',
			type: 'AI 短剧',
			eps: 44,
			heat: '9.1分',
			tags: ['甜宠', '脑洞'],
			palette: 'linear-gradient(150deg, #ffe9f3 0%, #ffc8e0 58%, #e8a8d0 100%)',
			hook: '退婚后，她成了他最心动的导航语音。',
			reason: '听剧就像开导航，甜到副驾嘴角上扬。'
		},
		{
			id: 'a10',
			kind: 'ai',
			kindLabel: '红果 AI 短剧',
			emoji: '🎒',
			title: '全班穿进我的后备箱',
			type: 'AI 短剧',
			eps: 68,
			heat: '9.0分',
			tags: ['穿越', '逆袭'],
			palette: 'linear-gradient(150deg, #fff5d6 0%, #ffe3a8 58%, #e8c078 100%)',
			hook: '春游路上穿越，班主任在后备箱点名。',
			reason: '脑洞清奇，堵车时笑一笑时间就过去了。'
		},
		{
			id: 'a11',
			kind: 'ai',
			kindLabel: '红果 AI 短剧',
			emoji: '🚐',
			title: '战神岳父的房车秘籍',
			type: 'AI 短剧',
			eps: 58,
			heat: '8.9分',
			tags: ['逆袭', '甜宠'],
			palette: 'linear-gradient(150deg, #ffe8d6 0%, #ffd0b3 58%, #f0a888 100%)',
			hook: '战神岳父把房车，开成了移动城堡。',
			reason: '露营自驾党狂喜，看完想把后备箱改造成家。'
		},
		{
			id: 'a12',
			kind: 'ai',
			kindLabel: '红果 AI 短剧',
			emoji: '📸',
			title: '打卡网红服务区后我火了',
			type: 'AI 短剧',
			eps: 42,
			heat: '8.8分',
			tags: ['逆袭', '穿越'],
			palette: 'linear-gradient(150deg, #e6f7ff 0%, #c2e9ff 58%, #8ac8f0 100%)',
			hook: '随手拍服务区咖啡，竟冲上热搜。',
			reason: '自驾人自己的爽剧，看完每个服务区都想去打卡。'
		}
	];

	export default {
		data() {
			return {
				hotDramas: HOT_DRAMAS,
				aiDramas: AI_DRAMAS,
				aiList: [],
				genres: ['全部', '逆袭', '甜宠', '脑洞', '穿越', '悬疑', '萌宝'],
				activeGenre: '全部',
				aiPage: 0,
				favorites: [],
				detail: null,
				pickResult: null,
				pickImgErr: false
			};
		},
		computed: {
			filteredAi() {
				if (this.activeGenre === '全部') return this.aiList;
				return this.aiList.filter(item => item.tags.indexOf(this.activeGenre) !== -1);
			},
			visibleAi() {
				const list = this.filteredAi;
				if (list.length <= 6) return list;
				const step = Math.max(1, list.length - 6);
				const start = (this.aiPage * step) % list.length;
				const out = [];
				for (let i = 0; i < 6; i++) {
					out.push(list[(start + i) % list.length]);
				}
				return out;
			},
			allDramas() {
				return this.hotDramas.concat(this.aiDramas);
			},
			favItems() {
				const map = {};
				const all = this.allDramas;
				for (let i = 0; i < all.length; i++) map[all[i].id] = all[i];
				const out = [];
				for (let j = 0; j < this.favorites.length; j++) {
					if (map[this.favorites[j]]) out.push(map[this.favorites[j]]);
				}
				return out;
			}
		},
		onLoad() {
			try {
				const saved = uni.getStorageSync(FAV_KEY);
				if (Array.isArray(saved)) this.favorites = saved;
			} catch (e) {}
			this.aiList = this.shuffle(AI_DRAMAS.slice());
		},
		methods: {
			shuffle(arr) {
				const list = arr.slice();
				for (let i = list.length - 1; i > 0; i--) {
					const j = Math.floor(Math.random() * (i + 1));
					const tmp = list[i];
					list[i] = list[j];
					list[j] = tmp;
				}
				return list;
			},
			setGenre(g) {
				if (this.activeGenre === g) return;
				this.activeGenre = g;
				this.aiPage = 0;
			},
			switchBatch() {
				const n = this.filteredAi.length;
				if (n <= 6) {
					this.aiList = this.shuffle(this.aiList.slice());
					uni.showToast({ title: '脑洞已重新洗牌～', icon: 'none' });
					return;
				}
				const step = Math.max(1, n - 6);
				const pages = Math.ceil(n / step);
				this.aiPage = (this.aiPage + 1) % pages;
				if (this.aiPage === 0) this.aiList = this.shuffle(this.aiList.slice());
				uni.showToast({ title: '换了一批新脑洞～', icon: 'none' });
			},
			isFav(id) {
				return this.favorites.indexOf(id) !== -1;
			},
			persistFavorites() {
				try {
					uni.setStorageSync(FAV_KEY, this.favorites);
				} catch (e) {}
			},
			addFav(item) {
				if (this.isFav(item.id)) {
					uni.showToast({ title: '已经在追剧单里啦～', icon: 'none' });
					return;
				}
				this.favorites = this.favorites.concat([item.id]);
				this.persistFavorites();
				uni.showToast({ title: '已加入追剧单 ❤️', icon: 'none' });
			},
			removeFav(item) {
				if (!this.isFav(item.id)) return;
				this.favorites = this.favorites.filter(id => id !== item.id);
				this.persistFavorites();
				uni.showToast({ title: '已移出追剧单', icon: 'none' });
			},
			toggleFav(item) {
				if (this.isFav(item.id)) {
					this.removeFav(item);
				} else {
					this.addFav(item);
				}
			},
			openDetail(item) {
				this.detail = item;
			},
			closeDetail() {
				this.detail = null;
			},
			copyTitle(item) {
				uni.setClipboardData({
					data: item.title,
					success: () => {
						uni.showToast({
							title: item.kind === 'ai' ? '已复制，去红果搜同名短剧～' : '已复制，去正版平台搜它～',
							icon: 'none'
						});
					}
				});
			},
			pickRandom() {
				const pool = this.allDramas;
				let next = pool[Math.floor(Math.random() * pool.length)];
				if (this.pickResult && pool.length > 1) {
					let tries = 0;
					while (next.id === this.pickResult.id && tries < 6) {
						next = pool[Math.floor(Math.random() * pool.length)];
						tries++;
					}
				}
				this.pickResult = next;
			}
		}
	};
</script>

<style scoped>
.watch-page {
	min-height: 100vh;
	background: linear-gradient(180deg, #f4f1ff 0%, #fff6ec 24%, #fff0f3 58%, #eef8ff 100%);
	padding-bottom: 60rpx;
	font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
	color: #4a3b45;
	box-sizing: border-box;
}

/* ============ 顶部封面 ============ */
.hero {
	position: relative;
	padding: 28rpx 32rpx 34rpx;
	background: linear-gradient(140deg, #e9e6ff 0%, #ffe3ee 50%, #fff2d6 100%);
	border-radius: 0 0 56rpx 56rpx;
	overflow: hidden;
	box-shadow: 0 12rpx 32rpx rgba(170, 160, 240, 0.22);
}
.hero-blob {
	position: absolute;
	border-radius: 50%;
	opacity: 0.55;
}
.blob-a {
	width: 220rpx;
	height: 220rpx;
	background: #d8d1ff;
	top: -70rpx;
	right: -50rpx;
}
.blob-b {
	width: 150rpx;
	height: 150rpx;
	background: #ffd1e3;
	top: 190rpx;
	left: -60rpx;
}
.blob-c {
	width: 90rpx;
	height: 90rpx;
	background: #ffe9a8;
	bottom: 130rpx;
	right: 50rpx;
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
	color: #8570b8;
	background: rgba(255, 255, 255, 0.85);
	padding: 8rpx 20rpx;
	border-radius: 999rpx;
	margin: 0 12rpx 12rpx 0;
	box-shadow: 0 4rpx 10rpx rgba(170, 160, 240, 0.18);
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
	color: #a99ac8;
	font-weight: 700;
	margin-bottom: 8rpx;
}
.hero-title {
	font-size: 58rpx;
	font-weight: 900;
	line-height: 1.2;
	color: #4a3b45;
	letter-spacing: 2rpx;
}
.hero-sub {
	margin-top: 14rpx;
	font-size: 23rpx;
	font-weight: 600;
	color: #8f7f9a;
	background: rgba(255, 255, 255, 0.72);
	border-radius: 999rpx;
	padding: 8rpx 20rpx;
	align-self: flex-start;
}
.mascot-wrap {
	position: relative;
	width: 160rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	margin-left: 12rpx;
}
.mascot {
	font-size: 104rpx;
	line-height: 1;
	animation: popcornBounce 1.8s ease-in-out infinite;
}
.mascot-shadow {
	width: 92rpx;
	height: 18rpx;
	border-radius: 50%;
	background: rgba(140, 110, 140, 0.16);
	margin-top: 6rpx;
	animation: shadowPulse 1.8s ease-in-out infinite;
}
@keyframes popcornBounce {
	0%, 100% { transform: translateY(0) rotate(-4deg); }
	50% { transform: translateY(-14rpx) rotate(4deg); }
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
	box-shadow: 0 6rpx 16rpx rgba(170, 160, 240, 0.18);
	border: 3rpx solid #ece8ff;
}
.bubble-text {
	font-size: 24rpx;
	color: #8f7f9a;
	line-height: 1.5;
	font-weight: 500;
}

/* ============ 数据卡 ============ */
.stats-card {
	margin: 28rpx 24rpx 0;
	background: #ffffff;
	border-radius: 32rpx;
	border: 2rpx solid #ffe9ee;
	box-shadow: 0 10rpx 26rpx rgba(255, 160, 180, 0.12);
	display: flex;
	align-items: center;
	padding: 24rpx 12rpx;
}
.stat {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
}
.stat-num {
	font-size: 42rpx;
	font-weight: 900;
	color: #ff7a9a;
	line-height: 1.2;
}
.stat-label {
	font-size: 21rpx;
	color: #a7949e;
	margin-top: 6rpx;
}
.stat-divider {
	width: 2rpx;
	height: 56rpx;
	background: #ffe4ec;
}

/* ============ 通用小节 ============ */
.section {
	margin: 36rpx 24rpx 0;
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
.sec-icon-pink {
	background: #ffe1ea;
}
.sec-icon-purple {
	background: #ebe4ff;
}
.sec-icon-yellow {
	background: #fff1c9;
}
.sec-icon-mint {
	background: #d8f7ef;
}
.sec-titles {
	display: flex;
	flex-direction: column;
	flex: 1;
	min-width: 0;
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

/* ============ 热播影视 ============ */
.hot-scroll {
	margin: 0 -24rpx;
	width: auto;
	white-space: nowrap;
}
.hot-track {
	display: inline-flex;
	padding: 4rpx 24rpx 16rpx;
}
.hot-card {
	width: 276rpx;
	flex-shrink: 0;
	margin-right: 18rpx;
	background: #ffffff;
	border-radius: 30rpx;
	overflow: hidden;
	border: 2rpx solid #ffe9ee;
	box-shadow: 0 10rpx 24rpx rgba(255, 160, 180, 0.14);
	white-space: normal;
}
.hot-card:last-child {
	margin-right: 0;
}
.hot-poster {
	position: relative;
	height: 336rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	overflow: hidden;
}
.hot-poster::after {
	content: '';
	position: absolute;
	width: 220rpx;
	height: 220rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.26);
	top: -64rpx;
	right: -70rpx;
}
.rank {
	position: absolute;
	top: 14rpx;
	left: 14rpx;
	background: rgba(255, 255, 255, 0.92);
	color: #ff7a9a;
	font-size: 19rpx;
	font-weight: 900;
	padding: 5rpx 12rpx;
	border-radius: 999rpx;
	z-index: 3;
}
.rank-1 {
	color: #e8902a;
}
.rank-2 {
	color: #c78a5a;
}
.rank-3 {
	color: #b07a9a;
}
.hot-fav {
	position: absolute;
	top: 12rpx;
	right: 12rpx;
	width: 52rpx;
	height: 52rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.86);
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
	z-index: 4;
}
.hot-emoji {
	font-size: 126rpx;
	line-height: 1;
	transform: rotate(-6deg);
	text-shadow: 0 10rpx 18rpx rgba(180, 120, 140, 0.22);
	position: relative;
	z-index: 2;
}
.poster-shade {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 0;
	height: 150rpx;
	background: linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.72) 100%);
	z-index: 2;
}
.poster-caption {
	position: absolute;
	left: 16rpx;
	right: 16rpx;
	bottom: 14rpx;
	z-index: 3;
	display: flex;
	flex-direction: column;
}
.poster-name {
	font-size: 31rpx;
	font-weight: 900;
	color: #4a3b45;
	line-height: 1.3;
	white-space: normal;
}
.poster-badge {
	align-self: flex-start;
	margin-top: 6rpx;
	font-size: 18rpx;
	font-weight: 700;
	color: #b4657d;
	background: rgba(255, 255, 255, 0.85);
	padding: 4rpx 12rpx;
	border-radius: 999rpx;
}
.hot-info {
	padding: 14rpx 16rpx 18rpx;
}
.hot-meta {
	font-size: 20rpx;
	color: #a7949e;
	line-height: 1.4;
	white-space: normal;
}
.hot-foot {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 8rpx;
}
.hot-heat {
	font-size: 20rpx;
	font-weight: 800;
	color: #ff7a9a;
}
.hot-platform {
	font-size: 18rpx;
	color: #b4657d;
	background: #fff0f4;
	border-radius: 999rpx;
	padding: 4rpx 12rpx;
}

/* ============ AI 短剧 ============ */
.refresh-btn {
	flex-shrink: 0;
	margin-left: 10rpx;
	padding: 10rpx 20rpx;
	border-radius: 999rpx;
	background: #ffffff;
	border: 2rpx solid #e3d6ff;
	color: #8a7bc8;
	font-size: 21rpx;
	font-weight: 800;
	box-shadow: 0 4rpx 10rpx rgba(150, 140, 220, 0.14);
}
.refresh-btn:active {
	transform: scale(0.95);
}
.genre-scroll {
	margin: 0 -24rpx 16rpx;
	width: auto;
	white-space: nowrap;
}
.genre-row {
	display: inline-flex;
	padding: 2rpx 24rpx;
}
.genre-chip {
	flex-shrink: 0;
	margin-right: 12rpx;
	padding: 10rpx 26rpx;
	border-radius: 999rpx;
	background: #ffffff;
	border: 2rpx solid #ffe0ea;
	color: #9b8791;
	font-size: 23rpx;
	font-weight: 700;
}
.genre-active {
	background: linear-gradient(135deg, #ff9ab3 0%, #ff7a9a 100%);
	color: #ffffff;
	border-color: transparent;
	box-shadow: 0 6rpx 14rpx rgba(255, 122, 154, 0.28);
}
.ai-grid {
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
}
.ai-card {
	width: calc((100% - 18rpx) / 2);
	background: #ffffff;
	border-radius: 30rpx;
	overflow: hidden;
	margin-bottom: 18rpx;
	border: 2rpx solid #ffe9ee;
	box-shadow: 0 10rpx 24rpx rgba(255, 160, 180, 0.13);
	display: flex;
	flex-direction: column;
}
.ai-card:active {
	transform: scale(0.98);
}
.ai-cover {
	position: relative;
	height: 196rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	overflow: hidden;
}
.ai-cover::after {
	content: '';
	position: absolute;
	width: 180rpx;
	height: 180rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.28);
	top: -70rpx;
	right: -60rpx;
}
.ai-ribbon {
	position: absolute;
	top: 12rpx;
	left: 12rpx;
	font-size: 18rpx;
	font-weight: 800;
	color: #8a7bc8;
	background: rgba(255, 255, 255, 0.9);
	padding: 4rpx 12rpx;
	border-radius: 999rpx;
	z-index: 3;
}
.ai-fav {
	position: absolute;
	top: 10rpx;
	right: 10rpx;
	width: 48rpx;
	height: 48rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.86);
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 24rpx;
	z-index: 3;
}
.ai-emoji {
	font-size: 92rpx;
	line-height: 1;
	transform: rotate(-6deg);
	position: relative;
	z-index: 2;
	text-shadow: 0 8rpx 14rpx rgba(180, 120, 140, 0.18);
}
.ai-eps {
	position: absolute;
	right: 12rpx;
	bottom: 10rpx;
	background: rgba(74, 59, 69, 0.5);
	color: #ffffff;
	font-size: 18rpx;
	font-weight: 700;
	padding: 4rpx 12rpx;
	border-radius: 999rpx;
	z-index: 3;
}
.ai-body {
	padding: 16rpx 16rpx 16rpx;
	display: flex;
	flex-direction: column;
	flex: 1;
}
.ai-title {
	font-size: 28rpx;
	font-weight: 900;
	color: #4a3b45;
	line-height: 1.35;
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	overflow: hidden;
}
.ai-hook {
	font-size: 21rpx;
	color: #9b8791;
	line-height: 1.45;
	margin-top: 6rpx;
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	overflow: hidden;
	flex: 1;
}
.ai-tags {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	margin-top: 10rpx;
}
.ai-tag {
	font-size: 18rpx;
	font-weight: 700;
	color: #b4657d;
	background: #fff0f4;
	padding: 4rpx 12rpx;
	border-radius: 999rpx;
	margin-right: 8rpx;
	margin-top: 4rpx;
}
.ai-heat {
	margin-left: auto;
	font-size: 20rpx;
	font-weight: 800;
	color: #ff7a9a;
	margin-top: 4rpx;
}
.ai-note {
	text-align: center;
	font-size: 20rpx;
	color: #b7a3ad;
	line-height: 1.6;
	padding: 0 10rpx;
}

/* ============ 随机抽一部 ============ */
.pick-card {
	position: relative;
	border-radius: 36rpx;
	overflow: hidden;
	border: 2rpx solid #ffe9ee;
	box-shadow: 0 12rpx 28rpx rgba(255, 160, 180, 0.16);
	background: linear-gradient(135deg, #ffe9d6 0%, #ffe3ee 55%, #e3e8ff 100%);
}
.pick-bg {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	opacity: 0.75;
}
.pick-mask {
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: linear-gradient(135deg, rgba(255, 246, 236, 0.9) 0%, rgba(255, 240, 246, 0.86) 52%, rgba(238, 248, 255, 0.86) 100%);
}
.pick-content {
	position: relative;
	z-index: 2;
	min-height: 320rpx;
	padding: 34rpx 30rpx 32rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
}
.pick-emoji {
	font-size: 84rpx;
	line-height: 1;
}
.pick-title {
	font-size: 36rpx;
	font-weight: 900;
	color: #4a3b45;
	margin-top: 10rpx;
}
.pick-desc {
	font-size: 22rpx;
	color: #9b8791;
	margin-top: 8rpx;
	line-height: 1.5;
	text-align: center;
}
.pick-btn {
	margin-top: 20rpx;
	padding: 16rpx 44rpx;
	border-radius: 999rpx;
	background: linear-gradient(135deg, #ff9ab3 0%, #ff7a9a 100%);
	color: #ffffff;
	font-size: 27rpx;
	font-weight: 800;
	box-shadow: 0 10rpx 20rpx rgba(255, 122, 154, 0.3);
}
.pick-btn:active {
	transform: scale(0.96);
}
.pick-btn.ghost {
	background: #ffffff;
	color: #b4657d;
	border: 3rpx solid #ffd6e3;
	box-shadow: 0 6rpx 14rpx rgba(255, 170, 190, 0.16);
}
.pick-tag {
	font-size: 19rpx;
	font-weight: 800;
	color: #8a7bc8;
	background: rgba(255, 255, 255, 0.88);
	padding: 5rpx 16rpx;
	border-radius: 999rpx;
}
.pick-result-title {
	font-size: 36rpx;
	font-weight: 900;
	color: #4a3b45;
	margin-top: 12rpx;
	text-align: center;
	line-height: 1.35;
}
.pick-result-desc {
	font-size: 23rpx;
	color: #8f7380;
	margin-top: 8rpx;
	line-height: 1.5;
	text-align: center;
	font-weight: 600;
}
.pick-result-reason {
	font-size: 21rpx;
	color: #9b8791;
	margin-top: 10rpx;
	line-height: 1.55;
	text-align: center;
}
.pick-actions {
	display: flex;
	margin-top: 22rpx;
}
.pick-actions .pick-btn {
	margin-top: 0;
	margin-left: 8rpx;
	margin-right: 8rpx;
}

/* ============ 追剧单 ============ */
.fav-card {
	background: #ffffff;
	border-radius: 32rpx;
	border: 2rpx solid #ffe9ee;
	box-shadow: 0 10rpx 26rpx rgba(255, 160, 180, 0.12);
	padding: 4rpx 22rpx;
}
.fav-item {
	display: flex;
	align-items: center;
	padding: 18rpx 0;
	border-bottom: 2rpx dashed #ffe9ee;
}
.fav-item:last-child {
	border-bottom: none;
}
.fav-cover {
	width: 88rpx;
	height: 88rpx;
	border-radius: 24rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 46rpx;
	margin-right: 16rpx;
	flex-shrink: 0;
}
.fav-info {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
}
.fav-title {
	font-size: 27rpx;
	font-weight: 800;
	color: #4a3b45;
	line-height: 1.35;
}
.fav-meta {
	font-size: 20rpx;
	color: #a7949e;
	margin-top: 4rpx;
}
.fav-remove {
	flex-shrink: 0;
	margin-left: 12rpx;
	font-size: 21rpx;
	color: #c9a7b4;
	border: 2rpx solid #ffe0ea;
	border-radius: 999rpx;
	padding: 8rpx 20rpx;
}
.fav-remove:active {
	background: #fff0f4;
}
.fav-empty {
	background: rgba(255, 255, 255, 0.78);
	border: 2rpx dashed #ffd6e3;
	border-radius: 32rpx;
	padding: 36rpx 32rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
}
.fav-empty-emoji {
	font-size: 64rpx;
	line-height: 1;
}
.fav-empty-text {
	font-size: 22rpx;
	color: #b09aa5;
	line-height: 1.5;
	text-align: center;
	margin-top: 12rpx;
}

.foot-note {
	margin: 32rpx 40rpx 0;
	text-align: center;
	font-size: 21rpx;
	color: #b7a3ad;
	line-height: 1.6;
}

/* ============ 详情弹层 ============ */
.sheet-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(74, 59, 69, 0.55);
	z-index: 99;
	display: flex;
	align-items: flex-end;
}
.sheet {
	width: 100%;
	background: #ffffff;
	border-radius: 44rpx 44rpx 0 0;
	overflow: hidden;
	animation: sheetUp 0.25s ease;
	padding-bottom: env(safe-area-inset-bottom);
}
@keyframes sheetUp {
	from { transform: translateY(100%); }
	to { transform: translateY(0); }
}
.sheet-head {
	position: relative;
	height: 250rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	overflow: hidden;
}
.sheet-head::after {
	content: '';
	position: absolute;
	width: 280rpx;
	height: 280rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.26);
	top: -110rpx;
	right: -80rpx;
}
.sheet-badge {
	position: absolute;
	top: 22rpx;
	left: 24rpx;
	font-size: 20rpx;
	font-weight: 800;
	color: #8a7bc8;
	background: rgba(255, 255, 255, 0.88);
	padding: 6rpx 18rpx;
	border-radius: 999rpx;
	z-index: 3;
}
.sheet-emoji {
	font-size: 132rpx;
	line-height: 1;
	transform: rotate(-6deg);
	position: relative;
	z-index: 2;
	text-shadow: 0 12rpx 20rpx rgba(180, 120, 140, 0.2);
}
.sheet-close {
	position: absolute;
	top: 18rpx;
	right: 20rpx;
	width: 60rpx;
	height: 60rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.86);
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 28rpx;
	color: #8f7380;
	font-weight: 700;
	z-index: 3;
}
.sheet-body {
	padding: 26rpx 30rpx 30rpx;
}
.sheet-title {
	font-size: 40rpx;
	font-weight: 900;
	color: #4a3b45;
	line-height: 1.3;
}
.sheet-tags {
	display: flex;
	flex-wrap: wrap;
	margin-top: 12rpx;
}
.sheet-tag {
	font-size: 20rpx;
	font-weight: 700;
	color: #b4657d;
	background: #fff0f4;
	padding: 6rpx 16rpx;
	border-radius: 999rpx;
	margin: 0 10rpx 8rpx 0;
}
.sheet-desc {
	display: block;
	font-size: 24rpx;
	color: #7c6772;
	line-height: 1.6;
	margin-top: 10rpx;
}
.sheet-reason {
	background: #fff6ec;
	border: 2rpx solid #ffe6c7;
	border-radius: 24rpx;
	padding: 18rpx 22rpx;
	margin-top: 18rpx;
	display: flex;
	flex-direction: column;
}
.reason-title {
	font-size: 23rpx;
	font-weight: 800;
	color: #c48a3a;
}
.reason-text {
	font-size: 23rpx;
	color: #8f7380;
	line-height: 1.55;
	margin-top: 6rpx;
}
.sheet-extra {
	display: flex;
	flex-wrap: wrap;
	margin-top: 16rpx;
}
.extra-item {
	font-size: 21rpx;
	color: #9b8791;
	background: #f5f5ff;
	padding: 8rpx 18rpx;
	border-radius: 999rpx;
	margin: 0 10rpx 8rpx 0;
}
.sheet-btns {
	display: flex;
	margin-top: 14rpx;
}
.btn {
	flex: 1;
	height: 86rpx;
	border-radius: 999rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
	font-weight: 800;
	box-sizing: border-box;
}
.btn:active {
	transform: scale(0.97);
}
.btn-ghost {
	background: #ffffff;
	color: #b4657d;
	border: 3rpx solid #ffd6e3;
	margin-right: 14rpx;
	box-shadow: 0 6rpx 14rpx rgba(255, 170, 190, 0.15);
}
.btn-added {
	background: #fff0f4;
	color: #b4657d;
	border: 3rpx solid #ffd6e3;
	margin-right: 14rpx;
}
.sheet-remove-row {
	display: flex;
	justify-content: center;
	margin-top: 14rpx;
}
.sheet-remove {
	font-size: 21rpx;
	color: #c9a7b4;
	text-decoration: underline;
	padding: 6rpx 24rpx;
}
.btn-primary {
	background: linear-gradient(135deg, #ff9ab3 0%, #ff7a9a 100%);
	color: #ffffff;
	box-shadow: 0 8rpx 18rpx rgba(255, 122, 154, 0.32);
}
.sheet-note {
	display: block;
	text-align: center;
	font-size: 19rpx;
	color: #c0aeb7;
	line-height: 1.5;
	margin-top: 14rpx;
}
</style>
