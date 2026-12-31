<template>
	<view class="re-page">
		<!-- 顶部数据 -->
		<view class="top-card">
			<view class="hud">
				<view class="hud-item">
					<text class="hud-label">🎯 轮次</text>
					<text class="hud-val">{{ doneCount }} / 5</text>
				</view>
				<view class="hud-item">
					<text class="hud-label">🏆 最快</text>
					<text class="hud-val">{{ bestText }}</text>
				</view>
				<view class="hud-item">
					<text class="hud-label">🚫 抢跑</text>
					<text class="hud-val">{{ falseStarts }}</text>
				</view>
			</view>
		</view>

		<view class="tip-bubble">
			<text>🚦 红灯亮时千万别点，绿灯一亮立刻按下大按钮，共 5 轮！</text>
		</view>

		<!-- 3D 红绿灯 -->
		<view class="light-scene">
			<view class="light-box">
				<view class="light red" :class="{ on: lightOn === 'red' }">
					<view class="light-shine"></view>
				</view>
				<view class="light yellow" :class="{ on: lightOn === 'yellow' }">
					<view class="light-shine"></view>
				</view>
				<view class="light green" :class="{ on: lightOn === 'green' }">
					<view class="light-shine"></view>
				</view>
			</view>
			<view class="light-shadow"></view>
		</view>

		<!-- 状态提示 -->
		<view class="status-bar" :class="'status-' + phase">
			<text class="status-text">{{ statusText }}</text>
		</view>

		<!-- 大按钮 -->
		<view class="tap-btn" :class="'tap-' + phase" @tap="onTap">
			<text class="tap-main">{{ btnText }}</text>
			<text class="tap-sub">{{ btnSub }}</text>
		</view>

		<!-- 反应记录 -->
		<view class="rounds-card">
			<view class="rounds-head">
				<text class="rounds-title">📋 反应记录</text>
				<text class="rounds-sub">5 轮取平均成绩</text>
			</view>
			<view class="rounds-list">
				<view
					class="round-chip"
					v-for="n in 5"
					:key="n"
					:class="{ 'chip-done': results[n - 1], 'chip-current': phase !== 'idle' && phase !== 'done' && results.length === n - 1 }"
				>
					<text class="chip-index">{{ n }}</text>
					<text class="chip-val">{{ results[n - 1] ? results[n - 1] + 'ms' : '--' }}</text>
				</view>
			</view>
		</view>

		<view class="bottom-bar">
			<view class="btn btn-ghost" @tap="goLobby">
				<text>🏠 回游戏厅</text>
			</view>
			<view class="btn btn-primary" @tap="startGame">
				<text>{{ phase === 'idle' ? '🚦 开始挑战' : '🔄 重新开始' }}</text>
			</view>
		</view>

		<!-- 结算弹层 -->
		<view class="mask" v-if="phase === 'done'">
			<view class="result-card">
				<text class="result-emoji">{{ rating.emoji }}</text>
				<text class="result-title">{{ rating.title }}</text>
				<text class="result-humor">{{ rating.humor }}</text>
				<view class="result-stats">
					<view class="rs-item">
						<text class="rs-val">{{ avgMs }}ms</text>
						<text class="rs-label">平均反应</text>
					</view>
					<view class="rs-item">
						<text class="rs-val">{{ fastest }}ms</text>
						<text class="rs-label">最快一轮</text>
					</view>
					<view class="rs-item">
						<text class="rs-val">{{ falseStarts }}</text>
						<text class="rs-label">抢跑次数</text>
					</view>
				</view>
				<view class="result-rounds">
					<text class="rr-chip" v-for="(r, i) in results" :key="i">{{ r }}ms</text>
				</view>
				<view class="result-btns">
					<view class="btn btn-ghost" @tap="goLobby">
						<text>回游戏厅</text>
					</view>
					<view class="btn btn-primary" @tap="startGame">
						<text>再来一次</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { recordPlay } from '../../../utils/gameStats.js';

	const TOTAL_ROUNDS = 5;
	const BEST_KEY = 'game_best_reaction_v1';

	export default {
		data() {
			return {
				phase: 'idle',
				results: [],
				round: 1,
				falseStarts: 0,
				bestMs: 0,
				lastMs: 0,
				avgMs: 0,
				fastest: 0,
				rating: { emoji: '🚦', title: '', humor: '' },
				goTimer: null,
				nextTimer: null,
				goAt: 0
			};
		},
		computed: {
			doneCount() {
				return this.results.length;
			},
			bestText() {
				return this.bestMs > 0 ? this.bestMs + ' ms' : '--';
			},
			lightOn() {
				if (this.phase === 'wait' || this.phase === 'early') return 'red';
				if (this.phase === 'go') return 'green';
				if (this.phase === 'between') return 'yellow';
				return '';
			},
			statusText() {
				if (this.phase === 'idle') return '准备好挑战你的副驾反应力了吗？';
				if (this.phase === 'wait') return '🔴 红灯亮着…先别点，等它变绿！';
				if (this.phase === 'go') return '🟢 就是现在！快按下面的大按钮！';
				if (this.phase === 'early') return '🚫 抢跑啦！红灯停绿灯行，这轮重来～';
				if (this.phase === 'between') {
					if (this.results.length >= TOTAL_ROUNDS) return '⚡ 本轮 ' + this.lastMs + ' ms，马上出结果…';
					return '⚡ 本轮 ' + this.lastMs + ' ms，准备下一轮！';
				}
				return '🎉 挑战完成！';
			},
			btnText() {
				if (this.phase === 'idle') return '点击开始挑战';
				if (this.phase === 'wait') return '等绿灯…别急！';
				if (this.phase === 'go') return '就是现在！点！';
				if (this.phase === 'early') return '手快手慢啦';
				if (this.phase === 'between') return '下一轮准备…';
				return '看成绩 / 再来一局';
			},
			btnSub() {
				if (this.phase === 'idle') return '共 5 轮 · 测平均反应速度';
				if (this.phase === 'wait') return '红灯亮着，忍住别点';
				if (this.phase === 'go') return '越快越好';
				if (this.phase === 'early') return '稍等，马上重新亮红灯';
				if (this.phase === 'between') return '眨眨眼睛放松一下';
				return '挑战已完成';
			}
		},
		onLoad() {
			try {
				const saved = Number(uni.getStorageSync(BEST_KEY) || 0);
				if (saved > 0) this.bestMs = saved;
			} catch (e) {}
		},
		onUnload() {
			this.clearTimers();
		},
		methods: {
			clearTimers() {
				if (this.goTimer) {
					clearTimeout(this.goTimer);
					this.goTimer = null;
				}
				if (this.nextTimer) {
					clearTimeout(this.nextTimer);
					this.nextTimer = null;
				}
			},
			startGame() {
				this.clearTimers();
				this.results = [];
				this.falseStarts = 0;
				this.lastMs = 0;
				this.avgMs = 0;
				this.fastest = 0;
				this.round = 1;
				this.beginRound();
			},
			beginRound() {
				this.clearTimers();
				this.phase = 'wait';
				this.lastMs = 0;
				const delay = 1200 + Math.floor(Math.random() * 2200);
				this.goTimer = setTimeout(() => {
					if (this.phase !== 'wait') return;
					this.goAt = Date.now();
					this.phase = 'go';
					this.goTimer = null;
				}, delay);
			},
			onTap() {
				if (this.phase === 'idle') {
					this.startGame();
					return;
				}
				if (this.phase === 'done' || this.phase === 'between' || this.phase === 'early') return;
				if (this.phase === 'wait') {
					this.clearTimers();
					this.falseStarts += 1;
					this.phase = 'early';
					this.nextTimer = setTimeout(() => {
						if (this.phase === 'early') this.beginRound();
					}, 1000);
					return;
				}
				if (this.phase === 'go') {
					const ms = Math.max(1, Date.now() - this.goAt);
					this.lastMs = ms;
					this.results.push(ms);
					if (!this.bestMs || ms < this.bestMs) {
						this.bestMs = ms;
						try {
							uni.setStorageSync(BEST_KEY, ms);
						} catch (e) {}
					}
					this.phase = 'between';
					this.nextTimer = setTimeout(() => {
						if (this.results.length >= TOTAL_ROUNDS) {
							this.finishGame();
						} else {
							this.round += 1;
							this.beginRound();
						}
					}, 950);
				}
			},
			finishGame() {
				this.clearTimers();
				this.phase = 'done';
				let total = 0;
				let fastest = this.results[0] || 0;
				for (let i = 0; i < this.results.length; i++) {
					total += this.results[i];
					if (this.results[i] < fastest) fastest = this.results[i];
				}
				this.fastest = fastest;
				this.avgMs = this.results.length ? Math.round(total / this.results.length) : 0;

				const avg = this.avgMs;
				if (avg <= 220) {
					this.rating = { emoji: '🏎️', title: '秋名山副驾', humor: '这反应速度，司机变道都得先问你同不同意！' };
				} else if (avg <= 300) {
					this.rating = { emoji: '⚡', title: '人形闪电', humor: '绿灯还没反应过来，你的手指已经到了。' };
				} else if (avg <= 400) {
					this.rating = { emoji: '😎', title: '稳中带快', humor: '副驾界的中流砥柱，靠谱！' };
				} else if (avg <= 550) {
					this.rating = { emoji: '🐢', title: '佛系副驾', humor: '不急不急，安全到达比啥都强。' };
				} else {
					this.rating = { emoji: '🦥', title: '树懒本懒', humor: '没关系，至少你按得很认真。' };
				}
				recordPlay();
			},
			goLobby() {
				this.clearTimers();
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
.re-page {
	min-height: 100vh;
	background: linear-gradient(180deg, #f0f6ff 0%, #fff6ec 26%, #fff0f3 62%, #fffaf0 100%);
	padding: 24rpx 0 46rpx;
	font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
	color: #4a3b45;
	box-sizing: border-box;
}

/* 顶部数据 */
.top-card {
	margin: 0 24rpx;
	background: #ffffff;
	border-radius: 32rpx;
	border: 2rpx solid #e6e9ff;
	box-shadow: 0 10rpx 26rpx rgba(150, 160, 240, 0.14);
	padding: 20rpx 18rpx;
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
	color: #a4a0bd;
}
.hud-val {
	font-size: 34rpx;
	font-weight: 900;
	color: #7a7ae0;
	margin-top: 4rpx;
	line-height: 1.2;
}

.tip-bubble {
	margin: 18rpx 28rpx 0;
	background: rgba(255, 255, 255, 0.84);
	border: 2rpx dashed #d6dcff;
	border-radius: 24rpx;
	padding: 12rpx 22rpx;
	font-size: 22rpx;
	color: #8d87ab;
	font-weight: 600;
	line-height: 1.5;
}

/* 3D 红绿灯 */
.light-scene {
	margin: 16rpx auto 0;
	width: 220rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	perspective: 700px;
}
.light-box {
	width: 160rpx;
	padding: 16rpx 0 12rpx;
	border-radius: 44rpx;
	background: linear-gradient(145deg, #63525a 0%, #40333a 100%);
	border: 4rpx solid #84707a;
	display: flex;
	flex-direction: column;
	align-items: center;
	transform: rotateY(-12deg) rotateX(4deg);
	box-shadow: 0 12rpx 0 #2f252a, 0 24rpx 34rpx rgba(90, 70, 85, 0.35), inset 0 4rpx 8rpx rgba(255, 255, 255, 0.18);
}
.light {
	position: relative;
	width: 88rpx;
	height: 88rpx;
	border-radius: 50%;
	margin: 6rpx 0;
	background: #4d3e45;
	border: 5rpx solid #2f252a;
	box-sizing: border-box;
	box-shadow: inset 0 8rpx 14rpx rgba(0, 0, 0, 0.45);
	display: flex;
	align-items: center;
	justify-content: center;
	transition: background 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
}
.light-shine {
	width: 28rpx;
	height: 28rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.3);
	position: absolute;
	top: 12rpx;
	left: 15rpx;
}
.light.red.on {
	background: radial-gradient(circle at 36% 30%, #ffb3b3 0%, #ff6060 62%, #e03a3a 100%);
	border-color: #ff9c9c;
	box-shadow: 0 0 34rpx rgba(255, 96, 96, 0.85), 0 0 70rpx rgba(255, 96, 96, 0.4), inset 0 6rpx 12rpx rgba(255, 255, 255, 0.35);
}
.light.yellow.on {
	background: radial-gradient(circle at 36% 30%, #fff0b3 0%, #ffd166 62%, #f0a81c 100%);
	border-color: #ffe09a;
	box-shadow: 0 0 34rpx rgba(255, 209, 102, 0.85), 0 0 70rpx rgba(255, 209, 102, 0.4), inset 0 6rpx 12rpx rgba(255, 255, 255, 0.35);
}
.light.green.on {
	background: radial-gradient(circle at 36% 30%, #baffdc 0%, #62e3a8 62%, #2bb77d 100%);
	border-color: #9af5cd;
	box-shadow: 0 0 34rpx rgba(98, 227, 168, 0.9), 0 0 70rpx rgba(98, 227, 168, 0.45), inset 0 6rpx 12rpx rgba(255, 255, 255, 0.35);
}
.light-shadow {
	width: 120rpx;
	height: 16rpx;
	border-radius: 50%;
	background: rgba(100, 80, 95, 0.18);
	margin-top: 14rpx;
}

/* 状态提示 */
.status-bar {
	margin: 10rpx 32rpx 0;
	height: 58rpx;
	border-radius: 999rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: rgba(255, 255, 255, 0.85);
	border: 2rpx solid #ece8ff;
	box-sizing: border-box;
}
.status-text {
	font-size: 22rpx;
	font-weight: 700;
	color: #8d87ab;
}
.status-go {
	background: #e8fbf2;
	border-color: #b9f0d6;
}
.status-go .status-text {
	color: #2f9a70;
}
.status-early {
	background: #fff0f0;
	border-color: #ffcccc;
}
.status-early .status-text {
	color: #d16565;
}

/* 大按钮 */
.tap-btn {
	margin: 14rpx 40rpx 0;
	height: 132rpx;
	border-radius: 42rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
	transition: background 0.15s ease, transform 0.1s ease;
}
.tap-btn:active {
	transform: scale(0.97);
}
.tap-main {
	font-size: 36rpx;
	font-weight: 900;
	line-height: 1.2;
}
.tap-sub {
	font-size: 21rpx;
	margin-top: 6rpx;
	opacity: 0.88;
	font-weight: 600;
}
.tap-idle {
	background: linear-gradient(135deg, #ff9ab3 0%, #ff7a9a 100%);
	color: #ffffff;
	box-shadow: 0 12rpx 26rpx rgba(255, 122, 154, 0.35);
}
.tap-wait {
	background: #ffffff;
	color: #b4657d;
	border: 3rpx solid #ffd6e3;
	box-shadow: 0 8rpx 20rpx rgba(255, 170, 190, 0.18);
}
.tap-go {
	background: linear-gradient(135deg, #6fe3ad 0%, #2fbf84 100%);
	color: #ffffff;
	box-shadow: 0 12rpx 26rpx rgba(47, 191, 132, 0.4);
	animation: goPulse 0.75s ease-in-out infinite;
}
@keyframes goPulse {
	0%, 100% { transform: scale(1); }
	50% { transform: scale(1.03); }
}
.tap-early {
	background: #ffe9e9;
	color: #d16565;
	border: 3rpx solid #ffc9c9;
}
.tap-between {
	background: #fff3d4;
	color: #a07a2e;
	border: 3rpx solid #ffe3a3;
}
.tap-done {
	background: #f2edf4;
	color: #9b8a95;
}

/* 反应记录 */
.rounds-card {
	margin: 18rpx 24rpx 0;
	background: #ffffff;
	border-radius: 30rpx;
	border: 2rpx solid #e6e9ff;
	box-shadow: 0 10rpx 24rpx rgba(150, 160, 240, 0.12);
	padding: 16rpx 18rpx 18rpx;
}
.rounds-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 10rpx;
	padding: 0 4rpx;
}
.rounds-title {
	font-size: 25rpx;
	font-weight: 900;
	color: #4a3b45;
}
.rounds-sub {
	font-size: 20rpx;
	color: #a4a0bd;
}
.rounds-list {
	display: flex;
	justify-content: space-between;
}
.round-chip {
	flex: 1;
	margin: 0 5rpx;
	background: #f7f7ff;
	border-radius: 20rpx;
	padding: 10rpx 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	border: 2rpx solid #ecebff;
	box-sizing: border-box;
}
.round-chip:first-child {
	margin-left: 0;
}
.round-chip:last-child {
	margin-right: 0;
}
.chip-index {
	width: 32rpx;
	height: 32rpx;
	border-radius: 50%;
	background: #e8e6ff;
	color: #7a7ae0;
	font-size: 19rpx;
	font-weight: 800;
	display: flex;
	align-items: center;
	justify-content: center;
}
.chip-val {
	font-size: 21rpx;
	font-weight: 800;
	color: #9b95b8;
	margin-top: 6rpx;
}
.chip-done {
	background: #effbf5;
	border-color: #c8f0dd;
}
.chip-done .chip-index {
	background: #b9efd6;
	color: #2f9a70;
}
.chip-done .chip-val {
	color: #2f9a70;
}
.chip-current {
	border: 2rpx dashed #ffb3c9;
	background: #fff7fa;
}

/* 底部按钮 */
.bottom-bar {
	margin: 18rpx 24rpx 0;
	display: flex;
	justify-content: space-between;
}
.btn {
	flex: 1;
	height: 80rpx;
	border-radius: 999rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 27rpx;
	font-weight: 800;
	box-sizing: border-box;
}
.btn:active {
	transform: scale(0.97);
}
.btn-ghost {
	background: #ffffff;
	color: #7a7ae0;
	border: 3rpx solid #d6dcff;
	margin-right: 16rpx;
	box-shadow: 0 6rpx 14rpx rgba(150, 160, 240, 0.15);
}
.btn-primary {
	background: linear-gradient(135deg, #ff9ab3 0%, #ff7a9a 100%);
	color: #ffffff;
	box-shadow: 0 8rpx 18rpx rgba(255, 122, 154, 0.32);
}

/* 结算弹层 */
.mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(65, 58, 80, 0.55);
	z-index: 99;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 0 48rpx;
}
.result-card {
	width: 100%;
	background: linear-gradient(180deg, #f7f6ff 0%, #ffffff 42%);
	border-radius: 44rpx;
	border: 4rpx solid #e3e4ff;
	padding: 38rpx 30rpx 32rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	box-shadow: 0 24rpx 60rpx rgba(65, 58, 100, 0.28);
}
.result-emoji {
	font-size: 92rpx;
	line-height: 1;
}
.result-title {
	font-size: 44rpx;
	font-weight: 900;
	color: #4a3b45;
	margin-top: 12rpx;
}
.result-humor {
	font-size: 23rpx;
	color: #9892b3;
	line-height: 1.5;
	text-align: center;
	margin-top: 10rpx;
}
.result-stats {
	width: 100%;
	display: flex;
	margin-top: 22rpx;
	background: #f5f5ff;
	border-radius: 28rpx;
	padding: 20rpx 0;
	border: 2rpx solid #e6e9ff;
}
.rs-item {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
}
.rs-val {
	font-size: 32rpx;
	font-weight: 900;
	color: #7a7ae0;
}
.rs-label {
	font-size: 20rpx;
	color: #a4a0bd;
	margin-top: 4rpx;
}
.result-rounds {
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	margin-top: 16rpx;
}
.rr-chip {
	font-size: 20rpx;
	font-weight: 700;
	color: #2f9a70;
	background: #eaf9f2;
	border-radius: 999rpx;
	padding: 6rpx 14rpx;
	margin: 0 5rpx 8rpx;
}
.result-btns {
	width: 100%;
	display: flex;
	margin-top: 20rpx;
}
</style>
