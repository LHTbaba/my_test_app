<template>
	<view class="tc-page">
		<view class="tc-hero">
			<view class="hero-blob blob-a"></view>
			<view class="hero-blob blob-b"></view>

			<view class="tc-badges">
				<text class="tc-pill">⏳ 生命余额</text>
				<text class="tc-pill">🎂 {{ birthdayText || '生日快乐' }}</text>
			</view>

			<view class="tc-title-row">
				<view class="tc-titles">
					<text class="tc-title">主人，您已经活了</text>
					<text class="tc-sub">每一秒都在认真长大（和认真干饭）</text>
				</view>
				<view class="tc-mascot">⏰</view>
			</view>

			<view class="tc-flip">
				<view class="flip-item flip-days">
					<nx-flip-card
						:text="dd"
						direction="up"
						width="160rpx"
						height="96rpx"
						font-size="42rpx"
						fontColor="#ffffff"
						backgroundColor="#FF8FA9"
					></nx-flip-card>
					<text class="flip-unit">天</text>
				</view>
				<view class="flip-item">
					<nx-flip-card
						:text="dh"
						direction="up"
						width="92rpx"
						height="96rpx"
						font-size="42rpx"
						fontColor="#ffffff"
						backgroundColor="#FFB37F"
					></nx-flip-card>
					<text class="flip-unit">时</text>
				</view>
				<view class="flip-item">
					<nx-flip-card
						:text="dm"
						direction="up"
						width="92rpx"
						height="96rpx"
						font-size="42rpx"
						fontColor="#ffffff"
						backgroundColor="#6FD8C3"
					></nx-flip-card>
					<text class="flip-unit">分</text>
				</view>
				<view class="flip-item">
					<nx-flip-card
						:text="ds"
						direction="up"
						width="92rpx"
						height="96rpx"
						font-size="42rpx"
						fontColor="#ffffff"
						backgroundColor="#7FA8FF"
					></nx-flip-card>
					<text class="flip-unit">秒</text>
				</view>
			</view>

			<view class="tc-bubble">
				<text class="tc-bubble-text">又是元气满满的一天呢！</text>
			</view>
		</view>

		<!-- 更多生命数据 -->
		<view class="tc-stats">
			<view class="tc-stat">
				<text class="tc-stat-icon">🎂</text>
				<text class="tc-stat-val">{{ ageYears }} 岁</text>
				<text class="tc-stat-label">已经满</text>
			</view>
			<view class="tc-stat">
				<text class="tc-stat-icon">📅</text>
				<text class="tc-stat-val">{{ totalWeeks }} 周</text>
				<text class="tc-stat-label">已经历</text>
			</view>
			<view class="tc-stat">
				<text class="tc-stat-icon">🌙</text>
				<text class="tc-stat-val">{{ totalMonths }} 个月</text>
				<text class="tc-stat-label">大约走过</text>
			</view>
			<view class="tc-stat">
				<text class="tc-stat-icon">😴</text>
				<text class="tc-stat-val">{{ sleepDays }} 天</text>
				<text class="tc-stat-label">大概睡掉</text>
			</view>
		</view>

		<!-- 下次生日 -->
		<view class="tc-next">
			<view class="tc-next-left">
				<text class="tc-next-title">🎈 距离下次生日还有</text>
				<text class="tc-next-sub">提前想好愿望，别到时候只会许「暴富」</text>
			</view>
			<view class="tc-next-right">
				<text class="tc-next-num">{{ nextBirthdayDays }}</text>
				<text class="tc-next-unit">天</text>
			</view>
		</view>

		<!-- 每日寄语 -->
		<view class="tc-quote">
			<text class="tc-quote-icon">💬</text>
			<text class="tc-quote-text">{{ quote }}</text>
		</view>

		<!-- 健康提醒 -->
		<view class="tc-health">
			<view class="tc-health-head">
				<text class="tc-health-title">💪 今日健康小任务</text>
				<text class="tc-health-badge">活力值 MAX</text>
			</view>
			<text class="tc-health-text">既然都已经活了 {{ dd }} 天，今天也要好好喝水、记得拉伸，徒步和长途驾驶都别硬撑～</text>
			<view class="tc-health-list">
				<text class="tc-health-item">💧 喝够 8 杯水</text>
				<text class="tc-health-item">🧘 拉伸 10 分钟</text>
				<text class="tc-health-item">🥾 走够 6000 步</text>
			</view>
			<view class="tc-btn" @tap="goBack">
				<text>返回健康能量站，继续爱护自己 →</text>
			</view>
		</view>

		<firework-effect ref="fireworkEffects"></firework-effect>
	</view>
