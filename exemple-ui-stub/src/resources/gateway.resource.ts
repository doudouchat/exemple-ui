import crypto from 'crypto';
import { Router } from 'express';

const router = Router();

router.get('/oauth/authorize', (req, res) => {
    res.status(200)
        .location('http://localhost:4200/token')
        .send();
});

router.get('/token', (req, res) => {
    res.status(200)
        .cookie('JSESSIONID', crypto.randomUUID())
        .send();
});

export default router;