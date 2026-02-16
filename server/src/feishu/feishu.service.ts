import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

interface FeishuPreset {
  名称: string;
  提示词: string;
  图标?: string;
  排序: number;
  状态: string;
  备注?: string;
}

interface FeishuApiConfig {
  名称: string;
  提供商: string;
  API_Key?: string;
  模型?: string;
  配置?: string;
  状态: string;
}

@Injectable()
export class FeishuService {
  private readonly baseURL = 'https://open.feishu.cn/open-apis';
  private readonly appId = process.env.FEISHU_APP_ID;
  private readonly appSecret = process.env.FEISHU_APP_SECRET;
  private readonly appToken = process.env.FEISHU_APP_TOKEN;
  private readonly presetsTableId = process.env.FEISHU_PRESETS_TABLE_ID;
  private readonly apiConfigsTableId = process.env.FEISHU_API_CONFIGS_TABLE_ID;
  private tenantAccessToken: string | null = null;

  constructor(private readonly httpService: HttpService) {}

  /**
   * 获取 tenant_access_token
   */
  private async getTenantAccessToken(): Promise<string> {
    if (this.tenantAccessToken) {
      return this.tenantAccessToken;
    }

    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseURL}/auth/v3/tenant_access_token/internal`,
          {
            app_id: this.appId,
            app_secret: this.appSecret,
          }
        )
      );

      const { tenant_access_token, expire } = response.data;

      // 缓存token，有效期1小时
      this.tenantAccessToken = tenant_access_token;

      return tenant_access_token;
    } catch (error) {
      console.error('获取飞书 tenant_access_token 失败:', error.response?.data || error.message);
      throw new Error('获取飞书访问令牌失败');
    }
  }

  /**
   * 读取多维表格数据
   */
  private async getTableData(tableId: string): Promise<any[]> {
    const token = await this.getTenantAccessToken();

    try {
      const response = await firstValueFrom(
        this.httpService.get(
          `${this.baseURL}/bitable/v1/apps/${this.appToken}/tables/${tableId}/records`,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
            params: {
              page_size: 100,
            },
          }
        )
      );

      return (response.data as any).data?.items || [];
    } catch (error) {
      console.error('读取飞书表格数据失败:', error.response?.data || error.message);
      return [];
    }
  }

  /**
   * 从飞书读取预设提示词
   */
  async getPresetsFromFeishu(): Promise<any[]> {
    const tableId = this.presetsTableId || '';
    if (!tableId) {
      console.warn('未配置飞书预设提示词表ID');
      return [];
    }

    const records = await this.getTableData(tableId);

    return records.map((record: any) => {
      const fields = record.fields;

      return {
        id: record.record_id,
        name: fields['名称'] || '',
        prompt: fields['提示词'] || '',
        icon: fields['图标'] || '',
        sort_order: fields['排序'] || 0,
        is_active: fields['状态'] === '启用',
      };
    });
  }

  /**
   * 从飞书读取API配置
   */
  async getApiConfigsFromFeishu(): Promise<any[]> {
    const tableId = this.apiConfigsTableId || '';
    if (!tableId) {
      console.warn('未配置飞书API配置表ID');
      return [];
    }

    const records = await this.getTableData(tableId);

    return records.map((record: any) => {
      const fields = record.fields;

      let config = {};
      try {
        if (fields['配置']) {
          config = typeof fields['配置'] === 'string'
            ? JSON.parse(fields['配置'])
            : fields['配置'];
        }
      } catch (error) {
        console.error('解析配置失败:', error);
      }

      return {
        id: record.record_id,
        name: fields['名称'] || '',
        provider: fields['提供商'] || '',
        api_key: fields['API_Key'] || '',
        model: fields['模型'] || '',
        config: config,
        is_active: fields['状态'] === '启用',
      };
    });
  }
}
