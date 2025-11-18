import { Injectable } from "@nestjs/common";

@Injectable()
export class AuthService {
    async validateToken(body_token) {
        return await this.validate(body_token);
    }

    private async validate(token: string) {
        const myHeaders = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        };
        const requestOptions = {
            method: "GET",
            headers: myHeaders
        };
        let response = await fetch(`${process.env.URL_APEX}users/validate`, requestOptions);
        return response.status;
    }
}