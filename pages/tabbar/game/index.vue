<template>
	<view class="game-page">
		<!-- 顶部封面 -->
		<view class="hero">
			<view class="hero-blob blob-a"></view>
			<view class="hero-blob blob-b"></view>
			<view class="hero-blob blob-c"></view>

			<view class="hero-badges">
				<text class="hero-pill">🎮 副驾专属</text>
				<text class="hero-pill">🧠 烧脑解闷</text>
				<text class="hero-pill">⚡ 手速反应</text>
			</view>

			<view class="hero-main">
				<view class="hero-titles">
					<text class="hero-kicker">CO-PILOT ARCADE</text>
					<text class="hero-title">副驾游戏厅</text>
					<text class="hero-sub">让副驾不再只会喊「还有多久到」</text>
				</view>
				<view class="mascot-wrap">
					<view class="mascot">🎮</view>
					<view class="mascot-shadow"></view>
				</view>
			</view>

			<view class="bubble">
				<text class="bubble-text">司机负责看路，你负责破纪录——别把司机带沟里就行～</text>
			</view>
		</view>

		<!-- 游玩数据 -->
		<view class="stats-card">
			<view class="stat">
				<text class="stat-num">{{ games.length }}</text>
				<text class="stat-label">款小游戏</text>
			</view>
			<view class="stat-divider"></view>
			<view class="stat">
				<text class="stat-num">{{ stats.today }}</text>
				<text class="stat-label">今日已玩 (局)</text>
			</view>
			<view class="stat-divider"></view>
			<view class="stat">
				<text class="stat-num">{{ stats.total }}</text>
				<text class="stat-label">累计开黑 (局)</text>
			</view>
		</view>

		<!-- 游戏列表 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-pink">🕹️</view>
				<view class="sec-titles">
					<text class="sec-title">副驾精选小游戏</text>
					<text class="sec-sub">动动手指，拯救无聊的长途车程</text>
				</view>
			</view>

			<view class="game-grid">
				<view class="game-card" v-for="g in games" :key="g.key" @tap="openGame(g)">
					<view class="card-cover" :style="{ background: g.cover }">
						<text class="card-tag">{{ g.tag }}</text>
						<view class="card-emoji">{{ g.emoji }}</view>
						<view class="card-shine"></view>
					</view>
					<view class="card-body">
						<text class="card-title">{{ g.title }}</text>
						<text class="card-desc">{{ g.desc }}</text>
						<view class="card-foot">
							<view class="card-best">
								<text class="best-label">最佳</text>
								<text class="best-val">{{ bestOf(g) }}</text>
							</view>
							<view class="card-play">
								<text>开玩</text>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 副驾须知 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-yellow">💡</view>
				<view class="sec-titles">
					<text class="sec-title">副驾生存指南</text>
					<text class="sec-sub">玩得开心，也别忘了照顾司机和胃</text>
				</view>
			</view>

			<view class="tips-card">
				<view class="tip" v-for="(t, idx) in tips" :key="idx">
					<text class="tip-emoji">{{ t.icon }}</text>
					<view class="tip-content">
						<text class="tip-title">{{ t.title }}</text>
						<text class="tip-text">{{ t.text }}</text>
					</view>
				</view>
			</view>
		</view>

		<view class="foot-note">
			<text>🚗 游戏千万条，安全第一条：司机请专心看路，游戏交给副驾～</text>
		</view>
	</view>
</template>