</template>

<script>
import fireworkEffect from "@/components/firework-effect/firework-effect.vue";
import nxFlipCard from "../../../uni_modules/nx-flip-card/components/nx-flip-card/nx-flip-card.vue";

export default {
	components: {
		fireworkEffect,
		nxFlipCard
	},
	data() {
		return {
			dd: '0',
			dh: '00',
			dm: '00',
			ds: '00',
			birthdayText: '',
			timeStr: '',
			timeInterval: null,
			ageYears: 0,
			totalWeeks: 0,
			totalMonths: 0,
			sleepDays: 0,
			nextBirthdayDays: 0,
			quotes: [
				'活着就是赚到，今天也要开开心心呀！',
				'人生没有白走的路，每一步都算数（包括去干饭的路）。',
				'身体是 1，其他都是 0，先把 1 立稳了再说。',
				'别总说明天开始运动，今天先走两步也算数！',
				'你已经很棒了，能按时起床就已经赢过昨天的自己。',
				'多喝水、早睡觉，比什么养生秘方都管用。',
				'世界那么大，先去富春江边吹吹风，再顺便拍张照。'
			]
		};
	},
	computed: {
		quote() {
			const n = parseInt(this.dd, 10) || 0;
			return this.quotes[n % this.quotes.length];
		}
	},
	onLoad(option) {
		this.timeStr = option && option.time ? decodeURIComponent(option.time) : '';
		this.birthdayText = this.timeStr;
		this.tick();
		if (this.timeStr && this.parseTime(this.timeStr)) {
			this.timeInterval = setInterval(() => {
				this.tick();
			}, 1000);
		} else {
			uni.showToast({ title: '没有收到生日信息，先回去选一下吧～', icon: 'none' });
		}
	},
	onUnload() {
		if (this.timeInterval) {
			clearInterval(this.timeInterval);
			this.timeInterval = null;
		}
	},
	onShareAppMessage() {
		return {
			title: '我已经活了 ' + this.dd + ' 天！你也来算算生命余额⏳',
			path: '/pages/tabbar/health/timeCalc?time=' + encodeURIComponent(this.timeStr),
			imageUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=500&h=400&q=75'
		};
	},
	onShareTimeline() {
		return {
			title: '我已经活了 ' + this.dd + ' 天！你也来算算生命余额⏳',
			query: 'time=' + encodeURIComponent(this.timeStr),
			imageUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=500&h=400&q=75'
		};
	},
	mounted() {
		if (typeof uni.showShareMenu === 'function') {
			uni.showShareMenu({
				withShareTicket: true,
				menus: ['shareAppMessage', 'shareTimeline']
			});
		}
		setTimeout(() => {
			if (this.$refs.fireworkEffects) {
				this.$refs.fireworkEffects.handleShowEffect({ type: 'stars' });
			}
		}, 100);
	},
	methods: {
		parseTime(str) {
			if (!str) return null;
			const d = new Date(String(str).replace(/-/g, '/'));
			const t = d.getTime();
			return isNaN(t) ? null : t;
		},
		tick() {
			const start = this.parseTime(this.timeStr);
			if (!start) return;
			const now = new Date();
			const distance = Math.max(0, now.getTime() - start);

			const days = Math.floor(distance / (1000 * 60 * 60 * 24));
			this.dd = String(days);
			this.dh = this.timeZeroFill(Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)));
			this.dm = this.timeZeroFill(Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)));
			this.ds = this.timeZeroFill(Math.floor((distance % (1000 * 60)) / 1000));

			this.totalWeeks = Math.floor(days / 7);
			this.totalMonths = Math.floor(days / 30.44);
			this.sleepDays = Math.floor((days * 8) / 24);

			const b = new Date(start);
			let age = now.getFullYear() - b.getFullYear();
			const hadBirthday =
				now.getMonth() > b.getMonth() ||
				(now.getMonth() === b.getMonth() && now.getDate() >= b.getDate());
			if (!hadBirthday) age--;
			this.ageYears = Math.max(0, age);

			let next = new Date(now.getFullYear(), b.getMonth(), b.getDate());
			if (next.getTime() < now.getTime() - 24 * 60 * 60 * 1000) {
				next = new Date(now.getFullYear() + 1, b.getMonth(), b.getDate());
			}
			this.nextBirthdayDays = Math.max(0, Math.ceil((next.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)));
		},
		timeZeroFill(number) {
			return number < 10 ? '0' + number : number;
		},
		goBack() {
			uni.navigateBack({
				fail: () => {
					uni.switchTab({ url: '/pages/tabbar/health/index' });
				}
			});
		}
	},
	watch: {
		dm: {
			handler(newVal) {
				if (newVal == '00' && this.$refs.fireworkEffects) {
					this.$refs.fireworkEffects.handleShowEffect({ type: 'all' });
				}
			}
		}
	}
};
</script>

