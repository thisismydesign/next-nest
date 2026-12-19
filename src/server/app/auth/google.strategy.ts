import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import {
  Profile,
  Strategy,
  type StrategyOptions,
} from 'passport-google-oauth20';

import { UsersService } from '../users/users.service.js';
import { oauthState } from './oauth-state.js';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    config: ConfigService,
    private users: UsersService,
  ) {
    const useMock = config.get<string>('NODE_ENV') !== 'production';
    const origin =
      config.get<string>('MOCKATOO_URL') ??
      'https://app.mockatoo.globalunderdog.com';
    const options: StrategyOptions & {
      userProfileFormat?: string;
    } = {
      clientID: useMock
        ? 'mockatoo'
        : config.getOrThrow<string>('OAUTH_GOOGLE_ID'),
      clientSecret: useMock
        ? 'mockatoo-secret'
        : config.getOrThrow<string>('OAUTH_GOOGLE_SECRET'),
      callbackURL:
        config.get<string>('OAUTH_GOOGLE_REDIRECT_URL') ??
        'http://localhost:3000/auth/google/redirect',
      authorizationURL: useMock
        ? `${origin}/google/o/oauth2/v2/auth`
        : undefined,
      tokenURL: useMock ? `${origin}/google/token` : undefined,
      userProfileURL: useMock ? `${origin}/google/v1/userinfo` : undefined,
      userProfileFormat: useMock ? 'openid' : undefined,
      scope: ['email', 'profile'],
      store: oauthState(config),
    };
    super(options);
  }

  validate(_accessToken: string, _refreshToken: string, profile: Profile) {
    return this.users.findOrCreate({
      provider: 'google',
      providerId: profile.id,
      name: profile.name?.givenName,
      username: profile.emails?.[0]?.value ?? profile.id,
    });
  }
}
