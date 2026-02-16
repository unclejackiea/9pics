import { getSupabaseClient } from './storage/database/supabase-client';

/**
 * 数据库初始化：确保必要的字段存在
 */
export async function initDatabase() {
	console.log('检查数据库结构...');

	try {
		const supabase = getSupabaseClient();

		// 检查 generated_image_urls 字段是否存在
		// 使用 Supabase 的 RPC 或直接 SQL 查询
		const { data, error } = await supabase.rpc('column_exists', {
			table_name: 'photos',
			column_name: 'generated_image_urls'
		});

		const columnExists = data === true;

		if (!columnExists && !error) {
			console.log('添加 generated_image_urls 字段...');
			// 使用 Supabase 直接执行 SQL
			const { error: alterError } = await supabase.rpc('execute_sql', {
				query: 'ALTER TABLE photos ADD COLUMN IF NOT EXISTS generated_image_urls jsonb;'
			});

			if (alterError) {
				console.log('无法通过 RPC 添加字段，跳过（将使用动态检查）');
			} else {
				console.log('generated_image_urls 字段添加成功');
			}
		} else {
			console.log('generated_image_urls 字段已存在或跳过检查');
		}

		console.log('数据库结构检查完成');
	} catch (error) {
		console.error('数据库初始化失败:', error);
		// 不抛出错误，允许应用继续运行
	}
}
