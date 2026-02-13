const express = require('express');
const cors = require('cors');
const soap = require('soap');

const app = express();

// --- CONFIGURACIÓN ---
app.use(cors());
app.use(express.json()); // Vital para poder leer el Body en POST y PUT

// --- BASE DE DATOS TEMPORAL (En memoria) ---
let productos = [
    { id: 1, nombre: "Laptop", precio: 1500 },
    { id: 2, nombre: "Mouse", precio: 20 },
    { id: 3, nombre: "Teclado", precio: 50 }
];

// ==========================================
//  ZONA REST API (GET, POST, PUT, DELETE)
// ==========================================

// 1. GET: Ver todos los productos
app.get('/api/productos', (req, res) => {
    res.json({
        mensaje: "Lista de productos",
        cantidad: productos.length,
        datos: productos
    });
});

// 2. POST: Crear un producto nuevo
app.post('/api/productos', (req, res) => {
    const { nombre, precio } = req.body;
    
    const nuevoProducto = {
        id: Math.floor(Math.random() * 10000), // ID al azar
        nombre: nombre,
        precio: Number(precio)
    };

    productos.push(nuevoProducto);

    res.json({
        mensaje: "Producto creado con éxito",
        producto: nuevoProducto
    });
});

// 3. PUT: Actualizar un producto por su ID
app.put('/api/productos/:id', (req, res) => {
    const idBusqueda = Number(req.params.id);
    const { nombre, precio } = req.body;

    // Buscamos el índice del producto
    const indice = productos.findIndex(p => p.id === idBusqueda);

    if (indice >= 0) {
        // Actualizamos los datos
        productos[indice].nombre = nombre || productos[indice].nombre;
        productos[indice].precio = precio || productos[indice].precio;

        res.json({
            mensaje: "Producto actualizado",
            producto: productos[indice]
        });
    } else {
        res.status(404).json({ error: "Producto no encontrado" });
    }
});

// 4. DELETE: Borrar un producto por su ID
app.delete('/api/productos/:id', (req, res) => {
    const idBusqueda = Number(req.params.id);
    
    // Filtramos para quedarnos con todos MENOS el que queremos borrar
    const productosIniciales = productos.length;
    productos = productos.filter(p => p.id !== idBusqueda);

    if (productos.length < productosIniciales) {
        res.json({ mensaje: `Producto con ID ${idBusqueda} eliminado.` });
    } else {
        res.status(404).json({ error: "No se pudo eliminar, ID no existe." });
    }
});


// ==========================================
//  ZONA SOAP (Tu servicio anterior)
// ==========================================
const xml = `
<definitions name="CalculadoraService" targetNamespace="urn:calculadora" xmlns="http://schemas.xmlsoap.org/wsdl/" xmlns:tns="urn:calculadora" xmlns:soap="http://schemas.xmlsoap.org/wsdl/soap/" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <message name="SumarRequest"> <part name="a" type="xsd:int"/> <part name="b" type="xsd:int"/> </message>
  <message name="SumarResponse"> <part name="resultado" type="xsd:int"/> </message>
  <portType name="CalculadoraPortType"> <operation name="sumar"> <input message="tns:SumarRequest"/> <output message="tns:SumarResponse"/> </operation> </portType>
  <binding name="CalculadoraBinding" type="tns:CalculadoraPortType"> <soap:binding style="rpc" transport="http://schemas.xmlsoap.org/soap/http"/> <operation name="sumar"> <soap:operation soapAction="sumar"/> <input> <soap:body use="encoded" namespace="urn:calculadora" encodingStyle="http://schemas.xmlsoap.org/soap/encoding/"/> </input> <output> <soap:body use="encoded" namespace="urn:calculadora" encodingStyle="http://schemas.xmlsoap.org/soap/encoding/"/> </output> </operation> </binding>
  <service name="CalculadoraService"> <port name="CalculadoraPort" binding="tns:CalculadoraBinding"> <soap:address location="https://mi-webservice-vercel.vercel.app/soap"/> </port> </service>
</definitions>`;

const servicio = {
  CalculadoraService: {
    CalculadoraPort: {
      sumar: function(args) {
        let a = args.a && args.a.$value ? args.a.$value : args.a;
        let b = args.b && args.b.$value ? args.b.$value : args.b;
        return { resultado: Number(a||0) + Number(b||0) };
      }
    }
  }
};
// Montamos el servicio SOAP en la ruta /soap
soap.listen(app, '/soap', servicio, xml);

// ==========================================
//  EXPORTACIÓN Y ARRANQUE
// ==========================================

// Ruta raíz para verificar estado
app.get('/', (req, res) => res.send("API REST + SOAP Online"));

module.exports = app;

if (process.env.NODE_ENV !== 'production') {
  app.listen(3000, () => console.log('Servidor local en puerto 3000'));
}