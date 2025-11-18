import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { MessageDataEntity } from "../entities/messageData.entity";
import { Repository } from "typeorm";
import { Cron, CronExpression } from "@nestjs/schedule";
import { HttpService } from "@nestjs/axios";
import { QualtricsLoggerExternalEntity } from "../entities/loggerExternal.entity";
import { firstValueFrom, lastValueFrom } from "rxjs";
import { EloquaContact } from "../entities/eloqua.inteface";
import { MaestroEloquaContacts } from "../entities/contacts.entity";
import { AppParameterEntity } from "../entities/appParameter.entity";
import { MessagesTemplates } from "../entities/messagesTemplates.entity";

@Injectable()
export class CronQualtricsSendService {
    constructor(@InjectRepository(MessageDataEntity) private messageDataRepository: Repository<MessageDataEntity>,
        private readonly httpService: HttpService,
        @InjectRepository(QualtricsLoggerExternalEntity) private qualtricsLoggerRepository: Repository<QualtricsLoggerExternalEntity>,
        @InjectRepository(MaestroEloquaContacts) private maestroEloquaContactsRepository: Repository<MaestroEloquaContacts>,
        @InjectRepository(AppParameterEntity) private appParameter: Repository<AppParameterEntity>,
        @InjectRepository(MessagesTemplates) private messagesTemplateRepository: Repository<MessagesTemplates>
    ) { }

    @Cron(CronExpression.EVERY_10_SECONDS)
    worker() {
        this.getMessageData();
    }

    getMessageData() {
        this.messageDataRepository.find({
            skip: 0,
            take: 1,
            where: {
                state: 0
            }
        }).then(async datos => {
            for (const dataPromisesKey in datos) {
                this.changeStatus(datos[dataPromisesKey].id, 1);
            }
            if (datos.length > 0) {
                this.sendSmsToServer(datos);
            }
        }).catch(error => {
            console.log(error);
        })
    }

