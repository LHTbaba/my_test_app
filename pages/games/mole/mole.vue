<template>
	<view class="mole-page" :class="{ 'shake': bombShake }">
		<!-- 顶部数据 -->
		<view class="top-card">
			<view class="hud">
				<view class="hud-item">
					<text class="hud-label">⏱ 剩余</text>
					<text class="hud-val" :class="{ 'warn': timeLeft <= 5 && playing }">{{ timeLeft }}s</text>
				</view>
				<view class="hud-item">
					<text class="hud-label">✨ 得分</text>
					<text class="hud-val">{{ score }}</text>
				</view>
				<view class="hud-item">
					<text class="hud-label">🔥 连击</text>
					<text class="hud-val">x{{ combo }}</text>
				</view>
				<view class="hud-item">
					<text class="hud-label">🏆 最佳</text>
					<text class="hud-val">{{ bestText }}</text>
				</view>
			</view>
			<view class="progress-bar">
				<view class="progress-fill" :style="{ width: timePercent + '%' }"></view>
			</view>
		</view>

		<view class="feedback-bar">
			<text class="feedback-text">{{ feedbackText }}</text>
		</view>

		<!-- 3D 透视地洞棋盘 -->
		<view class="stage-wrap">
			<view class="stage">
				<view class="deco deco-a">🌼</view>
				<view class="deco deco-b">🌱</view>
				<view class="deco deco-c">🍀</view>
				<view class="holes">
					<view
						class="hole"
						v-for="(m, idx) in moles"
						:key="idx"
						:class="{ 'is-up': m.state === 'up', 'is-hit': m.state === 'hit', 'is-gold': m.kind === 'gold' }"
						@tap="whack(idx)"
					>
						<view class="hole-dirt"></view>
						<view class="mole" v-if="m.state === 'up' || m.state === 'hit'">
							<text class="mole-crown" v-if="m.kind === 'gold' && m.state === 'up'">👑</text>
							<text class="mole-emoji">{{ m.state === 'hit' ? '💥' : (m.kind === 'bomb' ? '💣' : '🐹') }}</text>
						</view>
						<view class="hole-rim"></view>
					</view>
				</view>
			</view>

			<!-- 未开始引导 -->
			<view class="start-mask" v-if="!playing && !showResult">
				<view class="start-card">
					<text class="start-emoji">🔨</text>
					<text class="start-title">地鼠们已经就位</text>
					<text class="start-desc">30 秒内敲到更多地鼠！</text>
					<view class="rule-row">
						<text class="rule-chip">🐹 普通 +1 分</text>
						<text class="rule-chip">👑 金鼠 +3 分</text>
						<text class="rule-chip">💣 炸弹 -2 分</text>
					</view>
					<view class="start-btn" @tap="startGame">
						<text>开始敲地鼠 →</text>
					</view>
				</view>
			</view>
		</view>

		<view class="bottom-bar">
			<view class="btn btn-ghost" @tap="goLobby">
				<text>🏠 回游戏厅</text>
			</view>
			<view class="btn btn-primary" @tap="startGame">
				<text>{{ playing ? '🔄 重新开始' : '🔨 开始敲地鼠' }}</text>
			</view>
		</view>

		<!-- 结算弹层 -->
		<view class="mask" v-if="showResult">
			<view class="result-card">
				<text class="result-emoji">{{ resultEmoji }}</text>
				<text class="result-title">{{ resultTitle }}</text>
				<text class="result-humor">{{ resultHumor }}</text>
				<view class="result-stats">
					<view class="rs-item">
						<text class="rs-val">{{ score }}</text>
						<text class="rs-label">总得分</text>
					</view>
					<view class="rs-item">
						<text class="rs-val">x{{ maxCombo }}</text>
						<text class="rs-label">最高连击</text>
					</view>
					<view class="rs-item">
						<text class="rs-val">{{ hits }}</text>
						<text class="rs-label">命中数</text>
					</view>
					<view class="rs-item">
						<text class="rs-val">{{ bestText }}</text>
						<text class="rs-label">最佳</text>
					</view>
				</view>
				<view class="result-btns">
					<view class="btn btn-ghost" @tap="goLobby">
						<text>回游戏厅</text>
					</view>
					<view class="btn btn-primary" @tap="startGame">
						<text>再来一局</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { recordPlay } from '../../../utils/gameStats.js';

	const HOLE_COUNT = 9;
	const GAME_SECONDS = 30;
	const BEST_KEY = 'game_best_mole_v1';

	export default {
		data() {
			return {
				moles: [],
				playing: false,
				showResult: false,
				score: 0,
				combo: 0,
				maxCombo: 0,
				hits: 0,
				timeLeft: GAME_SECONDS,
				bestScore: 0,
				feedbackText: '👀 盯紧洞口，地鼠一探头就敲它！',
				bombShake: false,
				resultEmoji: '🔨',
				resultTitle: '',
				resultHumor: '',
				endAt: 0,
				tickTimer: null,
				spawnTimer: null,
				holeTimers: [null, null, null, null, null, null, null, null, null],
				extraTimers: [],
				shakeTimer: null
			};
		},
		computed: {
			timePercent() {
				return Math.max(0, Math.min(100, (this.timeLeft / GAME_SECONDS) * 100));
			},
			bestText() {
				return this.bestScore > 0 ? this.bestScore + ' 分' : '--';
			}
		},
		onLoad() {
			try {
				const saved = Number(uni.getStorageSync(BEST_KEY) || 0);
				if (saved > 0) this.bestScore = saved;
			} catch (e) {}
			this.resetMoles();
		},
		onUnload() {
			this.clearAllTimers();
		},
		methods: {
			resetMoles() {
				const arr = [];
				for (let i = 0; i < HOLE_COUNT; i++) {
					arr.push({ state: 'idle', kind: 'normal' });
				}
				this.moles = arr;
			},
			clearAllTimers() {
				if (this.tickTimer) {
					clearInterval(this.tickTimer);
					this.tickTimer = null;
				}
				if (this.spawnTimer) {
					clearTimeout(this.spawnTimer);
					this.spawnTimer = null;
				}
				for (let i = 0; i < this.holeTimers.length; i++) {
					if (this.holeTimers[i]) {
						clearTimeout(this.holeTimers[i]);
						this.holeTimers[i] = null;
					}
				}
				for (let j = 0; j < this.extraTimers.length; j++) {
					clearTimeout(this.extraTimers[j]);
				}
				this.extraTimers = [];
				if (this.shakeTimer) {
					clearTimeout(this.shakeTimer);
					this.shakeTimer = null;
				}
				this.bombShake = false;
			},
			startGame() {
				this.clearAllTimers();
				this.resetMoles();
				this.score = 0;
				this.combo = 0;
				this.maxCombo = 0;
				this.hits = 0;
				this.timeLeft = GAME_SECONDS;
				this.showResult = false;
				this.bombShake = false;
				this.feedbackText = '👀 盯紧洞口，地鼠一探头就敲它！';
				this.playing = true;
				this.endAt = Date.now() + GAME_SECONDS * 1000;
				this.tickTimer = setInterval(() => {
					const left = Math.max(0, Math.ceil((this.endAt - Date.now()) / 1000));
					if (left !== this.timeLeft) this.timeLeft = left;
					if (left <= 0) this.endGame();
				}, 200);
				this.scheduleSpawn();
			},
			scheduleSpawn() {
				if (!this.playing) return;
				const elapsed = GAME_SECONDS * 1000 - (this.endAt - Date.now());
				const interval = Math.max(440, 760 - (elapsed / (GAME_SECONDS * 1000)) * 300);
				this.spawnTimer = setTimeout(() => {
					this.spawnOne();
					this.scheduleSpawn();
				}, interval);
			},
			spawnOne() {
				if (!this.playing) return;
				const idle = [];
				for (let i = 0; i < this.moles.length; i++) {
					if (this.moles[i].state === 'idle') idle.push(i);
				}
				if (!idle.length) return;
				const idx = idle[Math.floor(Math.random() * idle.length)];
				const r = Math.random();
				let kind = 'normal';
				let upTime = 840;
				if (r < 0.12) {
					kind = 'bomb';
					upTime = 1000;
				} else if (r < 0.26) {
					kind = 'gold';
					upTime = 660;
				}
				if (this.holeTimers[idx]) {
					clearTimeout(this.holeTimers[idx]);
					this.holeTimers[idx] = null;
				}
				const m = this.moles[idx];
				m.state = 'up';
				m.kind = kind;
				this.holeTimers[idx] = setTimeout(() => {
					this.holeTimers[idx] = null;
					const cur = this.moles[idx];
					if (cur && cur.state === 'up') {
						cur.state = 'idle';
						cur.kind = 'normal';
					}
				}, upTime);
			},
			whack(idx) {
				if (!this.playing) return;
				const m = this.moles[idx];
				if (!m || m.state !== 'up') return;

				if (m.kind === 'bomb') {
					this.score = Math.max(0, this.score - 2);
					this.combo = 0;
					this.feedbackText = '💥 是炸弹！-2 分，手别抖～';
					this.bombShake = true;
					if (this.shakeTimer) clearTimeout(this.shakeTimer);
					this.shakeTimer = setTimeout(() => {
						this.bombShake = false;
						this.shakeTimer = null;
					}, 320);
				} else {
					const base = m.kind === 'gold' ? 3 : 1;
					this.score += base;
					this.hits += 1;
					this.combo += 1;
					if (this.combo > this.maxCombo) this.maxCombo = this.combo;
					if (m.kind === 'gold') {
						this.feedbackText = '👑 金地鼠！+3 分，血赚！';
					} else if (this.combo >= 3) {
						this.feedbackText = '🔥 连击 x' + this.combo + '，手感来了！';
					} else {
						this.feedbackText = '🐹 +1 分，敲得漂亮！';
					}
				}

				if (this.holeTimers[idx]) {
					clearTimeout(this.holeTimers[idx]);
					this.holeTimers[idx] = null;
				}
				m.state = 'hit';
				const hitTimer = setTimeout(() => {
					const cur = this.moles[idx];
					if (cur && cur.state === 'hit') {
						cur.state = 'idle';
						cur.kind = 'normal';
					}
				}, 160);
				this.extraTimers.push(hitTimer);
			},
			endGame() {
				if (!this.playing) return;
				this.playing = false;
				this.timeLeft = 0;
				this.clearAllTimers();
				this.resetMoles();
				this.feedbackText = '⏰ 时间到！来看看你的战绩～';

				if (this.score > this.bestScore) {
					this.bestScore = this.score;
					try {
						uni.setStorageSync(BEST_KEY, this.bestScore);
					} catch (e) {}
				}

				if (this.score >= 25) {
					this.resultEmoji = '🏆';
					this.resultTitle = '地鼠克星';
					this.resultHumor = '这手速，司机都想请你替他抢车位！';
				} else if (this.score >= 15) {
					this.resultEmoji = '🔨';
					this.resultTitle = '服务区锤王';
					this.resultHumor = '地鼠们已经集体写辞职信了。';
				} else if (this.score >= 8) {
					this.resultEmoji = '✨';
					this.resultTitle = '手感不错';
					this.resultHumor = '再练练，下一站服务区冠军就是你。';
				} else {
					this.resultEmoji = '🐹';
					this.resultTitle = '佛系敲敲';
					this.resultHumor = '地鼠表示：今天遇到个温柔的副驾。';
				}

				recordPlay();
				this.showResult = true;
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
.mole-page {
	min-height: 100vh;
	background: linear-gradient(180deg, #f1fbf5 0%, #fff6ec 28%, #eef8ff 65%, #fffaf0 100%);
	padding: 24rpx 0 50rpx;
	font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
	color: #4a3b45;
	box-sizing: border-box;
}
.mole-page.shake {
	animation: pageShake 0.32s linear;
}
@keyframes pageShake {
	0%, 100% { transform: translateX(0); }
	25% { transform: translateX(-8rpx); }
	50% { transform: translateX(8rpx); }
	75% { transform: translateX(-5rpx); }
}

/* 顶部数据 */
.top-card {
	margin: 0 24rpx;
	background: #ffffff;
	border-radius: 32rpx;
	border: 2rpx solid #dff3ea;
	box-shadow: 0 10rpx 26rpx rgba(120, 200, 170, 0.16);
	padding: 22rpx 18rpx 20rpx;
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
	color: #9db3aa;
}
.hud-val {
	font-size: 34rpx;
	font-weight: 900;
	color: #3f9a86;
	margin-top: 4rpx;
	line-height: 1.2;
}
.hud-val.warn {
	color: #ff7a9a;
}
.progress-bar {
	margin-top: 18rpx;
	height: 14rpx;
	border-radius: 999rpx;
	background: #e9f7f1;
	overflow: hidden;
}
.progress-fill {
	height: 100%;
	border-radius: 999rpx;
	background: linear-gradient(90deg, #8fe3c6 0%, #4cc3a2 100%);
	transition: width 0.2s linear;
}

.feedback-bar {
	margin: 18rpx 28rpx 0;
	min-height: 66rpx;
	background: rgba(255, 255, 255, 0.82);
	border: 2rpx dashed #cdeee1;
	border-radius: 24rpx;
	padding: 12rpx 22rpx;
	display: flex;
	align-items: center;
	box-sizing: border-box;
}
.feedback-text {
	font-size: 22rpx;
	font-weight: 600;
	color: #7c9a90;
	line-height: 1.4;
}

/* 3D 舞台 */
.stage-wrap {
	position: relative;
	margin: 22rpx 24rpx 0;
	perspective: 900px;
}
.stage {
	position: relative;
	transform: rotateX(14deg);
	transform-style: preserve-3d;
	background: linear-gradient(160deg, #c4f3e1 0%, #9fe4ca 100%);
	border-radius: 44rpx;
	border: 4rpx solid #e9fcf5;
	padding: 34rpx 24rpx 14rpx;
	box-shadow: 0 18rpx 0 #8ad2ba, 0 34rpx 44rpx rgba(90, 170, 140, 0.28);
}
.deco {
	position: absolute;
	font-size: 30rpx;
	opacity: 0.85;
}
.deco-a {
	top: 12rpx;
	left: 22rpx;
}
.deco-b {
	top: 18rpx;
	right: 28rpx;
}
.deco-c {
	bottom: 14rpx;
	left: 50%;
	margin-left: -15rpx;
}
.holes {
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
}
.hole {
	position: relative;
	width: calc((100% - 32rpx) / 3);
	height: 128rpx;
	margin-bottom: 22rpx;
	border-radius: 50%;
	overflow: hidden;
	background: radial-gradient(ellipse at 50% 42%, #5b3d32 0%, #35221c 100%);
	border: 6rpx solid #d6f3e7;
	box-shadow: inset 0 10rpx 18rpx rgba(0, 0, 0, 0.45), 0 6rpx 0 #bfe4d6;
	box-sizing: border-box;
}
.hole-dirt {
	position: absolute;
	left: 14%;
	right: 14%;
	bottom: 8rpx;
	height: 26rpx;
	border-radius: 50%;
	background: rgba(0, 0, 0, 0.28);
}
.hole-rim {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 0;
	height: 24rpx;
	background: linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(190, 232, 216, 0.35) 100%);
}
.mole {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 2rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: flex-end;
	animation: moleUp 0.16s ease-out;
}
@keyframes moleUp {
	from { transform: translateY(120%); }
	to { transform: translateY(0); }
}
.mole-emoji {
	font-size: 86rpx;
	line-height: 1;
	text-shadow: 0 6rpx 10rpx rgba(0, 0, 0, 0.3);
}
.mole-crown {
	position: absolute;
	top: -22rpx;
	font-size: 30rpx;
	z-index: 2;
}
.hole.is-gold {
	background: radial-gradient(ellipse at 50% 42%, #7a5b2f 0%, #4a3418 100%);
	box-shadow: inset 0 10rpx 18rpx rgba(0, 0, 0, 0.45), 0 0 0 4rpx rgba(255, 214, 120, 0.55);
}
.hole.is-hit {
	transform: scale(0.94);
}

/* 开始引导 */
.start-mask {
	position: absolute;
	top: -6rpx;
	left: -6rpx;
	right: -6rpx;
	bottom: -6rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 5;
	background: rgba(255, 255, 255, 0.35);
	border-radius: 48rpx;
}
.start-card {
	width: 78%;
	background: linear-gradient(180deg, #fffaf5 0%, #ffffff 100%);
	border-radius: 36rpx;
	border: 4rpx solid #dff3ea;
	box-shadow: 0 18rpx 40rpx rgba(80, 140, 120, 0.22);
	padding: 28rpx 24rpx 26rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
}
.start-emoji {
	font-size: 76rpx;
	line-height: 1;
}
.start-title {
	font-size: 34rpx;
	font-weight: 900;
	color: #4a3b45;
	margin-top: 10rpx;
}
.start-desc {
	font-size: 23rpx;
	color: #9b8791;
	margin-top: 6rpx;
}
.rule-row {
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	margin-top: 14rpx;
}
.rule-chip {
	font-size: 20rpx;
	font-weight: 700;
	color: #5a9a86;
	background: #eaf9f2;
	border-radius: 999rpx;
	padding: 6rpx 14rpx;
	margin: 0 5rpx 8rpx;
}
.start-btn {
	margin-top: 12rpx;
	padding: 16rpx 48rpx;
	border-radius: 999rpx;
	background: linear-gradient(135deg, #6fd8b8 0%, #3fb394 100%);
	color: #ffffff;
	font-size: 27rpx;
	font-weight: 800;
	box-shadow: 0 10rpx 20rpx rgba(63, 179, 148, 0.3);
}
.start-btn:active {
	transform: scale(0.96);
}

/* 底部按钮 */
.bottom-bar {
	display: flex;
	justify-content: space-between;
	margin: 34rpx 24rpx 0;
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
	color: #5a9a86;
	border: 3rpx solid #cdeee1;
	margin-right: 16rpx;
	box-shadow: 0 6rpx 14rpx rgba(120, 200, 170, 0.16);
}
.btn-primary {
	background: linear-gradient(135deg, #6fd8b8 0%, #3fb394 100%);
	color: #ffffff;
	box-shadow: 0 8rpx 18rpx rgba(63, 179, 148, 0.32);
}

/* 结算弹层 */
.mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(60, 80, 74, 0.55);
	z-index: 99;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 0 48rpx;
}
.result-card {
	width: 100%;
	background: linear-gradient(180deg, #f6fffb 0%, #ffffff 42%);
	border-radius: 44rpx;
	border: 4rpx solid #d8f5ea;
	padding: 40rpx 30rpx 34rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	box-shadow: 0 24rpx 60rpx rgba(50, 100, 85, 0.28);
}
.result-emoji {
	font-size: 92rpx;
	line-height: 1;
}
.result-title {
	font-size: 44rpx;
	font-weight: 900;
	color: #4a3b45;
	margin-top: 14rpx;
}
.result-humor {
	font-size: 23rpx;
	color: #8fae9f;
	line-height: 1.5;
	text-align: center;
	margin-top: 10rpx;
}
.result-stats {
	width: 100%;
	display: flex;
	margin-top: 24rpx;
	background: #f1fbf7;
	border-radius: 28rpx;
	padding: 20rpx 0;
	border: 2rpx solid #d8f5ea;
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
	color: #3f9a86;
}
.rs-label {
	font-size: 20rpx;
	color: #9db3aa;
	margin-top: 4rpx;
}
.result-btns {
	width: 100%;
	display: flex;
	margin-top: 26rpx;
}
</style>
