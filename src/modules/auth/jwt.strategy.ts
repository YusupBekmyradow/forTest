import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Strategy, ExtractJwt } from 'passport-jwt';
import { PassportStrategy } from "@nestjs/passport";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy){
    constructor(private jwtService: JwtService){
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: process.env.ACCESS_TOKEN_SECRET,
        });
    }
    async validate(payload: any){
        return {phone: payload.phone, guid: payload.guid, role: payload.role}
    }
}