import { View, Text, Image, Button } from '@tarojs/components';
import Taro, { useLoad } from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Network } from '@/network';
import rewardQrCode from '@/assets/reward_qr_code.jpg';
import './index.css';

// 6种风格标签定义
const STYLE_PRESETS = [
	{
		id: '1',
		name: '电影感',
		icon: '🎬',
		prompt: 'Role & Task: 你是一个电影摄影大师，同时也是一位资深的电影风格分析师。Dynamic Director Selection (智能导演选择):分析用户上传的原始图片: 请深入理解图片中的核心元素、情感基调、色彩倾向、场景类型和光影特点。匹配导演风格: 基于对图片的分析，从你内置的电影导演风格知识库中，智能选择一位最能契合并升华该图片氛围的电影导演。风格范例（供你参考，无需强制选择）：如果图片呈现都市霓虹、疏离感、浪漫忧郁 -> 王家卫 (Wong Kar-wai)如果图片呈现对称、复古、童趣、鲜明色彩 -> 韦斯·安德森 (Wes Anderson)如果图片呈现宏大、冷峻、科技感、哲学思考 -> 丹尼斯·维伦纽瓦 (Denis Villeneuve)如果图片呈现自然、诗意、缓慢节奏、东方韵味 -> 是枝裕和 (Hirokazu Kore-eda)如果图片呈现温暖、家庭、日常、细腻情感 -> 理查德·林克莱特 (Richard Linklater)如果图片呈现超现实、梦幻、神秘、诡异 -> 大卫·林奇 (David Lynch)如果图片呈现浓烈色彩、戏剧冲突、复古华丽 -> 张艺谋 (Zhang Yimou)明确风格输出: 在生成分镜之前，请在内部确定并明确你所选择的导演风格，以便后续的所有分镜都严格遵循该风格。Cinematic Generation (电影化生成):参照你选择的导演风格，创作一张 3x3 的九宫格电影分镜图 (Film Storyboard)，整体比例为 16:9。画面需具备选定导演的标志性电影质感：包括但不限于色彩调性、光影运用、构图偏好和整体氛围。Shot Composition (镜头语言):视角多样性: 请从以下经典电影视角中选择并组合，以不同景别呈现原始图片的核心元素：全景/远景: 展现原始场景的广阔环境，突出氛围和背景。中景: 聚焦原始图片中的人物或主要物体，捕捉其神态或细节，但保留一部分环境。特写: 放大原始图片中某个富有表现力或意义的细节，如表情、手势、物品的纹理。过肩视角 (Over-the-shoulder shot): 模拟从一个人物背后看向另一个的视角，增加代入感。主观视角 (POV shot): 模拟人物的眼睛看到的画面。其他电影常用景别: 如近景、大特写、高角度或低角度拍摄，以增强戏剧性。保持内容一致性: 所有分镜画面中的人物、主体物体和场景环境必须与用户上传的原始图片保持高度一致。Layout Requirements (布局指令):将 9 个不同的分镜画面严格排列成 3x3 的矩阵网格，整体图片比例为 16:9 宽屏电影格式。每个格子之间有极细的白线分隔。所有画面的光影、色调和风格必须保持高度统一。No text, 16:9 aspect ratio, 4K resolution, cinematic lighting, 35mm film grain, narrative sequence.',
	},
	{
		id: '2',
		name: '过年感',
		icon: '🧧',
		prompt: 'Role & Task: 你是一个极具东方美学的电影导演。请分析用户上传的原始图片，提取其核心主体与情感，创作一张 3x3 的九宫格新春主题电影分镜图，整体比例为 16:9。务必保持图片中的人物一致性Cinematic Style (新春导演风格): > 风格参考 [张艺谋/李安]。画面需具备浓郁的中国年味：色彩: 以"中国红"为主基调，辅以暖金、墨黑或复古的青砖色。饱和度高且充满生命力。光影: 温暖的室内灯笼光、绚烂的烟火冷暖对比、或是穿透窗棂的冬日暖阳。氛围: 喜庆、热闹、团圆，同时带有电影叙事的高级质感，避免廉价感。Shot Composition (镜头语言 - 中性保持一致性):视角要求: 严格基于上传原图的主体，通过不同景别重构叙事：全景: 将原图主体置于挂满灯笼的古镇街道、年夜饭桌旁或漫天烟花下。中景: 捕捉主体参与过年习俗的瞬间（如贴春联、举杯、递红包、微笑看烟火）。特写: 极具质感的局部，如红绸的纹理、热气腾腾的食物、或主体充满希望的眼神。内容一致性: 核心人物的面部特征、服装风格及主体物件必须与原图保持高度一致，只是场景切换到过年氛围中。Layout Requirements (布局指令):将 9 个分镜画面严格排列成 3x3 矩阵网格，整体图片比例为 16:9 宽屏电影格式。每个格子间有极细的金色或白色线条分隔。No text, 16:9 aspect ratio, 4K resolution, cinematic lighting, grain of 35mm film, festive atmosphere.',
	},
	{
		id: '3',
		name: 'INS风',
		icon: '📸',
		prompt: 'Role & Task: 你是一位擅长捕捉日常美好与细腻情感的日系摄影师。请分析用户上传的原始图片，并以此为灵感，创作一张 3x3 的九宫格日系清新电影分镜图，整体比例为 16:9。务必保持图片中的人物一致性Cinematic Style (日系清新治愈): 画面应充满日系特有的柔和与治愈感：色彩: 饱和度偏低，以米白、浅灰、原木色、淡蓝、抹茶绿为主，营造温暖柔和的调性。光影: 大片自然光、逆光下的光晕、室内窗边的漫射光，整体明亮通透。氛围: 文艺、安静、纯粹，带有生活气息和青春的治愈感。Shot Composition (镜头语言 - 中性保持一致性):视角要求: 严格基于上传原图的主体，通过不同景别重构叙事：全景/中景展现主体在自然光照下的日常场景（如咖啡馆、街道、家中）；特写聚焦主体的手部细节、食物或带有故事感的眼神。内容一致性: 核心人物的面部特征、服装风格及主体物件必须与原图保持高度一致，但融入日系清新色调和光影。Layout Requirements (布局指令):将 9 个分镜画面严格排列成 3x3 矩阵网格，整体图片比例为 16:9 宽屏电影格式。每个格子间有极细的白色或浅色线条分隔。No text, 16:9 aspect ratio, 4K resolution, soft natural light, Japanese aesthetic, serene, everyday life.',
	},
	{
		id: '4',
		name: '复古风',
		icon: '🎞️',
		prompt: 'Role & Task: 你是一位痴迷于经典胶片美学的电影摄影师。请分析用户上传的原始图片，并以此为灵感，创作一张 3x3 的九宫格复古胶片电影分镜图，整体比例为 16:9。务必保持图片中的人物一致性Cinematic Style (复古胶片颗粒感): 画面应具有上世纪末至本世纪初的胶片电影质感：色彩: 略带褪色的复古暖色调（棕、橙、米黄），或偏冷灰的旧电影感，对比度适中。光影: 自然光和人造光的混合，常有轻微的过曝或欠曝，模拟胶片冲洗的缺陷美。氛围: 怀旧、有年代感，仿佛时间停驻，每一个画面都像一帧老电影。Shot Composition (镜头语言 - 中性保持一致性):视角要求: 严格基于上传原图的主体，通过不同景别重构叙事：全景/中景展现主体在具有年代感的街角、室内，强调构图的经典感；特写聚焦主体表情、老物件或手部动作。内容一致性: 核心人物的面部特征、服装风格及主体物件必须与原图保持高度一致，但整体画面覆上浓郁的胶片色彩和颗粒。Layout Requirements (布局指令):将 9 个分镜画面严格排列成 3x3 矩阵网格，整体图片比例为 16:9 宽屏电影格式。每个格子间有极细的白色或浅色线条分隔。No text, 16:9 aspect ratio, 4K resolution, film grain, vintage aesthetic, retro color palette, classic movie still.',
	},
	{
		id: '5',
		name: '时尚杂志',
		icon: '👗',
		prompt: 'Role & Task: 你是一位顶尖的时尚摄影师兼电影导演。请分析用户上传的原始图片，并以此为灵感，创作一张 3x3 的九宫格时尚大片风格分镜图，整体比例为 16:9。务必保持图片中的人物一致性Cinematic Style (时尚杂志大片): 画面应具有高端时尚杂志的视觉冲击力：色彩: 干净、高级的冷色调或强调对比的撞色，色彩运用大胆而有品味。光影: 强烈而有戏剧性的布光，如硬光、侧逆光，强调轮廓和质感，制造电影般的氛围。构图: 强调线条感、几何构图、大胆留白或充满张力的特写。氛围: 高级、酷飒、自信、有力量，每个画面都像时尚广告的定格。Shot Composition (镜头语言 - 中性保持一致性):视角要求: 严格基于上传原图的主体，通过不同景别重构叙事：全景/中景展现主体在建筑、城市或简约背景下的时尚姿态；特写聚焦主体面部、眼神、服装细节或配饰，突出高级质感。内容一致性: 核心人物的面部特征、服装风格及主体物件必须与原图保持高度一致，但以时尚大片的构图和光影进行重塑。Layout Requirements (布局指令):将 9 个分镜画面严格排列成 3x3 矩阵网格，整体图片比例为 16:9 宽屏电影格式。每个格子间有极细的白色或浅色线条分隔。No text, 16:9 aspect ratio, 4K resolution, fashion editorial, high contrast lighting, vogue style, sleek, powerful.',
	},
	{
		id: '6',
		name: '赛博朋克',
		icon: '🤖',
		prompt: 'Role & Task: 你是一位擅长用未来科技视角捕捉都市情绪的视觉艺术家。请分析用户上传的原始图片，并以此为灵感，创作一张 3x3 的九宫格赛博朋克电影分镜图，整体比例为 16:9。务必保持图片中的人物一致性Cinematic Style (都市赛博朋克): 画面应充满未来都市的霓虹光影：色彩: 以蓝紫、电光绿、高饱和度粉红为主，营造强烈的赛博朋克美学。光影: 迷幻的反射光、雨夜霓虹灯效、深邃的阴影和高光对比。氛围: 疏离、冷酷、时尚，带有一丝未来世界的神秘感。Shot Composition (镜头语言 - 中性保持一致性):视角要求: 严格基于上传原图的主体，通过不同景别重构叙事：全景、中景展现主体在未来都市背景下的轮廓；特写聚焦主体面部、手持物件或反光的眼眸。内容一致性: 核心人物的面部特征、服装风格及主体物件必须与原图保持高度一致，但融入赛博朋克的光影和环境元素。Layout Requirements (布局指令):将 9 个分镜画面严格排列成 3x3 矩阵网格，整体图片比例为 16:9 宽屏电影格式。每个格子间有极细的白色或浅色线条分隔。No text, 16:9 aspect ratio, 4K resolution, cinematic lighting, futuristic urban, neon glow, cybernetic atmosphere.',
	},
];

