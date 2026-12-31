<template>
	<view class="photo-page">
		<!-- 顶部封面 -->
		<view class="hero">
			<view class="hero-blob blob-a"></view>
			<view class="hero-blob blob-b"></view>
			<view class="hero-blob blob-c"></view>

			<view class="hero-badges">
				<text class="hero-pill">📷 Ace Pro 2</text>
				<text class="hero-pill">🎥 视频为主</text>
				<text class="hero-pill">🚗 自驾出片</text>
			</view>

			<view class="hero-main">
				<view class="hero-titles">
					<text class="hero-kicker">DRIVE &amp; SHOOT</text>
					<text class="hero-title">副驾出片指南</text>
					<text class="hero-sub">4 组镜头 · 把自驾拍成一部小公路片</text>
				</view>
				<view class="mascot-wrap">
					<view class="mascot">🎥</view>
					<view class="mascot-shadow"></view>
				</view>
			</view>

			<view class="bubble">
				<text class="bubble-text">司机负责开，你负责拍——出片了是全家回忆，翻车了是全家笑料～</text>
			</view>
		</view>

		<!-- 数据卡 -->
		<view class="stats-card">
			<view class="stat">
				<text class="stat-num">{{ shots.length }}</text>
				<text class="stat-label">组镜头脚本</text>
			</view>
			<view class="stat-divider"></view>
			<view class="stat">
				<text class="stat-num">{{ doneShotCount }}/{{ shots.length }}</text>
				<text class="stat-label">已拍镜头</text>
			</view>
			<view class="stat-divider"></view>
			<view class="stat">
				<text class="stat-num">{{ checkedCount }}/{{ checklist.length }}</text>
				<text class="stat-label">准备就绪</text>
			</view>
		</view>

		<!-- 器材速查 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-pink">📷</view>
				<view class="sec-titles">
					<text class="sec-title">本次器材｜影石 Insta360 Ace Pro 2</text>
					<text class="sec-sub">先记住这几个关键指标，参数更好懂</text>
				</view>
			</view>

			<view class="spec-card">
				<view class="spec-item" v-for="sp in cameraSpecs" :key="sp.label">
					<text class="spec-icon">{{ sp.icon }}</text>
					<view class="spec-texts">
						<text class="spec-label">{{ sp.label }}</text>
						<text class="spec-value">{{ sp.value }}</text>
					</view>
				</view>
			</view>
		</view>

		<!-- 镜头脚本 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-yellow">🎬</view>
				<view class="sec-titles">
					<text class="sec-title">四组必拍镜头</text>
					<text class="sec-sub">点一下切换，每组的机位、参数、小抄都给你排好了</text>
				</view>
			</view>

			<scroll-view class="shot-tabs" scroll-x="true" :show-scrollbar="false">
				<view class="shot-tab-row">
					<view
						class="shot-tab"
						v-for="(s, idx) in shots"
						:key="s.id"
						:class="{ 'tab-active': activeShot === idx }"
						@tap="activeShot = idx"
					>
						<text class="tab-emoji">{{ s.emoji }}</text>
						<text class="tab-name">{{ s.short }}</text>
						<text class="tab-done" v-if="isShotDone(s.id)">✓ 已拍</text>
					</view>
				</view>
			</scroll-view>

			<view class="shot-card">
				<view class="shot-hero" :style="{ background: currentShot.palette }">
					<view class="shot-hero-top">
						<text class="shot-no">{{ currentShot.no }}</text>
						<text class="shot-tag">{{ currentShot.tag }}</text>
						<view class="shot-done-badge" v-if="isShotDone(currentShot.id)">
							<text>✓ 已拍</text>
						</view>
					</view>
					<text class="shot-emoji">{{ currentShot.emoji }}</text>
					<view class="shot-hero-bottom">
						<text class="shot-title">{{ currentShot.title }}</text>
						<text class="shot-desc">{{ currentShot.desc }}</text>
					</view>
				</view>

				<view class="shot-body">
					<view class="meta-grid">
						<view class="meta-item">
							<text class="meta-label">⏰ 最佳时机</text>
							<text class="meta-val">{{ currentShot.timing }}</text>
						</view>
						<view class="meta-item">
							<text class="meta-label">⏱ 建议时长</text>
							<text class="meta-val">{{ currentShot.duration }}</text>
						</view>
					</view>

					<view class="block">
						<text class="block-title">🎬 机位 &amp; 运镜</text>
						<view class="step" v-for="(st, i) in currentShot.steps" :key="i">
							<text class="step-no">{{ i + 1 }}</text>
							<text class="step-text">{{ st }}</text>
						</view>
					</view>

					<view class="block">
						<text class="block-title">🎛 参数设置（Ace Pro 2）</text>
						<view class="param-table">
							<view class="param-row" v-for="(p, i) in currentShot.params" :key="i">
								<text class="param-label">{{ p.label }}</text>
								<view class="param-right">
									<text class="param-value">{{ p.value }}</text>
									<text class="param-note" v-if="p.note">{{ p.note }}</text>
								</view>
							</view>
						</view>
					</view>

					<view class="block">
						<text class="block-title">💡 出片小抄</text>
						<view class="tip-item" v-for="(t, i) in currentShot.tips" :key="i">
							<text class="tip-dot">•</text>
							<text class="tip-text">{{ t }}</text>
						</view>
					</view>

					<view class="shot-actions">
						<view class="btn btn-ghost" @tap="copyParams">
							<text>📋 复制本组参数</text>
						</view>
						<view
							class="btn"
							:class="isShotDone(currentShot.id) ? 'btn-done' : 'btn-primary'"
							@tap="toggleShotDone(currentShot.id)"
						>
							<text>{{ isShotDone(currentShot.id) ? '✓ 已拍完（点击取消）' : '✅ 标记已拍' }}</text>
						</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 出发前检查清单 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-mint">🎒</view>
				<view class="sec-titles">
					<text class="sec-title">出发前设备检查</text>
					<text class="sec-sub">点一下打勾，进度保存在本机</text>
				</view>
				<view class="reset-link" v-if="checkedCount > 0" @tap="resetChecklist">
					<text>清空</text>
				</view>
			</view>

			<view class="check-card">
				<view class="check-progress">
					<view class="check-bar">
						<view class="check-fill" :style="{ width: checkPercent + '%' }"></view>
					</view>
					<text class="check-percent">{{ checkPercent }}%</text>
				</view>
				<view
					class="check-item"
					v-for="item in checklist"
					:key="item.id"
					:class="{ 'check-done': isChecked(item.id) }"
					@tap="toggleCheck(item.id)"
				>
					<view class="check-box">
						<text v-if="isChecked(item.id)">✓</text>
					</view>
					<text class="check-label">{{ item.label }}</text>
				</view>
			</view>
		</view>

		<!-- 成片剪辑思路 -->
		<view class="section">
			<view class="sec-head">
				<view class="sec-icon sec-icon-purple">🎞️</view>
				<view class="sec-titles">
					<text class="sec-title">一条 30 秒成片怎么排？</text>
					<text class="sec-sub">出发 → 在路上 → 日落 → 古建 → 美食，一条顺到底</text>
				</view>
			</view>

			<view class="story-card">
				<view class="story-item" v-for="(sb, i) in storyboard" :key="i">
					<view class="story-time" :style="{ background: sb.color }">
						<text class="story-emoji">{{ sb.emoji }}</text>
						<text class="story-clock">{{ sb.time }}</text>
					</view>
					<view class="story-texts">
						<text class="story-title">{{ sb.title }}</text>
						<text class="story-desc">{{ sb.desc }}</text>
					</view>
				</view>
			</view>

			<view class="edit-card">
				<text class="edit-title">✂️ 剪辑 &amp; 导出小贴士</text>
				<view class="edit-tip" v-for="(t, i) in editTips" :key="i">
					<text class="tip-dot">•</text>
					<text class="tip-text">{{ t }}</text>
				</view>
			</view>
		</view>

		<view class="foot-note">
			<text>📖 参数整理自影石 Insta360 Ace Pro 2 官方规格与官方拍摄指南，仅作拍摄参考；实际选项与效果以机内固件版本及现场光线为准。部分滤镜需固件 v2.0.3 及以上。</text>
		</view>
	</view>
