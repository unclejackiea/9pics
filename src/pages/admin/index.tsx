import { View, Text, Button, Input } from '@tarojs/components';
import Taro, { useLoad } from '@tarojs/taro';
import { useState } from 'react';
import { Network } from '@/network';
import './index.css';

type Preset = {
	id: string;
	name: string;
	prompt: string;
	icon?: string;
	sort_order: number;
	is_active: boolean;
};

type ApiConfig = {
	id: string;
	name: string;
	provider: string;
	api_key?: string;
	model?: string;
	config?: Record<string, any>;
	is_active: boolean;
};

const AdminPage = () => {
	const [activeTab, setActiveTab] = useState<'presets' | 'api-configs'>('presets');
	const [presets, setPresets] = useState<Preset[]>([]);
	const [apiConfigs, setApiConfigs] = useState<ApiConfig[]>([]);
	const [showModal, setShowModal] = useState(false);
	const [editingItem, setEditingItem] = useState<any>(null);
	const [formData, setFormData] = useState<any>({});

	useLoad(() => {
		loadPresets();
		loadApiConfigs();
	});

	// 加载预设提示词
	const loadPresets = async () => {
		try {
			const res = await Network.request({
				url: '/api/admin/presets',
				method: 'GET',
			});

			if (res.data.code === 200 && res.data.data) {
				setPresets(res.data.data);
			}
		} catch (error) {
			console.error('加载预设提示词失败:', error);
			Taro.showToast({
				title: '加载失败',
				icon: 'none',
			});
		}
	};

	// 加载API配置
	const loadApiConfigs = async () => {
		try {
			const res = await Network.request({
				url: '/api/admin/api-configs',
				method: 'GET',
			});

			if (res.data.code === 200 && res.data.data) {
				setApiConfigs(res.data.data);
			}
		} catch (error) {
			console.error('加载API配置失败:', error);
			Taro.showToast({
				title: '加载失败',
				icon: 'none',
			});
		}
	};

	// 打开添加弹窗
	const handleAdd = () => {
		setEditingItem(null);
		setFormData(
			activeTab === 'presets'
				? { name: '', prompt: '', icon: '', sort_order: 0, is_active: true }
				: { name: '', provider: '', api_key: '', model: '', config: {}, is_active: true }
		);
		setShowModal(true);
	};

	// 从飞书同步数据
	const handleSyncFromFeishu = async () => {
		try {
			Taro.showLoading({ title: '同步中...' });

			const url = '/api/admin/sync-from-feishu';
			const res = await Network.request({
				url,
				method: 'POST',
			});

			Taro.hideLoading();

			if (res.data.code === 200 && res.data.data) {
				const { presets, apiConfigs } = res.data.data;
				Taro.showModal({
					title: '同步成功',
					content: `预设提示词：成功 ${presets.success}，失败 ${presets.failed}\nAPI配置：成功 ${apiConfigs.success}，失败 ${apiConfigs.failed}`,
				});

				// 重新加载数据
				if (activeTab === 'presets') {
					loadPresets();
				} else {
					loadApiConfigs();
				}
			} else {
				Taro.showToast({
					title: '同步失败',
					icon: 'none',
				});
			}
		} catch (error) {
			Taro.hideLoading();
			console.error('同步失败:', error);
			Taro.showToast({
				title: '同步失败',
				icon: 'none',
			});
		}
	};

	// 打开编辑弹窗
	const handleEdit = (item: any) => {
		setEditingItem(item);
		setFormData({ ...item });
		setShowModal(true);
	};

	// 删除项目
	const handleDelete = async (id: string) => {
		const confirm = await Taro.showModal({
			title: '确认删除',
			content: '确定要删除吗？',
		});

		if (!confirm.confirm) return;

		try {
			const url = `/api/admin/${activeTab}/${id}`;
			const res = await Network.request({
				url,
				method: 'DELETE',
			});

			if (res.data.code === 200) {
				Taro.showToast({
					title: '删除成功',
					icon: 'success',
				});

				if (activeTab === 'presets') {
					loadPresets();
				} else {
					loadApiConfigs();
				}
			}
		} catch (error) {
			console.error('删除失败:', error);
			Taro.showToast({
				title: '删除失败',
				icon: 'none',
			});
		}
	};

	// 切换启用状态
	const handleToggleActive = async (item: any) => {
		try {
			const url = `/api/admin/${activeTab}/${item.id}`;
			const res = await Network.request({
				url,
				method: 'PUT',
				data: {
					...item,
					is_active: !item.is_active,
					updated_at: new Date().toISOString(),
				},
			});

			if (res.data.code === 200) {
				Taro.showToast({
					title: item.is_active ? '已禁用' : '已启用',
					icon: 'success',
				});

				if (activeTab === 'presets') {
					loadPresets();
				} else {
					loadApiConfigs();
				}
			}
		} catch (error) {
			console.error('切换状态失败:', error);
			Taro.showToast({
				title: '操作失败',
				icon: 'none',
			});
		}
	};

	// 保存数据
	const handleSave = async () => {
		try {
			let url = `/api/admin/${activeTab}`;
			let method = 'POST';

			if (editingItem) {
				url += `/${editingItem.id}`;
				method = 'PUT';
			}

			const res = await Network.request({
				url,
				method: method as 'POST' | 'PUT',
				data: formData,
			});

			if (res.data.code === 200) {
				Taro.showToast({
					title: editingItem ? '更新成功' : '创建成功',
					icon: 'success',
				});
				setShowModal(false);

				if (activeTab === 'presets') {
					loadPresets();
				} else {
					loadApiConfigs();
				}
			}
		} catch (error) {
			console.error('保存失败:', error);
			Taro.showToast({
				title: '保存失败',
				icon: 'none',
			});
		}
	};

	return (
		<View className="min-h-screen bg-gray-100">
			{/* 顶部导航 */}
			<View className="bg-white shadow-sm sticky top-0 z-10">
				<View className="px-4 py-3">
					<Text className="text-xl font-bold text-gray-800 block">后台管理</Text>
				</View>

				{/* Tab切换 */}
				<View className="flex border-b">
					<View
						className={`flex-1 text-center py-3 ${activeTab === 'presets' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
						onClick={() => setActiveTab('presets')}
					>
						<Text className="text-base font-medium block">预设提示词</Text>
					</View>
					<View
						className={`flex-1 text-center py-3 ${activeTab === 'api-configs' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
						onClick={() => setActiveTab('api-configs')}
					>
						<Text className="text-base font-medium block">API配置</Text>
					</View>
				</View>
			</View>

			{/* 内容区域 */}
			<View className="px-4 py-4">
				{/* 添加和同步按钮 */}
				<View className="flex gap-3 mb-4">
					<Button
						className="flex-1 bg-blue-500 text-white rounded-lg py-3"
						onClick={handleAdd}
					>
						+ 新建{activeTab === 'presets' ? '预设提示词' : 'API配置'}
					</Button>
					<Button
						className="flex-1 bg-green-500 text-white rounded-lg py-3"
						onClick={handleSyncFromFeishu}
					>
						📥 从飞书同步
					</Button>
				</View>

				{/* 预设提示词列表 */}
				{activeTab === 'presets' && (
					<View>
						{presets.map((item) => (
							<View key={item.id} className="bg-white rounded-lg shadow-sm mb-3 p-4">
								<View className="flex items-center justify-between mb-2">
									<View className="flex items-center">
										{item.icon && (
											<Text className="text-2xl mr-2 block">{item.icon}</Text>
										)}
										<Text className="text-lg font-semibold text-gray-800 block">{item.name}</Text>
									</View>
									<View
										className={`px-2 py-1 rounded text-xs ${item.is_active ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}
									>
										<Text className="block">{item.is_active ? '启用' : '禁用'}</Text>
									</View>
								</View>
								<Text className="text-sm text-gray-600 mb-3 block">{item.prompt}</Text>
								<View className="flex items-center justify-between">
									<Text className="text-xs text-gray-400 block">排序: {item.sort_order}</Text>
									<View className="flex gap-2">
										<Button
											size="mini"
											className="border border-gray-300 rounded"
											onClick={() => handleToggleActive(item)}
										>
											{item.is_active ? '禁用' : '启用'}
										</Button>
										<Button
											size="mini"
											className="border border-blue-500 text-blue-500 rounded"
											onClick={() => handleEdit(item)}
										>
											编辑
										</Button>
										<Button
											size="mini"
											className="border border-red-500 text-red-500 rounded"
											onClick={() => handleDelete(item.id)}
										>
											删除
										</Button>
									</View>
								</View>
							</View>
						))}
					</View>
				)}

				{/* API配置列表 */}
				{activeTab === 'api-configs' && (
					<View>
						{apiConfigs.map((item) => (
							<View key={item.id} className="bg-white rounded-lg shadow-sm mb-3 p-4">
								<View className="flex items-center justify-between mb-2">
									<Text className="text-lg font-semibold text-gray-800 block">{item.name}</Text>
									<View
										className={`px-2 py-1 rounded text-xs ${item.is_active ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}
									>
										<Text className="block">{item.is_active ? '启用' : '禁用'}</Text>
									</View>
								</View>
								<View className="text-sm text-gray-600 mb-1">
									<Text className="block">提供商: {item.provider}</Text>
								</View>
								{item.model && (
									<View className="text-sm text-gray-600 mb-3">
										<Text className="block">模型: {item.model}</Text>
									</View>
								)}
								<View className="flex items-center justify-between">
									<Text className="text-xs text-gray-400 block">API Key: {item.api_key ? '***' : '未设置'}</Text>
									<View className="flex gap-2">
										<Button
											size="mini"
											className="border border-gray-300 rounded"
											onClick={() => handleToggleActive(item)}
										>
											{item.is_active ? '禁用' : '启用'}
										</Button>
										<Button
											size="mini"
											className="border border-blue-500 text-blue-500 rounded"
											onClick={() => handleEdit(item)}
										>
											编辑
										</Button>
										<Button
											size="mini"
											className="border border-red-500 text-red-500 rounded"
											onClick={() => handleDelete(item.id)}
										>
											删除
										</Button>
									</View>
								</View>
							</View>
						))}
					</View>
				)}
			</View>

			{/* 添加/编辑弹窗 */}
			{showModal && (
				<View className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
					<View className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
						<View className="p-4 border-b">
							<Text className="text-lg font-semibold text-gray-800 block">
								{editingItem ? '编辑' : '新建'}
								{activeTab === 'presets' ? '预设提示词' : 'API配置'}
							</Text>
						</View>

						<View className="p-4">
							{/* 预设提示词表单 */}
							{activeTab === 'presets' && (
								<View>
									<View className="mb-4">
										<Text className="block text-sm font-medium text-gray-700 mb-1">名称</Text>
										<Input
											className="w-full border border-gray-300 rounded-lg px-3 py-2"
											value={formData.name}
											onInput={(e) => setFormData({ ...formData, name: e.detail.value })}
											placeholder="请输入名称"
										/>
									</View>

									<View className="mb-4">
										<Text className="block text-sm font-medium text-gray-700 mb-1">提示词</Text>
										<Input
											className="w-full border border-gray-300 rounded-lg px-3 py-2"
											value={formData.prompt}
											onInput={(e) => setFormData({ ...formData, prompt: e.detail.value })}
											placeholder="请输入提示词"
										/>
									</View>

									<View className="mb-4">
										<Text className="block text-sm font-medium text-gray-700 mb-1">图标（可选）</Text>
										<Input
											className="w-full border border-gray-300 rounded-lg px-3 py-2"
											value={formData.icon}
											onInput={(e) => setFormData({ ...formData, icon: e.detail.value })}
											placeholder="例如：🧧"
										/>
									</View>

									<View className="mb-4">
										<Text className="block text-sm font-medium text-gray-700 mb-1">排序</Text>
										<Input
											type="number"
											className="w-full border border-gray-300 rounded-lg px-3 py-2"
											value={formData.sort_order}
											onInput={(e) => setFormData({ ...formData, sort_order: parseInt(e.detail.value) || 0 })}
											placeholder="数字越小越靠前"
										/>
									</View>
								</View>
							)}

							{/* API配置表单 */}
							{activeTab === 'api-configs' && (
								<View>
									<View className="mb-4">
										<Text className="block text-sm font-medium text-gray-700 mb-1">名称</Text>
										<Input
											className="w-full border border-gray-300 rounded-lg px-3 py-2"
											value={formData.name}
											onInput={(e) => setFormData({ ...formData, name: e.detail.value })}
											placeholder="请输入名称"
										/>
									</View>

									<View className="mb-4">
										<Text className="block text-sm font-medium text-gray-700 mb-1">提供商</Text>
										<Input
											className="w-full border border-gray-300 rounded-lg px-3 py-2"
											value={formData.provider}
											onInput={(e) => setFormData({ ...formData, provider: e.detail.value })}
											placeholder="例如：coze, stability"
										/>
									</View>

									<View className="mb-4">
										<Text className="block text-sm font-medium text-gray-700 mb-1">API Key（可选）</Text>
										<Input
											className="w-full border border-gray-300 rounded-lg px-3 py-2"
											value={formData.api_key}
											onInput={(e) => setFormData({ ...formData, api_key: e.detail.value })}
											placeholder="请输入API Key"
										/>
									</View>

									<View className="mb-4">
										<Text className="block text-sm font-medium text-gray-700 mb-1">模型（可选）</Text>
										<Input
											className="w-full border border-gray-300 rounded-lg px-3 py-2"
											value={formData.model}
											onInput={(e) => setFormData({ ...formData, model: e.detail.value })}
											placeholder="例如：dall-e-3"
										/>
									</View>
								</View>
							)}

							{/* 操作按钮 */}
							<View className="flex gap-3 mt-6">
								<Button
									className="flex-1 border border-gray-300 rounded-lg py-3"
									onClick={() => setShowModal(false)}
								>
									取消
								</Button>
								<Button
									className="flex-1 bg-blue-500 text-white rounded-lg py-3"
									onClick={handleSave}
								>
									保存
								</Button>
							</View>
						</View>
					</View>
				</View>
			)}
		</View>
	);
};

export default AdminPage;
