require('dotenv').config();

const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./src/config/swagger');
const healthRoutes = require('./src/routes/health.routes');
const authRoutes = require('./src/routes/auth.routes');
const productRoutes = require('./src/routes/product.routes');
const deviceRoutes = require('./src/routes/device.routes');
const roleRoutes = require('./src/routes/role.routes');
const platformAuthRoutes = require('./src/routes/platform-auth.routes');
const platformCustomerRoutes = require('./src/routes/platform-customer.routes');
const platformAccountUpgradeRequestRoutes = require(
    './src/routes/platform-account-upgrade-request.routes'
);
const customerAccountTypeRoutes = require(
    './src/routes/customer-account-type.routes'
);
const { startMqttSubscriber } = require('./src/services/mqtt.service');

const app = express();

app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const PORT = 3000;

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/platform/auth', platformAuthRoutes);
app.use('/api/platform/customers', platformCustomerRoutes);
app.use('/api/platform/account-upgrade-requests', platformAccountUpgradeRequestRoutes);
app.use('/api/customer', customerAccountTypeRoutes);

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    startMqttSubscriber();
});