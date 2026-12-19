import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy } from 'passport-openidconnect';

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
    const options = {
      issuer: useMock ? `${origin}/google` : 'https://accounts.google.com',
      authorizationURL: useMock
        ? `${origin}/google/o/oauth2/v2/auth`
        : 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenURL: useMock
        ? `${origin}/google/token`
        : 'https://oauth2.googleapis.com/token',
      userInfoURL: useMock
        ? `${origin}/google/v1/userinfo`
        : 'https://openidconnect.googleapis.com/v1/userinfo',
      clientID: useMock
        ? 'mockatoo'
        : config.getOrThrow<string>('OAUTH_GOOGLE_ID'),
      clientSecret: useMock
        ? 'mockatoo-secret'
        : config.getOrThrow<string>('OAUTH_GOOGLE_SECRET'),
      callbackURL:
        config.get<string>('OAUTH_GOOGLE_REDIRECT_URL') ??
        'http://localhost:3000/auth/google/redirect',
      scope: ['openid', 'email', 'profile'],
      store: oauthState(config) as never,
    };
    super(options);
  }

  validate(_issuer: string, profile: Profile) {
    return this.users.findOrCreate({
      provider: 'google',
      providerId: profile.id,
      name: profile.name?.givenName,
      username: profile.emails?.[0]?.value ?? profile.id,
    });
  }
}
