const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../database');

router.get('/', (req,res)=>{
    res.render('registro');
});


router.get('/login', (req,res)=>{
    res.render('login');
});

router.get('/registro', (req, res)=>{
    res.render('registro');
})

router.post('/registro', (req,res)=>{
    const {nombre, correo, password} = req.body;
    bcrypt.hash(password, 10, (err, clavecifrada) => {
        if (err) {
            console.error(err);
            return res.send('Error en el registro');
        }
        db.run(
            'INSERT INTO usuarios (nombre, correo, password) VALUES (?, ?, ?)',
            [nombre, correo, clavecifrada],
            function(err) {
                if (err) {
                    console.error(err);
                    return res.send('Error: ' + err.message);
                }
                res.redirect('/login?registro=OK');
            }
        );
    });
});

router.post('/login', (req, res)=>{
    const {correo, password} = req.body;
    db.get('SELECT * FROM usuarios WHERE correo = ?', [correo], (err, usuario) => {
        if (err) {
            console.error(err);
            return res.send('Error en el login');
        }
        if (!usuario) {
            return res.send('Usuario no encontrado');
        }
        bcrypt.compare(password, usuario.password, (err, match) => {
            if (err || !match) {
                return res.send('Contraseña incorrecta');
            }
            req.session.usuario = usuario;
            res.redirect('/dashboard');
        });
    });
});

router.get('/dashboard', (req, res)=>{
    if(!req.session.usuario){
        return res.redirect('/login');
    }
    db.all('SELECT * FROM usuarios', [], (err, rows) => {
        if (err) {
            console.error(err);
            return res.render('dashboard', { user: req.session.usuario, users: [] });
        }
        res.render('dashboard', { user: req.session.usuario, users: rows });
    });
});

router.post('/eliminar/:id', (req, res) => {
    const id = req.params.id;
    db.run('DELETE FROM usuarios WHERE id = ?', [id], function(err) {
        if (err) {
            console.error(err);
            return res.send('Error al eliminar');
        }
        res.redirect('/dashboard');
    });
});

// Edit user GET
router.get('/editar/:id', (req, res) => {
    const id = req.params.id;
    db.get('SELECT * FROM usuarios WHERE id = ?', [id], (err, user) => {
        if (err || !user) {
            return res.send('Usuario no encontrado');
        }
        if(!req.session.usuario){
            return res.redirect('/login');
        }
        res.render('editar', { user });
    });
});

// Edit user POST
router.post('/editar/:id', (req, res) => {
    const id = req.params.id;
    const {nombre, correo} = req.body;
    db.run('UPDATE usuarios SET nombre = ?, correo = ? WHERE id = ?', [nombre, correo, id], function(err) {
        if (err) {
            console.error(err);
            return res.send('Error al actualizar');
        }
        res.redirect('/mostrar');
    });
});

// List users
router.get('/mostrar', (req, res) => {
    if(!req.session.usuario){
        return res.redirect('/login');
    }
    db.all('SELECT * FROM usuarios', [], (err, rows) => {
        if (err) {
            console.error(err);
            return res.render('mostrar', { users: [] });
        }
        res.render('mostrar', { users: rows });
    });
});

router.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return console.error(err);
        }
        res.redirect('/login');
    });
});

module.exports= router;

