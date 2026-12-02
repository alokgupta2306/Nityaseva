import { OAuth2Client } from "google-auth-library";
import { env } from "./env.js";

export const googleClient = env.googleClientId ? new OAuth2Client(env.googleClientId) : null;