<template>
	<view class="g-page">
		<!-- 顶部数据 -->
		<view class="top-card">
			<view class="hud">
				<view class="hud-item">
					<text class="hud-label">✨ 得分</text>
					<text class="hud-val">{{ score }}</text>
				</view>
				<view class="hud-item">
					<text class="hud-label">🏆 最佳</text>
					<text class="hud-val">{{ bestText }}</text>
				</view>
				<view class="hud-item">
					<text class="hud-label">🧩 最大</text>
					<text class="hud-val">{{ maxTile }}</text>
				</view>
			</view>
		</view>

		<view class="tip-bubble">
			<text>🧩 滑动棋盘或点方向键，相同的数字撞在一起就会合体！</text>
		</view>

		<!-- 棋盘 -->
		<view class="board-wrap" @touchstart.stop="onTouchStart" @touchend.stop="onTouchEnd">
			<view class="board">
				<view class="cell" v-for="(v, idx) in flatBoard" :key="idx + '-' + v">
					<view v-if="v" class="tile" :class="tileClass(v)">
						<text class="tile-num" :class="tileSizeClass(v)">{{ v }}</text>
					</view>
				</view>
			</view>

			<!-- 胜利弹层 -->
			<view class="board-mask" v-if="showWin">
				<text class="mask-emoji">🎉</text>
				<text class="mask-title">2048 到手！</text>
				<text class="mask-sub">副驾算术之王诞生了</text>
				<view class="mask-btns">
					<view class="mini-btn ghost" @tap="goLobby">
						<text>回游戏厅</text>
					</view>
					<view class="mini-btn primary" @tap="continueGame">
						<text>继续挑战</text>
					</view>
				</view>
				<view class="mask-link" @tap="newGame">
					<text>还是重新开一局</text>
				</view>
			</view>

			<!-- 结束弹层 -->
			<view class="board-mask" v-if="gameOver && !showWin">
				<text class="mask-emoji">😵</text>
				<text class="mask-title">格子塞满啦</text>
				<text class="mask-sub">本局 {{ score }} 分 · 最佳 {{ bestText }}</text>
				<view class="mask-btns">
					<view class="mini-btn ghost" @tap="goLobby">
						<text>回游戏厅</text>
					</view>
					<view class="mini-btn primary" @tap="newGame">
						<text>再来一局</text>
					</view>
				</view>
			</view>
		</view>

		<!-- 方向键 -->
		<view class="pad">
			<view class="pad-row">
				<view class="pad-btn" @tap="tryMove('up')">
					<text>↑</text>
				</view>
			</view>
			<view class="pad-row">
				<view class="pad-btn" @tap="tryMove('left')">
					<text>←</text>
				</view>
				<view class="pad-btn" @tap="tryMove('down')">
					<text>↓</text>
				</view>
				<view class="pad-btn" @tap="tryMove('right')">
					<text>→</text>
				</view>
			</view>
		</view>

		<view class="bottom-bar">
			<view class="btn btn-ghost" @tap="goLobby">
				<text>🏠 回游戏厅</text>
			</view>
			<view class="btn btn-primary" @tap="newGame">
				<text>🔄 重新开始</text>
			</view>
		</view>
	</view>
</template>

