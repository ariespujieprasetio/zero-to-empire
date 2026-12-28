import "reflect-metadata";
import { Controller, Get, Module, Req, UseGuards } from "@nestjs/common";
import {
  AUTH_CLIENT,
  AuthGuard,
  createAuthClient,
  type AccountRequest,
} from "./auth.js";
@Controller()
class ApiController {
  @Get("health") health() {
    return {
      status: "ok",
      service: "zero-to-empire",
      cloudConfigured: Boolean(
        process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY,
      ),
    };
  }
  @Get("account") @UseGuards(AuthGuard) account(
    @Req() request: AccountRequest,
  ) {
    return { userId: request.account!.id };
  }
}
@Module({
  controllers: [ApiController],
  providers: [
    { provide: AUTH_CLIENT, useFactory: createAuthClient },
    AuthGuard,
  ],
})
export class AppModule {}
