import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import soap from 'soap';

const app = express();
app.use(cors());
app.use(bodyParser.json());
// --- Configuración de Rutas REST api---
app.get('/api/hola', (req, res) => {
  res.json({ mensaje: "Hola desde Vercel REST" });
});

app.post('/api/sumar', (req, res) => {
  const { a, b } = req.body;
  res.json({ resultado: Number(a) + Number(b) });
});

// --- Configuración de SOAP ---
const xml = `
<definitions name="CalculadoraService"
             targetNamespace="http://localhost/soap"
             xmlns="http://schemas.xmlsoap.org/wsdl/"
             xmlns:tns="http://localhost/soap"
             xmlns:soap="http://schemas.xmlsoap.org/wsdl/soap/"
             xmlns:xsd="http://www.w3.org/2001/XMLSchema">

  <message name="SumarRequest">
    <part name="a" type="xsd:int"/>
    <part name="b" type="xsd:int"/>
  </message>

  <message name="SumarResponse">
    <part name="resultado" type="xsd:int"/>
  </message>

  <portType name="CalculadoraPortType">
    <operation name="sumar">
      <input message="tns:SumarRequest"/>
      <output message="tns:SumarResponse"/>
    </operation>
  </portType>

  <binding name="CalculadoraBinding" type="tns:CalculadoraPortType">
    <soap:binding style="rpc" transport="http://schemas.xmlsoap.org/soap/http"/>
    <operation name="sumar">
      <soap:operation soapAction="sumar"/>
      <input><soap:body use="encoded" namespace="urn:calculadora" encodingStyle="http://schemas.xmlsoap.org/soap/encoding/"/></input>
      <output><soap:body use="encoded" namespace="urn:calculadora" encodingStyle="http://schemas.xmlsoap.org/soap/encoding/"/></output>
    </operation>
  </binding>

  <service name="CalculadoraService">
    <port name="CalculadoraPort" binding="tns:CalculadoraBinding">
      <soap:address location="https://mi-webservice-vercel.vercel.app/soap"/>
    </port>
  </service>
</definitions>
`;

const servicio = {
  CalculadoraService: {
    CalculadoraPort: {
      sumar: function(args) {
        return { resultado: parseInt(args.a) + parseInt(args.b) };
      }
    }
  }
};

// Montamos el servidor SOAP en la ruta /soap usando la app de Express
soap.listen(app, '/soap', servicio, xml);

// Exportar para Vercel
export default app;

// Solo para pruebas locales (no afecta en Vercel)
if (process.env.NODE_ENV !== 'production') {
  const PORT = 3000;
  app.listen(PORT, () => {
    console.log(`Servidor local corriendo en http://localhost:${PORT}`);
    console.log(`WSDL disponible en http://localhost:${PORT}/soap?wsdl`);
  });
}