    async sendSmsToServer(messages: MessageDataEntity[]) {
        for (const data of messages) {
            let message_data = data.data?.payload;
            let token = await this.appParameter.findOne({
                select: {
                    value: true
                },
                where: {
                    key: data.data?.phoneNumberSender
                }
            });
            let emails_batch_to_sync = [];
            for (const payload_data of message_data) {
                let email = payload_data?.email;
                emails_batch_to_sync.push(email);
            }
            let all_messages = [];
            let failed_messages = [];
            for (const payload_data of message_data) {
                let mensajeClaro = payload_data.message;
                let decimalsOut = mensajeClaro.replace(/(\d+\.\d{2})\d*/g, "$1");// Quitar decimales
                let mensaje = decimalsOut.replace(/(\d+)\.00/g, "$1");
                if (payload_data?.email) {
                    const contactData = await this.maestroEloquaContactsRepository.findOne({
                        where: {
                            email: payload_data.email
                        }
                    })
                    if (contactData) {
                        if(payload_data?.number == contactData.mobilePhone) {
                            //ya está creado dentro de eloqua
                            let template = await this.messagesTemplateRepository.findOne({
                                select: {
                                    template: true
                                },
                                where: {
                                    id: 2
                                }
                            })
                            let mensaje_enviar = template.template.replace("[Encuesta]", mensaje);
                            mensaje_enviar = mensaje_enviar.replace("[Nombre]", contactData.nombre);
                            all_messages.push({
                                message: mensaje_enviar,
                                email: contactData.email,
                                first_name: contactData.nombre,
                                last_name: contactData.apellido,
                                phone: contactData.mobilePhone,
                                eloqua_id: contactData.contactId,
                                tipo_envio: "Recordatorio",
                                exist: true,
                                numbercorrect: true,
                                id: payload_data.id
                            })
                        } else if(payload_data?.number) {
                            let template = await this.messagesTemplateRepository.findOne({
                                select: {
                                    template: true
                                },
                                where: {
                                    id: 2
                                }
                            })
                            let mensaje_enviar = template.template.replace("[Encuesta]", mensaje);
                            mensaje_enviar = mensaje_enviar.replace("[Nombre]", contactData.nombre);
                            all_messages.push({
                                message: mensaje_enviar,
                                email: contactData.email,
                                first_name: contactData.nombre,
                                last_name: contactData.apellido,
                                phone: payload_data?.number,
                                eloqua_id: contactData.contactId,
                                tipo_envio: "Recordatorio",
                                exist: true,
                                numbercorrect: false,
                                id: payload_data.id
                            })
                        }   
                    } else {
                        // No se envió el mensaje
                        failed_messages.push({
                            message: "",
                            email: payload_data.email,
                            first_name: payload_data.first_name,
                            last_name: payload_data.last_name,
                            phone: payload_data.number,
                            eloqua_id: "NOT EXIST",
                            tipo_envio: "Sin envío",
                            exist: false,
                            numbercorrect: false,
                            id: payload_data.id
                        })
                    }
                } else {
                    let template = await this.messagesTemplateRepository.findOne({
                        select: {
                            template: true
                        },
                        where: {
                            id: 1
                        }
                    })
                    let mensaje_enviar = template.template;
                    mensaje_enviar = mensaje_enviar.replace("[Encuesta]", mensaje),
                    mensaje_enviar = mensaje_enviar.replace("[Nombre]", payload_data.first_name);
                    all_messages.push({
                        message: mensaje_enviar,
                        email: payload_data.number,
                        first_name: payload_data.first_name,
                        last_name: payload_data.last_name,
                        phone: payload_data.number,
                        eloqua_id: "NOT EXIST",
                        tipo_envio: "Primer contacto",
                        exist: false,
                        numbercorrect: false,
                        id: payload_data.id
                    })
                }
            }

            for (let message of all_messages) {
                let number = await this.validate(message.phone);
                let bodyData = {
                    "message": message.message,
                    "number": number
                }

                let config = { method: "post", headers: {} };
                let TRAMA_MENSAJE = `?msisdn=${number}&message=${encodeURIComponent(message.message).replace(/_/g, "%255F")}&api_key=${token.value}`;
                await firstValueFrom(
                    this.httpService.post(`${process.env.URL_SERVICE}${TRAMA_MENSAJE}`, {}, config).pipe()
                ).then(async response => {
                    let qualtricsData = {
                        data: {
                            Nombre: message.first_name,
                            Apellido: message.last_name,
                            Correo: message.email,
                            "Tipo Mensaje": message.tipo_envio,
                            Estado_Eloqua: response.status === 200 ? "success" : "failed"
                        },
                        transaction: message.id
                    }

                    await this.qualtricsLoggerRepository.insert({
                        request_url: process.env.URL_SERVICE + TRAMA_MENSAJE,
                        request_header: JSON.stringify(config),
                        request_body: JSON.stringify(bodyData),
                        response_external: response.data,
                        qualtrics_data: JSON.stringify(qualtricsData),
                        status_code: String(response.status),
                        internal_status: "200",
                        key_to_sync: message.email,
                        tipo_envio: message.tipo_envio,
                        status: "EXTERNAL OK",
                        existe: message.exist,
                        numero_correcto: message.numbercorrect
                    })
                }).catch(async error => {
                    let qualtricsData = {
                        data: {
                            Nombre: message.first_name,
                            Apellido: message.last_name,
                            Correo: message.email,
                            "Tipo Mensaje": message.tipo_envio,
                            Estado_Eloqua: "failed"
                        },
                        transaction: message.id
                    }
                    await this.qualtricsLoggerRepository.insert({
                        request_url: process.env.URL_SERVICE + TRAMA_MENSAJE,
                        request_header: JSON.stringify(config),
                        request_body: JSON.stringify(bodyData),
                        qualtrics_data: JSON.stringify(qualtricsData),
                        response_external: error,
                        status_code: String(error.response?.status),
                        key_to_sync: message.email,
                        tipo_envio: message.tipo_envio,
                        status: "EXTERNAL FAIL",
                        existe: message.exist,
                        numero_correcto: message.numbercorrect
                    })
                })
            }

            for (let message of failed_messages) {
                let qualtricsData = {
                    data: {
                        Nombre: message.first_name,
                        Apellido: message.last_name,
                        Correo: message.email,
                        "Tipo Mensaje": message.tipo_envio,
                        Estado_Eloqua: "failed sync"
                    },
                    transaction: message.id
                }

                await this.qualtricsLoggerRepository.insert({
                    request_url: process.env.URL_SERVICE,
                    request_header: JSON.stringify({}),
                    request_body: JSON.stringify({ message: message.message, "number": message.phone }),
                    qualtrics_data: JSON.stringify(qualtricsData),
                    response_external: JSON.stringify({code: "FAILED SYNC"}),
                    status_code: String(500),
                    tipo_envio: message.tipo_envio,
                    key_to_sync: "",
                    status: "FAIL IN ELOQUA SYNC",
                    existe: message.exist,
                    numero_correcto: message.numbercorrect
                })
            }
        }
    }

