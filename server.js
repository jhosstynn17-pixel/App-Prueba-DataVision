const express = require('express');
const multer = require('multer');
const multerS3 = require('multer-s3');
const AWS = require('aws-sdk');
const csv = require('csv-parser');

const app = express();
const port = process.env.PORT || 3000;

const s3 = new AWS.S3({
    accessKeyId: "CLAVE_OCULTA",
    secretAccessKey: "CLAVE_OCULTA",
    region: 'us-east-2' 
});

// 2. El Puente a S3 (REVISA EL NOMBRE DE TU BUCKET)
const upload = multer({
    storage: multerS3({
        s3: s3,
        bucket: 'datavision-uploads-waos', // <-- Asegúrate de que este sea el nombre exacto en tu AWS
        key: function (req, file, cb) {
            cb(null, 'reportes/' + Date.now() + '-' + file.originalname);
        }
    })
});

app.set('view engine', 'ejs');
app.use(express.static('public'));

app.get('/', (req, res) => {
    res.render('index', { data: null });
});

// 3. Procesar el archivo una vez que ya está en la Nube
app.post('/upload', upload.single('csvFile'), (req, res) => {
    const results = [];
    if (!req.file) return res.redirect('/');

    console.log("☁️ ¡Éxito! Archivo subido a AWS S3 en:", req.file.location);

    // Leemos el archivo directamente desde el Bucket S3 para generar el gráfico
    s3.getObject({ Bucket: 'datavision-uploads-waos', Key: req.file.key }).createReadStream()
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => {
            res.render('index', { data: results });
        })
        .on('error', (err) => {
            console.error("Error leyendo desde S3:", err);
            res.status(500).send("Error procesando el CSV desde la nube.");
        });
});

app.listen(port, () => {
    console.log(`DataVision Analytics conectado a AWS en http://localhost:${port}`);
});