<script>
	import { getPlayStats } from '../../../utils/gameStats.js';

	export default {
		data() {
			return {
				stats: { total: 0, today: 0 },
				bestMap: {},
				games: [
					{
						key: 'flip',
						emoji: '🃏',
						title: '3D 翻翻乐',
						tag: '3D · 记忆',
						desc: '翻开卡片配成对，考验副驾脑容量',
						cover: 'linear-gradient(135deg, #ffe0ec 0%, #fff2d6 100%)',
						path: '/pages/games/flip/flip',
						bestKey: 'game_best_flip_v1',
						unit: '秒'
					},
					{
						key: 'mole',
						emoji: '🔨',
						title: '3D 打地鼠',
						tag: '3D · 手速',
						desc: '地鼠一探头就敲它，小心炸弹哦',
						cover: 'linear-gradient(135deg, #d9f7ec 0%, #dcecff 100%)',
						path: '/pages/games/mole/mole',
						bestKey: 'game_best_mole_v1',
						unit: '分'
					},
					{
						key: '2048',
						emoji: '🧩',
						title: '2048 合成',
						tag: '经典 · 脑力',
						desc: '滑动方块合成大数字，冲 2048！',
						cover: 'linear-gradient(135deg, #fff1c9 0%, #ffe0ec 100%)',
						path: '/pages/games/game2048/game2048',
						bestKey: 'game_best_2048_v1',
						unit: '分'
					},
					{
						key: 'reaction',
						emoji: '🚦',
						title: '绿灯亮了',
						tag: '3D · 反应',
						desc: '红灯停绿灯点，测测副驾反应速度',
						cover: 'linear-gradient(135deg, #dcecff 0%, #e8e0ff 100%)',
						path: '/pages/games/reaction/reaction',
						bestKey: 'game_best_reaction_v1',
						unit: 'ms'
					}
				],
				tips: [
					{ icon: '🤫', title: '音量小一点', text: '游戏音效和欢呼声别吵到司机，安静也能很快乐。' },
					{ icon: '👀', title: '晕车就看远处', text: '盯着小屏幕久了容易晕，难受就放下手机看看窗外。' },
					{ icon: '🍊', title: '顺手投喂司机', text: '玩累了剥个橘子、递瓶水，副驾的职责不止打游戏。' },
					{ icon: '🚗', title: '司机禁止游玩', text: '本游戏厅仅限副驾及乘客使用，司机请专心看路！' }
				]
			};
		},
		onShow() {
			this.refresh();
		},
		methods: {
			refresh() {
				this.stats = getPlayStats();
				const map = {};
				for (let i = 0; i < this.games.length; i++) {
					const g = this.games[i];
					let v = null;
					try {
						v = uni.getStorageSync(g.bestKey);
					} catch (e) {}
					map[g.key] = v === '' || v === null || v === undefined ? null : Number(v);
				}
				this.bestMap = map;
			},
			bestOf(g) {
				const v = this.bestMap[g.key];
				if (v === null || v === undefined || !isFinite(v) || v <= 0) return '暂无记录';
				return v + ' ' + g.unit;
			},
			openGame(g) {
				uni.navigateTo({
					url: g.path,
					fail: () => {
						uni.showToast({ title: '游戏跑丢了，再试一次～', icon: 'none' });
					}
				});
			}
		}
	};
</script>

