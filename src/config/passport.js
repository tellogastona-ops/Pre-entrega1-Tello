import passport from 'passport';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';

// Extrae el token desde la cookie HTTP-only
const cookieExtractor = (req) => {
    let token = null;
    if (req && req.cookies) {
        token = req.cookies['coderCookieToken'];
    }
    return token;
};

export const initializePassport = () => {
    passport.use('current', new JwtStrategy({
        jwtFromRequest: ExtractJwt.fromExtractors([cookieExtractor]),
        secretOrKey: 'jwtSecretKey' // Usar preferentemente process.env.JWT_SECRET en producción
    }, async (jwt_payload, done) => {
        try {
            // jwt_payload contiene la información codificada en el token
            return done(null, jwt_payload);
        } catch (error) {
            return done(error, false);
        }
    }));
};