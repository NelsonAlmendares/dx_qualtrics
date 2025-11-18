import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { MessageDataEntity } from "./entities/messageData.entity";
import { Repository } from "typeorm";
import { AuthService } from "src/auth/auth.service";
import { QualtricsLoggerExternalEntity } from "./entities/loggerExternal.entity";

@Injectable()
export class ObtainDataService {
    private readonly logger = new Logger(ObtainDataService.name);
    constructor(@InjectRepository(MessageDataEntity) private messageDataRepository: Repository<MessageDataEntity>,
                @InjectRepository(QualtricsLoggerExternalEntity) private loggerExternalRepository: Repository<QualtricsLoggerExternalEntity>,
                private authService: AuthService) { }

    async createData(msg_data, authToken: string) {
        // let status_validate = await this.validateToken(authToken);
        // if (status_validate == 200) {
        //     for (let index = 0; index < msg_data.messages.length; index++) {
        //         const message = msg_data.messages[index];
        //         let msg = await this.messageDataRepository.create({
        //             email: message.email,
        //             message: message.message,
        //             telefono: message.phone,
        //             canal: message.channel
        //         })
        //         return await this.messageDataRepository.save(msg);
        //     }
        // } else {
        //     this.logger.error("Token no válido")
        //     throw new Error("Token no válido")
        // }
    }

    async reportData(authToken: string) {
        let status_validate = await this.validateToken(authToken);
        if (status_validate == 200) {
            
        } else {
            this.logger.error("Token no valido")
            throw new Error("Token no valido")
        }
    }

    private async validateToken(token) {
        return await this.authService.validateToken(token)
    }
}