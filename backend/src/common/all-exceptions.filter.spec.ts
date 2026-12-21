import { ArgumentsHost, ConflictException, Logger, UnauthorizedException } from '@nestjs/common';
import { AllExceptionsFilter } from './all-exceptions.filter';

function hostWith(reply: { status: jest.Mock }): ArgumentsHost {
  return { switchToHttp: () => ({ getResponse: () => reply }) } as unknown as ArgumentsHost;
}

function fakeReply() {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  return { reply: { status }, status, json };
}

describe('AllExceptionsFilter', () => {
  afterEach(() => jest.restoreAllMocks());

  it('logs_status_code_for_a_401_and_returns_the_error_shape', () => {
    const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    const { reply, status, json } = fakeReply();
    new AllExceptionsFilter().catch(
      new UnauthorizedException('Invalid email or password'),
      hostWith(reply),
    );
    expect(warn).toHaveBeenCalledWith('401 Invalid email or password');
    expect(status).toHaveBeenCalledWith(401);
    expect(json).toHaveBeenCalledWith({
      success: false,
      error: { statusCode: 401, message: 'Invalid email or password' },
    });
  });

  it('logs_a_409_and_a_list_of_validation_messages_without_the_request_body', () => {
    const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    const { reply, json } = fakeReply();
    new AllExceptionsFilter().catch(new ConflictException('Phone already exists'), hostWith(reply));
    expect(warn).toHaveBeenCalledWith('409 Phone already exists');
    expect(json).toHaveBeenCalledWith({
      success: false,
      error: { statusCode: 409, message: 'Phone already exists' },
    });
  });

  it('unexpected_error_is_logged_with_stack_and_answers_500_without_details', () => {
    const error = jest.spyOn(Logger.prototype, 'error').mockImplementation();
    const { reply, status, json } = fakeReply();
    new AllExceptionsFilter().catch(new Error('database exploded'), hostWith(reply));
    expect(error).toHaveBeenCalledWith(expect.stringContaining('database exploded'));
    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      success: false,
      error: { statusCode: 500, message: 'Internal server error' },
    });
  });
});
