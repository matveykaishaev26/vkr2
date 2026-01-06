import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() body: { login: string; password: string }) {
    try {
      const user = await this.authService.login(body.login, body.password);
      return { success: true, user };
    } catch (error) {
      throw new UnauthorizedException('Invalid login or password');
    }
  }
}
