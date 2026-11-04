import 'dotenv/config';
import { buildApp } from './app.js';

const PORT = parseInt(process.env.PORT || '3000', 10);
const devEnvironment = process.env.NODE_ENV
const startServer = async () => {
    try {
        const fastify = await buildApp()
        fastify.listen({ port: PORT })
        console.log(`Server running on port ${PORT}`);
    } catch (e) {
        if (devEnvironment !== 'development') return
        console.error(e);
        process.exit(1);
    }

}
startServer()
