import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Observable } from 'rxjs';

export enum UserRole {
  CHIEF = 'CHIEF',
  OPERATOR = 'OPERATOR',
}

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const role = request.headers['x-user-role'];

    if (!role || !Object.values(UserRole).includes(role)) {
      throw new UnauthorizedException('Invalid or missing user role');
    }

    request.user = { role };
    return true;
  }
}

@Injectable()
export class ChiefGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const role = request.headers['x-user-role'];

    if (role !== UserRole.CHIEF) {
      throw new UnauthorizedException('Chief access required');
    }

    request.user = { role };
    return true;
  }
}

@Injectable()
export class OperatorGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const role = request.headers['x-user-role'];

    if (role !== UserRole.OPERATOR && role !== UserRole.CHIEF) {
      throw new UnauthorizedException('Operator or Chief access required');
    }

    request.user = { role };
    return true;
  }
}
