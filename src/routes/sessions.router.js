import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/user.model.js';
import { CartModel } from '../models/cart.model.js'; // Importa tu modelo de carritos existente
import { createHash, isValidPassword } from '../utils/bcrypt.js';
import { passportCall } from '../utils/passportCall.js';

const router = Router();
const PRIVATE_KEY = 'jwtSecretKey';

// POST /api/sessions/register
router.post('/register', async (req, res) => {
    const { first_name, last_name, email, age, password } = req.body;

    if (!first_name || !last_name || !email || !age || !password) {
        return res.status(400).send({ status: 'error', message: 'Faltan campos obligatorios' });
    }

    try {
        const existUser = await UserModel.findOne({ email });
        if (existUser) {
            return res.status(400).send({ status: 'error', message: 'El email ya está registrado' });
        }

        // 1. Creamos un nuevo carrito automáticamente para el usuario
        const newCart = await CartModel.create({ products: [] });

        // 2. Creamos el usuario vinculando la ID del carrito creado y la contraseña encriptada
        const newUser = {
            first_name,
            last_name,
            email,
            age,
            password: createHash(password),
            cart: newCart._id,
            role: 'user'
        };

        const result = await UserModel.create(newUser);

        res.status(201).send({ status: 'success', payload: result });
    } catch (error) {
        res.status(500).send({ status: 'error', message: error.message });
    }
});

// POST /api/sessions/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).send({ status: 'error', message: 'Incomplete credentials' });
    }

    try {
        const user = await UserModel.findOne({ email });
        if (!user || !isValidPassword(user, password)) {
            return res.status(401).send({ status: 'error', message: 'Credenciales inválidas' });
        }

        // Token JWT omitiendo el password
        const userToToken = {
            id: user._id,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            age: user.age,
            role: user.role,
            cart: user.cart
        };

        const token = jwt.sign(userToToken, PRIVATE_KEY, { expiresIn: '24h' });

        res.cookie('coderCookieToken', token, { httpOnly: true })
           .send({ status: 'success', message: 'Login exitoso', token });
    } catch (error) {
        res.status(500).send({ status: 'error', message: error.message });
    }
});

// GET /api/sessions/current
router.get('/current', passportCall('current'), (req, res) => {
    res.send({ status: 'success', payload: req.user });
});

export default router;