    changeStatus(id, estado) {
        this.messageDataRepository.update({ id: id }, {
            state: estado
        }).then(r => r)
    }

    validate(number) {
        return number === null || number === "" ? "SIN NUMERO DE TELEFONO" : `502${number.slice(-8)}`;
    }


    async syncEloquaContacts(emails: string[]) {
        try {
            if (emails.length === 0) {
                throw new Error('El arreglo de correos no puede estar vacío.');
            }

            const emailFilter = emails.map(email => `'${email}'`).join(', ');
            const filterCondition = `{{Contact.Field(EmailAddress)}} IN (${emailFilter})`;

            const exportDefinitionResponse = await lastValueFrom(
                this.httpService.post(
                    `${process.env.ELOQUA_URL}/api/bulk/2.0/contacts/export`,
                    {
                        name: "Contact Export",
                        fields: {
                            id: "{{Contact.Id}}",
                            email: "{{Contact.Field(EmailAddress)}}",
                            mobile_phone: "{{Contact.Field(MobilePhone)}}",
                            first_name: "{{Contact.Field(FirstName)}}",
                            last_name: "{{Contact.Field(LastName)}}"
                        },
                        filter: filterCondition
                    },
                    {
                        headers: {
                            Authorization: `Basic ${process.env.ELOQUA_TOKEN}`
                        }
                    }
                )
            );

            const exportId = exportDefinitionResponse.data.id;

            const syncResponse = await lastValueFrom(
                this.httpService.post(
                    `${process.env.ELOQUA_URL}/api/bulk/2.0/contacts/export/${exportId}/sync`,
                    {},
                    {
                        headers: {
                            Authorization: `Basic ${process.env.ELOQUA_TOKEN}`
                        }
                    }
                )
            );

            const syncId = syncResponse.data.syncInstance.uri.split('/').pop();

            let syncStatus = 'pending';
            while (syncStatus !== 'success') {
                await new Promise(resolve => setTimeout(resolve, 2000));
                const syncCheckResponse = await lastValueFrom(
                    this.httpService.get(
                        `${process.env.ELOQUA_URL}/api/bulk/2.0/syncs/${syncId}`,
                        {
                            headers: {
                                Authorization: `Basic ${process.env.ELOQUA_TOKEN}`
                            }
                        }
                    )
                );
                syncStatus = syncCheckResponse.data.status;
            }

            const dataResponse = await lastValueFrom(
                this.httpService.get(
                    `${process.env.ELOQUA_URL}/api/bulk/2.0/contacts/export/${exportId}/data`,
                    {
                        headers: {
                            Authorization: `Basic ${process.env.ELOQUA_TOKEN}`
                        }
                    }
                )
            );

            return dataResponse.data;
        } catch (error) {
            throw error;
        }
    }
}