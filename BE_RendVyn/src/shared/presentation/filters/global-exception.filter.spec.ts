import { ArgumentsHost, BadRequestException, Logger } from '@nestjs/common';
import { DomainError } from '../../domain/domain.error';
import {
  ApiErrorResponse,
  GlobalExceptionFilter,
} from './global-exception.filter';

interface MockHttpContext {
  statusMock: jest.Mock;
  jsonMock: jest.Mock<void, [ApiErrorResponse]>;
  setHeaderMock: jest.Mock;
  host: ArgumentsHost;
}

function createMockHost(requestId = 'req-test-123'): MockHttpContext {
  const jsonMock = jest.fn<void, [ApiErrorResponse]>();
  const statusMock = jest.fn().mockReturnValue({ json: jsonMock });
  const setHeaderMock = jest.fn();
  const getHeaderMock = jest.fn().mockReturnValue(undefined);

  const response = {
    status: statusMock,
    setHeader: setHeaderMock,
    getHeader: getHeaderMock,
  };

  const request = {
    requestId,
    method: 'GET',
    url: '/api/test',
  };

  const host = {
    switchToHttp: () => ({
      getResponse: () => response,
      getRequest: () => request,
    }),
  } as unknown as ArgumentsHost;

  return { statusMock, jsonMock, setHeaderMock, host };
}

describe('GlobalExceptionFilter', () => {
  let filter: GlobalExceptionFilter;

  beforeEach(() => {
    filter = new GlobalExceptionFilter();
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('ánh xạ DomainError đúng statusCode, errorCode và errors', () => {
    const { statusMock, jsonMock, setHeaderMock, host } = createMockHost();
    const error = new DomainError(
      'Số lượng vượt tồn kho',
      409,
      'OUT_OF_STOCK',
      [{ field: 'quantity', message: 'Không đủ hàng khả dụng' }],
    );

    filter.catch(error, host);

    expect(setHeaderMock).toHaveBeenCalledWith('X-Request-Id', 'req-test-123');
    expect(statusMock).toHaveBeenCalledWith(409);
    expect(jsonMock).toHaveBeenCalledWith({
      success: false,
      message: 'Số lượng vượt tồn kho',
      errorCode: 'OUT_OF_STOCK',
      errors: [{ field: 'quantity', message: 'Không đủ hàng khả dụng' }],
    });
  });

  it('giữ nguyên errorCode và errors từ HttpException validation', () => {
    const { statusMock, jsonMock, host } = createMockHost();
    const error = new BadRequestException({
      message: 'Dữ liệu đầu vào không hợp lệ',
      errorCode: 'VALIDATION_ERROR',
      errors: [{ field: 'email', message: 'Email không hợp lệ' }],
    });

    filter.catch(error, host);

    expect(statusMock).toHaveBeenCalledWith(400);
    expect(jsonMock).toHaveBeenCalledWith({
      success: false,
      message: 'Dữ liệu đầu vào không hợp lệ',
      errorCode: 'VALIDATION_ERROR',
      errors: [{ field: 'email', message: 'Email không hợp lệ' }],
    });
  });

  it.each([
    ['P2002', 409, 'Dữ liệu đã tồn tại', 'UNIQUE_CONSTRAINT_VIOLATION'],
    ['P2025', 404, 'Không tìm thấy dữ liệu yêu cầu', 'RECORD_NOT_FOUND'],
    [
      'P2003',
      400,
      'Dữ liệu liên kết không hợp lệ',
      'FOREIGN_KEY_CONSTRAINT_VIOLATION',
    ],
  ])(
    'ánh xạ lỗi Prisma %s thành HTTP %i',
    (code, expectedStatus, expectedMessage, expectedErrorCode) => {
      const { statusMock, jsonMock, host } = createMockHost();

      filter.catch({ code }, host);

      expect(statusMock).toHaveBeenCalledWith(expectedStatus);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        message: expectedMessage,
        errorCode: expectedErrorCode,
      });
    },
  );

  it('trả 500 an toàn và không làm lộ stack trace với lỗi không lường trước', () => {
    const { statusMock, jsonMock, host } = createMockHost('req-500');
    const error = new Error('SELECT * FROM secret_table failed');

    filter.catch(error, host);

    expect(statusMock).toHaveBeenCalledWith(500);
    expect(jsonMock).toHaveBeenCalledWith({
      success: false,
      message: 'Lỗi hệ thống, vui lòng thử lại sau',
      errorCode: 'INTERNAL_SERVER_ERROR',
    });
    const bodyText = JSON.stringify(jsonMock.mock.calls[0][0]);
    expect(bodyText).not.toContain('secret_table');
    expect(bodyText).not.toContain('stack');
  });
});
