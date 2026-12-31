<template>
	<view class="flip-page">
		<!-- 顶部信息 -->
		<view class="top-card">
			<view class="hud">
				<view class="hud-item">
					<text class="hud-label">⏱ 用时</text>
					<text class="hud-val">{{ timeText }}</text>
				</view>
				<view class="hud-item">
					<text class="hud-label">🔁 步数</text>
					<text class="hud-val">{{ moves }}</text>
				</view>
				<view class="hud-item">
					<text class="hud-label">🏆 最佳</text>
					<text class="hud-val">{{ bestText }}</text>
				</view>
			</view>
			<view class="progress-row">
				<text class="progress-text">已配对 {{ matchedPairs }} / {{ totalPairs }} 对</text>
				<view class="progress-bar">
					<view class="progress-fill" :style="{ width: progressPercent + '%' }"></view>
				</view>
			</view>
		</view>

		<view class="tip-bubble">
			<text>🧠 记住卡片的位置，翻开两张一样的就能配对成功！</text>
		</view>

		<!-- 卡片棋盘 -->
		<view class="board">
			<view
				class="card"
				v-for="(card, idx) in cards"
				:key="card.id"
				:class="{ 'is-flipped': card.flipped || card.matched, 'is-matched': card.matched }"
				@tap="flipCard(idx)"
			>
				<view class="card-inner">
					<view class="face face-front">
						<text class="front-mark">?</text>
						<text class="front-dot">🎀</text>
					</view>
					<view class="face face-back">
						<text class="back-emoji">{{ card.emoji }}</text>
					</view>
				</view>
			</view>
		</view>

		<view class="bottom-bar">
			<view class="btn btn-ghost" @tap="restart">
				<text>🔄 重新洗牌</text>
			</view>
			<view class="btn btn-primary" @tap="goLobby">
				<text>🏠 回游戏厅</text>
			</view>
		</view>

		<!-- 胜利弹层 -->
		<view class="mask" v-if="showWin">
			<view class="win-card">
				<text class="win-emoji">🎉</text>
				<text class="win-title">{{ winTitle }}</text>
				<text class="win-sub">全部配对成功，副驾脑力满分！</text>
				<view class="star-row">
					<text v-for="n in 3" :key="n" class="star" :class="{ 'star-on': n <= stars }">★</text>
				</view>
				<view class="win-stats">
					<view class="win-stat">
						<text class="ws-val">{{ finalSeconds }} 秒</text>
						<text class="ws-label">用时</text>
					</view>
					<view class="win-stat">
						<text class="ws-val">{{ moves }} 步</text>
						<text class="ws-label">步数</text>
					</view>
					<view class="win-stat">
						<text class="ws-val">{{ bestText }}</text>
						<text class="ws-label">最佳</text>
					</view>
				</view>
				<text class="win-humor">{{ winHumor }}</text>
				<view class="win-btns">
					<view class="btn btn-ghost" @tap="goLobby">
						<text>回游戏厅</text>
					</view>
					<view class="btn btn-primary" @tap="restart">
						<text>再来一局</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { recordPlay } from '../../../utils/gameStats.js';

	const EMOJIS = ['🐱', '🐶', '🐰', '🍓', '🍑', '🧋', '⭐', '🌈'];
	const BEST_KEY = 'game_best_flip_v1';

	export default {
		data() {
			return {
				cards: [],
				firstIndex: -1,
				locked: false,
				moves: 0,
				matchedPairs: 0,
				seconds: 0,
				bestSeconds: 0,
				showWin: false,
				stars: 0,
				finalSeconds: 0,
				winTitle: '',
				winHumor: '',
				timerId: null,
				flipTimer: null,
				started: false,
				startedAt: 0
			};
		},
		computed: {
			totalPairs() {
				return this.cards.length ? this.cards.length / 2 : EMOJIS.length;
			},
			progressPercent() {
				if (!this.cards.length) return 0;
				return Math.round((this.matchedPairs / this.totalPairs) * 100);
			},
			timeText() {
				return this.formatTime(this.seconds);
			},
			bestText() {
				return this.bestSeconds > 0 ? this.bestSeconds + ' 秒' : '--';
			}
		},
		onLoad() {
			try {
				const saved = Number(uni.getStorageSync(BEST_KEY) || 0);
				if (saved > 0) this.bestSeconds = saved;
			} catch (e) {}
			this.initGame();
		},
		onUnload() {
			this.clearTimers();
		},
		methods: {
			formatTime(sec) {
				const s = Math.max(0, Number(sec) || 0);
				const m = Math.floor(s / 60);
				const r = s % 60;
				return (m < 10 ? '0' + m : '' + m) + ':' + (r < 10 ? '0' + r : '' + r);
			},
			clearTimers() {
				if (this.timerId) {
					clearInterval(this.timerId);
					this.timerId = null;
				}
				if (this.flipTimer) {
					clearTimeout(this.flipTimer);
					this.flipTimer = null;
				}
			},
			initGame() {
				this.clearTimers();
				const deck = [];
				for (let i = 0; i < EMOJIS.length; i++) {
					deck.push({ id: 'a' + i, emoji: EMOJIS[i], flipped: false, matched: false });
					deck.push({ id: 'b' + i, emoji: EMOJIS[i], flipped: false, matched: false });
				}
				for (let i = deck.length - 1; i > 0; i--) {
					const j = Math.floor(Math.random() * (i + 1));
					const tmp = deck[i];
					deck[i] = deck[j];
					deck[j] = tmp;
				}
				this.cards = deck;
				this.firstIndex = -1;
				this.locked = false;
				this.moves = 0;
				this.matchedPairs = 0;
				this.seconds = 0;
				this.started = false;
				this.startedAt = 0;
				this.showWin = false;
				this.stars = 0;
				this.finalSeconds = 0;
				this.winTitle = '';
				this.winHumor = '';
			},
			restart() {
				this.initGame();
			},
			startTimer() {
				if (this.started) return;
				this.started = true;
				this.startedAt = Date.now();
				this.timerId = setInterval(() => {
					this.seconds = Math.floor((Date.now() - this.startedAt) / 1000);
				}, 250);
			},
			flipCard(idx) {
				if (this.locked || this.showWin) return;
				const card = this.cards[idx];
				if (!card || card.flipped || card.matched) return;
				if (!this.started) this.startTimer();
				card.flipped = true;

				if (this.firstIndex === -1) {
					this.firstIndex = idx;
					return;
				}
				if (this.firstIndex === idx) return;

				const firstIdx = this.firstIndex;
				const first = this.cards[firstIdx];
				this.firstIndex = -1;
				this.moves += 1;

				if (first && first.emoji === card.emoji) {
					first.matched = true;
					card.matched = true;
					this.matchedPairs += 1;
					if (this.matchedPairs === this.totalPairs) {
						this.finishGame();
					}
					return;
				}

				this.locked = true;
				this.flipTimer = setTimeout(() => {
					const a = this.cards[firstIdx];
					const b = this.cards[idx];
					if (a && !a.matched) a.flipped = false;
					if (b && !b.matched) b.flipped = false;
					this.locked = false;
					this.flipTimer = null;
				}, 760);
			},
			finishGame() {
				this.clearTimers();
				const sec = Math.max(1, Math.round((Date.now() - this.startedAt) / 1000));
				this.finalSeconds = sec;
				this.seconds = sec;

				let stars = 1;
				if (sec <= 75) stars = 2;
				if (sec <= 50 && this.moves <= 24) stars = 3;
				this.stars = stars;

				if (stars === 3) {
					this.winTitle = '副驾记忆大师';
					this.winHumor = '这记忆力，司机走错路你都能当场背出导航！';
				} else if (stars === 2) {
					this.winTitle = '脑容量在线';
					this.winHumor = '不错不错，再快一点就能去服务区摆摊表演了～';
				} else {
					this.winTitle = '完成就是胜利';
					this.winHumor = '慢慢来，反正离目的地还有好几个服务区呢。';
				}

				if (!this.bestSeconds || sec < this.bestSeconds) {
					this.bestSeconds = sec;
					try {
						uni.setStorageSync(BEST_KEY, sec);
					} catch (e) {}
				}
				recordPlay();
				this.showWin = true;
			},
			goLobby() {
				const pages = getCurrentPages();
				if (pages.length > 1) {
					uni.navigateBack();
				} else {
					uni.switchTab({ url: '/pages/tabbar/game/index' });
				}
			}
		}
	};
