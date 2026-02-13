const express = require('express');
const cors = require('cors');
const soap = require('soap');

const app = express();

// --- CONFIGURACIÓN ---
app.use(cors());
app.use(express.json()); 

// --- BASE DE DATOS FAKE ---
let productos = [
    { id: 1, nombre: "Laptop", precio: 1500 },
    { id: 2, nombre: "Mouse", precio: 20 },
    { id: 3, nombre: "Teclado", precio: 50 }
];

// ==========================================
//  REST API (GET, POST, PUT, DELETE)
// ==========================================


app.get('/api/productos', (req, res) => {
    res.json({ datos: productos });
});


app.post('/api/productos', (req, res) => {
    const { nombre, precio } = req.body;
    const nuevo = { id: Math.floor(Math.random() * 10000), nombre, precio: Number(precio) };
    productos.push(nuevo);
    res.json({ mensaje: "Creado", producto: nuevo });
});


app.put('/api/productos/:id', (req, res) => {
    const id = Number(req.params.id);
    const index = productos.findIndex(p => p.id === id);
    if (index >= 0) {
        productos[index].nombre = req.body.nombre || productos[index].nombre;
        productos[index].precio = req.body.precio || productos[index].precio;
        res.json({ mensaje: "Actualizado", producto: productos[index] });
    } else {
        res.status(404).json({ error: "No encontrado" });
    }
});


app.delete('/api/productos/:id', (req, res) => {
    const id = Number(req.params.id);
    const inicial = productos.length;
    productos = productos.filter(p => p.id !== id);
    if (productos.length < inicial) {
        res.json({ mensaje: "Eliminado" });
    } else {
        res.status(404).json({ error: "No encontrado" });
    }
});

app.get('/', (req, res) => res.send("API Online"));

// ==========================================
//  SOAP SERVICE
// ==========================================
const xml = `<definitions name="CalculadoraService" targetNamespace="urn:calculadora" xmlns="http://schemas.xmlsoap.org/wsdl/" xmlns:tns="urn:calculadora" xmlns:soap="http://schemas.xmlsoap.org/wsdl/soap/" xmlns:xsd="http://www.w3.org/2001/XMLSchema"><message name="SumarRequest"><part name="a" type="xsd:int"/><part name="b" type="xsd:int"/></message><message name="SumarResponse"><part name="resultado" type="xsd:int"/></message><portType name="CalculadoraPortType"><operation name="sumar"><input message="tns:SumarRequest"/><output message="tns:SumarResponse"/></operation></portType><binding name="CalculadoraBinding" type="tns:CalculadoraPortType"><soap:binding style="rpc" transport="http://schemas.xmlsoap.org/soap/http"/><operation name="sumar"><soap:operation soapAction="sumar"/><input><soap:body use="encoded" namespace="urn:calculadora" encodingStyle="http://schemas.xmlsoap.org/soap/encoding/"/></input><output><soap:body use="encoded" namespace="urn:calculadora" encodingStyle="http://schemas.xmlsoap.org/soap/encoding/"/></output></operation></binding><service name="CalculadoraService"><port name="CalculadoraPort" binding="tns:CalculadoraBinding"><soap:address location="https://mi-webservice-vercel.vercel.app/soap"/></port></service></definitions>`;

const servicio = {
  CalculadoraService: {
    CalculadoraPort: {
      sumar: function(args) {
        let a = args.a; let b = args.b;
        if (a && typeof a === 'object') a = a.$value;
        if (b && typeof b === 'object') b = b.$value;
        return { resultado: Number(a||0) + Number(b||0) };
      }
    }
  }
};

// Conectar SOAP a Express
soap.listen(app, '/soap', servicio, xml);

// ==========================================
//  EXPORTACIÓN PARA VERCEL
module.exports = app;

// ⚠️ IMPORTANTE: El servidor local está comentado para evitar errores en Vercel
// Descoméntalo SOLO si pruebas en tu PC, pero vuelve a comentarlo antes de subir.
/*
if (process.env.NODE_ENV !== 'production') {
   app.listen(3000, () => console.log('Local port 3000'));
}
*/