import {
  CanActivate,
  Inject,
  Injectable,
  UnauthorizedException,
  ServiceUnavailableException,
  type ExecutionContext,
} from "@nestjs/common";
import { cloudClient, type CloudClient } from "@zte/database";
export const AUTH_CLIENT = "AUTH_CLIENT";
export function createAuthClient() {
  return cloudClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_PUBLISHABLE_KEY,
    false,
  );
}
export type AccountRequest = {
  headers: { authorization?: string };
  account?: { id: string };
};
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @Inject(AUTH_CLIENT) private readonly client: CloudClient | null,
  ) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AccountRequest>();
    const header = request.headers.authorization;
    if (
      !header?.startsWith("Bearer ") ||
      header.length > 8192 ||
      header.length < 8
    )
      throw new UnauthorizedException();
    if (!this.client)
      throw new ServiceUnavailableException("Authentication is not configured");
    // getUser validates with Supabase Auth; decoded JWT claims are never trusted alone.
    const { data, error } = await this.client.auth.getUser(header.slice(7));
    if (error || !data.user) throw new UnauthorizedException();
    request.account = { id: data.user.id };
    return true;
  }
}
