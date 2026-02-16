import { View, Text, Image, Button } from '@tarojs/components';
import Taro, { useLoad, downloadFile as TaroDownloadFile } from '@tarojs/taro';
import { useState, useEffect } from 'react';
import { Network } from '@/network';
import './index.css';

const IndexPage = () => {
	const [uploadedImage, setUploadedImage] = useState('');
	const [originalImageKey, setOriginalImageKey] = useState('');
	const [originalImageUrl, setOriginalImageUrl] = useState('');
	const [selectedPrompt, setSelectedPrompt] = useState('春节喜庆风格');
	const [style, setStyle] = useState('春节喜庆风格');
	const [generatedImageUrl, setGeneratedImageUrl] = useState(''); // 单张九宫格分镜图
	const [caption, setCaption] = useState('');
	const [photoId, setPhotoId] = useState('');
	const [isGenerating, setIsGenerating] = useState(false);
	const [userId, setUserId] = useState('');
	const [freeDownloads, setFreeDownloads] = useState(0);
	const [presets, setPresets] = useState<any[]>([]); // 预设提示词列表

	useLoad(async () => {
		// 初始化用户（模拟登录）
		await initUser();
		// 加载预设提示词
		await loadPresets();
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
				setFreeDownloads(res.data.data.free_downloads);
			}
		} catch (error) {
			console.error('初始化用户失败:', error);
		}
	};

	// 加载预设提示词
	const loadPresets = async () => {
		try {
			const res = await Network.request({
				url: '/api/admin/presets',
				method: 'GET',
			});

			if (res.data.code === 200 && res.data.data) {
				setPresets(res.data.data);
				// 默认选择第一个
				if (res.data.data.length > 0) {
					setSelectedPrompt(res.data.data[0].prompt);
					setStyle(res.data.data[0].name);
				}
			}
		} catch (error) {
			console.error('加载预设提示词失败:', error);
		}
	};

	// 选择预设提示词
	const selectPreset = (preset: any) => {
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
				setGeneratedImageUrl(res.data.data.generatedImageUrl); // 单张图URL
				setCaption(res.data.data.caption);
				setPhotoId(res.data.data.photoId);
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

	// 复制文案
	const copyCaption = () => {
		Taro.setClipboardData({
			data: caption,
			success: () => {
				Taro.showToast({
					title: '文案已复制',
					icon: 'success',
				});
			},
		});
	};

	// 下载图片
	const downloadImage = async (useFree: boolean) => {
		try {
			Taro.showLoading({ title: '获取下载链接...' });

			const res = await Network.request({
				url: '/api/download/get-link',
				method: 'POST',
				data: {
					photoId,
					userId,
					useFree,
				},
			});

			Taro.hideLoading();

			if (res.data.code === 200 && res.data.data) {
				const downloadUrl = res.data.data.downloadUrl;

				if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP) {
					// 小程序端：保存图片到相册
					TaroDownloadFile({
						url: downloadUrl,
						success: (downloadRes) => {
							if (downloadRes.statusCode === 200) {
								Taro.saveImageToPhotosAlbum({
									filePath: downloadRes.tempFilePath,
									success: () => {
										Taro.showToast({
											title: '保存成功',
											icon: 'success',
										});
										// 更新免费次数
										if (useFree) {
											setFreeDownloads((prev) => Math.max(0, prev - 1));
										}
									},
									fail: () => {
										Taro.showToast({
											title: '保存失败',
											icon: 'none',
										});
									},
								});
							}
						},
					});
				} else {
					// H5 端：直接打开链接
					window.open(downloadUrl, '_blank');
					Taro.showToast({
						title: '打开下载链接',
						icon: 'success',
					});
					if (useFree) {
						setFreeDownloads((prev) => Math.max(0, prev - 1));
					}
				}
			}
		} catch (error) {
			Taro.hideLoading();
			console.error('下载失败:', error);
			Taro.showToast({
				title: '下载失败',
				icon: 'none',
			});
		}
	};

	// 分享给好友
	const shareToFriend = async () => {
		try {
			const res = await Network.request({
				url: '/api/user/share',
				method: 'POST',
				data: { userId },
			});

			if (res.data.code === 200 && res.data.data) {
				setFreeDownloads(res.data.data.free_downloads);
				Taro.showToast({
					title: '分享成功，获得一次免费下载机会',
					icon: 'success',
				});
			}
		} catch (error) {
			console.error('分享失败:', error);
			Taro.showToast({
				title: '分享失败',
				icon: 'none',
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

			{/* 后台管理入口 */}
			<View className="px-4 mb-2">
				<Button
					className="w-full bg-gray-100 text-gray-600 rounded-lg py-2 text-sm"
					onClick={() => Taro.navigateTo({ url: '/pages/admin/index' })}
				>
					⚙️ 后台管理
				</Button>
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

				{/* 预设提示词选择 */}
				<View className="bg-white rounded-3xl p-4 shadow-md border-2 border-red-100 mb-4">
					<Text className="block text-lg font-semibold text-red-900 mb-3">
						🎨 选择风格
					</Text>
					<View className="flex flex-wrap gap-2">
						{presets.map((preset) => (
							<View
  key={preset.id}
  className={`px-4 py-2 rounded-full border-2 transition-all ${
									style === preset.name
										? 'bg-red-600 text-white border-red-600'
										: 'bg-red-50 text-red-600 border-red-200'
								}`}
  onClick={() => selectPreset(preset)}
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
							/>
						</View>

						{/* 文案展示 */}
						<Text className="block text-xl font-bold text-red-900 mb-3">
							✍️ 朋友圈文案
						</Text>
						<View className="bg-red-50 rounded-2xl p-4 border-2 border-red-100 mb-4">
							<Text className="block text-base text-gray-800">
								{caption}
							</Text>
						</View>

						{/* 复制文案按钮 */}
						<Button
  className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold rounded-xl py-3 mb-4"
  onClick={copyCaption}
						>
							📋 复制文案
						</Button>

						{/* 下载和分享按钮 */}
						<View className="flex flex-col gap-3">
							{freeDownloads > 0 ? (
								<Button
  className="w-full bg-gradient-to-r from-green-500 to-green-400 text-white font-semibold rounded-xl py-3"
  onClick={() => downloadImage(true)}
								>
									🎁 免费下载（剩余 {freeDownloads} 次）
								</Button>
							) : (
								<Button
  className="w-full bg-gradient-to-r from-red-600 to-red-500 text-white font-semibold rounded-xl py-3"
  onClick={() => downloadImage(false)}
								>
									💰 付费下载（1.99元）
								</Button>
							)}

							<Button
  className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold rounded-xl py-3"
  onClick={shareToFriend}
  openType="share"
							>
								🎊 分享给好友（获得免费次数）
							</Button>
						</View>
					</View>
				)}
			</View>

			{/* 底部装饰 */}
			<View className="w-full h-2 bg-gradient-to-r from-yellow-500 via-red-600 to-yellow-500" />

			{/* 免费次数提示 */}
			<View className="fixed bottom-4 left-4 right-4 bg-gradient-to-r from-red-600 to-red-500 rounded-2xl px-4 py-3 shadow-lg">
				<Text className="text-white text-center text-sm">
					🎁 免费下载次数：{freeDownloads} 次 | 分享给好友获得免费机会
				</Text>
			</View>
		</View>
	);
};

export default IndexPage;