</template>

<script>
	const SHOTS_KEY = 'photo_shots_done_v1';
	const CHECK_KEY = 'photo_checklist_v1';

	const CAMERA_SPECS = [
		{ icon: '📷', label: '传感器', value: '1/1.3 英寸 8K 大底' },
		{ icon: '🔭', label: '镜头', value: '徕卡 Summarit · F2.6 · 157° 超广角' },
		{ icon: '🎞️', label: '视频规格', value: '8K30 / 4K60 运动 HDR / 4K120 慢动作' },
		{ icon: '🌙', label: '夜景', value: '夜景录像 + 夜景增强（PureVideo）' },
		{ icon: '🎯', label: '防抖', value: 'FlowState 防抖 + 水平锁定' },
		{ icon: '🖥️', label: '屏幕', value: '2.5 英寸 180° 翻转触屏' },
		{ icon: '💾', label: '存储', value: '最高 1TB microSD（建议 UHS-I V30+ / exFAT）' },
		{ icon: '🔋', label: '续航', value: '1800mAh · 30W 快充约 47 分钟' },
		{ icon: '🎙️', label: '音频', value: '智能降风噪 / 智能人声增强 / 立体声' },
		{ icon: '💧', label: '防护', value: '裸机 12 米防水（记得装好防风罩）' }
	];

	const SHOTS = [
		{
			id: 'departure',
			no: '01',
			emoji: '🛣️',
			short: '出发延时',
			tag: '延时摄影 · 城市 / 高速车流',
			title: '出发延时｜城市 & 高速车流',
			desc: '把 10 分钟的车流压缩成几十秒的穿梭感，一开场就有公路片味道。',
			palette: 'linear-gradient(150deg, #ffe9c9 0%, #ffc9b3 46%, #c9b8ff 100%)',
			timing: '出发前清晨，或傍晚蓝调时刻（日落后 20–30 分钟车灯最出片）',
			duration: '录制 5–10 分钟 → 成片约 20–40 秒',
			steps: [
				'选机位：城市选人行天桥或路口高处俯拍；高速选服务区天桥/观景台，严禁在应急车道停车拍摄。',
				'固定相机：磁吸快拆 + 吸盘/三脚架架稳，让车流方向形成对角线，画面留出 1/3 天空。',
				'切到「延时摄影」模式，上滑屏幕进入参数页，在「场景」里选「人来车往」（官方预设：0.5 秒间隔 / 10 分钟录制）。',
				'按下快门后别碰相机：5 分钟素材 = 600 帧 ÷ 30fps ≈ 20 秒成片；10 分钟 ≈ 40 秒。',
				'想拍行驶中的穿梭感：改用「移动延时」4K 16:9@30fps，由副驾提前固定好吸盘再开拍，司机专心看路。'
			],
			params: [
				{ label: '拍摄模式', value: '延时摄影（场景：人来车往）', note: 'Ace Pro 2 机内场景预设：0.5 秒间隔 / 10 分钟' },
				{ label: '分辨率 / 帧率', value: '4K (16:9) @30fps', note: '追求细节可用 8K@30fps，但更占卡、升温更快' },
				{ label: '间隔 / 时长', value: '0.5 秒 / 5–10 分钟', note: '5 分钟→约 20 秒成片；10 分钟→约 40 秒（30fps）' },
				{ label: '视场角 FOV', value: 'MEGA 自然广角', note: '官方推荐街景/建筑，畸变小、线条更直' },
				{ label: '曝光补偿 EV', value: '0（黄昏可 -0.3）', note: '保住天空高光，车灯不过曝' },
				{ label: '白平衡', value: '自动', note: '夜间灯光复杂可手动 4000–4500K 更干净' },
				{ label: '曝光策略', value: '抗频闪', note: '有路灯、LED 屏时减少条纹' },
				{ label: '防抖', value: '标准（固定机位可选关闭）', note: '三脚架/吸盘足够稳时关闭可保留更大视角' },
				{ label: '滤镜', value: '徕卡自然 / 都市', note: '城市线条与霓虹更高级' },
				{ label: '供电', value: '满电或接充电宝', note: '1800mAh 支持 30W 快充，长时间录制更安心' }
			],
			tips: [
				'出发前先把参数设好，别等车队集合了还在现场翻菜单。',
				'延时摄影期间相机必须固定不动，轻微晃动都会让成片「抖成筛子」。',
				'城市拍蓝调时刻最出片：天还有层次，路灯和车灯已经亮起来。',
				'高速上千万别为了机位在应急车道停车；服务区天桥一样能拍出车流光带。',
				'人和相机都站在护栏内侧，相机加防丢绳，安全永远第一。'
			]
		},
		{
			id: 'sunset',
			no: '02',
			emoji: '🌅',
			short: '富春江日落',
			tag: '运动 HDR · 日落 / 慢动作',
			title: '富春江日落｜金光、江面与归舟',
			desc: '用 4K60 运动 HDR 保住晚霞层次，再切 4K120 慢动作拍江面金光。',
			palette: 'linear-gradient(150deg, #ffdcb8 0%, #ff9f8a 48%, #b37bd8 100%)',
			timing: '日落前 30 分钟到日落后 20 分钟（黄金时刻 → 蓝调时刻）',
			duration: '主镜头每条 15–20 秒，拍 3–5 条不同构图',
			steps: [
				'先找前景：礁石、芦苇、栈道或一叶小舟，把太阳放在画面三分线上。',
				'低机位：翻转屏折到 90° 贴水面拍倒影；也可以架三脚架拍 180° 视角。',
				'主镜头：录像模式 4K60 + 运动 HDR，先拍 15–20 秒大环境镜头。',
				'细节镜头：切慢动作 4K120，拍江面波纹、游船划过、飞鸟掠过（慢 4 倍超治愈）。',
				'太阳特写：双击屏幕开启 2x Clarity Zoom 无损变焦，拉近拍「咸蛋黄」落日。'
			],
			params: [
				{ label: '拍摄模式', value: '录像（开启运动 HDR）', note: '官方提示 Active HDR 适合日出日落等大光比场景' },
				{ label: '分辨率 / 帧率', value: '4K (16:9) @60fps', note: '运动 HDR 最高支持 4K60' },
				{ label: '慢动作备选', value: '4K (16:9) @120fps', note: '水面、归舟、飞鸟的慢动作很出片' },
				{ label: '视场角 FOV', value: 'MEGA 自然广角', note: '江面开阔又不变形；想更震撼可切 UltraWide' },
				{ label: '曝光补偿 EV', value: '-0.3 ~ -1.0', note: '宁欠勿过，先保住太阳和晚霞的层次' },
				{ label: '白平衡', value: '自动（或 5000–5600K）', note: '自动偏冷时手动锁 5500K，晚霞更橙更暖' },
				{ label: 'ISO / 快门', value: 'ISO Auto（建议上限 400–800）', note: '光线变暗再逐步放宽 ISO；60fps 快门下限 1/60 秒' },
				{ label: '曝光策略', value: '抗频闪', note: '亮度稳定、画面自然' },
				{ label: '防抖', value: '标准 + 水平锁定', note: '江平线与地平线更稳' },
				{ label: '滤镜', value: '徕卡自然 / 暖调 / 南法假日', note: '滤镜随拍摄模式支持情况以机内为准' },
				{ label: '音频', value: '立体声 / 原声', note: '录进江风与浪声，风声大就加装防风罩或开智能降风噪' }
			],
			tips: [
				'日落变光非常快：先拍大环境，再拍慢动作，最后留 5 分钟专门拍太阳特写。',
				'别只拍太阳：加入前景（树枝、礁石、人影）画面才有故事感。',
				'让同行的人背对镜头站在江边，落日从肩后打过来，剪影直接封神。',
				'时间充裕可切「延时摄影 → 场景：日出日落」官方预设（5 秒间隔 / 2 小时）拍云霞流动，记得带三脚架和充电宝。',
				'算好天黑时间，提前收器材；江边湿滑，脚下和相机都要照顾到。'
			]
		},
		{
			id: 'temple',
			no: '03',
			emoji: '🏯',
			short: '寺庙建筑',
			tag: '运动 HDR · 建筑 / 细节慢动作',
			title: '寺庙建筑｜飞檐、香火与光影',
			desc: '用自然广角拍出飞檐线条，再用 4K120 慢动作留住香烟与风铃。',
			palette: 'linear-gradient(150deg, #ffe6c7 0%, #e8b98a 48%, #b07a9a 100%)',
			timing: '上午 9–11 点或下午 4–5 点侧光；殿内偏暗时交给运动 HDR',
			duration: '每个机位 8–15 秒，整组拍 6–8 个镜头',
			steps: [
				'先拍全景：站在殿前中轴线或偏 45° 拍对称/对角线构图，把飞檐四角收进画面。',
				'低机位仰拍：翻转屏折到 0–90° 放低相机，从下往上慢摇拍飞檐、匾额和藻井。',
				'细节：双击开启 2x Clarity Zoom 拍斗拱、雕花、石狮、灯笼，比后期裁切清晰得多。',
				'慢动作：切 4K120 拍香炉青烟、檐角风铃、飞鸟掠过、衣角飘动。',
				'补一条「光影落在红墙上」的 5 秒空镜，剪辑时当转场超好用。'
			],
			params: [
				{ label: '拍摄模式', value: '录像（开启运动 HDR）', note: '室外亮、殿内暗，HDR 同时保住高光与阴影' },
				{ label: '分辨率 / 帧率', value: '4K (16:9) @60fps', note: '方便后期微慢放；细节镜头切「慢动作 4K120」' },
				{ label: '照片备选', value: '拍照 / HDR 拍照（最高 5000 万像素）', note: '部分档位支持 HDR；顺手留几张高像素壁纸' },
				{ label: '视场角 FOV', value: 'MEGA 自然广角', note: '官方推荐街景/建筑，横平竖直、畸变小' },
				{ label: '曝光补偿 EV', value: '0 ~ -0.3', note: '红墙、金顶容易过曝，略降一点更耐看' },
				{ label: '白平衡', value: '自动（或 5200–5600K）', note: '还原木质与红墙的本色' },
				{ label: 'ISO / 快门', value: 'ISO Auto 100–800', note: '白天保持低 ISO，画面更干净' },
				{ label: '防抖', value: '标准 + 水平锁定', note: '仰拍、走动时画面保持水平' },
				{ label: '滤镜', value: '徕卡自然 / 复古港风', note: '徕卡自然低饱和高对比；复古港风需固件 v2.0.3+' },
				{ label: '音频', value: '立体声 / 原声', note: '录下风铃、钟声、诵经声更沉浸；风大可用智能降风噪' }
			],
			tips: [
				'寺庙礼仪放第一位：留意殿内是否允许拍摄，不拍僧人正脸，不打扰礼佛香客。',
				'穿长裤/长裙入园，帽子墨镜先收好，拍得再美也要尊重当地习俗。',
				'仰拍时给相机系上防丢绳，举着机器往后退之前先看看身后有没有人。',
				'红墙 + 光影适合等：等阳光从檐角漏下来的那两分钟再按录制，质感直接翻倍。',
				'先用 4K60 拍完，后期降到 24/30fps 会更有电影感。'
			]
		},
		{
			id: 'food',
			no: '04',
			emoji: '🍜',
			short: '美食 Vlog',
			tag: 'Vlog · 人声增强 · 慢动作',
			title: '美食 Vlog｜副驾先替你们尝一口',
			desc: '翻转屏 180° 自拍口播 + 2x 无损变焦拍食物，热气用 4K120 慢动作拉满食欲。',
			palette: 'linear-gradient(150deg, #ffe1d6 0%, #ffb99e 48%, #ffd166 100%)',
			timing: '上菜后 1 分钟内（热气还在、冰饮还没化）',
			duration: '口播 10–15 秒 + 食物镜头 5–8 秒 × 3–4 条',
			steps: [
				'先拍环境：进店/上菜前扫一圈，招牌、热气、满桌菜拍 3–5 秒。',
				'自拍口播：翻转屏翻到 180°，FOV 切 LINEAR 线性，镜头略高于视线一点更显脸小。',
				'食物镜头：45° 侧俯拍 + 90° 俯拍各来一条；想拍近景用 2x Clarity Zoom，别把镜头怼进盘子里。',
				'灵魂动作：切慢动作 4K120，拍热气袅袅、倒茶/倒饮料、夹起拉丝的瞬间。',
				'收尾：夹起食物递向镜头的 POV 镜头，或说一句安利台词，方便剪辑收尾。'
			],
			params: [
				{ label: '拍摄模式', value: '录像（运动 HDR）', note: '店内灯光暗时切「夜景录像」4K30 + 夜景增强' },
				{ label: '分辨率 / 帧率', value: '4K (16:9) @60fps', note: '后期可轻慢放；热气/倒饮料切「慢动作 4K120」' },
				{ label: '视场角 FOV', value: 'LINEAR 线性', note: '官方推荐 Vlog/人脸，脸部不变形；拍环境可换 MEGA' },
				{ label: '曝光补偿 EV', value: '0 ~ +0.3', note: '让食物更明亮诱人，注意别过曝' },
				{ label: '白平衡', value: '自动（或 4000–4500K）', note: '偏暖色温让菜品更有食欲' },
				{ label: 'ISO / 夜景', value: 'ISO Auto 100–400', note: '暗光餐厅用夜景录像 4K30，夜景增强默认开启' },
				{ label: '曝光策略', value: '抗频闪', note: '避免天花板 LED 灯在画面里出现条纹' },
				{ label: '防抖', value: '标准', note: '手持走动拍 vlog 也稳' },
				{ label: '翻转屏', value: '180° 自拍取景', note: '拍食物时翻回常规角度即可' },
				{ label: '滤镜', value: '徕卡鲜艳 / 暖调', note: '官方推荐家庭/静物用徕卡鲜艳，色彩明亮饱和' },
				{ label: '音频', value: '智能人声增强', note: '口播人声更清楚；户外可换智能降风噪；外接无线麦更佳' }
			],
			tips: [
				'口播万能句式：「开了 X 小时车，第一口先给 XXX！」「替你们试过了，这道菜……」。',
				'拍摄前跟同行和店家打声招呼，别把邻桌客人和服务员正脸带进画面。',
				'先拍再吃：热气只能等一次，拍完再动筷子也不迟。',
				'自拍时眼睛看镜头别盯屏幕；用翻转屏 180° 取景更自然，也可以把相机夹在衣领上拍 POV。',
				'4K 素材后期用 H.265 高码率导出，别用低码率 1080p 浪费画质。'
			]
		}
	];

	const CHECKLIST = [
		{ id: 'battery', label: '电池充满 + 备用电池 / 充电宝（1800mAh，支持 30W 快充）' },
		{ id: 'card', label: '内存卡 ≥ UHS-I V30、exFAT 格式、容量充足（最高支持 1TB）' },
		{ id: 'lens', label: '擦净镜头与保护镜，装好防风罩和保护盖' },
		{ id: 'mount', label: '磁吸快拆 + 吸盘 / 三脚架 / 自拍杆固定牢靠，系好防丢绳' },
		{ id: 'settings', label: '常用参数预设：4K60 运动 HDR + 标准防抖 + 抗频闪' },
		{ id: 'audio', label: '试录 5 秒测试收音：口播用人声增强，户外用降风噪' },
		{ id: 'safety', label: '副驾操作相机、司机专心看路；高速不在应急车道停车' },
		{ id: 'respect', label: '寺庙遵守禁拍提示，餐厅拍摄先征得店家与同行同意' }
	];

	const STORYBOARD = [
		{ emoji: '🛣️', time: '0–4s', title: '出发延时', desc: '城市车流 / 高速车灯延时快剪开场，配汽笛或引擎声，直接带感。', color: '#fff0d6' },
		{ emoji: '🚗', time: '4–8s', title: '在路上', desc: '公路空镜 + 后视镜 / 车窗 / 路牌细节，把「出发感」立起来。', color: '#ffe4ec' },
		{ emoji: '🌅', time: '8–16s', title: '富春江日落', desc: '4K60 大景打底，中间插一段 4K120 江面慢动作做情绪停顿。', color: '#ffe0d6' },
		{ emoji: '🏯', time: '16–24s', title: '寺庙建筑', desc: '仰拍飞檐慢摇 + 青烟慢动作，节奏放慢，画面干净有氛围。', color: '#f0e4ff' },
		{ emoji: '🍜', time: '24–30s', title: '美食 Vlog', desc: '口播安利一句 + 热气慢动作收尾，举杯/举筷结束，留足回味。', color: '#fff1c9' }
	];

	const EDIT_TIPS = [
		'统一调色：尽量用同一款滤镜本色拍摄，后期在 Insta360 App / Studio 里再统一微调。',
		'4K 素材导出建议 H.265 高码率，别导出低码率 1080p，画质优势全浪费了。',
		'转场不必花哨：甩镜、遮挡、速度变化就够用，30 秒左右节奏最舒服。',
		'竖屏发朋友圈/短视频平台？可用自由比例录像（4K 4:3）拍，后期按需要裁成竖屏，前期多留一点构图余量。'
	];

	export default {
		data() {
			return {
				activeShot: 0,
				shots: SHOTS,
				cameraSpecs: CAMERA_SPECS,
				checklist: CHECKLIST,
				storyboard: STORYBOARD,
				editTips: EDIT_TIPS,
				shotDone: [],
				checkedIds: []
			};
		},
		computed: {
			currentShot() {
				return this.shots[this.activeShot] || this.shots[0];
			},
			doneShotCount() {
				let n = 0;
				for (let i = 0; i < this.shots.length; i++) {
					if (this.shotDone.indexOf(this.shots[i].id) !== -1) n++;
				}
				return n;
			},
			checkedCount() {
				let n = 0;
				for (let i = 0; i < this.checklist.length; i++) {
					if (this.checkedIds.indexOf(this.checklist[i].id) !== -1) n++;
				}
				return n;
			},
			checkPercent() {
				if (!this.checklist.length) return 0;
				return Math.round((this.checkedCount / this.checklist.length) * 100);
			}
		},
		onLoad() {
			try {
				const savedShots = uni.getStorageSync(SHOTS_KEY);
				if (Array.isArray(savedShots)) this.shotDone = savedShots;
			} catch (e) {}
			try {
				const savedChecks = uni.getStorageSync(CHECK_KEY);
				if (Array.isArray(savedChecks)) this.checkedIds = savedChecks;
			} catch (e) {}
		},
		methods: {
			isShotDone(id) {
				return this.shotDone.indexOf(id) !== -1;
			},
			toggleShotDone(id) {
				if (this.isShotDone(id)) {
					this.shotDone = this.shotDone.filter(x => x !== id);
					uni.showToast({ title: '已取消「已拍」标记', icon: 'none' });
				} else {
					this.shotDone = this.shotDone.concat([id]);
					uni.showToast({ title: '已标记拍完，坐等成片 🎬', icon: 'none' });
				}
				try {
					uni.setStorageSync(SHOTS_KEY, this.shotDone);
				} catch (e) {}
			},
			isChecked(id) {
				return this.checkedIds.indexOf(id) !== -1;
			},
			toggleCheck(id) {
				if (this.isChecked(id)) {
					this.checkedIds = this.checkedIds.filter(x => x !== id);
				} else {
					this.checkedIds = this.checkedIds.concat([id]);
				}
				try {
					uni.setStorageSync(CHECK_KEY, this.checkedIds);
				} catch (e) {}
			},
			resetChecklist() {
				this.checkedIds = [];
				try {
					uni.setStorageSync(CHECK_KEY, []);
				} catch (e) {}
				uni.showToast({ title: '检查清单已清空', icon: 'none' });
			},
			copyParams() {
				const s = this.currentShot;
				const lines = ['【' + s.title + '】Ace Pro 2 拍摄参数'];
				for (let i = 0; i < s.params.length; i++) {
					const p = s.params[i];
					lines.push(p.label + '：' + p.value + (p.note ? '（' + p.note + '）' : ''));
				}
				lines.push('最佳时机：' + s.timing);
				lines.push('建议时长：' + s.duration);
				lines.push('安全第一：副驾操作相机，司机专心看路～');
				uni.setClipboardData({
					data: lines.join('\n'),
					success: () => {
						uni.showToast({ title: '参数已复制，开拍！', icon: 'none' });
					}
				});
			}
		}
	};