<style scoped>
.game-page {
	min-height: 100vh;
	background: linear-gradient(180deg, #fff6ec 0%, #fff0f3 25%, #eef8ff 58%, #fffaf0 100%);
	padding-bottom: 60rpx;
	font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
	color: #4a3b45;
	box-sizing: border-box;
}

/* ============ 顶部封面 ============ */
.hero {
	position: relative;
	padding: 28rpx 32rpx 34rpx;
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
	background: #ffd1e3;
	top: -70rpx;
	right: -50rpx;
}
.blob-b {
	width: 150rpx;
	height: 150rpx;
	background: #ffe9a8;
	top: 190rpx;
	left: -60rpx;
}
.blob-c {
	width: 90rpx;
	height: 90rpx;
	background: #c8e9ff;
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
	color: #b4657d;
	background: rgba(255, 255, 255, 0.85);
	padding: 8rpx 20rpx;
	border-radius: 999rpx;
	margin: 0 12rpx 12rpx 0;
	box-shadow: 0 4rpx 10rpx rgba(255, 170, 190, 0.18);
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
	color: #c39aa8;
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
	color: #9a7d89;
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
	animation: gameBounce 1.8s ease-in-out infinite;
}
.mascot-shadow {
	width: 92rpx;
	height: 18rpx;
	border-radius: 50%;
	background: rgba(140, 100, 120, 0.16);
	margin-top: 6rpx;
	animation: shadowPulse 1.8s ease-in-out infinite;
}
@keyframes gameBounce {
	0%, 100% { transform: translateY(0) rotate(-6deg); }
	50% { transform: translateY(-14rpx) rotate(6deg); }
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
	box-shadow: 0 6rpx 16rpx rgba(255, 170, 190, 0.18);
	border: 3rpx solid #ffe4ec;
}
.bubble-text {
	font-size: 24rpx;
	color: #8f7380;
	line-height: 1.5;
	font-weight: 500;
}

/* ============ 游玩数据 ============ */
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
.sec-icon-yellow {
	background: #fff1c9;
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

/* ============ 游戏卡片 ============ */
.game-grid {
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
}
.game-card {
	width: calc((100% - 18rpx) / 2);
	background: #ffffff;
	border-radius: 32rpx;
	overflow: hidden;
	margin-bottom: 18rpx;
	border: 2rpx solid #ffe9ee;
	box-shadow: 0 10rpx 26rpx rgba(255, 160, 180, 0.13);
	display: flex;
	flex-direction: column;
}
.card-cover {
	position: relative;
	height: 176rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	overflow: hidden;
}
.card-tag {
	position: absolute;
	top: 16rpx;
	left: 16rpx;
	font-size: 19rpx;
	font-weight: 700;
	color: #b4657d;
	background: rgba(255, 255, 255, 0.88);
	padding: 5rpx 14rpx;
	border-radius: 999rpx;
	z-index: 2;
}
.card-emoji {
	font-size: 84rpx;
	line-height: 1;
	position: relative;
	z-index: 2;
	transform: rotate(-6deg);
	text-shadow: 0 8rpx 14rpx rgba(180, 120, 140, 0.18);
}
.card-shine {
	position: absolute;
	width: 200rpx;
	height: 200rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.45);
	top: -90rpx;
	right: -70rpx;
}
.card-body {
	padding: 18rpx 18rpx 20rpx;
	display: flex;
	flex-direction: column;
	flex: 1;
}
.card-title {
	font-size: 30rpx;
	font-weight: 900;
	color: #4a3b45;
	line-height: 1.3;
}
.card-desc {
	font-size: 21rpx;
	color: #9b8791;
	line-height: 1.45;
	margin-top: 8rpx;
	flex: 1;
}
.card-foot {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 16rpx;
}
.card-best {
	display: flex;
	flex-direction: column;
	flex: 1;
	min-width: 0;
}
.best-label {
	font-size: 18rpx;
	color: #c0aeb7;
}
.best-val {
	font-size: 23rpx;
	font-weight: 800;
	color: #ff7a9a;
	margin-top: 2rpx;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}
.card-play {
	background: linear-gradient(135deg, #ff9ab3 0%, #ff7a9a 100%);
	color: #ffffff;
	font-size: 22rpx;
	font-weight: 800;
	padding: 10rpx 24rpx;
	border-radius: 999rpx;
	box-shadow: 0 6rpx 14rpx rgba(255, 122, 154, 0.3);
	flex-shrink: 0;
	margin-left: 8rpx;
}
.game-card:active {
	transform: scale(0.97);
}

/* ============ 副驾须知 ============ */
.tips-card {
	background: #ffffff;
	border-radius: 32rpx;
	border: 2rpx solid #ffe9ee;
	box-shadow: 0 10rpx 26rpx rgba(255, 160, 180, 0.12);
	padding: 8rpx 24rpx;
}
.tip {
	display: flex;
	align-items: flex-start;
	padding: 20rpx 0;
	border-bottom: 2rpx dashed #ffe9ee;
}
.tip:last-child {
	border-bottom: none;
}
.tip-emoji {
	font-size: 40rpx;
	line-height: 1.2;
	margin-right: 16rpx;
	flex-shrink: 0;
}
.tip-content {
	display: flex;
	flex-direction: column;
	flex: 1;
}
.tip-title {
	font-size: 27rpx;
	font-weight: 800;
	color: #4a3b45;
}
.tip-text {
	font-size: 22rpx;
	color: #9b8791;
	line-height: 1.5;
	margin-top: 4rpx;
}
.foot-note {
	margin: 32rpx 40rpx 0;
	text-align: center;
	font-size: 21rpx;
	color: #b7a3ad;
	line-height: 1.6;
}
</style>
