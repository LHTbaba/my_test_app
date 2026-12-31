const KEY_TOTAL = 'game_stats_total_v1';
const KEY_DATE = 'game_stats_date_v1';
const KEY_TODAY = 'game_stats_today_v1';

function todayStr() {
	const d = new Date();
	return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}

export function recordPlay() {
	try {
		const today = todayStr();
		const total = Number(uni.getStorageSync(KEY_TOTAL) || 0) + 1;
		const lastDate = uni.getStorageSync(KEY_DATE);
		const todayCount = lastDate === today ? Number(uni.getStorageSync(KEY_TODAY) || 0) + 1 : 1;
		uni.setStorageSync(KEY_TOTAL, total);
		uni.setStorageSync(KEY_DATE, today);
		uni.setStorageSync(KEY_TODAY, todayCount);
	} catch (e) {}
}

export function getPlayStats() {
	try {
		const today = todayStr();
		const total = Number(uni.getStorageSync(KEY_TOTAL) || 0);
		const lastDate = uni.getStorageSync(KEY_DATE);
		const todayCount = lastDate === today ? Number(uni.getStorageSync(KEY_TODAY) || 0) : 0;
		return { total, today: todayCount };
	} catch (e) {
		return { total: 0, today: 0 };
	}
}
