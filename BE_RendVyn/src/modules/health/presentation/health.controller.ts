import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ResponseMessage } from '../../../shared/presentation/decorators/response-message.decorator';

export interface HealthStatus {
  status: 'ok';
  service: string;
  timestamp: string;
}

/**
 * Endpoint kiểm tra tình trạng sống của dịch vụ Backend.
 */
@ApiTags('Health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Kiểm tra trạng thái hoạt động của BE_RendVyn' })
  @ApiResponse({
    status: 200,
    description: 'Dịch vụ đang hoạt động bình thường',
  })
  @ResponseMessage('Hệ thống hoạt động bình thường')
  check(): HealthStatus {
    return {
      status: 'ok',
      service: 'BE_RendVyn',
      timestamp: new Date().toISOString(),
    };
  }
}
