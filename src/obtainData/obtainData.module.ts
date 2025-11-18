import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MessageDataEntity } from "./entities/messageData.entity";
import { ObtainDataController } from "./obtainData.controller";
import { ObtainDataService } from "./obtainData.service";
import { CronRefreshTokenService } from "../auth/jobs/cron.refresh.token";
import { AuthModule } from "src/auth/auth.module";
import { QualtricsLoggerExternalEntity } from "./entities/loggerExternal.entity";
import { CronQualtricsSendService } from "./jobs/cron.qualtrics.send.service";
import { HttpModule } from "@nestjs/axios";
import { MaestroEloquaContacts } from "./entities/contacts.entity";
import { CronQualtricsReportingService } from "./jobs/cron.qualtrics.reporting.service";
import { AppParameterEntity } from "./entities/appParameter.entity";
import { MessagesTemplates } from "./entities/messagesTemplates.entity";

@Module({
    imports: [TypeOrmModule.forFeature([MessageDataEntity, QualtricsLoggerExternalEntity, MaestroEloquaContacts, AppParameterEntity, MessagesTemplates]),
              AuthModule,HttpModule],
    controllers: [ObtainDataController],
    providers: [ObtainDataService, CronQualtricsSendService, CronQualtricsReportingService]
})
export class obtainDataModule {
}