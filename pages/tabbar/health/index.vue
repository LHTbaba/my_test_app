<template>
	<view class="hp-page">
		<!-- 顶部封面 -->
		<view class="hero">
			<view class="hero-blob blob-a"></view>
			<view class="hero-blob blob-b"></view>
			<view class="hero-blob blob-c"></view>

			<view class="hero-badges">
				<text class="hero-pill">🥾 徒步护航</text>
				<text class="hero-pill">💧 科学补水</text>
				<text class="hero-pill">🚗 长途驾驶</text>
			</view>

			<view class="hero-main">
				<view class="hero-titles">
					<text class="hero-kicker">HEALTH ENERGY STATION</text>
					<text class="hero-title">健康能量站</text>
					<text class="hero-sub">活着，才能走更远的路（和开更久的车）</text>
				</view>
				<view class="mascot-wrap">
					<view class="mascot">🥾</view>
					<view class="mascot-shadow"></view>
				</view>
			</view>

			<view class="bubble">
				<text class="bubble-text">身体是革命的本钱，也是自驾游的本钱！</text>
			</view>
		</view>

		<!-- 生命余额：存活天数计算器 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-pink">⏳</view>
				<view class="sec-titles">
					<text class="sec-title">生命余额 · 存活天数计算器</text>
					<text class="sec-sub">选个生日，看看你已经在地球上兑换了多少天</text>
				</view>
			</view>

			<view class="life-card">
				<text class="life-label">请选择你的出生年月日：</text>
				<view class="life-picker">
					<uni-datetime-picker type="date" :clear-icon="true" v-model="birthday" placeholder="请选择出生年月日" />
				</view>
				<view class="life-btn" @tap="clickButton">
					<text>开始计算我的存活天数 →</text>
				</view>
				<text class="life-safe">🔒 生日只保存在你的手机本地，不会上传任何地方</text>
			</view>

			<view class="alive-card" v-if="savedBirthday">
				<view class="alive-top">
					<text class="alive-label">主人，您已经活了</text>
					<view class="alive-num-wrap">
						<text class="alive-days">{{ aliveDays }}</text>
						<text class="alive-unit">天</text>
					</view>
					<text class="alive-birth">🎂 生日：{{ savedBirthday }} · 已满 {{ aliveAge }} 岁</text>
				</view>
				<view class="alive-meta">
					<view class="alive-chip">🎈 距下次生日 {{ nextBirthdayDays }} 天</view>
					<view class="alive-chip">😴 睡掉了约 {{ sleepDays }} 天</view>
				</view>
				<view class="alive-more" @tap="goTimeCalc">
					<text>看看精确到秒的存活时间 →</text>
				</view>
			</view>
		</view>

		<!-- 健康小工具 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-mint">🧮</view>
				<view class="sec-titles">
					<text class="sec-title">身体小仪表盘</text>
					<text class="sec-sub">填几个数字，帮你算算身体的小账本</text>
				</view>
			</view>

			<view class="tool-card">
				<view class="tool-title-row">
					<text class="tool-title">📏 BMI · 心率 · 饮水</text>
					<text class="tool-badge">日常参考</text>
				</view>
				<view class="field-row">
					<view class="field">
						<text class="field-label">身高 (cm)</text>
						<input class="field-input" type="number" v-model="height" placeholder="170" />
					</view>
					<view class="field">
						<text class="field-label">体重 (kg)</text>
						<input class="field-input" type="number" v-model="weight" placeholder="62" />
					</view>
					<view class="field">
						<text class="field-label">年龄 (岁)</text>
						<input class="field-input" type="number" v-model="age" placeholder="26" />
					</view>
				</view>

				<view class="bmi-result" v-if="bmiInfo">
					<view class="bmi-main">
						<text class="bmi-value">{{ bmiInfo.value }}</text>
						<text class="bmi-label" :class="bmiInfo.cls">{{ bmiInfo.emoji }} {{ bmiInfo.label }}</text>
					</view>
					<view class="bmi-bar">
						<view class="bmi-bar-fill"></view>
						<view class="bmi-marker" :style="{ left: bmiPercent + '%' }"></view>
					</view>
					<view class="bmi-scale">
						<text>偏瘦</text>
						<text>标准</text>
						<text>超重</text>
						<text>肥胖</text>
					</view>
					<text class="bmi-advice">{{ bmiInfo.advice }}</text>
				</view>
				<view class="bmi-empty" v-else>
					<text>输入一个正常范围的身高体重，我才能帮你算呀～</text>
				</view>

				<view class="mini-grid">
					<view class="mini-card">
						<text class="mini-icon">❤️</text>
						<text class="mini-value">{{ maxHeart || '--' }}</text>
						<text class="mini-label">最大心率约 (次/分)</text>
					</view>
					<view class="mini-card">
						<text class="mini-icon">💧</text>
						<text class="mini-value">{{ bodyWater || '--' }}</text>
						<text class="mini-label">每日基础饮水量</text>
					</view>
				</view>
			</view>

			<!-- 徒步能量消耗 -->
			<view class="tool-card">
				<view class="tool-title-row">
					<text class="tool-title">🥾 徒步能量账本</text>
					<text class="tool-badge">约数估算</text>
				</view>
				<view class="field-row field-row-two">
					<view class="field">
						<text class="field-label">体重 (kg)</text>
						<input class="field-input" type="number" v-model="hikeWeight" placeholder="62" />
					</view>
					<view class="field">
						<text class="field-label">徒步距离 (km)</text>
						<input class="field-input" type="number" v-model="hikeDistance" placeholder="8" />
					</view>
				</view>

				<view class="hike-grid">
					<view class="hike-item">
						<text class="hike-value">{{ hikeKcal }}</text>
						<text class="hike-label">约消耗 (千卡)</text>
					</view>
					<view class="hike-item">
						<text class="hike-value">{{ hikeSteps }}</text>
						<text class="hike-label">约步数 (步)</text>
					</view>
					<view class="hike-item">
						<text class="hike-value">{{ hikeWater }}</text>
						<text class="hike-label">建议额外补水</text>
					</view>
					<view class="hike-item hike-item-hot">
						<text class="hike-value">100</text>
						<text class="hike-label">快乐指数 (分)</text>
					</view>
				</view>
				<view class="hike-eq" v-if="hikeKcalNum > 0">
					<text>≈ {{ riceBowls }} 碗米饭 ≈ {{ milkTeas }} 杯奶茶，走完可以理直气壮地吃！</text>
				</view>
				<view class="hike-eq" v-else>
					<text>填个体重和距离，看看今天能换几杯奶茶～</text>
				</view>
				<text class="hike-safe">📎 估算仅供参考，实际消耗因体重、坡度、速度而异</text>
			</view>
		</view>

		<!-- 今日健康打卡 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-yellow">✅</view>
				<view class="sec-titles">
					<text class="sec-title">今日健康小目标</text>
					<text class="sec-sub">完成 {{ habitDoneCount }} / {{ habits.length }}，每天进步一点点</text>
				</view>
			</view>

			<view class="habit-card">
				<view class="habit-progress">
					<view class="habit-bar">
						<view class="habit-fill" :class="{ full: habitDoneCount === habits.length }" :style="{ width: habitPercent + '%' }"></view>
					</view>
					<text class="habit-percent">{{ habitPercent }}%</text>
				</view>
				<view class="habit-item" v-for="(h, i) in habits" :key="h.text" :class="{ done: habitChecked[i] }" @tap="toggleHabit(i)">
					<view class="habit-box" :class="{ on: habitChecked[i] }">
						<text v-if="habitChecked[i]">✓</text>
					</view>
					<text class="habit-icon">{{ h.icon }}</text>
					<text class="habit-text">{{ h.text }}</text>
				</view>
				<view class="habit-ready" v-if="habitDoneCount === habits.length">
					<text>🎉 今日健康任务全部达成，身体给你颁一朵小红花！</text>
				</view>
			</view>
		</view>

		<!-- 行程健康贴士 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-blue">🛡️</view>
				<view class="sec-titles">
					<text class="sec-title">行程健康小贴士</text>
					<text class="sec-sub">徒步 + 自驾 + 车内露营，全流程保命指南</text>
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

		<view class="footer">
			<text class="footer-main">💪 本页健康数据均为趣味估算，不构成医疗建议</text>
			<text class="footer-sub">身体不舒服请立刻休息，严重情况及时拨打 120</text>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			birthday: '',
			savedBirthday: '',
			aliveDays: 0,
			aliveAge: 0,
			nextBirthdayDays: 0,
			sleepDays: 0,
			height: '170',
			weight: '62',
			age: '26',
			hikeWeight: '62',
			hikeDistance: '8',
			habitChecked: {},
			habits: [
				{ icon: '💧', text: '喝够 8 杯水' },
				{ icon: '🧘', text: '拉伸 10 分钟' },
				{ icon: '🥾', text: '走够 6000 步' },
				{ icon: '🌙', text: '23 点前放下手机' },
				{ icon: '🚗', text: '连续驾驶 2 小时就休息' }
			],
			tips: [
				{ icon: '🧘', title: '徒步前先热身', text: '出发前活动脚踝、膝盖 5-10 分钟，别让第一公里变成拉伤现场。' },
				{ icon: '🦵', title: '下坡记得护膝', text: '下坡小步慢走、膝盖微屈，登山杖能省不少力；别学我一口气冲下山。' },
				{ icon: '💧', title: '补水要少量多次', text: '每 20-30 分钟喝几口，别等口渴才吨吨吨；出汗多时加点淡盐水。' },
				{ icon: '🚗', title: '长途驾驶别硬扛', text: '每 2 小时进服务区下车伸个懒腰，连续开车不超过 4 小时；犯困就休息或换人。' },
				{ icon: '⛺', title: '车内露营小细节', text: '空调 26℃ 外循环，打开露营模式；睡前确认电量 ≥ 30%，防潮垫真的有用。' },
				{ icon: '🧰', title: '随身小药包', text: '创可贴、驱蚊液、藿香正气、晕车药随身带；胸闷头晕立即停下休息，严重拨打 120。' }
			]
		};
	},
	computed: {
		bmiNum() {
			const h = parseFloat(this.height);
			const w = parseFloat(this.weight);
			if (!h || !w || h < 80 || h > 250 || w < 20 || w > 300) return 0;
			const v = w / ((h / 100) * (h / 100));
			return Math.round(v * 10) / 10;
		},
		bmiInfo() {
			const v = this.bmiNum;
			if (!v) return null;
			if (v < 18.5) {
				return { value: v, label: '偏瘦', emoji: '🥺', cls: 'thin', advice: '要好好吃饭呀，多吃点肉和主食，别风一吹就跑了～' };
			}
			if (v < 24) {
				return { value: v, label: '标准身材', emoji: '🌟', cls: 'good', advice: '身材在线！继续保持，徒步爬坡都更有底气～' };
			}
			if (v < 28) {
				return { value: v, label: '超重', emoji: '🍰', cls: 'over', advice: '问题不大，先从每天少喝一杯奶茶、多走两千步开始～' };
			}
			return { value: v, label: '肥胖', emoji: '🫠', cls: 'obese', advice: '认真对待一下下，从饭后散步开始，慢慢加量不着急。' };
		},
		bmiPercent() {
			const v = this.bmiNum;
			if (!v) return 0;
			const p = ((v - 14) / (36 - 14)) * 100;
			return Math.max(0, Math.min(100, Math.round(p)));
		},
		maxHeart() {
			const a = parseFloat(this.age);
			if (!a || a < 1 || a > 120) return '';
			return Math.round(220 - a);
		},
		bodyWater() {
			const w = parseFloat(this.weight);
			if (!w || w < 20 || w > 300) return '';
			return (Math.round(w * 30) / 1000).toFixed(1) + ' L';
		},
		hikeKcalNum() {
			const w = parseFloat(this.hikeWeight);
			const d = parseFloat(this.hikeDistance);
			if (!w || !d || w < 20 || w > 300 || d < 0 || d > 100) return 0;
			return Math.round(w * d * 0.7);
		},
		hikeKcal() {
			return this.hikeKcalNum > 0 ? String(this.hikeKcalNum) : '--';
		},
		hikeSteps() {
			const d = parseFloat(this.hikeDistance);
			if (!d || d < 0 || d > 100) return '--';
			return String(Math.round(d * 1300));
		},
		hikeWater() {
			const d = parseFloat(this.hikeDistance);
			if (!d || d < 0 || d > 100) return '--';
			return (d * 0.12).toFixed(1) + ' L';
		},
		riceBowls() {
			return Math.max(1, Math.round(this.hikeKcalNum / 200));
		},
		milkTeas() {
			return Math.max(0, Math.round(this.hikeKcalNum / 350));
		},
		habitDoneCount() {
			let n = 0;
			for (let i = 0; i < this.habits.length; i++) {
				if (this.habitChecked[i]) n++;
			}
			return n;
		},
		habitPercent() {
			if (!this.habits.length) return 0;
			return Math.round((this.habitDoneCount / this.habits.length) * 100);
		}
	},
	onLoad() {
		const saved = uni.getStorageSync('health_birthday_v1');
		if (saved) this.birthday = saved;
	},
	onShow() {
		this.loadSavedBirthday();
		this.loadHabits();
		if (typeof uni.showShareMenu === 'function') {
			uni.showShareMenu({
				withShareTicket: true,
				menus: ['shareAppMessage', 'shareTimeline']
			});
		}
	},
	onShareAppMessage() {
		return {
			title: '健康能量站｜徒步 + 自驾游必备的保命小工具🥾',
			path: '/pages/tabbar/health/index',
			imageUrl: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=500&h=400&q=75'
		};
	},
	onShareTimeline() {
		return {
			title: '健康能量站｜徒步 + 自驾游必备的保命小工具🥾',
			query: '',
			imageUrl: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=500&h=400&q=75'
		};
	},
	methods: {
		todayKey() {
			const d = new Date();
			const m = d.getMonth() + 1;
			const day = d.getDate();
			return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
		},
		parseBirthday(str) {
			if (!str) return null;
			const d = new Date(String(str).replace(/-/g, '/'));
			const t = d.getTime();
			return isNaN(t) ? null : d;
		},
		loadSavedBirthday() {
			const saved = uni.getStorageSync('health_birthday_v1');
			if (!saved) {
				this.savedBirthday = '';
				return;
			}
			const b = this.parseBirthday(saved);
			if (!b) return;
			const now = new Date();
			const diff = now.getTime() - b.getTime();
			if (diff < 0) return;
			const dayMs = 24 * 60 * 60 * 1000;
			const days = Math.floor(diff / dayMs);
			this.savedBirthday = saved;
			this.aliveDays = days;
			this.sleepDays = Math.floor((days * 8) / 24);
			let ageYears = now.getFullYear() - b.getFullYear();
			const hadBirthday =
				now.getMonth() > b.getMonth() ||
				(now.getMonth() === b.getMonth() && now.getDate() >= b.getDate());
			if (!hadBirthday) ageYears--;
			this.aliveAge = Math.max(0, ageYears);
			this.age = String(Math.max(0, ageYears));
			let next = new Date(now.getFullYear(), b.getMonth(), b.getDate());
			if (next.getTime() < now.getTime() - dayMs) {
				next = new Date(now.getFullYear() + 1, b.getMonth(), b.getDate());
			}
			const nextDays = Math.ceil((next.getTime() - now.getTime()) / dayMs);
			this.nextBirthdayDays = Math.max(0, nextDays);
		},
		clickButton() {
			const b = this.parseBirthday(this.birthday);
			if (!b) {
				uni.showToast({ title: '先选择一下你的生日嘛～', icon: 'none' });
				return;
			}
			if (b.getTime() > Date.now()) {
				uni.showToast({ title: '生日不能选未来哦，难道是穿越来的？', icon: 'none' });
				return;
			}
			uni.setStorageSync('health_birthday_v1', this.birthday);
			this.loadSavedBirthday();
			this.goTimeCalc();
		},
		goTimeCalc() {
			const time = this.savedBirthday || this.birthday;
			if (!time) {
				uni.showToast({ title: '先选择一下你的生日嘛～', icon: 'none' });
				return;
			}
			uni.navigateTo({
				url: 'timeCalc?time=' + time
			});
		},
		loadHabits() {
			const today = this.todayKey();
			try {
				const data = uni.getStorageSync('health_habits_v1');
				if (data && data.date === today && data.map && typeof data.map === 'object') {
					this.habitChecked = data.map;
				} else {
					this.habitChecked = {};
				}
			} catch (e) {
				this.habitChecked = {};
			}
		},
		toggleHabit(i) {
			const next = !this.habitChecked[i];
			this.habitChecked[i] = next;
			uni.setStorageSync('health_habits_v1', {
				date: this.todayKey(),
				map: this.habitChecked
			});
			if (next) {
				const msgs = ['健康值 +1！', '棒棒哒，继续保持～', '身体给你点了个赞！', '又完成一项，元气满满！'];
				uni.showToast({
					title: msgs[Math.floor(Math.random() * msgs.length)],
					icon: 'none'
				});
			}
		}
	}
};
</script>

