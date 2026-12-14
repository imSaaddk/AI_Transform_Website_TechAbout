import express from 'express';
import { assertValid, clean, rules } from '../lib/validate.js';
import { randomId } from '../lib/security.js';

export function publicRouter({ db, limiters }) {
  const router = express.Router();

  router.post('/contact', limiters.contact, (req, res) => {
    const body = req.body ?? {};
    const data = {
      name: clean(body.name, 120),
      email: clean(body.email, 254).toLowerCase(),
      company: clean(body.company, 120),
      topic: clean(body.topic, 120),
      message: clean(body.message, 2000),
    };
    assertValid({
      name: rules.minLength(2, 'Name must be at least 2 characters.')(data.name),
      email: rules.email(data.email),
      topic: data.topic ? '' : 'Please choose a topic.',
      message: rules.minLength(20, 'Message must be at least 20 characters.')(data.message),
    });

    db.data.contacts.push({ id: randomId('msg'), ...data, createdAt: new Date().toISOString() });
    db.save();
    res.status(201).json({ ok: true, message: 'Thanks for reaching out. We will reply shortly.' });
  });

  router.post('/newsletter', limiters.newsletter, (req, res) => {
    const email = clean(req.body?.email, 254).toLowerCase();
    assertValid({ email: rules.email(email) });

    if (!db.data.newsletter.some((item) => item.email === email)) {
      db.data.newsletter.push({ email, subscribedAt: new Date().toISOString() });
      db.save();
    }
    // Same response for new and existing addresses, so the form does not reveal who has subscribed.
    res.status(201).json({ ok: true, message: 'You are subscribed. Thanks for joining!' });
  });

  return router;
}
