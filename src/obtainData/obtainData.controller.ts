import { Body, Controller, Get, Headers, HttpException, HttpStatus, Logger, Post } from "@nestjs/common";
import { ObtainDataService } from "./obtainData.service";

@Controller("data")
export class ObtainDataController {
    private readonly logger = new Logger(ObtainDataController.name);

    constructor(private messageDataService: ObtainDataService) { }

    @Post("create")
    async create(@Body() newMsg, @Headers('Authorization') authHeader: string) {
        try {
            const token = authHeader?.split(' ')[1] || null;
            return await this.messageDataService.createData(newMsg, token);
        } catch (error) {
            this.logger.error("Error creando la data: ", error);
            throw new HttpException(`Error interno del servidor: ${error}`, HttpStatus.INTERNAL_SERVER_ERROR);      
        }
    }

    @Get("report")
    async report(@Headers('Authorization') authHeader: string) {
        try {
            const token = authHeader?.split(' ')[1] || null;
            return await this.messageDataService.reportData(token);
        } catch (error) {
            this.logger.error("Error obteniendo la data: ", error)
        }
    }
}