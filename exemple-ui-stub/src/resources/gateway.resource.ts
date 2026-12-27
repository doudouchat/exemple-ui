import crypto from 'crypto';
import { Router } from 'express';

const router = Router();

router.get('/oauth/authorize', (req, res) => {
    res.status(302)
        .location('http://localhost:4200/token?username=' + req.query.username)
        .send();
});

router.get('/token', (req, res) => {
    res.status(302)
        .location('http://localhost:4200/ExempleService/ws/v1/logins/' + req.query.username)
        .send();
});

router.get('/login', (req, res) => {
    res.status(200)
        .cookie('JSESSIONID', crypto.randomUUID())
        .send();
});

export default router;