require('dotenv').config();
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const openapi = require('./docs/openapi.json');
const apiKey = require('./src/middleware/apiKey.cjs');
const { notFound, errorHandler } = require('./src/middleware/errorHandler.cjs');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));

app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));
app.use('/api', apiKey);
app.use('/api/auth', require('./src/routes/authRoutes.cjs'));
app.use('/api/pengaduan', require('./src/routes/pengaduanRoutes.cjs'));

app.use(notFound);
app.use(errorHandler);
module.exports = app;