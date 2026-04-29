const express = require('express');
const bodyParser= require('body-parser');
const bcrypt= require('bcrypt');
const session= require('express-session');
const db = require('./database');

const app = express();

app.set('view engine', 'ejs');
app.set('views', __dirname + '/views');
app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.use(express.static('public'));


app.use(session({
        secret: 'clavesecreta',
        resave: false,
        saveUninitialized: true
}));

const rutas= require('./routes/rutas');

app.use('/', rutas);
app.listen(3000, () => {
    console.log('Servidor en http://localhost:3000');
});
