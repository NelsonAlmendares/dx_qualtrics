import { Injectable } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { InjectRepository } from "@nestjs/typeorm";
import { QualtricsLoggerExternalEntity } from "../entities/loggerExternal.entity";
import { Repository } from "typeorm";
import { HttpService } from "@nestjs/axios";
import { firstValueFrom } from "rxjs";

@Injectable()
export class CronQualtricsReportingService {
    constructor(@InjectRepository(QualtricsLoggerExternalEntity) private loggerExternalRepository: Repository<QualtricsLoggerExternalEntity>,
        private readonly httpService: HttpService
    ) { }

    @Cron(CronExpression.EVERY_30_SECONDS)
    worker() {
        this.serveData()
    }

    private async serveData() {
        this.loggerExternalRepository.find({
            skip: 0,
            take: 1,
            where: {
                entregado: 0
            }
        }).then(async datos => {
            if(datos.length == 0) {
                return;
            }
            let data_send = {};
            let date_send : Date;
            let id_transaction: string
            for (const dataPromisesKey in datos) {
                this.changeStatus(datos[dataPromisesKey].id, 1);
                let qualtrics_data = this.ensureObject(datos[dataPromisesKey].qualtrics_data)
                data_send = qualtrics_data.data;
                id_transaction = qualtrics_data.transaction;
                date_send = datos[dataPromisesKey].createdAt;
            }

            let body_qualtrics = {
                data: data_send,
                transactionDate: date_send.toISOString().split(".")[0] + 'Z'
            }

            const url = process.env.QUALTRICS_URL;

            const headers = {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-API-TOKEN': process.env.QUALTRICS_TOKEN || '',
            };

            try {
                const response = await firstValueFrom(
                    this.httpService.put(`${url}${id_transaction}`, body_qualtrics, { headers }),
                );
                return response.data;
            } catch (error) {
                console.error(error.response?.data);
            }
        })
    }

    private async changeStatus(id, estado) {
        this.loggerExternalRepository.update({ id: id }, {
            entregado: estado
        }).then(r => r);
    }

    private ensureObject(value: string | object): any {
        if(typeof value == 'string') {
            try {
                return JSON.parse(value);
            } catch {
                return {}
            }
        }
        return value;
    }
}