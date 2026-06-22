import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET') || 'cogniqr-super-secret-jwt-key-2024',
    });
  }

  async validate(payload: any) {
    console.log('JWT payload:', payload);
    return { 
      sub: payload.sub, 
      email: payload.email, 
      role: payload.role,
      restaurantId: payload.restaurantId 
    };
  }
}