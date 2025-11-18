import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { CronRefreshTokenService } from "./jobs/cron.refresh.token";

@Module({
    imports: [],
    controllers: [AuthController],
    providers: [AuthService, CronRefreshTokenService],
    exports: [AuthService]
})
export class AuthModule {}