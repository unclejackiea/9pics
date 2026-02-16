import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

interface GenerateImageOptions {
  prompt: string;
  model?: string;
  size?: string;
  n?: number;
  quality?: string;
}

interface GenerateImageResponse {
  data: Array<{
    url: string;
    b64_json?: string;
  }>;
  error?: {
    message: string;
    type: string;
  };
}

@Injectable()
export class GrsaiService {
  private readonly baseURL = 'https://api.grsai.ai/v1';
  private readonly apiKey = process.env.GRSAI_API_KEY;

  constructor(private readonly httpService: HttpService) {}

  /**
   * 生成图片
   */
  async generateImage(options: GenerateImageOptions): Promise<GenerateImageResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseURL}/images/generations`,
          {
            prompt: options.prompt,
            model: options.model || 'dall-e-3',
            size: options.size || '1024x1024',
            n: options.n || 1,
            quality: options.quality || 'standard',
          },
          {
            headers: {
              'Authorization': `Bearer ${this.apiKey}`,
              'Content-Type': 'application/json',
            },
            timeout: 60000,
          }
        )
      );

      const responseData = response.data as any;
      console.log('GRS AI 响应:', JSON.stringify(responseData, null, 2));

      return responseData;
    } catch (error) {
      console.error('GRS AI 生成图片失败:', error.response?.data || error.message);

      const errorMessage = error.response?.data?.error?.message || error.message || '生成图片失败';
      const errorType = error.response?.data?.error?.type || 'api_error';

      return {
        error: {
          message: errorMessage,
          type: errorType,
        },
        data: [],
      };
    }
  }

  /**
   * 生成九宫格图片（单张大图包含9个分镜）
   */
  async generateNineGrid(prompt: string): Promise<GenerateImageResponse> {
    return this.generateImage({
      prompt: `九宫格分镜图，包含9个独立的画面，风格统一，主题：${prompt}。每个分镜展示不同的场景或视角，整体布局为3x3的九宫格。高分辨率，细节丰富。`,
      model: 'dall-e-3',
      size: '2048x2048',
      n: 1,
      quality: 'hd',
    });
  }
}
