const express = require('express');
const router = express.Router();
const public = require('../controllers/index');

router.get('/', public.renderHome);
router.get('/docs', public.renderDocs);

router.get('/faq', public.renderFAQ);
router.get('/privacy', public.renderPrivacy);
router.get('/terms', public.renderTerms);

module.exports = router;