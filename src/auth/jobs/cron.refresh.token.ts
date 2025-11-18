import { Injectable } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";

@Injectable()
export class CronRefreshTokenService {
    @Cron('0 */10 * * * *')
    async handleCron() {
        //await this.refreshToken();
    }

    private async refreshToken() {
        const url = process.env.URL_APEX;
        const urlencoded = new URLSearchParams();
        urlencoded.append("grant_type", "client_credentials");
        urlencoded.append("scope", "all");
        const requestOptions = {
            method: "POST",
            body: urlencoded
        };
        let response = await fetch(`${url}oauth/token`, requestOptions);
    }
}