<script>
	import { emptyBoard, addRandomTile, move, hasWon, canMove } from '../../../utils/game2048.js';
	import { recordPlay } from '../../../utils/gameStats.js';

	const BEST_KEY = 'game_best_2048_v1';

	export default {
		data() {
			return {
				board: emptyBoard(),
				score: 0,
				bestScore: 0,
				showWin: false,
				gameOver: false,
				wonShown: false,
				playRecorded: false,
				touchStart: null
			};
		},
		computed: {
			flatBoard() {
				const arr = [];
				for (let r = 0; r < this.board.length; r++) {
					for (let c = 0; c < this.board[r].length; c++) {
						arr.push(this.board[r][c]);
					}
				}
				return arr;
			},
			maxTile() {
				let max = 0;
				for (let i = 0; i < this.flatBoard.length; i++) {
					if (this.flatBoard[i] > max) max = this.flatBoard[i];
				}
				return max || '--';
			},
			bestText() {
				return this.bestScore > 0 ? this.bestScore : '--';
			}
		},
		onLoad() {
			try {
				const saved = Number(uni.getStorageSync(BEST_KEY) || 0);
				if (saved > 0) this.bestScore = saved;
			} catch (e) {}
			this.newGame();
		},
		methods: {
			tileClass(v) {
				if (v >= 2048) {
					return v === 2048 ? 'tile-2048' : 'tile-super';
				}
				const known = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024];
				if (known.indexOf(v) !== -1) return 'tile-' + v;
				return 'tile-super';
			},
			tileSizeClass(v) {
				if (v >= 1024) return 'num-long';
				if (v >= 128) return 'num-mid';
				return '';
			},
			newGame() {
				let b = emptyBoard();
				b = addRandomTile(b).board;
				b = addRandomTile(b).board;
				this.board = b;
				this.score = 0;
				this.showWin = false;
				this.gameOver = false;
				this.wonShown = false;
				this.playRecorded = false;
				this.touchStart = null;
			},
			continueGame() {
				this.showWin = false;
				if (!canMove(this.board)) {
					this.finishGame();
				}
			},
			recordPlayOnce() {
				if (this.playRecorded) return;
				this.playRecorded = true;
				recordPlay();
			},
			finishGame() {
				this.gameOver = true;
				this.recordPlayOnce();
			},
			tryMove(dir) {
				if (this.showWin || this.gameOver) return;
				const res = move(this.board, dir);
				if (!res.moved) return;
				const added = addRandomTile(res.board);
				this.board = added.board;
				if (res.gained > 0) this.score += res.gained;

				if (this.score > this.bestScore) {
					this.bestScore = this.score;
					try {
						uni.setStorageSync(BEST_KEY, this.bestScore);
					} catch (e) {}
				}

				if (!this.wonShown && hasWon(this.board)) {
					this.wonShown = true;
					this.showWin = true;
					this.recordPlayOnce();
					return;
				}
				if (!canMove(this.board)) {
					this.finishGame();
				}
			},
			onTouchStart(e) {
				const t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]);
				if (!t) return;
				this.touchStart = { x: t.clientX, y: t.clientY };
			},
			onTouchEnd(e) {
				if (!this.touchStart) return;
				const t = (e.changedTouches && e.changedTouches[0]) || (e.touches && e.touches[0]);
				const start = this.touchStart;
				this.touchStart = null;
				if (!t) return;
				const dx = t.clientX - start.x;
				const dy = t.clientY - start.y;
				if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
				if (Math.abs(dx) > Math.abs(dy)) {
					this.tryMove(dx > 0 ? 'right' : 'left');
				} else {
					this.tryMove(dy > 0 ? 'down' : 'up');
				}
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
.g-page {
	min-height: 100vh;
	background: linear-gradient(180deg, #fff6ec 0%, #fff0f3 28%, #eef8ff 65%, #fffaf0 100%);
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
	border: 2rpx solid #ffe9ee;
	box-shadow: 0 10rpx 26rpx rgba(255, 160, 180, 0.13);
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
	color: #b09aa5;
}
.hud-val {
	font-size: 36rpx;
	font-weight: 900;
	color: #ff7a9a;
	margin-top: 4rpx;
	line-height: 1.2;
}

.tip-bubble {
	margin: 18rpx 28rpx 0;
	background: rgba(255, 255, 255, 0.82);
	border: 2rpx dashed #ffcddd;
	border-radius: 24rpx;
	padding: 12rpx 22rpx;
	font-size: 22rpx;
	color: #9a7d89;
	font-weight: 600;
	line-height: 1.5;
}

/* 棋盘 */
.board-wrap {
	position: relative;
	width: 600rpx;
	margin: 18rpx auto 0;
}
.board {
	width: 100%;
	padding: 16rpx;
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
	background: #ffe9e2;
	border-radius: 34rpx;
	border: 4rpx solid #ffffff;
	box-shadow: 0 14rpx 30rpx rgba(255, 160, 180, 0.18);
	box-sizing: border-box;
}
.cell {
	width: 133rpx;
	height: 133rpx;
	margin-bottom: 12rpx;
	background: rgba(255, 255, 255, 0.58);
	border-radius: 22rpx;
	box-sizing: border-box;
}
.cell:nth-child(n + 13) {
	margin-bottom: 0;
}
.tile {
	width: 100%;
	height: 100%;
	border-radius: 22rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	animation: tilePop 0.16s ease;
	box-sizing: border-box;
}
@keyframes tilePop {
	0% { transform: scale(0.82); }
	70% { transform: scale(1.06); }
	100% { transform: scale(1); }
}
.tile-num {
	font-weight: 900;
	font-size: 52rpx;
	line-height: 1;
}
.tile-num.num-mid {
	font-size: 40rpx;
}
.tile-num.num-long {
	font-size: 32rpx;
}
.tile-2 { background: #fff8ef; color: #c9956b; border: 2rpx solid #ffdfc9; }
.tile-4 { background: #ffeed8; color: #c08a58; }
.tile-8 { background: #ffd9c2; color: #b46a47; }
.tile-16 { background: #ffc5d0; color: #a84f68; }
.tile-32 { background: #ffb3c6; color: #96405a; }
.tile-64 { background: #ff9eb5; color: #ffffff; box-shadow: 0 8rpx 14rpx rgba(255, 140, 170, 0.3); }
.tile-128 { background: #ffd166; color: #8f5b00; box-shadow: 0 8rpx 14rpx rgba(255, 200, 90, 0.35); }
.tile-256 { background: #ffc247; color: #855200; box-shadow: 0 8rpx 14rpx rgba(255, 190, 70, 0.35); }
.tile-512 { background: #a8e6cf; color: #2f7a5b; box-shadow: 0 8rpx 14rpx rgba(120, 210, 180, 0.35); }
.tile-1024 { background: #8fd3ff; color: #ffffff; box-shadow: 0 8rpx 14rpx rgba(120, 190, 250, 0.35); }
.tile-2048 {
	background: linear-gradient(135deg, #ff9ab3 0%, #ff6f93 100%);
	color: #ffffff;
	box-shadow: 0 0 0 4rpx rgba(255, 255, 255, 0.7), 0 10rpx 20rpx rgba(255, 111, 147, 0.4);
}
.tile-super {
	background: linear-gradient(135deg, #b197fc 0%, #8b6cf0 100%);
	color: #ffffff;
	box-shadow: 0 8rpx 14rpx rgba(150, 120, 240, 0.35);
}

/* 棋盘弹层 */
.board-mask {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	border-radius: 34rpx;
	background: rgba(255, 250, 246, 0.94);
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	z-index: 10;
	box-sizing: border-box;
	padding: 0 36rpx;
}
.mask-emoji {
	font-size: 100rpx;
	line-height: 1;
}
.mask-title {
	font-size: 46rpx;
	font-weight: 900;
	color: #4a3b45;
	margin-top: 14rpx;
}
.mask-sub {
	font-size: 24rpx;
	color: #9b8791;
	margin-top: 8rpx;
}
.mask-btns {
	display: flex;
	margin-top: 30rpx;
}
.mini-btn {
	height: 78rpx;
	padding: 0 38rpx;
	border-radius: 999rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
	font-weight: 800;
	margin: 0 8rpx;
	box-sizing: border-box;
}
.mini-btn:active {
	transform: scale(0.96);
}
.mini-btn.ghost {
	background: #ffffff;
	color: #b4657d;
	border: 3rpx solid #ffd6e3;
}
.mini-btn.primary {
	background: linear-gradient(135deg, #ff9ab3 0%, #ff7a9a 100%);
	color: #ffffff;
	box-shadow: 0 8rpx 16rpx rgba(255, 122, 154, 0.3);
}
.mask-link {
	margin-top: 22rpx;
	font-size: 22rpx;
	color: #b59aa6;
	text-decoration: underline;
}

/* 方向键 */
.pad {
	display: flex;
	flex-direction: column;
	align-items: center;
	margin-top: 16rpx;
}
.pad-row {
	display: flex;
	align-items: center;
	justify-content: center;
	margin-bottom: 10rpx;
}
.pad-btn {
	width: 104rpx;
	height: 64rpx;
	border-radius: 22rpx;
	background: #ffffff;
	border: 3rpx solid #ffd6e3;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 34rpx;
	font-weight: 900;
	color: #ff7a9a;
	margin: 0 10rpx;
	box-shadow: 0 6rpx 14rpx rgba(255, 170, 190, 0.18);
	box-sizing: border-box;
}
.pad-btn:active {
	transform: scale(0.94);
	background: #fff0f4;
}

/* 底部按钮 */
.bottom-bar {
	display: flex;
	justify-content: space-between;
	margin: 12rpx 24rpx 0;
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
</style>