<style lang="scss" scoped>
.tc-page {
	min-height: 100vh;
	background: linear-gradient(180deg, #fff6ec 0%, #ffeef3 40%, #eef8ff 100%);
	padding-bottom: 60rpx;
	font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
	color: #4a3b45;
	box-sizing: border-box;
}
.tc-hero {
	position: relative;
	padding: 28rpx 32rpx 36rpx;
	background: linear-gradient(140deg, #ffe3ee 0%, #fff2d6 50%, #d9f3ff 100%);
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
	bottom: 40rpx;
	left: -60rpx;
}
.tc-badges {
	position: relative;
	z-index: 2;
	display: flex;
	flex-wrap: wrap;
}
.tc-pill {
	font-size: 22rpx;
	font-weight: 600;
	color: #b3546f;
	background: rgba(255, 255, 255, 0.82);
	padding: 8rpx 20rpx;
	border-radius: 999rpx;
	margin: 0 12rpx 12rpx 0;
	box-shadow: 0 4rpx 10rpx rgba(255, 160, 180, 0.18);
}
.tc-title-row {
	position: relative;
	z-index: 2;
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 10rpx;
}
.tc-titles {
	display: flex;
	flex-direction: column;
	flex: 1;
}
.tc-title {
	font-size: 46rpx;
	font-weight: 900;
	color: #4a3b45;
	line-height: 1.25;
}
.tc-sub {
	font-size: 22rpx;
	color: #a28a94;
	margin-top: 8rpx;
}
.tc-mascot {
	font-size: 86rpx;
	margin-left: 12rpx;
	animation: clockSwing 2.2s ease-in-out infinite;
}
@keyframes clockSwing {
	0%, 100% { transform: rotate(-8deg); }
	50% { transform: rotate(8deg); }
}
.tc-flip {
	position: relative;
	z-index: 2;
	display: flex;
	justify-content: center;
	align-items: flex-end;
	margin-top: 34rpx;
	padding: 22rpx 8rpx;
	background: rgba(255, 255, 255, 0.72);
	border-radius: 32rpx;
}
.flip-item {
	display: flex;
	flex-direction: column;
	align-items: center;
	margin: 0 6rpx;
}
.flip-unit {
	font-size: 22rpx;
	font-weight: 700;
	color: #9b8a94;
	margin-top: 10rpx;
}
.tc-bubble {
	position: relative;
	z-index: 2;
	background: #ffffff;
	border-radius: 26rpx;
	padding: 18rpx 24rpx;
	margin-top: 20rpx;
	text-align: center;
	box-shadow: 0 6rpx 16rpx rgba(255, 150, 175, 0.18);
	border: 3rpx solid #ffe3ea;
}
.tc-bubble-text {
	font-size: 24rpx;
	font-weight: 700;
	color: #8c6a78;
}

/* 数据卡片 */
.tc-stats {
	display: flex;
	flex-wrap: wrap;
	padding: 24rpx 20rpx 0;
}
.tc-stat {
	width: 48%;
	margin: 0 4% 16rpx 0;
	box-sizing: border-box;
	background: #ffffff;
	border-radius: 28rpx;
	padding: 20rpx 12rpx 16rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	border: 3rpx solid #fff0f3;
	box-shadow: 0 6rpx 16rpx rgba(255, 170, 190, 0.12);
}
.tc-stat:nth-child(2n) {
	margin-right: 0;
}
.tc-stat-icon {
	font-size: 34rpx;
}
.tc-stat-val {
	font-size: 31rpx;
	font-weight: 900;
	color: #4a3b45;
	margin-top: 6rpx;
}
.tc-stat-label {
	font-size: 20rpx;
	color: #a7949e;
	margin-top: 4rpx;
}

/* 下次生日 */
.tc-next {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin: 8rpx 24rpx 0;
	background: linear-gradient(135deg, #fff1c9, #ffe3ea);
	border-radius: 32rpx;
	padding: 24rpx 26rpx;
	box-shadow: 0 8rpx 20rpx rgba(255, 170, 160, 0.16);
}
.tc-next-left {
	display: flex;
	flex-direction: column;
	flex: 1;
	min-width: 0;
}
.tc-next-title {
	font-size: 27rpx;
	font-weight: 900;
	color: #a34a62;
}
.tc-next-sub {
	font-size: 20rpx;
	color: #b58a8a;
	margin-top: 6rpx;
}
.tc-next-right {
	display: flex;
	align-items: baseline;
	margin-left: 16rpx;
}
.tc-next-num {
	font-size: 62rpx;
	font-weight: 900;
	color: #e05073;
	line-height: 1;
}
.tc-next-unit {
	font-size: 24rpx;
	font-weight: 800;
	color: #c96a7e;
	margin-left: 4rpx;
}

/* 寄语 */
.tc-quote {
	display: flex;
	align-items: flex-start;
	margin: 20rpx 24rpx 0;
	background: rgba(255, 255, 255, 0.78);
	border-radius: 28rpx;
	padding: 22rpx 24rpx;
	border: 3rpx dashed #ffd9c2;
}
.tc-quote-icon {
	font-size: 30rpx;
	margin-right: 12rpx;
	line-height: 1.4;
}
.tc-quote-text {
	flex: 1;
	font-size: 24rpx;
	line-height: 1.6;
	color: #8c6a78;
	font-weight: 600;
}

/* 健康提醒 */
.tc-health {
	margin: 24rpx 24rpx 0;
	background: #ffffff;
	border-radius: 34rpx;
	padding: 26rpx 26rpx 24rpx;
	border: 3rpx solid #e6f7f0;
	box-shadow: 0 8rpx 20rpx rgba(150, 220, 200, 0.16);
}
.tc-health-head {
	display: flex;
	justify-content: space-between;
	align-items: center;
}
.tc-health-title {
	font-size: 29rpx;
	font-weight: 900;
	color: #4a3b45;
}
.tc-health-badge {
	font-size: 19rpx;
	font-weight: 700;
	color: #3fa98f;
	background: #e3faf3;
	border-radius: 999rpx;
	padding: 6rpx 16rpx;
}
.tc-health-text {
	display: block;
	font-size: 23rpx;
	line-height: 1.6;
	color: #7d6d77;
	margin-top: 14rpx;
}
.tc-health-list {
	display: flex;
	flex-wrap: wrap;
	margin-top: 14rpx;
}
.tc-health-item {
	font-size: 21rpx;
	font-weight: 600;
	color: #6b5a64;
	background: #f2fbf8;
	border-radius: 999rpx;
	padding: 8rpx 18rpx;
	margin: 0 10rpx 10rpx 0;
}
.tc-btn {
	margin-top: 12rpx;
	background: linear-gradient(135deg, #ff8fa9, #ffb37f);
	border-radius: 999rpx;
	padding: 20rpx 0;
	text-align: center;
	font-size: 26rpx;
	font-weight: 800;
	color: #ffffff;
	box-shadow: 0 10rpx 20rpx rgba(255, 143, 169, 0.3);
}
</style>