</script>

<style scoped>
.flip-page {
	min-height: 100vh;
	background: linear-gradient(180deg, #fff6ec 0%, #fff0f3 28%, #eef8ff 62%, #fffaf0 100%);
	padding: 24rpx 0 50rpx;
	font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
	color: #4a3b45;
	box-sizing: border-box;
}

/* 顶部数据 */
.top-card {
	margin: 0 24rpx;
	background: #ffffff;
	border-radius: 32rpx;
	border: 2rpx solid #ffe9ee;
	box-shadow: 0 10rpx 26rpx rgba(255, 160, 180, 0.13);
	padding: 22rpx 24rpx 20rpx;
}
.hud {
	display: flex;
	align-items: center;
}
.hud-item {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
}
.hud-label {
	font-size: 21rpx;
	color: #b09aa5;
}
.hud-val {
	font-size: 36rpx;
	font-weight: 900;
	color: #ff7a9a;
	margin-top: 4rpx;
	line-height: 1.2;
}
.progress-row {
	margin-top: 18rpx;
	display: flex;
	align-items: center;
}
.progress-text {
	font-size: 21rpx;
	font-weight: 700;
	color: #9b8791;
	margin-right: 16rpx;
	white-space: nowrap;
}
.progress-bar {
	flex: 1;
	height: 16rpx;
	border-radius: 999rpx;
	background: #ffeef3;
	overflow: hidden;
}
.progress-fill {
	height: 100%;
	border-radius: 999rpx;
	background: linear-gradient(90deg, #ffb3c9 0%, #ff7a9a 100%);
	transition: width 0.25s ease;
}

.tip-bubble {
	margin: 20rpx 28rpx 0;
	background: rgba(255, 255, 255, 0.8);
	border: 2rpx dashed #ffcddd;
	border-radius: 24rpx;
	padding: 14rpx 22rpx;
	font-size: 22rpx;
	color: #9a7d89;
	font-weight: 600;
	line-height: 1.5;
}

/* 棋盘 */
.board {
	margin: 20rpx 24rpx 0;
	padding: 22rpx;
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
	background: rgba(255, 255, 255, 0.78);
	border-radius: 36rpx;
	border: 2rpx solid #ffe9ee;
	box-shadow: 0 14rpx 30rpx rgba(255, 160, 180, 0.14);
}
.card {
	width: calc((100% - 48rpx) / 4);
	height: 150rpx;
	margin-bottom: 16rpx;
	perspective: 600px;
	box-sizing: border-box;
}
.card-inner {
	position: relative;
	width: 100%;
	height: 100%;
	transform-style: preserve-3d;
	transition: transform 0.45s cubic-bezier(0.2, 0.8, 0.3, 1.2);
}
.card.is-flipped .card-inner {
	transform: rotateY(180deg);
}
.card.is-matched .card-inner {
	animation: matchPop 0.4s ease;
}
@keyframes matchPop {
	0% { transform: rotateY(180deg) scale(1); }
	50% { transform: rotateY(180deg) scale(1.1); }
	100% { transform: rotateY(180deg) scale(1); }
}
.face {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	border-radius: 24rpx;
	backface-visibility: hidden;
	-webkit-backface-visibility: hidden;
	display: flex;
	align-items: center;
	justify-content: center;
	overflow: hidden;
	box-sizing: border-box;
}
.face-front {
	background: linear-gradient(140deg, #ffb1c9 0%, #ff86a8 100%);
	border: 4rpx solid #ffffff;
	box-shadow: 0 8rpx 16rpx rgba(255, 122, 154, 0.28);
}
.front-mark {
	font-size: 62rpx;
	font-weight: 900;
	color: #ffffff;
	text-shadow: 0 4rpx 8rpx rgba(200, 80, 110, 0.25);
}
.front-dot {
	position: absolute;
	top: 8rpx;
	right: 12rpx;
	font-size: 24rpx;
	opacity: 0.9;
}
.face-back {
	background: #fffdfb;
	border: 4rpx solid #ffe0ea;
	box-shadow: 0 8rpx 16rpx rgba(255, 160, 180, 0.16);
	transform: rotateY(180deg);
}
.back-emoji {
	font-size: 74rpx;
	line-height: 1;
}
.card.is-matched .face-back {
	background: #fff8e8;
	border-color: #ffe1a1;
}

/* 底部按钮 */
.bottom-bar {
	display: flex;
	justify-content: space-between;
	margin: 26rpx 24rpx 0;
}
.btn {
	flex: 1;
	height: 88rpx;
	border-radius: 999rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 28rpx;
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
	margin-right: 16rpx;
	box-shadow: 0 6rpx 14rpx rgba(255, 170, 190, 0.15);
}
.btn-primary {
	background: linear-gradient(135deg, #ff9ab3 0%, #ff7a9a 100%);
	color: #ffffff;
	box-shadow: 0 8rpx 18rpx rgba(255, 122, 154, 0.32);
}

/* 胜利弹层 */
.mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(74, 59, 69, 0.55);
	z-index: 99;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 0 48rpx;
}
.win-card {
	width: 100%;
	background: linear-gradient(180deg, #fff8f3 0%, #ffffff 42%);
	border-radius: 44rpx;
	border: 4rpx solid #ffe4ec;
	padding: 40rpx 32rpx 34rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	box-shadow: 0 24rpx 60rpx rgba(120, 70, 90, 0.25);
}
.win-emoji {
	font-size: 92rpx;
	line-height: 1;
}
.win-title {
	font-size: 44rpx;
	font-weight: 900;
	color: #4a3b45;
	margin-top: 14rpx;
}
.win-sub {
	font-size: 24rpx;
	color: #a7949e;
	margin-top: 8rpx;
}
.star-row {
	display: flex;
	margin-top: 16rpx;
}
.star {
	font-size: 54rpx;
	color: #f1e3e8;
	margin: 0 8rpx;
}
.star-on {
	color: #ffc247;
	text-shadow: 0 4rpx 10rpx rgba(255, 180, 60, 0.35);
}
.win-stats {
	width: 100%;
	display: flex;
	margin-top: 24rpx;
	background: #fff7f9;
	border-radius: 28rpx;
	padding: 20rpx 0;
	border: 2rpx solid #ffe9ee;
}
.win-stat {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
}
.ws-val {
	font-size: 30rpx;
	font-weight: 900;
	color: #ff7a9a;
}
.ws-label {
	font-size: 20rpx;
	color: #b09aa5;
	margin-top: 4rpx;
}
.win-humor {
	font-size: 23rpx;
	color: #9b8791;
	line-height: 1.5;
	text-align: center;
	margin-top: 20rpx;
}
.win-btns {
	width: 100%;
	display: flex;
	margin-top: 26rpx;
}
</style>