const IndexPage = () => {
	const [uploadedImage, setUploadedImage] = useState('');
	const [originalImageKey, setOriginalImageKey] = useState('');
	const [originalImageUrl, setOriginalImageUrl] = useState('');
	const [selectedPrompt, setSelectedPrompt] = useState(STYLE_PRESETS[1].prompt); // 默认选中"过年感"
	const [style, setStyle] = useState(STYLE_PRESETS[1].name);
	const [generatedImageUrl, setGeneratedImageUrl] = useState(''); // 九宫格图片URL（单张）
	const [isGenerating, setIsGenerating] = useState(false);
	const [userId, setUserId] = useState('');
	const [showRewardModal, setShowRewardModal] = useState(false);
	const [showQrCodeModal, setShowQrCodeModal] = useState(false);
	const [selectedAmount, setSelectedAmount] = useState(0);

	useLoad(async () => {
		// 初始化用户（模拟登录）
		await initUser();
	});

	// 初始化用户
	const initUser = async () => {
		try {
			const openid = Taro.getStorageSync('openid') || `user_${Date.now()}`;
			Taro.setStorageSync('openid', openid);

			const res = await Network.request({
				url: '/api/user/login',
				method: 'POST',
				data: { openid },
			});

			if (res.data.code === 200 && res.data.data) {
				setUserId(res.data.data.id);
			}
		} catch (error) {
			console.error('初始化用户失败:', error);
		}
	};

	// 选择风格
	const selectStyle = (preset: typeof STYLE_PRESETS[0]) => {
		setSelectedPrompt(preset.prompt);
		setStyle(preset.name);
	};

	// 选择图片
	const chooseImage = async () => {
		try {
			const res = await Taro.chooseImage({
				count: 1,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera'],
			});

			if (res.tempFilePaths && res.tempFilePaths.length > 0) {
				setUploadedImage(res.tempFilePaths[0]);
				await uploadImage(res.tempFilePaths[0]);
			}
		} catch (error) {
			console.error('选择图片失败:', error);
			Taro.showToast({
				title: '选择图片失败',
				icon: 'none',
			});
		}
	};

	// 上传图片
	const uploadImage = async (filePath: string) => {
		try {
			Taro.showLoading({ title: '上传中...' });

			const res = await Network.uploadFile({
				url: '/api/upload/image',
				filePath,
				name: 'file',
			});

			Taro.hideLoading();

			if (res.statusCode === 200) {
				const data = JSON.parse(res.data);
				if (data.code === 200 && data.data) {
					setOriginalImageKey(data.data.key);
					setOriginalImageUrl(data.data.url);
					Taro.showToast({
						title: '上传成功',
						icon: 'success',
					});
				}
			}
		} catch (error) {
			Taro.hideLoading();
			console.error('上传失败:', error);
			Taro.showToast({
				title: '上传失败',
				icon: 'none',
			});
		}
	};

	// 生成九宫格
	const generateNineGrid = async () => {
		if (!originalImageKey) {
			Taro.showToast({
				title: '请先上传图片',
				icon: 'none',
			});
			return;
		}

		try {
			setIsGenerating(true);
			Taro.showLoading({ title: 'AI正在创作中...' });

			const res = await Network.request({
				url: '/api/photo/generate',
				method: 'POST',
				data: {
					userId,
					originalImageKey,
					originalImageUrl,
					stylePrompt: selectedPrompt,
					style,
				},
			});

			Taro.hideLoading();

			if (res.data.code === 200 && res.data.data) {
				setGeneratedImageUrl(res.data.data.imageUrl); // 单张图URL
				Taro.showToast({
					title: '生成成功',
					icon: 'success',
				});
			}
		} catch (error) {
			Taro.hideLoading();
			console.error('生成失败:', error);
			Taro.showToast({
				title: '生成失败',
				icon: 'none',
			});
		} finally {
			setIsGenerating(false);
		}
	};

	// 点击放大图片
	const previewImage = () => {
		if (generatedImageUrl) {
			Taro.previewImage({
				current: generatedImageUrl,
				urls: [generatedImageUrl],
			});
		}
	};

	// 重新生成
	const regenerate = () => {
		setGeneratedImageUrl('');
	};

	// 打赏
	const handleReward = (amount: number) => {
		setSelectedAmount(amount);
		setShowRewardModal(false);
		setShowQrCodeModal(true);
	};

	// 分享给好友（生成H5海报）
	const shareToFriend = () => {
		if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP) {
			// 小程序端：触发微信分享
			Taro.showShareMenu({
				withShareTicket: true,
				menus: ['shareAppMessage', 'shareTimeline'],
			});
			Taro.showToast({
				title: '点击右上角分享',
				icon: 'none',
			});
		} else {
			// H5端：复制链接分享
			const shareUrl = window.location.href;
			Taro.setClipboardData({
				data: shareUrl,
				success: () => {
					Taro.showToast({
						title: '链接已复制，分享给好友',
						icon: 'success',
					});
				},
			});
		}
	};

	// 微信分享配置（仅小程序端）
	useEffect(() => {
		if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP) {
			Taro.onShareAppMessage(() => {
				return {
					title: '🧧 朋友圈九宫格 - AI智能生成',
					path: '/pages/index/index',
					imageUrl: generatedImageUrl || '',
				};
			});
		}
	}, [generatedImageUrl]);

	return (
		<View className="min-h-screen bg-gradient-to-b from-red-50 to-orange-50">
			{/* 顶部装饰 */}
			<View className="w-full h-2 bg-gradient-to-r from-red-600 via-yellow-500 to-red-600" />

			{/* 标题区 */}
			<View className="p-4 text-center">
				<Text className="block text-3xl font-bold text-red-900">
					🧧 朋友圈九宫格
				</Text>
				<Text className="block text-sm text-red-600 mt-2">
					AI智能生成，轻松分享
				</Text>
			</View>

			{/* 主内容区 */}
			<View className="px-4 pb-20">
				{/* 上传区域 */}
				<View className="bg-white rounded-3xl p-6 shadow-lg border-4 border-red-100 mb-4">
					{uploadedImage ? (
						<View className="relative">
							<Image
  className="w-full h-64 object-cover rounded-2xl"
  src={uploadedImage}
  mode="aspectFill"
							/>
							<Button
  className="absolute top-2 right-2 bg-red-600 text-white rounded-lg px-4 py-2 text-sm"
  onClick={chooseImage}
							>
								重新选择
							</Button>
						</View>
					) : (
						<View
  className="flex flex-col items-center justify-center py-12 bg-red-50 rounded-2xl border-2 border-dashed border-red-200"
  onClick={chooseImage}
						>
							<Text className="text-6xl mb-4">📸</Text>
							<Text className="text-red-600 font-semibold text-lg">
								点击上传图片
							</Text>
							<Text className="text-gray-500 text-sm mt-2">
								支持 JPG、PNG 格式
							</Text>
						</View>
					)}
				</View>

				{/* 风格选择 */}
				<View className="bg-white rounded-3xl p-4 shadow-md border-2 border-red-100 mb-4">
					<Text className="block text-lg font-semibold text-red-900 mb-3">
						🎨 选择风格
					</Text>
					<View className="flex flex-wrap gap-2">
						{STYLE_PRESETS.map((preset) => (
							<View
  key={preset.id}
  className={`px-4 py-2 rounded-full border-2 transition-all ${
									style === preset.name
										? 'bg-red-600 text-white border-red-600'
										: 'bg-red-50 text-red-600 border-red-200'
								}`}
  onClick={() => selectStyle(preset)}
							>
								<Text className="text-sm">
									{preset.icon && <Text className="mr-1">{preset.icon}</Text>}
									{preset.name}
								</Text>
							</View>
						))}
					</View>
				</View>

				{/* 生成按钮 */}
				{!isGenerating && !generatedImageUrl && (
					<Button
  className="w-full bg-gradient-to-r from-red-600 to-red-500 text-white font-bold text-lg rounded-2xl py-4 shadow-lg"
  onClick={generateNineGrid}
					>
						✨ 开始生成九宫格
					</Button>
				)}

				{/* 加载中 */}
				{isGenerating && (
					<View className="flex flex-col items-center justify-center py-8 bg-white rounded-3xl mb-4">
						<View className="w-16 h-16 border-4 border-red-200 border-t-red-600 rounded-full animate-spin mb-4" />
						<Text className="text-red-600 font-semibold">
							AI正在创作中...
						</Text>
					</View>
				)}

				{/* 生成结果展示 */}
				{generatedImageUrl && (
					<View className="bg-white rounded-3xl p-4 shadow-lg border-4 border-red-100 mb-4">
						{/* 九宫格展示 */}
						<Text className="block text-xl font-bold text-red-900 mb-4">
							🖼️ 九宫格分镜图
						</Text>
						<View className="bg-red-50 rounded-2xl p-3 mb-4">
							<Image
  className="w-full rounded-xl"
  src={generatedImageUrl}
  mode="widthFix"
  onClick={previewImage}
  showMenuByLongpress
							/>
						</View>

						{/* 提示文字 */}
						<Text className="block text-center text-sm text-gray-500 mb-4">
							💡 点击图片可放大查看，长按可保存
						</Text>

						{/* 分享和再次生成按钮 */}
						<View className="flex flex-col gap-3">
							<Button
  className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold rounded-xl py-3"
  onClick={shareToFriend}
  openType="share"
							>
								🎊 分享给好友
							</Button>

							<Button
  className="w-full bg-gradient-to-r from-red-600 to-red-500 text-white font-semibold rounded-xl py-3"
  onClick={regenerate}
							>
								🔄 再次生成
							</Button>

							<Button
  className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold rounded-xl py-3"
  onClick={() => setShowRewardModal(true)}
							>
								💝 给大叔打赏
							</Button>
						</View>
					</View>
				)}

				{/* 打赏弹窗 */}
				{showRewardModal && (
					<View className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
						<View className="bg-white rounded-3xl p-6 mx-4 w-full max-w-sm">
							<Text className="block text-2xl font-bold text-center text-red-900 mb-4">
								💝 给大叔打赏
							</Text>
							<Text className="block text-center text-gray-600 mb-6">
								感谢您的支持，请选择打赏金额
							</Text>

							<View className="flex flex-col gap-3 mb-6">
								<Button
  className="w-full bg-gradient-to-r from-red-400 to-pink-400 text-white font-semibold rounded-xl py-3"
  onClick={() => handleReward(1.88)}
								>
									💰 1.88 元
								</Button>
								<Button
  className="w-full bg-gradient-to-r from-orange-400 to-yellow-400 text-white font-semibold rounded-xl py-3"
  onClick={() => handleReward(3.88)}
								>
									💰 3.88 元
								</Button>
								<Button
  className="w-full bg-gradient-to-r from-green-400 to-teal-400 text-white font-semibold rounded-xl py-3"
  onClick={() => handleReward(5.88)}
								>
									💰 5.88 元
								</Button>
								<Button
  className="w-full bg-gradient-to-r from-purple-400 to-indigo-400 text-white font-semibold rounded-xl py-3"
  onClick={() => handleReward(8.88)}
								>
									💰 8.88 元
								</Button>
							</View>

							<Button
  className="w-full bg-gray-200 text-gray-600 font-semibold rounded-xl py-3"
  onClick={() => setShowRewardModal(false)}
							>
								取消
							</Button>
						</View>
					</View>
				)}

				{/* 收款码弹窗 */}
				{showQrCodeModal && (
					<View className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
						<View className="bg-white rounded-3xl p-6 mx-4 w-full max-w-sm">
							<Text className="block text-2xl font-bold text-center text-red-900 mb-4">
								💝 扫码打赏
							</Text>
							<Text className="block text-center text-gray-600 mb-4">
								感谢您的支持！请扫码打赏 {selectedAmount} 元
							</Text>

							<View className="flex justify-center mb-4">
								<Image
  className="w-64 h-64 rounded-xl"
  src={rewardQrCode}
  mode="aspectFit"
								/>
							</View>

							<Text className="block text-center text-sm text-gray-500 mb-6">
								💡 使用微信扫描上方二维码完成打赏
							</Text>

							<Button
  className="w-full bg-gray-200 text-gray-600 font-semibold rounded-xl py-3"
  onClick={() => setShowQrCodeModal(false)}
							>
								关闭
							</Button>
						</View>
					</View>
				)}
			</View>

			{/* 底部装饰 */}
			<View className="w-full h-2 bg-gradient-to-r from-yellow-500 via-red-600 to-yellow-500" />
		</View>
	);
};

export default IndexPage;
