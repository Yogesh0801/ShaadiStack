const express = require('express');
const { verifyToken, checkRole } = require('../middleware/auth');
const { getUsers, blockUser, unblockUser, deleteUser } = require('../controllers/adminController');
const router = express.Router();

// All admin routes require admin role
router.use(verifyToken, checkRole(['ADMIN']));

router.get('/users', getUsers);
router.put('/users/:id/block', blockUser);
router.put('/users/:id/unblock', unblockUser);
router.delete('/users/:id', deleteUser);

module.exports = router;