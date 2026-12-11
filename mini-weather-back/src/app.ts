import Fastify from "fastify";
import { WeatherRoutes } from "./routes/weatherRoutes.js";
import errorHandlerPlugin from './plugins/errorHandler.js';
import cors from '@fastify/cors';


export async function buildApp() {
  const fastify = Fastify({ logger: true });
  await fastify.register(WeatherRoutes);
  await fastify.register(errorHandlerPlugin);
  await fastify.register(cors, {
    origin: process.env.FRONTEND_URL,
  });
  return fastify;
}