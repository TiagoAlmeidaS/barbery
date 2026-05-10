const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const routes = require('./routes');
const jsonFormatter = require('./middleware/jsonFormatter');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(jsonFormatter);

app.use('/api', routes);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (req, res) => {
  res.json(swaggerSpec);
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Barbery API running on port ${PORT}`);
  });
}

module.exports = app;