</script>

<style scoped>
.photo-page {
	min-height: 100vh;
	background: linear-gradient(180deg, #fff4ea 0%, #fff0f3 24%, #eef6ff 60%, #fffaf0 100%);
	padding-bottom: 60rpx;
	font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
	color: #4a3b45;
	box-sizing: border-box;
}

/* ============ 顶部封面 ============ */
.hero {
	position: relative;
	padding: 28rpx 32rpx 34rpx;
	background: linear-gradient(140deg, #ffe6d6 0%, #ffe3ee 48%, #dcecff 100%);
	border-radius: 0 0 56rpx 56rpx;
	overflow: hidden;
	box-shadow: 0 12rpx 32rpx rgba(255, 170, 180, 0.22);
}
.hero-blob {
	position: absolute;
	border-radius: 50%;
	opacity: 0.55;
}
.blob-a {
	width: 220rpx;
	height: 220rpx;
	background: #ffd6c2;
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
	animation: camBounce 1.8s ease-in-out infinite;
}
.mascot-shadow {
	width: 92rpx;
	height: 18rpx;
	border-radius: 50%;
	background: rgba(140, 100, 120, 0.16);
	margin-top: 6rpx;
	animation: shadowPulse 1.8s ease-in-out infinite;
}
@keyframes camBounce {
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
	box-shadow: 0 6rpx 16rpx rgba(255, 170, 190, 0.18);
	border: 3rpx solid #ffe4ec;
}
.bubble-text {
	font-size: 24rpx;
	color: #8f7380;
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
	font-size: 40rpx;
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
.sec-icon-mint {
	background: #d8f7ef;
}
.sec-icon-purple {
	background: #ebe4ff;
}
.sec-titles {
	display: flex;
	flex-direction: column;
	flex: 1;
	min-width: 0;
}
.sec-title {
	font-size: 33rpx;
	font-weight: 900;
	color: #4a3b45;
}
.sec-sub {
	font-size: 21rpx;
	color: #a7949e;
	margin-top: 4rpx;
	line-height: 1.4;
}

/* ============ 器材速查 ============ */
.spec-card {
	background: #ffffff;
	border-radius: 32rpx;
	border: 2rpx solid #ffe9ee;
	box-shadow: 0 10rpx 26rpx rgba(255, 160, 180, 0.12);
	padding: 10rpx 20rpx;
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
}
.spec-item {
	width: calc((100% - 12rpx) / 2);
	display: flex;
	align-items: flex-start;
	padding: 16rpx 0;
	box-sizing: border-box;
}
.spec-icon {
	font-size: 32rpx;
	line-height: 1.3;
	margin-right: 10rpx;
	flex-shrink: 0;
}
.spec-texts {
	display: flex;
	flex-direction: column;
	flex: 1;
	min-width: 0;
}
.spec-label {
	font-size: 20rpx;
	color: #b09aa5;
	font-weight: 700;
}
.spec-value {
	font-size: 21rpx;
	color: #5c4a54;
	font-weight: 700;
	line-height: 1.45;
	margin-top: 4rpx;
}

/* ============ 镜头 tabs ============ */
.shot-tabs {
	margin: 0 -24rpx 18rpx;
	width: auto;
	white-space: nowrap;
}
.shot-tab-row {
	display: inline-flex;
	padding: 2rpx 24rpx;
}
.shot-tab {
	position: relative;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	margin-right: 12rpx;
	padding: 14rpx 24rpx;
	border-radius: 999rpx;
	background: #ffffff;
	border: 2rpx solid #ffe0ea;
	color: #9b8791;
	font-size: 24rpx;
	font-weight: 800;
	box-shadow: 0 4rpx 10rpx rgba(255, 170, 190, 0.12);
}
.tab-emoji {
	margin-right: 8rpx;
	font-size: 26rpx;
}
.tab-done {
	margin-left: 8rpx;
	font-size: 18rpx;
	color: #2f9a70;
	background: #eaf9f2;
	padding: 2rpx 10rpx;
	border-radius: 999rpx;
}
.tab-active {
	background: linear-gradient(135deg, #ff9ab3 0%, #ff7a9a 100%);
	color: #ffffff;
	border-color: transparent;
	box-shadow: 0 6rpx 14rpx rgba(255, 122, 154, 0.28);
}
.tab-active .tab-done {
	background: rgba(255, 255, 255, 0.9);
	color: #2f9a70;
}

/* ============ 镜头卡片 ============ */
.shot-card {
	background: #ffffff;
	border-radius: 36rpx;
	overflow: hidden;
	border: 2rpx solid #ffe9ee;
	box-shadow: 0 12rpx 28rpx rgba(255, 160, 180, 0.16);
}
.shot-hero {
	position: relative;
	padding: 22rpx 26rpx 24rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	overflow: hidden;
}
.shot-hero::after {
	content: '';
	position: absolute;
	width: 260rpx;
	height: 260rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.26);
	top: -90rpx;
	right: -80rpx;
}
.shot-hero-top {
	width: 100%;
	display: flex;
	align-items: center;
	position: relative;
	z-index: 2;
}
.shot-no {
	font-size: 22rpx;
	font-weight: 900;
	color: #ffffff;
	background: rgba(74, 59, 69, 0.35);
	padding: 4rpx 14rpx;
	border-radius: 999rpx;
	margin-right: 10rpx;
}
.shot-tag {
	font-size: 20rpx;
	font-weight: 800;
	color: #8f7380;
	background: rgba(255, 255, 255, 0.85);
	padding: 5rpx 16rpx;
	border-radius: 999rpx;
}
.shot-done-badge {
	margin-left: auto;
	font-size: 20rpx;
	font-weight: 800;
	color: #2f9a70;
	background: #ffffff;
	padding: 5rpx 16rpx;
	border-radius: 999rpx;
}
.shot-emoji {
	font-size: 116rpx;
	line-height: 1.1;
	margin: 18rpx 0 12rpx;
	transform: rotate(-5deg);
	position: relative;
	z-index: 2;
	text-shadow: 0 10rpx 18rpx rgba(160, 100, 120, 0.2);
}
.shot-hero-bottom {
	position: relative;
	z-index: 2;
	width: 100%;
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	background: rgba(255, 255, 255, 0.78);
	border-radius: 24rpx;
	padding: 16rpx 20rpx;
	box-sizing: border-box;
}
.shot-title {
	font-size: 32rpx;
	font-weight: 900;
	color: #4a3b45;
	line-height: 1.3;
}
.shot-desc {
	font-size: 22rpx;
	color: #8f7380;
	line-height: 1.5;
	margin-top: 6rpx;
}
.shot-body {
	padding: 22rpx 24rpx 26rpx;
}
.meta-grid {
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
	margin-bottom: 8rpx;
}
.meta-item {
	width: calc((100% - 14rpx) / 2);
	background: #fff7fa;
	border: 2rpx solid #ffe9ee;
	border-radius: 24rpx;
	padding: 14rpx 16rpx;
	margin-bottom: 14rpx;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
}
.meta-label {
	font-size: 20rpx;
	color: #b09aa5;
	font-weight: 700;
}
.meta-val {
	font-size: 22rpx;
	color: #5c4a54;
	font-weight: 700;
	line-height: 1.45;
	margin-top: 6rpx;
}
.block {
	margin-top: 24rpx;
}
.block-title {
	font-size: 28rpx;
	font-weight: 900;
	color: #4a3b45;
	display: block;
	margin-bottom: 12rpx;
}
.step {
	display: flex;
	align-items: flex-start;
	margin-bottom: 12rpx;
}
.step-no {
	width: 36rpx;
	height: 36rpx;
	border-radius: 50%;
	background: #ffe1ea;
	color: #d65f7f;
	font-size: 20rpx;
	font-weight: 900;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	margin-right: 12rpx;
	margin-top: 3rpx;
}
.step-text {
	flex: 1;
	font-size: 23rpx;
	color: #6f5a64;
	line-height: 1.6;
}

/* 参数表 */
.param-table {
	background: #fffaf6;
	border: 2rpx solid #ffe9d8;
	border-radius: 26rpx;
	padding: 4rpx 18rpx;
}
.param-row {
	display: flex;
	align-items: flex-start;
	padding: 14rpx 0;
	border-bottom: 2rpx dashed #ffe9d8;
}
.param-row:last-child {
	border-bottom: none;
}
.param-label {
	width: 164rpx;
	flex-shrink: 0;
	font-size: 21rpx;
	font-weight: 800;
	color: #b4657d;
	line-height: 1.5;
	padding-right: 10rpx;
	box-sizing: border-box;
}
.param-right {
	flex: 1;
	display: flex;
	flex-direction: column;
	min-width: 0;
}
.param-value {
	font-size: 23rpx;
	font-weight: 800;
	color: #4a3b45;
	line-height: 1.5;
}
.param-note {
	font-size: 19rpx;
	color: #a7949e;
	line-height: 1.5;
	margin-top: 2rpx;
}

/* 小抄 */
.tip-item {
	display: flex;
	align-items: flex-start;
	margin-bottom: 8rpx;
}
.tip-dot {
	color: #ff7a9a;
	font-weight: 900;
	margin-right: 10rpx;
	font-size: 24rpx;
	line-height: 1.5;
}
.tip-text {
	flex: 1;
	font-size: 22rpx;
	color: #7c6772;
	line-height: 1.55;
}

.shot-actions {
	display: flex;
	margin-top: 26rpx;
}
.btn {
	flex: 1;
	height: 84rpx;
	border-radius: 999rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 25rpx;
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
.btn-primary {
	background: linear-gradient(135deg, #ff9ab3 0%, #ff7a9a 100%);
	color: #ffffff;
	box-shadow: 0 8rpx 18rpx rgba(255, 122, 154, 0.32);
}
.btn-done {
	background: #eefbf4;
	color: #2f9a70;
	border: 3rpx solid #bfeed9;
}

/* ============ 检查清单 ============ */
.reset-link {
	flex-shrink: 0;
	margin-left: 10rpx;
	padding: 8rpx 20rpx;
	border-radius: 999rpx;
	background: #ffffff;
	border: 2rpx solid #ffe0ea;
	color: #b4657d;
	font-size: 21rpx;
	font-weight: 700;
}
.check-card {
	background: #ffffff;
	border-radius: 32rpx;
	border: 2rpx solid #ffe9ee;
	box-shadow: 0 10rpx 26rpx rgba(255, 160, 180, 0.12);
	padding: 22rpx 22rpx 12rpx;
}
.check-progress {
	display: flex;
	align-items: center;
	margin-bottom: 12rpx;
}
.check-bar {
	flex: 1;
	height: 14rpx;
	border-radius: 999rpx;
	background: #ffeef3;
	overflow: hidden;
}
.check-fill {
	height: 100%;
	border-radius: 999rpx;
	background: linear-gradient(90deg, #8fe3c6 0%, #4cc3a2 100%);
	transition: width 0.25s ease;
}
.check-percent {
	margin-left: 14rpx;
	font-size: 22rpx;
	font-weight: 900;
	color: #3f9a86;
	min-width: 66rpx;
	text-align: right;
}
.check-item {
	display: flex;
	align-items: flex-start;
	padding: 16rpx 0;
	border-bottom: 2rpx dashed #ffe9ee;
}
.check-item:last-child {
	border-bottom: none;
}
.check-box {
	width: 36rpx;
	height: 36rpx;
	border-radius: 12rpx;
	border: 3rpx solid #ffd0de;
	background: #fffafc;
	flex-shrink: 0;
	margin-right: 14rpx;
	margin-top: 2rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 22rpx;
	font-weight: 900;
	color: #ffffff;
	box-sizing: border-box;
}
.check-label {
	flex: 1;
	font-size: 23rpx;
	color: #6f5a64;
	line-height: 1.55;
}
.check-done .check-box {
	background: linear-gradient(135deg, #7fe0be 0%, #45be9b 100%);
	border-color: transparent;
}
.check-done .check-label {
	color: #b3a0aa;
	text-decoration: line-through;
}

/* ============ 成片结构 ============ */
.story-card {
	background: #ffffff;
	border-radius: 32rpx;
	border: 2rpx solid #ffe9ee;
	box-shadow: 0 10rpx 26rpx rgba(255, 160, 180, 0.12);
	padding: 10rpx 22rpx;
}
.story-item {
	display: flex;
	align-items: center;
	padding: 16rpx 0;
	border-bottom: 2rpx dashed #ffe9ee;
}
.story-item:last-child {
	border-bottom: none;
}
.story-time {
	width: 104rpx;
	border-radius: 22rpx;
	padding: 10rpx 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	margin-right: 16rpx;
	flex-shrink: 0;
}
.story-emoji {
	font-size: 36rpx;
	line-height: 1.1;
}
.story-clock {
	font-size: 19rpx;
	font-weight: 900;
	color: #8f7380;
	margin-top: 4rpx;
}
.story-texts {
	flex: 1;
	display: flex;
	flex-direction: column;
	min-width: 0;
}
.story-title {
	font-size: 25rpx;
	font-weight: 900;
	color: #4a3b45;
}
.story-desc {
	font-size: 21rpx;
	color: #9b8791;
	line-height: 1.5;
	margin-top: 4rpx;
}
.edit-card {
	margin-top: 18rpx;
	background: #ffffff;
	border-radius: 32rpx;
	border: 2rpx solid #ffe9ee;
	box-shadow: 0 10rpx 26rpx rgba(255, 160, 180, 0.12);
	padding: 22rpx 24rpx;
}
.edit-title {
	font-size: 27rpx;
	font-weight: 900;
	color: #4a3b45;
	display: block;
	margin-bottom: 12rpx;
}
.edit-tip {
	display: flex;
	align-items: flex-start;
	margin-bottom: 10rpx;
}
.edit-tip:last-child {
	margin-bottom: 0;
}

.foot-note {
	margin: 32rpx 36rpx 0;
	text-align: center;
	font-size: 20rpx;
	color: #b7a3ad;
	line-height: 1.7;
}
</style>
