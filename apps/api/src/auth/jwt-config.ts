import type { JwtModuleOptions, JwtSignOptions } from '@nestjs/jwt';

export function getJwtSecret(): string {
  return process.env.JWT_SECRET ?? 'change-me-in-real-deploy';
}

export function getJwtExpiresIn(): NonNullable<JwtSignOptions['expiresIn']> {
  return (process.env.JWT_EXPIRES_IN ?? '8h') as NonNullable<
    JwtSignOptions['expiresIn']
  >;
}

export function getJwtModuleOptions(): JwtModuleOptions {
  return {
    secret: getJwtSecret(),
    signOptions: {
      expiresIn: getJwtExpiresIn(),
    },
  };
}
