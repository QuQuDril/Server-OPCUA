const express = require('express');
const cors = require('cors');
const path = require('path');
const {
    OPCUAServer,
    Variant,
    DataType,
    StatusCodes
} = require('node-opcua');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Estado global del servidor OPC-UA
let opcuaServer = null;
let serverVariables = new Map(); // nodeId -> { variable, config }
let isServerRunning = false;

// Mapeo de tipos de datos
const dataTypeMap = {
    'Boolean': DataType.Boolean,
    'Int32': DataType.Int32,
    'Double': DataType.Double,
    'String': DataType.String,
    'Float': DataType.Float,
    'UInt32': DataType.UInt32
};

// Función auxiliar para convertir valores según el tipo
function convertValue(value, dataType) {
    switch (dataType) {
        case 'Boolean':
            return Boolean(value);
        case 'Int32':
        case 'UInt32':
            return parseInt(value, 10);
        case 'Double':
        case 'Float':
            return parseFloat(value);
        case 'String':
            return String(value);
        default:
            return value;
    }
}

// POST /api/server/start - Iniciar servidor OPC-UA
app.post('/api/server/start', async (req, res) => {
    try {
        if (isServerRunning) {
            return res.status(400).json({
                success: false,
                message: 'El servidor ya está en ejecución'
            });
        }

        const { variables } = req.body;

        if (!variables || !Array.isArray(variables) || variables.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Debe proporcionar al menos una variable'
            });
        }

        // Crear servidor OPC-UA
        opcuaServer = new OPCUAServer({
            port: 4840,
            resourcePath: '/UA/MyServer',
            buildInfo: {
                productName: 'OPC-UA WebApp Server',
                buildNumber: '1.0.0',
                buildDate: new Date()
            }
        });

        await opcuaServer.initialize();

        // Crear namespace
        const addressSpace = opcuaServer.engine.addressSpace;
        const namespace = addressSpace.getOwnNamespace();

        // Crear carpeta para las variables
        const device = namespace.addObject({
            organizedBy: addressSpace.rootFolder.objects,
            browseName: 'MyDevice'
        });

        // Crear variables
        serverVariables.clear();
        variables.forEach((varConfig, index) => {
            const dataType = dataTypeMap[varConfig.type] || DataType.String;
            const initialValue = convertValue(varConfig.value, varConfig.type);

            const variable = namespace.addVariable({
                componentOf: device,
                browseName: varConfig.name || `Variable_${index}`,
                nodeId: `ns=1;s=${varConfig.name || `Variable_${index}`}`,
                dataType: dataType,
                value: {
                    get: function () {
                        return new Variant({
                            dataType: dataType,
                            value: serverVariables.get(this.nodeId.toString())?.currentValue ?? initialValue
                        });
                    },
                    set: function (variant) {
                        if (varConfig.mode === 'rw') {
                            serverVariables.get(this.nodeId.toString()).currentValue = variant.value;
                            return StatusCodes.Good;
                        }
                        return StatusCodes.BadNotWritable;
                    }
                }
            });

            serverVariables.set(variable.nodeId.toString(), {
                variable,
                config: varConfig,
                currentValue: initialValue
            });
        });

        // Iniciar servidor
        await opcuaServer.start();
        isServerRunning = true;

        console.log(`✅ Servidor OPC-UA iniciado en opc.tcp://localhost:4840`);

        res.json({
            success: true,
            message: 'Servidor OPC-UA iniciado correctamente',
            endpoint: 'opc.tcp://localhost:4840/UA/MyServer',
            variableCount: variables.length
        });

    } catch (error) {
        console.error('❌ Error al iniciar servidor:', error);
        res.status(500).json({
            success: false,
            message: 'Error al iniciar el servidor',
            error: error.message
        });
    }
});

// POST /api/server/stop - Detener servidor OPC-UA
app.post('/api/server/stop', async (req, res) => {
    try {
        if (!isServerRunning) {
            return res.status(400).json({
                success: false,
                message: 'El servidor no está en ejecución'
            });
        }

        await opcuaServer.shutdown();
        opcuaServer = null;
        serverVariables.clear();
        isServerRunning = false;

        console.log('🛑 Servidor OPC-UA detenido');

        res.json({
            success: true,
            message: 'Servidor OPC-UA detenido correctamente'
        });

    } catch (error) {
        console.error('❌ Error al detener servidor:', error);
        res.status(500).json({
            success: false,
            message: 'Error al detener el servidor',
            error: error.message
        });
    }
});

// GET /api/variables - Obtener estado de variables
app.get('/api/variables', (req, res) => {
    try {
        if (!isServerRunning) {
            return res.json({
                success: true,
                serverRunning: false,
                variables: []
            });
        }

        const variables = Array.from(serverVariables.entries()).map(([nodeId, data]) => ({
            nodeId,
            name: data.config.name,
            type: data.config.type,
            mode: data.config.mode,
            value: data.currentValue
        }));

        res.json({
            success: true,
            serverRunning: true,
            variables
        });

    } catch (error) {
        console.error('❌ Error al obtener variables:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener variables',
            error: error.message
        });
    }
});

// PUT /api/variable/:nodeId - Actualizar variable
app.put('/api/variable/:nodeId', (req, res) => {
    try {
        const { nodeId } = req.params;
        const { value } = req.body;

        if (!isServerRunning) {
            return res.status(400).json({
                success: false,
                message: 'El servidor no está en ejecución'
            });
        }

        const varData = serverVariables.get(nodeId);
        if (!varData) {
            return res.status(404).json({
                success: false,
                message: 'Variable no encontrada'
            });
        }

        if (varData.config.mode !== 'rw') {
            return res.status(403).json({
                success: false,
                message: 'Variable de solo lectura'
            });
        }

        const convertedValue = convertValue(value, varData.config.type);
        varData.currentValue = convertedValue;

        res.json({
            success: true,
            message: 'Variable actualizada correctamente',
            nodeId,
            newValue: convertedValue
        });

    } catch (error) {
        console.error('❌ Error al actualizar variable:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar variable',
            error: error.message
        });
    }
});

// GET /api/status - Estado del servidor
app.get('/api/status', (req, res) => {
    res.json({
        success: true,
        serverRunning: isServerRunning,
        endpoint: isServerRunning ? 'opc.tcp://localhost:4840/UA/MyServer' : null,
        variableCount: serverVariables.size
    });
});

// Iniciar servidor Express
app.listen(PORT, () => {
    console.log(`🚀 Servidor web iniciado en http://localhost:${PORT}`);
    console.log(`📡 API REST disponible en http://localhost:${PORT}/api`);
});

// Manejo de cierre graceful
process.on('SIGINT', async () => {
    console.log('\n🛑 Cerrando servidor...');
    if (isServerRunning && opcuaServer) {
        await opcuaServer.shutdown();
    }
    process.exit(0);
});