<style scoped>
.hp-page {
	min-height: 100vh;
	background: linear-gradient(180deg, #f1fbf5 0%, #fff6ec 26%, #fff0f3 58%, #eef8ff 100%);
	padding-bottom: 60rpx;
	font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
	color: #4a3b45;
	box-sizing: border-box;
}

/* ============ 顶部封面 ============ */
.hero {
	position: relative;
	padding: 28rpx 32rpx 34rpx;
	background: linear-gradient(140deg, #d9f7ec 0%, #fff4d9 52%, #ffe3ed 100%);
	border-radius: 0 0 56rpx 56rpx;
	overflow: hidden;
	box-shadow: 0 12rpx 32rpx rgba(150, 220, 200, 0.24);
}
.hero-blob {
	position: absolute;
	border-radius: 50%;
	opacity: 0.55;
}
.blob-a {
	width: 220rpx;
	height: 220rpx;
	background: #bff1e2;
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
	background: #ffd1e0;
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
	color: #3f9a86;
	background: rgba(255, 255, 255, 0.85);
	padding: 8rpx 20rpx;
	border-radius: 999rpx;
	margin: 0 12rpx 12rpx 0;
	box-shadow: 0 4rpx 10rpx rgba(120, 210, 190, 0.18);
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
	color: #8ab8ac;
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
	color: #7f918b;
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
	animation: bootBounce 1.8s ease-in-out infinite;
}
.mascot-shadow {
	width: 92rpx;
	height: 18rpx;
	border-radius: 50%;
	background: rgba(90, 110, 100, 0.16);
	margin-top: 6rpx;
	animation: shadowPulse 1.8s ease-in-out infinite;
}
@keyframes bootBounce {
	0%, 100% { transform: translateY(0) rotate(4deg); }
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
	box-shadow: 0 6rpx 16rpx rgba(130, 210, 190, 0.18);
	border: 3rpx solid #dcf5ec;
}
.bubble-text {
	font-size: 24rpx;
	color: #6f8a82;
	line-height: 1.5;
	font-weight: 500;
}

/* ============ 通用小节 ============ */
.section {
	margin: 40rpx 24rpx 0;
}
.section:first-of-type {
	margin-top: 28rpx;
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
.sec-icon-mint {
	background: #d8f7ef;
}
.sec-icon-yellow {
	background: #fff1c9;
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

/* ============ 生命余额 ============ */
.life-card {
	background: #ffffff;
	border-radius: 34rpx;
	padding: 28rpx 26rpx 24rpx;
	border: 3rpx solid #fff0f3;
	box-shadow: 0 8rpx 20rpx rgba(255, 170, 190, 0.12);
}
.life-label {
	font-size: 27rpx;
	font-weight: 800;
	color: #4a3b45;
}
.life-picker {
	margin-top: 18rpx;
	background: #fff7f2;
	border-radius: 22rpx;
	padding: 6rpx 10rpx;
}
.life-btn {
	margin-top: 24rpx;
	background: linear-gradient(135deg, #ff8fa9, #ffb37f);
	border-radius: 999rpx;
	padding: 22rpx 0;
	text-align: center;
	font-size: 28rpx;
	font-weight: 800;
	color: #ffffff;
	box-shadow: 0 10rpx 20rpx rgba(255, 143, 169, 0.32);
}
.life-safe {
	display: block;
	margin-top: 16rpx;
	font-size: 20rpx;
	color: #b0a0a8;
	text-align: center;
}
.alive-card {
	margin-top: 20rpx;
	background: linear-gradient(135deg, #fff1c9 0%, #ffe3ea 100%);
	border-radius: 34rpx;
	padding: 28rpx 26rpx 22rpx;
	box-shadow: 0 8rpx 20rpx rgba(255, 170, 160, 0.16);
}
.alive-top {
	display: flex;
	flex-direction: column;
	align-items: center;
}
.alive-label {
	font-size: 25rpx;
	font-weight: 700;
	color: #a34a62;
}
.alive-num-wrap {
	display: flex;
	align-items: baseline;
	margin-top: 6rpx;
}
.alive-days {
	font-size: 84rpx;
	font-weight: 900;
	color: #e05073;
	line-height: 1.1;
}
.alive-unit {
	font-size: 28rpx;
	font-weight: 800;
	color: #c96a7e;
	margin-left: 8rpx;
}
.alive-birth {
	font-size: 22rpx;
	color: #a07a84;
	margin-top: 6rpx;
}
.alive-meta {
	display: flex;
	justify-content: center;
	flex-wrap: wrap;
	margin-top: 18rpx;
}
.alive-chip {
	font-size: 22rpx;
	font-weight: 600;
	color: #8a6570;
	background: rgba(255, 255, 255, 0.72);
	border-radius: 999rpx;
	padding: 8rpx 20rpx;
	margin: 0 8rpx 10rpx;
}
.alive-more {
	margin-top: 12rpx;
	text-align: center;
	font-size: 24rpx;
	font-weight: 800;
	color: #e05073;
}

/* ============ 健康小工具 ============ */
.tool-card {
	background: #ffffff;
	border-radius: 34rpx;
	padding: 26rpx 24rpx 24rpx;
	margin-bottom: 20rpx;
	border: 3rpx solid #eef8ff;
	box-shadow: 0 8rpx 20rpx rgba(170, 200, 255, 0.12);
}
.tool-title-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
}
.tool-title {
	font-size: 29rpx;
	font-weight: 900;
	color: #4a3b45;
}
.tool-badge {
	font-size: 19rpx;
	font-weight: 700;
	color: #4f9c8a;
	background: #e3f9f2;
	border-radius: 999rpx;
	padding: 6rpx 16rpx;
}
.field-row {
	display: flex;
	margin-top: 18rpx;
}
.field {
	flex: 1;
	display: flex;
	flex-direction: column;
	margin-right: 12rpx;
	background: #fff9f4;
	border-radius: 22rpx;
	padding: 14rpx 16rpx;
	border: 3rpx solid #fff0e3;
	min-width: 0;
}
.field:last-child {
	margin-right: 0;
}
.field-row-two .field {
	background: #f6fbf9;
	border-color: #e3f5ef;
}
.field-label {
	font-size: 20rpx;
	color: #a7949e;
	font-weight: 600;
}
.field-input {
	margin-top: 6rpx;
	font-size: 30rpx;
	font-weight: 800;
	color: #4a3b45;
	height: 46rpx;
	line-height: 46rpx;
	min-height: 46rpx;
}
.bmi-result {
	margin-top: 20rpx;
	background: #fffaf3;
	border-radius: 24rpx;
	padding: 20rpx 22rpx 18rpx;
}
.bmi-main {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
}
.bmi-value {
	font-size: 60rpx;
	font-weight: 900;
	color: #4a3b45;
	line-height: 1.1;
}
.bmi-label {
	font-size: 24rpx;
	font-weight: 800;
	padding: 6rpx 18rpx;
	border-radius: 999rpx;
}
.bmi-label.thin {
	color: #5f86d8;
	background: #e5f1ff;
}
.bmi-label.good {
	color: #3fa98f;
	background: #e3faf3;
}
.bmi-label.over {
	color: #d99a1f;
	background: #fff3cd;
}
.bmi-label.obese {
	color: #e05073;
	background: #ffe3ea;
}
.bmi-bar {
	position: relative;
	height: 16rpx;
	border-radius: 999rpx;
	margin-top: 18rpx;
	background: linear-gradient(90deg, #9cc4ff 0%, #8fe3cf 34%, #ffd76e 68%, #ff9eb5 100%);
}
.bmi-marker {
	position: absolute;
	top: -10rpx;
	width: 12rpx;
	height: 36rpx;
	border-radius: 999rpx;
	background: #4a3b45;
	border: 4rpx solid #ffffff;
	box-shadow: 0 2rpx 8rpx rgba(70, 50, 60, 0.3);
	box-sizing: border-box;
	margin-left: -6rpx;
}
.bmi-scale {
	display: flex;
	justify-content: space-between;
	font-size: 18rpx;
	color: #b3a2aa;
	margin-top: 8rpx;
}
.bmi-advice {
	display: block;
	font-size: 22rpx;
	line-height: 1.5;
	color: #9a7a6a;
	margin-top: 12rpx;
	background: #fff;
	border-radius: 18rpx;
	padding: 12rpx 16rpx;
}
.bmi-empty {
	margin-top: 20rpx;
	font-size: 23rpx;
	color: #b0a0a8;
	background: #fffaf3;
	border-radius: 20rpx;
	padding: 20rpx;
	text-align: center;
}
.mini-grid {
	display: flex;
	margin-top: 16rpx;
}
.mini-card {
	flex: 1;
	background: #fff7fb;
	border-radius: 24rpx;
	padding: 18rpx 10rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	margin-right: 12rpx;
}
.mini-card:last-child {
	margin-right: 0;
	background: #f2fbf8;
}
.mini-icon {
	font-size: 32rpx;
}
.mini-value {
	font-size: 34rpx;
	font-weight: 900;
	color: #4a3b45;
	margin-top: 4rpx;
}
.mini-label {
	font-size: 19rpx;
	color: #a7949e;
	margin-top: 2rpx;
}
.hike-grid {
	display: flex;
	flex-wrap: wrap;
	margin-top: 16rpx;
}
.hike-item {
	width: 48%;
	margin: 0 4% 12rpx 0;
	box-sizing: border-box;
	background: #f2fbf8;
	border-radius: 24rpx;
	padding: 18rpx 12rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
}
.hike-item:nth-child(2n) {
	margin-right: 0;
}
.hike-item-hot {
	background: linear-gradient(135deg, #fff1c9, #ffe3ea);
}
.hike-value {
	font-size: 36rpx;
	font-weight: 900;
	color: #3fa98f;
}
.hike-item-hot .hike-value {
	color: #e05073;
}
.hike-label {
	font-size: 19rpx;
	color: #8fa8a0;
	margin-top: 4rpx;
}
.hike-eq {
	margin-top: 6rpx;
	background: #fff8ec;
	border-radius: 20rpx;
	padding: 16rpx 18rpx;
	font-size: 23rpx;
	line-height: 1.5;
	color: #9a6c55;
	font-weight: 600;
}
.hike-safe {
	display: block;
	font-size: 19rpx;
	color: #b9aab1;
	margin-top: 12rpx;
}

/* ============ 今日打卡 ============ */
.habit-card {
	background: #ffffff;
	border-radius: 34rpx;
	padding: 24rpx 26rpx 20rpx;
	border: 3rpx solid #fff6e3;
	box-shadow: 0 8rpx 20rpx rgba(255, 190, 140, 0.12);
}
.habit-progress {
	display: flex;
	align-items: center;
	margin-bottom: 10rpx;
}
.habit-bar {
	flex: 1;
	height: 20rpx;
	background: #fff3e6;
	border-radius: 999rpx;
	overflow: hidden;
}
.habit-fill {
	height: 100%;
	border-radius: 999rpx;
	background: linear-gradient(90deg, #ffd76e, #ffb37f);
	transition: width 0.3s ease;
}
.habit-fill.full {
	background: linear-gradient(90deg, #6fe0c8, #9be7a9);
}
.habit-percent {
	margin-left: 16rpx;
	font-size: 24rpx;
	font-weight: 900;
	color: #d99a1f;
}
.habit-item {
	display: flex;
	align-items: center;
	padding: 20rpx 0;
	border-bottom: 2rpx dashed #f6ead9;
}
.habit-item:last-of-type {
	border-bottom: none;
}
.habit-box {
	width: 42rpx;
	height: 42rpx;
	border-radius: 14rpx;
	border: 4rpx solid #ffe0a8;
	background: #ffffff;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 14rpx;
	flex-shrink: 0;
	font-size: 24rpx;
	font-weight: 900;
	color: #ffffff;
}
.habit-box.on {
	background: #ffb84d;
	border-color: #ffb84d;
}
.habit-icon {
	font-size: 32rpx;
	margin-right: 12rpx;
}
.habit-text {
	font-size: 26rpx;
	color: #5f505a;
	font-weight: 600;
	line-height: 1.4;
}
.habit-item.done .habit-text {
	color: #b0a3ab;
	text-decoration: line-through;
}
.habit-ready {
	margin-top: 14rpx;
	background: linear-gradient(135deg, #fff4d6, #ffe5ee);
	border-radius: 22rpx;
	padding: 18rpx 22rpx;
	font-size: 24rpx;
	font-weight: 700;
	color: #d07a3e;
	text-align: center;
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
